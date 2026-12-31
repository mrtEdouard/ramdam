import { ajouterJours, libelleSemaine } from '@ramdam/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';

// « Du 4 au 10 janvier 2027 », avec une flèche de chaque côté pour changer de semaine.
export function ChoixSemaine({
  lundi,
  changer,
}: {
  lundi: string;
  changer: (decalage: number) => void;
}) {
  return (
    <View style={styles.ligne}>
      <Pressable
        onPress={() => changer(-7)}
        style={styles.fleche}
        accessibilityRole="button"
        accessibilityLabel={`Semaine d’avant : ${libelleSemaine(ajouterJours(lundi, -7))}`}
      >
        <ChevronLeft size={24} color={couleurs.encre} strokeWidth={2.5} />
      </Pressable>
      <Text style={styles.libelle} accessibilityLiveRegion="polite">
        {libelleSemaine(lundi)}
      </Text>
      <Pressable
        onPress={() => changer(7)}
        style={styles.fleche}
        accessibilityRole="button"
        accessibilityLabel={`Semaine d’après : ${libelleSemaine(ajouterJours(lundi, 7))}`}
      >
        <ChevronRight size={24} color={couleurs.encre} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center' },
  fleche: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  libelle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: polices.texteGras,
    fontSize: 16,
    lineHeight: 22,
    color: couleurs.encre,
  },
});
