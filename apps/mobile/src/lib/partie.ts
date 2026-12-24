// Logique de « Lancer l'activité » : équipes, scores et minuteur. Aucun affichage ici,
// et rien n'est envoyé à l'API : une partie ne vit que sur l'appareil de l'animateur.

export type Groupe = { nombre: number; prenoms: string[] };
export type Equipe = { id: number; nom: string; membres: string[]; points: number };
// finLe : heure de fin (en ms) quand le minuteur tourne, null quand il est en pause.
// Se baser sur l'heure de fin garde le bon temps même si le téléphone s'est mis en veille.
export type EtatMinuteur = { restant: number; finLe: number | null };
export type Partie = {
  ficheId: string;
  nombreEquipes: number;
  equipes: Equipe[];
  minuteur: EtatMinuteur;
};

export const ENFANTS_MAX = 100;
export const EQUIPES_MAX = 8;

export const nomsEquipes = [
  'Les Rouges',
  'Les Bleus',
  'Les Verts',
  'Les Jaunes',
  'Les Violets',
  'Les Orange',
  'Les Roses',
  'Les Gris',
];

// Un prénom par ligne ou séparé par une virgule ; les lignes vides sont ignorées.
export function lirePrenoms(texte: string) {
  return texte
    .split(/[\n,;]/)
    .map((prenom) => prenom.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, ENFANTS_MAX);
}

// Mélange de Fisher-Yates : chaque ordre a la même probabilité.
// Le hasard est un paramètre pour pouvoir le fixer dans les tests.
export function melanger<T>(liste: T[], hasard: () => number = Math.random): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Répartit le groupe au hasard, un enfant à la fois par équipe :
// les tailles ne diffèrent jamais de plus d'un enfant.
export function faireEquipes(
  groupe: Groupe,
  nombreEquipes: number,
  hasard: () => number = Math.random,
): Equipe[] {
  const enfants = groupe.prenoms.length
    ? groupe.prenoms
    : Array.from({ length: groupe.nombre }, (_, i) => `Enfant ${i + 1}`);
  const melanges = melanger(enfants, hasard);
  return Array.from({ length: nombreEquipes }, (_, equipe) => ({
    id: equipe,
    nom: nomsEquipes[equipe],
    membres: melanges.filter((_, position) => position % nombreEquipes === equipe),
    points: 0,
  }));
}

export function effectif(groupe: Groupe) {
  return groupe.prenoms.length || groupe.nombre;
}

// Classement avec ex æquo : 12, 8, 8, 3 donne les rangs 1, 2, 2, 4.
export function classement(equipes: Equipe[]) {
  return [...equipes]
    .sort((a, b) => b.points - a.points)
    .map((equipe) => ({
      ...equipe,
      rang: 1 + equipes.filter((autre) => autre.points > equipe.points).length,
    }));
}

// Secondes restantes à l'instant donné, jamais négatives.
export function secondesRestantes({ restant, finLe }: EtatMinuteur, maintenant: number) {
  return finLe === null ? restant : Math.max(0, Math.ceil((finLe - maintenant) / 1000));
}

// 75 → « 1:15 », 5400 → « 1:30:00 ».
export function horloge(secondes: number) {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  const s = String(secondes % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
