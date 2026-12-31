import type { FicheResume, ThemeFiche } from '@ramdam/shared';
import { melanger } from './partie';

// Les réponses données à « Trouve-moi une activité ».
export type Reponses = {
  themes: ThemeFiche[]; // vide : peu importe
  lieu: 'INTERIEUR' | 'EXTERIEUR' | null; // null : peu importe
  age: number;
  enfants: number;
  dureeMax: number | null; // null : on a tout notre temps
};

// L'adresse à demander à l'API : une question sans préférence n'ajoute pas de filtre.
export function adressePioche({ themes, lieu, age, enfants, dureeMax }: Reponses) {
  const filtres = new URLSearchParams({
    age: String(age),
    participants: String(enfants),
    parPage: '50',
  });
  if (themes.length > 0) filtres.set('themes', themes.join(','));
  if (lieu) filtres.set('lieu', lieu);
  if (dureeMax) filtres.set('dureeMax', String(dureeMax));
  return `/fiches?${filtres}`;
}

// Le paquet est mélangé, mais si un lieu est demandé, les fiches qui n'en indiquent pas
// restent sous les autres (RG-31).
export function preparerPaquet(
  fiches: FicheResume[],
  lieu: Reponses['lieu'],
  hasard: () => number = Math.random,
) {
  const melangees = melanger(fiches, hasard);
  if (!lieu) {
    return melangees;
  }
  return [...melangees.filter((f) => f.lieu), ...melangees.filter((f) => !f.lieu)];
}
