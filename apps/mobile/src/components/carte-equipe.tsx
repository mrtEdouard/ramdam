import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';
import type { Equipe } from '@/lib/partie';

// Une couleur par équipe, dans l'ordre de nomsEquipes. Le nom est toujours écrit :
// la couleur n'est jamais la seule information (RGAA).
export const teintesEquipes = [
  '#C8321E',
  '#2B62A8',
  '#2E7D4F',
  '#D9A514',
  '#7A4A9E',
  '#D9731A',
  '#C9568C',
  '#6F6860',
];

type Props = {
  equipe: Equipe;
  marquer: (points: number) => void;
  renommer: (nom: string) => void;
};

// Une équipe : son nom modifiable, ses membres et son score.
export function CarteEquipe({ equipe, marquer, renommer }: Props) {
  return (
    <View style={[styles.carte, { borderLeftColor: teintesEquipes[equipe.id] }]}>
      <TextInput
        value={equipe.nom}
        onChangeText={renommer}
        maxLength={24}
        style={styles.nom}
        accessibilityLabel={`Nom de l’équipe ${equipe.id + 1}`}
      />
      <View style={styles.score}>
        <Text
          style={styles.points}
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${equipe.nom} : ${equipe.points} point${equipe.points > 1 ? 's' : ''}`}
        >
          {equipe.points}
        </Text>
        {[-1, 1, 5].map((valeur) => (
          <Pressable
            key={valeur}
            onPress={() => marquer(valeur)}
            style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
            accessibilityRole="button"
            accessibilityLabel={`${valeur > 0 ? 'Ajouter' : 'Retirer'} ${Math.abs(valeur)} à ${equipe.nom}`}
          >
            <Text style={styles.texteBouton}>{valeur > 0 ? `+${valeur}` : '−1'}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.membres}>
        {equipe.membres.length} enfant{equipe.membres.length > 1 ? 's' : ''} :{' '}
        {equipe.membres.join(', ')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    gap: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 8,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  nom: {
    minHeight: 32,
    padding: 0,
    fontFamily: polices.texteGras,
    fontSize: 18,
    color: couleurs.encre,
  },
  score: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  points: {
    flex: 1,
    fontFamily: polices.titre,
    fontSize: 40,
    lineHeight: 46,
    fontVariant: ['tabular-nums'],
    color: couleurs.encre,
  },
  bouton: {
    width: 52,
    height: 48,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fond,
  },
  appuye: { backgroundColor: couleurs.corailDoux },
  texteBouton: { fontFamily: polices.texteGras, fontSize: 17, color: couleurs.encre },
  membres: { fontFamily: polices.texte, fontSize: 15, lineHeight: 21, color: couleurs.encre2 },
});
