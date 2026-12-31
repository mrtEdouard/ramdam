import {
  aplatLibre,
  aplatsTypes,
  joursDeLaSemaine,
  libelleJour,
  nomsJours,
  numeroDuJour,
  type Creneau,
} from '@ramdam/shared';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';
import { jourLocal } from '@/lib/jour';

type Props = {
  lundi: string;
  creneaux?: Creneau[];
  choisi?: string;
  choisir: (jour: string) => void;
  // Dans le calendrier du mois : des cases plus basses, sans l'initiale du jour,
  // et les jours des mois voisins en gris.
  mois?: string;
};

// Les sept jours côte à côte. Sous chaque jour, un trait par activité, à la couleur de son type.
export function JoursSemaine({ lundi, creneaux = [], choisi, choisir, mois }: Props) {
  const aujourdhui = jourLocal();
  return (
    <View style={styles.jours}>
      {joursDeLaSemaine(lundi).map((jour, rang) => {
        const activites = creneaux.filter((creneau) => creneau.jour === jour);
        const actif = jour === choisi;
        return (
          <Pressable
            key={jour}
            onPress={() => choisir(jour)}
            style={[
              styles.jour,
              mois !== undefined && styles.jourDuMois,
              jour === aujourdhui && styles.aujourdhui,
              actif && styles.jourChoisi,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: actif }}
            accessibilityLabel={[
              libelleJour(jour),
              jour === aujourdhui && 'aujourd’hui',
              activites.length > 0 &&
                `${activites.length} activité${activites.length > 1 ? 's' : ''}`,
            ]
              .filter(Boolean)
              .join(', ')}
          >
            {mois === undefined && (
              <Text style={[styles.lettre, actif && styles.texteChoisi]}>{nomsJours[rang][0]}</Text>
            )}
            <Text
              style={[
                styles.numero,
                mois !== undefined && !jour.startsWith(mois) && styles.horsMois,
                actif && styles.texteChoisi,
              ]}
            >
              {numeroDuJour(jour)}
            </Text>
            <View style={styles.traits}>
              {activites.slice(0, mois === undefined ? 4 : 3).map(({ id, fiche }) => (
                <View
                  key={id}
                  style={[
                    styles.trait,
                    { backgroundColor: (fiche ? aplatsTypes[fiche.type] : aplatLibre).fond },
                    // Une veillée est encre, comme le jour choisi : le trait garde un bord blanc.
                    actif && styles.traitChoisi,
                  ]}
                />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  jours: { flexDirection: 'row', gap: 4 },
  jour: {
    flex: 1,
    alignItems: 'center',
    minHeight: 92,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  jourDuMois: { minHeight: 60, paddingVertical: 4 },
  horsMois: { color: couleurs.encre3 },
  aujourdhui: { borderColor: couleurs.encre },
  jourChoisi: { backgroundColor: couleurs.encre, borderColor: couleurs.encre },
  lettre: { fontFamily: polices.texteMoyen, fontSize: 13, lineHeight: 17, color: couleurs.encre },
  numero: { fontFamily: polices.titre, fontSize: 20, lineHeight: 25, color: couleurs.encre },
  texteChoisi: { color: couleurs.surface },
  traits: { gap: 3, marginTop: 4 },
  trait: { width: 24, height: 5, borderRadius: 3 },
  traitChoisi: { height: 6, borderWidth: 1, borderColor: couleurs.surface },
});
