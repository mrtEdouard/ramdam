import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';

// Sur l'accueil : l'entrée de « Trouve-moi une activité », avec trois cartes à piocher.
export function InviteTrouver() {
  return (
    <Link href="/trouver" asChild>
      <Pressable
        style={styles.bloc}
        accessibilityRole="button"
        accessibilityLabel="Trouve-moi une activité"
      >
        <View style={styles.textes}>
          <Text style={styles.titre}>Trouve-moi une activité</Text>
          <Text style={styles.texte}>L’âge, le lieu, le temps : je pioche pour toi.</Text>
        </View>
        <View style={styles.cartes} aria-hidden>
          <View style={[styles.carte, styles.gauche]} />
          <View style={[styles.carte, styles.milieu]} />
          <View style={[styles.carte, styles.droite]} />
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  bloc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    padding: 18,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: couleurs.jaune,
  },
  textes: { flex: 1, gap: 4 },
  titre: { fontFamily: polices.titre, fontSize: 24, lineHeight: 27, color: couleurs.encre },
  texte: { fontFamily: polices.texteMoyen, fontSize: 14, lineHeight: 20, color: couleurs.encre },
  cartes: { width: 92, height: 74 },
  carte: {
    position: 'absolute',
    top: 4,
    width: 46,
    height: 64,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: couleurs.surface,
  },
  gauche: {
    left: 4,
    backgroundColor: aplatsTypes.SPORTIF.fond,
    transform: [{ rotate: '-14deg' }],
  },
  milieu: { left: 23, backgroundColor: aplatsTypes.MANUEL.fond },
  droite: {
    left: 42,
    backgroundColor: aplatsTypes.GRAND_JEU.fond,
    transform: [{ rotate: '14deg' }],
  },
});
