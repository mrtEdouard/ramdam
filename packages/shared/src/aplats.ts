import type { TypeFiche } from './fiches.js';

// Un aplat et la couleur de texte qui se lit dessus (contraste d'au moins 4,5:1, RGAA).
export type Aplat = { fond: string; texte: string };

// Une couleur par type d'activité : on reconnaît une veillée ou un grand jeu avant de lire.
// Le type est toujours écrit aussi : la couleur n'est jamais la seule information.
// Partagé avec l'API, qui dessine le planning en PDF.
export const aplatsTypes: Record<TypeFiche, Aplat> = {
  JEU: { fond: '#FFC629', texte: '#1C1A33' },
  GRAND_JEU: { fond: '#1E7A45', texte: '#FFFFFF' },
  VEILLEE: { fond: '#1C1A33', texte: '#FFFFFF' },
  MANUEL: { fond: '#F49AC1', texte: '#1C1A33' },
  SPORTIF: { fond: '#1F55B5', texte: '#FFFFFF' },
  AUTRE: { fond: '#F58A2C', texte: '#1C1A33' },
};

// Une activité écrite librement dans « Ma semaine ».
export const aplatLibre: Aplat = { fond: '#C9C8D4', texte: '#1C1A33' };
