import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';
import { couleurs, polices } from '@/constants/theme';

type Props = {
  titre: string;
  description: string;
  icone: LucideIcon;
  choisie: boolean;
  onPress: () => void;
};

// Bouton radio en forme de carte : un seul choix possible dans le groupe.
export function CarteChoix({ titre, description, icone: Icone, choisie, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: choisie }}
      accessibilityLabel={`${titre}, ${description}`}
      style={[styles.carte, choisie && styles.choisie]}
    >
      <Icone size={22} color={choisie ? couleurs.surface : couleurs.encre} strokeWidth={1.75} />
      <Text style={[styles.titre, choisie && styles.texteChoisi]}>{titre}</Text>
      <Text style={[styles.description, choisie && styles.texteChoisi]}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flex: 1,
    gap: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.fond,
  },
  choisie: { borderColor: couleurs.encre, backgroundColor: couleurs.encre },
  texteChoisi: { color: couleurs.surface },
  titre: { marginTop: 8, fontFamily: polices.texteGras, fontSize: 16, color: couleurs.encre },
  description: { fontFamily: polices.texte, fontSize: 13, lineHeight: 18, color: couleurs.encre2 },
});
