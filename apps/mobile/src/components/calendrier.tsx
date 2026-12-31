import {
  ajouterJours,
  ajouterMois,
  grilleDuMois,
  libelleMois,
  libelleSemaine,
  lundiDe,
  nomsJours,
  type Creneau,
} from '@ramdam/shared';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoixPeriode } from '@/components/choix-periode';
import { JoursSemaine } from '@/components/jours-semaine';
import { Puce } from '@/components/puce';
import { couleurs, polices } from '@/constants/theme';

type Props = { jour: string; choisir: (jour: string) => void; creneaux: Creneau[] };

// Le calendrier de l'agenda : une semaine, ou le mois entier pour planifier de loin.
export function Calendrier({ jour, choisir, creneaux }: Props) {
  const [vue, setVue] = useState<'semaine' | 'mois'>('semaine');
  const auMois = vue === 'mois';
  const lundis = grilleDuMois(jour).filter((_, rang) => rang % 7 === 0);

  return (
    <View style={styles.calendrier}>
      <View style={styles.vues}>
        <Puce libelle="Semaine" choisie={!auMois} onPress={() => setVue('semaine')} />
        <Puce libelle="Mois" choisie={auMois} onPress={() => setVue('mois')} />
      </View>
      <ChoixPeriode
        libelle={auMois ? libelleMois(jour) : libelleSemaine(lundiDe(jour))}
        changer={(sens) => choisir(auMois ? ajouterMois(jour, sens) : ajouterJours(jour, 7 * sens))}
      />
      {auMois ? (
        <View>
          {/* Chaque case dit déjà son jour en entier au lecteur d'écran. */}
          <View style={styles.lettres} aria-hidden>
            {nomsJours.map((nom) => (
              <Text key={nom} style={styles.lettre}>
                {nom[0]}
              </Text>
            ))}
          </View>
          {lundis.map((lundi) => (
            <JoursSemaine
              key={lundi}
              lundi={lundi}
              creneaux={creneaux}
              choisi={jour}
              choisir={choisir}
              mois={jour.slice(0, 7)}
            />
          ))}
        </View>
      ) : (
        <JoursSemaine lundi={lundiDe(jour)} creneaux={creneaux} choisi={jour} choisir={choisir} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  calendrier: { gap: 8 },
  vues: { flexDirection: 'row', gap: 8 },
  lettres: { flexDirection: 'row', gap: 4, paddingBottom: 4 },
  lettre: {
    flex: 1,
    textAlign: 'center',
    fontFamily: polices.texteMoyen,
    fontSize: 13,
    color: couleurs.encre,
  },
});
