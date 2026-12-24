import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Groupe, Partie } from './partie';

// Le groupe (prénoms) sert d'une activité à l'autre ; la partie est celle en cours, une à la fois.
// Tout reste sur l'appareil, chiffré sur téléphone, comme la session (voir session/stockage-session.ts).
const CLE_GROUPE = 'ramdam.groupe';
const CLE_PARTIE = 'ramdam.partie';
const surLeWeb = Platform.OS === 'web';

async function lire<T>(cle: string): Promise<T | null> {
  try {
    const texte = surLeWeb ? localStorage.getItem(cle) : await SecureStore.getItemAsync(cle);
    return texte ? (JSON.parse(texte) as T) : null;
  } catch {
    // Donnée illisible : on repart d'une partie neuve plutôt que de bloquer l'écran.
    return null;
  }
}

// L'enregistrement est un confort : s'il échoue, la partie continue à l'écran.
async function ecrire(cle: string, valeur: unknown) {
  try {
    const texte = JSON.stringify(valeur);
    if (surLeWeb) {
      localStorage.setItem(cle, texte);
    } else {
      await SecureStore.setItemAsync(cle, texte);
    }
  } catch {}
}

async function effacer(cle: string) {
  try {
    if (surLeWeb) {
      localStorage.removeItem(cle);
    } else {
      await SecureStore.deleteItemAsync(cle);
    }
  } catch {}
}

export const lireGroupe = () => lire<Groupe>(CLE_GROUPE);
export const enregistrerGroupe = (groupe: Groupe) => ecrire(CLE_GROUPE, groupe);

export async function lirePartie(ficheId: string) {
  const partie = await lire<Partie>(CLE_PARTIE);
  return partie?.ficheId === ficheId ? partie : null;
}
export const enregistrerPartie = (partie: Partie) => ecrire(CLE_PARTIE, partie);
export const effacerPartie = () => effacer(CLE_PARTIE);

// À la déconnexion : les prénoms d'un groupe ne restent pas sur un appareil partagé.
export async function effacerJeu() {
  await Promise.all([effacer(CLE_GROUPE), effacer(CLE_PARTIE)]);
}
