import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  ACTIVITES_PAR_MOMENT,
  ajouterJours,
  lundiDe,
  type AjouterCreneauDto,
  type Creneau,
  type Semaine,
} from '@ramdam/shared';
import type { UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import { AVEC_AUTEUR_ET_AIMES, versResume } from '../fiches/fiches.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const AVEC_FICHE = { fiche: { include: AVEC_AUTEUR_ET_AIMES } } as const;
type CreneauLu = Prisma.creneauGetPayload<{ include: typeof AVEC_FICHE }>;

// La colonne « jour » est une date sans heure : on la lit et on l'écrit à minuit UTC.
const enDate = (jour: string) => new Date(`${jour}T00:00:00Z`);

@Injectable()
export class SemaineService {
  constructor(private readonly prisma: PrismaService) {}

  async lire(jour: string, utilisateur: UtilisateurJwt): Promise<Semaine> {
    const lundi = lundiDe(jour);
    const creneaux = await this.prisma.creneau.findMany({
      where: {
        utilisateur_id: utilisateur.sub,
        jour: { gte: enDate(lundi), lte: enDate(ajouterJours(lundi, 6)) },
      },
      include: AVEC_FICHE,
      orderBy: [{ jour: 'asc' }, { moment: 'asc' }, { cree_le: 'asc' }],
    });
    return { lundi, creneaux: creneaux.map((creneau) => versCreneau(creneau, utilisateur)) };
  }

  async ajouter(dto: AjouterCreneauDto, utilisateur: UtilisateurJwt): Promise<Creneau> {
    const titre = dto.ficheId ? await this.titreDeFiche(dto.ficheId, utilisateur) : dto.titre!;
    const place = {
      utilisateur_id: utilisateur.sub,
      jour: enDate(dto.jour),
      moment: dto.moment,
    };
    if ((await this.prisma.creneau.count({ where: place })) >= ACTIVITES_PAR_MOMENT) {
      throw new ConflictException(
        `Ce moment est plein : ${ACTIVITES_PAR_MOMENT} activités maximum`,
      );
    }
    const creneau = await this.prisma.creneau.create({
      data: { ...place, titre, fiche_id: dto.ficheId ?? null },
      include: AVEC_FICHE,
    });
    return versCreneau(creneau, utilisateur);
  }

  // 404 aussi pour l'activité de quelqu'un d'autre, sans révéler qu'elle existe.
  async retirer(id: string, utilisateur: UtilisateurJwt) {
    const { count } = await this.prisma.creneau.deleteMany({
      where: { id, utilisateur_id: utilisateur.sub },
    });
    if (count === 0) {
      throw new NotFoundException('Activité introuvable dans ta semaine');
    }
  }

  // On planifie une fiche publiée, ou la sienne, même en brouillon.
  private async titreDeFiche(id: string, utilisateur: UtilisateurJwt) {
    const fiche = await this.prisma.fiche.findUnique({ where: { id } });
    if (!fiche || !estVisible(fiche, utilisateur)) {
      throw new NotFoundException('Fiche introuvable');
    }
    return fiche.titre;
  }
}

const estVisible = (fiche: { statut: string; auteur_id: string }, utilisateur: UtilisateurJwt) =>
  fiche.statut === 'PUBLIEE' || fiche.auteur_id === utilisateur.sub;

// Une fiche masquée depuis par la modération n'est plus montrée : il ne reste que le titre recopié.
function versCreneau(creneau: CreneauLu, utilisateur: UtilisateurJwt): Creneau {
  const fiche =
    creneau.fiche && estVisible(creneau.fiche, utilisateur) ? versResume(creneau.fiche) : null;
  return {
    id: creneau.id,
    jour: creneau.jour.toISOString().slice(0, 10),
    moment: creneau.moment,
    titre: fiche?.titre ?? creneau.titre,
    fiche,
  };
}
