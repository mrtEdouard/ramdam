import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  ACTIVITES_PAR_MOMENT,
  ajouterJours,
  grilleDuMois,
  lundiDe,
  momentDe,
  type AjouterCreneauDto,
  type Creneau,
  type DeplacerCreneauDto,
  type Mois,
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

const INTROUVABLE = 'Activité introuvable dans ton agenda';

@Injectable()
export class SemaineService {
  constructor(private readonly prisma: PrismaService) {}

  async lire(jour: string, utilisateur: UtilisateurJwt): Promise<Semaine> {
    const lundi = lundiDe(jour);
    return { lundi, creneaux: await this.entre(lundi, ajouterJours(lundi, 6), utilisateur) };
  }

  async mois(jour: string, utilisateur: UtilisateurJwt): Promise<Mois> {
    const jours = grilleDuMois(jour);
    return { creneaux: await this.entre(jours[0], jours.at(-1)!, utilisateur) };
  }

  async ajouter(dto: AjouterCreneauDto, utilisateur: UtilisateurJwt): Promise<Creneau> {
    const titre = dto.ficheId ? await this.titreDeFiche(dto.ficheId, utilisateur) : dto.titre!;
    const place = await this.placeLibre(dto, utilisateur);
    const creneau = await this.prisma.creneau.create({
      data: { ...place, utilisateur_id: utilisateur.sub, titre, fiche_id: dto.ficheId ?? null },
      include: AVEC_FICHE,
    });
    return versCreneau(creneau, utilisateur);
  }

  // RG-34 : l'activité garde son nom et sa fiche, seule sa place change.
  async deplacer(
    id: string,
    dto: DeplacerCreneauDto,
    utilisateur: UtilisateurJwt,
  ): Promise<Creneau> {
    const sien = { id, utilisateur_id: utilisateur.sub };
    if (!(await this.prisma.creneau.findFirst({ where: sien }))) {
      throw new NotFoundException(INTROUVABLE);
    }
    const creneau = await this.prisma.creneau.update({
      where: sien,
      data: await this.placeLibre(dto, utilisateur, id),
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
      throw new NotFoundException(INTROUVABLE);
    }
  }

  private async entre(debut: string, fin: string, utilisateur: UtilisateurJwt) {
    const creneaux = await this.prisma.creneau.findMany({
      where: {
        utilisateur_id: utilisateur.sub,
        jour: { gte: enDate(debut), lte: enDate(fin) },
      },
      include: AVEC_FICHE,
      // Dans un même moment, les activités sans heure passent après les autres.
      orderBy: [
        { jour: 'asc' },
        { moment: 'asc' },
        { heure: { sort: 'asc', nulls: 'last' } },
        { cree_le: 'asc' },
      ],
    });
    return creneaux.map((creneau) => versCreneau(creneau, utilisateur));
  }

  // Le jour, le moment et l'heure à enregistrer, si le moment n'est pas déjà plein.
  private async placeLibre(dto: DeplacerCreneauDto, utilisateur: UtilisateurJwt, sauf?: string) {
    const jour = enDate(dto.jour);
    const moment = dto.heure ? momentDe(dto.heure) : dto.moment;
    const prises = await this.prisma.creneau.count({
      where: { utilisateur_id: utilisateur.sub, jour, moment, ...(sauf && { id: { not: sauf } }) },
    });
    if (prises >= ACTIVITES_PAR_MOMENT) {
      throw new ConflictException(
        `Ce moment est plein : ${ACTIVITES_PAR_MOMENT} activités maximum`,
      );
    }
    return { jour, moment, heure: dto.heure ? new Date(`1970-01-01T${dto.heure}:00Z`) : null };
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
    heure: creneau.heure?.toISOString().slice(11, 16) ?? null,
    titre: fiche?.titre ?? creneau.titre,
    fiche,
  };
}
