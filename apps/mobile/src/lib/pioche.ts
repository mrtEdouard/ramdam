import type { ThemeFiche } from '@ramdam/shared';

// Les réponses données à « Trouve-moi une activité ».
export type Reponses = {
  themes: ThemeFiche[]; // vide : peu importe
  lieu: 'INTERIEUR' | 'EXTERIEUR' | null; // null : peu importe
  age: number;
  enfants: number;
  dureeMax: number | null; // null : on a tout notre temps
};

// Assez pour choisir, assez peu pour voir la fin : on peut continuer ensuite.
export const CARTES_PAR_PIOCHE = 20;

export const nouvelleGraine = () => Math.floor(Math.random() * 2_147_483_647);

// L'adresse à demander à l'API : une question sans préférence n'ajoute pas de filtre.
export function adressePioche(
  { themes, lieu, age, enfants, dureeMax }: Reponses,
  graine: number,
  page: number,
) {
  const filtres = new URLSearchParams({
    age: String(age),
    participants: String(enfants),
    parPage: String(CARTES_PAR_PIOCHE),
    graine: String(graine),
    page: String(page),
  });
  if (themes.length > 0) filtres.set('themes', themes.join(','));
  if (lieu) filtres.set('lieu', lieu);
  if (dureeMax) filtres.set('dureeMax', String(dureeMax));
  return `/fiches/pioche?${filtres}`;
}
