import type { Aplat } from '@ramdam/shared';

// Charte graphique de Ramdam : le terrain de jeu. Fond blanc, aplats francs comme les chasubles
// et les lignes peintes au sol, titres écrits au feutre comme sur une affiche de colo.
export const couleurs = {
  corail: '#E0452A', // la couleur du logo ; réservée aux actions principales
  corailDoux: '#FFE3DB',
  jaune: '#FFC629', // bandeau d'accueil et niveau du profil ; texte encre dessus
  sapin: '#1E7A45',
  sapinDoux: '#D9F0E1',
  encre: '#1C1A33', // l'encre du logo
  encre2: '#55536B',
  encre3: '#7B798F',
  fond: '#FFFFFF',
  surface: '#FFFFFF',
  trait: '#D8D7E0',
  surEncre: '#C9C8D4', // texte secondaire posé sur l'encre
  erreur: '#C8321E',
  erreurDoux: '#FDECEA',
  // Vert assombri pour garder un contraste de 4,5:1 sur le fond (RGAA).
  succes: '#167A5F',
} as const;

export { aplatLibre, aplatsTypes, type Aplat } from '@ramdam/shared';

// Les chasubles, dans l'ordre de nomsEquipes (lib/partie.ts).
export const aplatsEquipes: Aplat[] = [
  { fond: '#C8321E', texte: '#FFFFFF' },
  { fond: '#1F55B5', texte: '#FFFFFF' },
  { fond: '#1E7A45', texte: '#FFFFFF' },
  { fond: '#FFC629', texte: '#1C1A33' },
  { fond: '#6B3FA0', texte: '#FFFFFF' },
  { fond: '#F58A2C', texte: '#1C1A33' },
  { fond: '#F49AC1', texte: '#1C1A33' },
  { fond: '#C9C8D4', texte: '#1C1A33' },
];

// Toujours la même chasuble pour un même pseudo : on reconnaît quelqu'un même sans photo.
export function aplatPseudo(pseudo: string): Aplat {
  const somme = [...pseudo].reduce((total, lettre) => total + lettre.charCodeAt(0), 0);
  return aplatsEquipes[somme % aplatsEquipes.length];
}

// Toujours la même couleur pour un même dossier de la galerie (ni violet ni gris).
const aplatsDossiers = [0, 1, 2, 3, 5, 6].map((rang) => aplatsEquipes[rang]);
export function aplatDossier(id: string): Aplat {
  const somme = [...id].reduce((total, lettre) => total + lettre.charCodeAt(0), 0);
  return aplatsDossiers[somme % aplatsDossiers.length];
}

// Noms des polices chargées dans app/_layout.tsx.
export const polices = {
  logo: 'BricolageGrotesque_800ExtraBold',
  titre: 'Grandstander_800ExtraBold',
  texte: 'DMSans_400Regular',
  texteMoyen: 'DMSans_500Medium',
  texteGras: 'DMSans_700Bold',
} as const;

// Coins arrondis : étiquettes, boutons et champs, cartes.
export const rayon = { s: 8, m: 14, l: 20 } as const;

export const espace = { xs: 4, s: 8, m: 16, l: 24, xl: 32 } as const;
