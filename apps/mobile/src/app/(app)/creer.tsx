import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices, type Aplat } from '@/constants/theme';

// Choix proposé aux Directeurs quand ils appuient sur « + » : créer une fiche ou publier une offre.
export default function Creer() {
  return (
    <View style={styles.page}>
      <Choix
        aplat={aplatsTypes.JEU}
        titre="Créer une fiche"
        description="Partager une activité avec les autres animateurs"
        onPress={() => router.replace('/fiches/nouvelle')}
      />
      <Choix
        aplat={aplatsTypes.SPORTIF}
        titre="Publier une offre"
        description="Recruter des animateurs pour ta structure"
        onPress={() => router.replace('/offres/nouvelle')}
      />
    </View>
  );
}

type PropsChoix = {
  aplat: Aplat;
  titre: string;
  description: string;
  onPress: () => void;
};

function Choix({ aplat, titre, description, onPress }: PropsChoix) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.choix,
        { backgroundColor: aplat.fond },
        pressed && styles.appuye,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${titre}, ${description}`}
    >
      <Text style={[styles.titre, { color: aplat.texte }]}>{titre}</Text>
      <Text style={[styles.description, { color: aplat.texte }]}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: couleurs.fond },
  choix: { flex: 1, justifyContent: 'flex-end', gap: 4, padding: 20 },
  appuye: { opacity: 0.85 },
  titre: { fontFamily: polices.titre, fontSize: 38, lineHeight: 43 },
  description: { fontFamily: polices.texteMoyen, fontSize: 16, lineHeight: 22 },
});
