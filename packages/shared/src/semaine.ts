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
const moment = z.enum(momentsJournee, 'Choisis un moment');
const heure = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Écris une heure, par exemple 14h30')
  .nullable()
  .optional();

// RG-34 : quand une heure est donnée, c'est elle qui décide du moment.
export function momentDe(heureChoisie: string): MomentJournee {
  if (heureChoisie < '12:00') return 'MATIN';
  return heureChoisie < '18:00' ? 'APRES_MIDI' : 'SOIREE';
}

// Comprend « 14h30 », « 14:30 », « 9h » ou « 9 » ; null si ce n'est pas une heure.
export function lireHeure(texte: string): string | null {
  const trouve = /^(\d{1,2})\s*(?:[h:]\s*(\d{2})?)?$/i.exec(texte.trim());
  if (!trouve || Number(trouve[1]) > 23 || Number(trouve[2] ?? 0) > 59) {
    return null;
  }
  return `${trouve[1].padStart(2, '0')}:${trouve[2] ?? '00'}`;
}

// « 14:30 » → « 14h30 », « 09:00 » → « 9h »
export function ecrireHeure(valeur: string) {
  const [heures, minutes] = valeur.split(':');
  return `${Number(heures)}h${minutes === '00' ? '' : minutes}`;
}

// N'importe quel jour convient : l'API revient d'elle-même au lundi.
export const semaineDemandeeSchema = z.object({ jour });
export type SemaineDemandee = z.infer<typeof semaineDemandeeSchema>;

// Une activité vient d'une fiche, ou s'écrit librement : l'un ou l'autre.
export const ajouterCreneauSchema = z
  .object({
    jour,
    moment,
    heure,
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

// Déplacer une activité (RG-34) : le nouveau jour, le moment et l'heure, ou null pour l'enlever.
export const deplacerCreneauSchema = z.object({ jour, moment, heure });
export type DeplacerCreneauDto = z.infer<typeof deplacerCreneauSchema>;

export type Creneau = {
  id: string;
  jour: string; // AAAA-MM-JJ
  moment: MomentJournee;
  heure: string | null; // HH:MM
  titre: string;
  // null : activité écrite librement, ou fiche qui n'est plus visible.
  fiche: FicheResume | null;
};

// Les six semaines affichées par le calendrier du mois.
export type Mois = { creneaux: Creneau[] };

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

// Les semaines entières qui couvrent le mois : de 28 à 42 jours, du lundi au dimanche.
export function grilleDuMois(jourIso: string) {
  const premier = `${jourIso.slice(0, 7)}-01`;
  const dernier = ajouterJours(ajouterMois(premier, 1), -1);
  const jours: string[] = [];
  for (let j = lundiDe(premier); j <= dernier || rangDuJour(j) !== 0; j = ajouterJours(j, 1)) {
    jours.push(j);
  }
  return jours;
}

// Le même jour un mois plus tard ; le 31 devient le dernier jour d'un mois plus court.
export function ajouterMois(jourIso: string, nombre: number) {
  const [annee, mois, numero] = jourIso.split('-').map(Number);
  const dernier = new Date(Date.UTC(annee, mois + nombre, 0));
  dernier.setUTCDate(Math.min(numero, dernier.getUTCDate()));
  return dernier.toISOString().slice(0, 10);
}

// « Janvier 2027 »
export function libelleMois(jourIso: string) {
  const [annee, mois] = jourIso.split('-').map(Number);
  const nom = nomsMois[mois - 1];
  return `${nom[0].toUpperCase()}${nom.slice(1)} ${annee}`;
}

export const numeroDuJour = (jourIso: string) => enDate(jourIso).getUTCDate();

// « Mardi 5 janvier »
export const libelleJour = (jourIso: string) =>
  `${nomsJours[rangDuJour(jourIso)]} ${numeroDuJour(jourIso)} ${nomsMois[enDate(jourIso).getUTCMonth()]}`;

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
