import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DOSSIERS_MAX, type Dossier, type DossierDto } from '@ramdam/shared';
import type { UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

// Un dossier ne contient que des liens vers des fiches : le supprimer n'en supprime aucune.
@Injectable()
export class DossiersService {
  constructor(private readonly prisma: PrismaService) {}

  // Seulement les fiches encore dans la galerie : les siennes, et celles gardées et toujours publiées.
  async lister(utilisateur: UtilisateurJwt): Promise<Dossier[]> {
    const dossiers = await this.prisma.dossier.findMany({
      where: { utilisateur_id: utilisateur.sub },
      include: {
        dossier_fiche: {
          where: { fiche: dansLaGalerie(utilisateur) },
          select: { fiche_id: true },
          orderBy: { range_le: 'desc' },
        },
      },
      orderBy: { cree_le: 'desc' },
    });
    return dossiers.map(({ id, nom, dossier_fiche }) => ({
      id,
      nom,
      ficheIds: dossier_fiche.map(({ fiche_id }) => fiche_id),
    }));
  }

  async creer({ nom }: DossierDto, utilisateur: UtilisateurJwt): Promise<Dossier> {
    const nombre = await this.prisma.dossier.count({ where: { utilisateur_id: utilisateur.sub } });
    if (nombre >= DOSSIERS_MAX) {
      throw new ConflictException(`${DOSSIERS_MAX} dossiers maximum`);
    }
    const dossier = await nomUnique(
      this.prisma.dossier.create({ data: { nom, utilisateur_id: utilisateur.sub } }),
    );
    return { id: dossier.id, nom: dossier.nom, ficheIds: [] };
  }

  async renommer(id: string, { nom }: DossierDto, utilisateur: UtilisateurJwt) {
    const { count } = await nomUnique(
      this.prisma.dossier.updateMany({
        where: { id, utilisateur_id: utilisateur.sub },
        data: { nom },
      }),
    );
    verifierTrouve(count);
  }

  async supprimer(id: string, utilisateur: UtilisateurJwt) {
    const { count } = await this.prisma.dossier.deleteMany({
      where: { id, utilisateur_id: utilisateur.sub },
    });
    verifierTrouve(count);
  }

  async ranger(id: string, ficheId: string, utilisateur: UtilisateurJwt) {
    const [dossier, fiche] = await Promise.all([
      this.prisma.dossier.count({ where: { id, utilisateur_id: utilisateur.sub } }),
      this.prisma.fiche.count({ where: { id: ficheId, ...dansLaGalerie(utilisateur) } }),
    ]);
    verifierTrouve(dossier);
    if (fiche === 0) {
      throw new NotFoundException('Ajoute d’abord cette fiche à ta galerie');
    }
    // skipDuplicates : ranger deux fois la même fiche n'est pas une erreur.
    const lien = { dossier_id: id, fiche_id: ficheId };
    await this.prisma.dossier_fiche.createMany({ data: [lien], skipDuplicates: true });
  }

  async sortir(id: string, ficheId: string, utilisateur: UtilisateurJwt) {
    await this.prisma.dossier_fiche.deleteMany({
      where: { fiche_id: ficheId, dossier: { id, utilisateur_id: utilisateur.sub } },
    });
  }
}

const dansLaGalerie = (utilisateur: UtilisateurJwt) => ({
  OR: [
    { auteur_id: utilisateur.sub },
    { statut: 'PUBLIEE' as const, favori: { some: { utilisateur_id: utilisateur.sub } } },
  ],
});

// 404 aussi pour le dossier de quelqu'un d'autre, sans révéler qu'il existe.
function verifierTrouve(nombre: number) {
  if (nombre === 0) {
    throw new NotFoundException('Dossier introuvable');
  }
}

// L'index dossier_nom_unique refuse deux dossiers du même nom (P2002).
async function nomUnique<T>(ecriture: Promise<T>): Promise<T> {
  try {
    return await ecriture;
  } catch (erreur) {
    if (erreur instanceof Prisma.PrismaClientKnownRequestError && erreur.code === 'P2002') {
      throw new ConflictException('Tu as déjà un dossier à ce nom');
    }
    throw erreur;
  }
}
