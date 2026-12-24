import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, Vibration, View } from 'react-native';
import { Bouton } from '@/components/bouton';
import { Puce } from '@/components/puce';
import { couleurs, polices } from '@/constants/theme';
import { horloge, secondesRestantes, type EtatMinuteur } from '@/lib/partie';

type Props = {
  etat: EtatMinuteur;
  changer: (etat: EtatMinuteur) => void;
  // Durée prévue par la fiche, proposée avec les durées courantes.
  dureeFiche: number;
};

const durees = [2, 5, 10, 15, 20];
const libelleDuree = (minutes: number) => `${minutes} min`;

export function Minuteur({ etat, changer, dureeFiche }: Props) {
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

  const choix = [...new Set([...durees, dureeFiche])].sort((a, b) => a - b);

  return (
    <View style={styles.bloc}>
      <View style={[styles.cadran, fini && styles.cadranFini]}>
        <Text
          style={[styles.temps, fini && styles.tempsFini]}
          accessibilityRole="timer"
          accessibilityLabel={`Temps restant : ${horloge(restant)}`}
        >
          {horloge(restant)}
        </Text>
        {fini && (
          <Text style={styles.message} accessibilityLiveRegion="assertive">
            C’est fini !
          </Text>
        )}
      </View>
      <View style={styles.boutons}>
        {!fini && (
          <View style={styles.bouton}>
            <Bouton titre={enMarche ? 'Pause' : 'Démarrer'} onPress={basculer} />
          </View>
        )}
        <View style={styles.bouton}>
          <Bouton titre="+ 1 min" variante="secondaire" onPress={ajouterUneMinute} />
        </View>
      </View>
      {!enMarche && (
        <View style={styles.choix}>
          {choix.map((minutes) => (
            <Puce
              key={minutes}
              libelle={libelleDuree(minutes)}
              choisie={restant === minutes * 60}
              onPress={() => changer({ restant: minutes * 60, finLe: null })}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 14 },
  cadran: {
    alignItems: 'center',
    paddingVertical: 22,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  cadranFini: { borderColor: couleurs.corail, backgroundColor: couleurs.corail },
  temps: {
    fontFamily: polices.titre,
    fontSize: 64,
    lineHeight: 72,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    color: couleurs.encre,
  },
  tempsFini: { color: couleurs.surface },
  message: { fontFamily: polices.texteGras, fontSize: 20, color: couleurs.surface },
  boutons: { flexDirection: 'row', gap: 10 },
  bouton: { flex: 1 },
  choix: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
