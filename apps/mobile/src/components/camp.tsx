import { Minus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { TAILLE_ROND } from '@/components/minuteur';
import { aplatsEquipes, polices } from '@/constants/theme';
import type { Equipe } from '@/lib/partie';

type Props = {
  equipe: Equipe;
  // À deux équipes, chaque camp occupe la moitié de l'écran ; au-delà, les camps se partagent la grille.
  grand: boolean;
  marquer: (points: number) => void;
  renommer: (nom: string) => void;
};

// Le camp d'une équipe : un aplat de sa couleur. Toucher le score ajoute un point,
// sans viser un petit bouton, même en courant et en plein soleil.
export function Camp({ equipe, grand, marquer, renommer }: Props) {
  const { fond, texte } = aplatsEquipes[equipe.id];
  const couleur = { color: texte };
  return (
    <View style={[styles.camp, grand ? styles.moitie : styles.quart, { backgroundColor: fond }]}>
      <TextInput
        value={equipe.nom}
        onChangeText={renommer}
        maxLength={24}
        style={[styles.nom, couleur]}
        accessibilityLabel={`Nom de l’équipe ${equipe.id + 1}`}
      />
      <Pressable
        onPress={() => marquer(1)}
        style={({ pressed }) => [styles.zone, pressed && styles.appuye]}
        accessibilityRole="button"
        accessibilityLabel={`Ajouter 1 à ${equipe.nom}, ${equipe.points} point${equipe.points > 1 ? 's' : ''}`}
      >
        <Text style={[styles.points, grand && styles.pointsGrands, couleur]}>{equipe.points}</Text>
      </Pressable>
      <View style={[styles.bas, grand && equipe.id === 0 && styles.sousLeRond]}>
        <Pressable
          onPress={() => marquer(-1)}
          style={[styles.moins, { borderColor: texte }]}
          accessibilityRole="button"
          accessibilityLabel={`Retirer 1 à ${equipe.nom}`}
        >
          <Minus size={22} color={texte} strokeWidth={3} />
        </Pressable>
        <Text style={[styles.membres, couleur]} numberOfLines={grand ? 3 : 2}>
          {equipe.membres.join(', ')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  camp: { padding: 16, paddingTop: 12 },
  moitie: { flex: 1 },
  quart: { flexGrow: 1, flexBasis: '48%', minHeight: 190 },
  nom: {
    minHeight: 36,
    padding: 0,
    fontFamily: polices.titre,
    fontSize: 22,
    lineHeight: 25,
    outlineWidth: 0,
  },
  zone: { flex: 1, minHeight: 80, justifyContent: 'center' },
  appuye: { opacity: 0.7 },
  points: {
    fontFamily: polices.titre,
    fontSize: 71,
    lineHeight: 81,
    fontVariant: ['tabular-nums'],
  },
  pointsGrands: { fontSize: 130, lineHeight: 142 },
  bas: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  // Le minuteur, posé sur la ligne médiane, couvre le bas à droite du premier camp.
  sousLeRond: { paddingRight: TAILLE_ROND + 8 },
  membres: { flex: 1, fontFamily: polices.texteMoyen, fontSize: 15, lineHeight: 20 },
  moins: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
