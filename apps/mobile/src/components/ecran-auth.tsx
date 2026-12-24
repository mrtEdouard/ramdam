import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/logo';
import { MessageErreur } from '@/components/message-erreur';
import { LiensLegaux } from '@/components/page-legale';
import { couleurs, polices } from '@/constants/theme';
import { useSession } from '@/session/session-context';

type Props = {
  titre: string;
  intro: string;
  // Lien affiché sous le formulaire (« Déjà inscrit ? Se connecter »).
  pied: ReactNode;
  children: ReactNode;
};

// Mise en page des écrans de connexion et d'inscription : logo et grand titre
// sur un aplat jaune, puis le formulaire posé directement sur le fond.
export function EcranAuth({ titre, intro, pied, children }: Props) {
  const { avertissement } = useSession();
  return (
    <SafeAreaView style={styles.ecran}>
      <KeyboardAvoidingView
        style={styles.colonne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.defilement}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.bandeau}>
            <View style={styles.contenu}>
              <Logo />
              <Text style={styles.titre} accessibilityRole="header">
                {titre}
              </Text>
              <Text style={styles.intro}>{intro}</Text>
              {/* Déconnecté de force (compte supprimé, session expirée) : on dit pourquoi. */}
              {avertissement && <MessageErreur message={avertissement} />}
            </View>
          </View>
          <View style={styles.corps}>
            <View style={[styles.contenu, styles.espaces]}>
              <View style={styles.carte}>{children}</View>
              <View style={styles.pied}>{pied}</View>
              <LiensLegaux />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Le jaune remonte derrière la barre d'état du téléphone.
  ecran: { flex: 1, backgroundColor: couleurs.jaune },
  colonne: { flex: 1 },
  // L'écran défile seulement s'il est plus haut que la fenêtre.
  defilement: { flexGrow: 1 },
  bandeau: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24 },
  corps: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: couleurs.fond,
  },
  contenu: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 8 },
  espaces: { gap: 28 },
  titre: {
    marginTop: 40,
    fontFamily: polices.titre,
    fontSize: 53,
    lineHeight: 60,
    color: couleurs.encre,
  },
  intro: { fontFamily: polices.texteMoyen, fontSize: 16, lineHeight: 23, color: couleurs.encre },
  carte: { gap: 20 },
  pied: { alignItems: 'flex-start' },
});
