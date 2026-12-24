import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';
import { horloge, secondesRestantes, type EtatMinuteur } from '@/lib/partie';

type Props = {
  etat: EtatMinuteur;
  changer: (etat: EtatMinuteur) => void;
};

// Le rond central du terrain : un appui lance ou arrête le temps.
export function Minuteur({ etat, changer }: Props) {
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const enMarche = etat.finLe !== null;
  // « maintenant » peut dater d'avant le départ : le temps restant ne dépasse jamais celui de départ.
  const restant = Math.min(secondesRestantes(etat, maintenant), etat.restant);
  const fini = restant === 0;

  // L'heure est relue 4 fois par seconde, seulement quand le minuteur tourne.
  useEffect(() => {
    if (!enMarche) {
      return;
    }
    const horlogeur = setInterval(() => setMaintenant(Date.now()), 250);
    return () => clearInterval(horlogeur);
  }, [enMarche]);

  // À zéro : le minuteur s'arrête et le téléphone vibre, une seule fois.
  const changerActuel = useRef(changer);
  useEffect(() => {
    changerActuel.current = changer;
  }, [changer]);
  useEffect(() => {
    if (enMarche && fini) {
      Vibration.vibrate([0, 500, 200, 500]);
      changerActuel.current({ restant: 0, finLe: null });
    }
  }, [enMarche, fini]);

  function basculer() {
    changer(enMarche ? { restant, finLe: null } : { restant, finLe: Date.now() + restant * 1000 });
  }

  function ajouterUneMinute() {
    const total = restant + 60;
    changer({ restant: total, finLe: enMarche ? Date.now() + total * 1000 : null });
  }

  const temps = horloge(restant);
  return (
    <View style={[styles.rond, fini && styles.rondFini]}>
      <Pressable
        onPress={basculer}
        disabled={fini}
        style={styles.cadran}
        accessibilityRole="button"
        accessibilityLabel={`${temps} restantes. ${enMarche ? 'Pause' : 'Démarrer'}`}
      >
        <Text style={[styles.temps, temps.length > 5 && styles.tempsLong, fini && styles.clair]}>
          {temps}
        </Text>
        <Text
          style={[styles.action, fini && styles.clair]}
          accessibilityLiveRegion={fini ? 'assertive' : 'none'}
        >
          {fini ? 'C’est fini !' : enMarche ? 'Pause' : 'Démarrer'}
        </Text>
      </Pressable>
      <Pressable
        onPress={ajouterUneMinute}
        style={styles.plus}
        accessibilityRole="button"
        accessibilityLabel="Ajouter une minute"
      >
        <Text style={[styles.textePlus, fini && styles.clair]}>+ 1 min</Text>
      </Pressable>
    </View>
  );
}

export const TAILLE_ROND = 176;

const styles = StyleSheet.create({
  rond: {
    width: TAILLE_ROND,
    height: TAILLE_ROND,
    borderRadius: TAILLE_ROND / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.surface,
  },
  rondFini: { backgroundColor: couleurs.encre },
  cadran: { alignItems: 'center', paddingTop: 22, paddingHorizontal: 12 },
  temps: {
    fontFamily: polices.titre,
    fontSize: 53,
    lineHeight: 60,
    fontVariant: ['tabular-nums'],
    color: couleurs.encre,
  },
  tempsLong: { fontSize: 38, lineHeight: 44 },
  action: { fontFamily: polices.texteGras, fontSize: 16, color: couleurs.encre },
  clair: { color: couleurs.surface },
  plus: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  textePlus: { fontFamily: polices.texteMoyen, fontSize: 14, color: couleurs.encre2 },
});
