import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';

// « Du 4 au 10 janvier 2027 » ou « Janvier 2027 », avec une flèche de chaque côté.
export function ChoixPeriode({
  libelle,
  changer,
}: {
  libelle: string;
  changer: (sens: 1 | -1) => void;
}) {
  return (
    <View style={styles.ligne}>
      <Pressable
        onPress={() => changer(-1)}
        style={styles.fleche}
        accessibilityRole="button"
        accessibilityLabel="Avant"
      >
        <ChevronLeft size={24} color={couleurs.encre} strokeWidth={2.5} />
      </Pressable>
      <Text style={styles.libelle} accessibilityLiveRegion="polite">
        {libelle}
      </Text>
      <Pressable
        onPress={() => changer(1)}
        style={styles.fleche}
        accessibilityRole="button"
        accessibilityLabel="Après"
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
