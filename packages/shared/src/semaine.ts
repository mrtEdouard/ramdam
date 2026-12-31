import { z } from 'zod';
import type { FicheResume } from './fiches.js';

// « Ma semaine » (RG-32) : le planning personnel, par jour et par moment de la journée.
export const momentsJournee = ['MATIN', 'APRES_MIDI', 'SOIREE'] as const;
export type MomentJournee = (typeof momentsJournee)[number];

export const libellesMoment: Record<MomentJournee, string> = {
  MATIN: 'Matin',
  APRES_MIDI: 'Après-midi',
  SOIREE: 'Soirée',
};

export const ACTIVITES_PAR_MOMENT = 4;

const jour = z.iso.date('Choisis un jour');

// N'importe quel jour convient : l'API revient d'elle-même au lundi.
export const semaineDemandeeSchema = z.object({ jour });
export type SemaineDemandee = z.infer<typeof semaineDemandeeSchema>;

// Une activité vient d'une fiche, ou s'écrit librement : l'un ou l'autre.
export const ajouterCreneauSchema = z
  .object({
    jour,
    moment: z.enum(momentsJournee, 'Choisis un moment'),
    ficheId: z.guid().optional(),
    titre: z
      .string()
      .trim()
      .min(1, 'Écris le nom de l’activité')
      .max(80, '80 caractères maximum')
      .optional(),
  })
  .refine(({ ficheId, titre }) => (ficheId === undefined) !== (titre === undefined), {
    path: ['titre'],
    message: 'Choisis une fiche ou écris une activité',
  });
export type AjouterCreneauDto = z.infer<typeof ajouterCreneauSchema>;

export type Creneau = {
  id: string;
  jour: string; // AAAA-MM-JJ
  moment: MomentJournee;
  titre: string;
  // null : activité écrite librement, ou fiche qui n'est plus visible.
  fiche: FicheResume | null;
};

export type Semaine = { lundi: string; creneaux: Creneau[] };

// ---------- Dates : des jours « AAAA-MM-JJ », sans heure ni fuseau ----------

export const nomsJours = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
] as const;

const nomsMois = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

const enDate = (jourIso: string) => new Date(`${jourIso}T00:00:00Z`);

export function ajouterJours(jourIso: string, nombre: number) {
  const date = enDate(jourIso);
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}

// 0 pour lundi, 6 pour dimanche.
export const rangDuJour = (jourIso: string) => (enDate(jourIso).getUTCDay() + 6) % 7;

export const lundiDe = (jourIso: string) => ajouterJours(jourIso, -rangDuJour(jourIso));

export const joursDeLaSemaine = (lundi: string) =>
  nomsJours.map((_, rang) => ajouterJours(lundi, rang));

export const numeroDuJour = (jourIso: string) => enDate(jourIso).getUTCDate();

// « Du 4 au 10 janvier 2027 », « Du 28 décembre 2026 au 3 janvier 2027 »
export function libelleSemaine(lundi: string) {
  const [debut, fin] = [enDate(lundi), enDate(ajouterJours(lundi, 6))];
  const memeAnnee = debut.getUTCFullYear() === fin.getUTCFullYear();
  const memeMois = memeAnnee && debut.getUTCMonth() === fin.getUTCMonth();
  const jourDebut = [
    debut.getUTCDate() === 1 ? '1er' : debut.getUTCDate(),
    !memeMois && nomsMois[debut.getUTCMonth()],
    !memeAnnee && debut.getUTCFullYear(),
  ]
    .filter(Boolean)
    .join(' ');
  const jourFin = fin.getUTCDate() === 1 ? '1er' : fin.getUTCDate();
  return `Du ${jourDebut} au ${jourFin} ${nomsMois[fin.getUTCMonth()]} ${fin.getUTCFullYear()}`;
}

// Le matériel de toutes les fiches de la semaine, sans doublon (« Ballons » et « ballons »).
export function materielDeLaSemaine(creneaux: Creneau[]) {
  const parNom = new Map<string, string>();
  for (const objet of creneaux.flatMap(({ fiche }) => fiche?.materiel ?? [])) {
    const cle = objet.trim().toLocaleLowerCase('fr');
    if (!parNom.has(cle)) {
      parNom.set(cle, objet.trim());
    }
  }
  return [...parNom.values()].sort((a, b) => a.localeCompare(b, 'fr'));
}
