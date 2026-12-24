import { Pressable, StyleSheet, Text } from 'react-native';
import { couleurs, polices, type Aplat } from '@/constants/theme';

// Bouton-filtre : foncé quand il est choisi, ou à la couleur donnée (celle d'un type d'activité).
export function Puce({
  libelle,
  choisie,
  onPress,
  aplat = { fond: couleurs.encre, texte: couleurs.surface },
}: {
  libelle: string;
  choisie: boolean;
  onPress: () => void;
  aplat?: Aplat;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.puce, choisie && { borderColor: aplat.fond, backgroundColor: aplat.fond }]}
      accessibilityRole="button"
      accessibilityState={{ selected: choisie }}
    >
      <Text style={[styles.texte, choisie && { color: aplat.texte }]}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  puce: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  texte: { fontFamily: polices.texteMoyen, fontSize: 14, color: couleurs.encre },
});
