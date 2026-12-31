import type { Dossier } from '@ramdam/shared';
import { Link } from 'expo-router';
import { FolderPlus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatDossier, couleurs, polices } from '@/constants/theme';

export const nombreDeFiches = (nombre: number) =>
  nombre === 0 ? 'Vide' : `${nombre} fiche${nombre > 1 ? 's' : ''}`;

// Un dossier de la galerie, dessiné comme une chemise en carton avec son onglet.
export function CarteDossier({ dossier }: { dossier: Dossier }) {
  const { fond, texte } = aplatDossier(dossier.id);
  const contenu = nombreDeFiches(dossier.ficheIds.length);
  return (
    <Link href={{ pathname: '/dossiers/[id]', params: { id: dossier.id } }} asChild>
      <Pressable
        style={styles.dossier}
        accessibilityRole="button"
        accessibilityLabel={`Dossier ${dossier.nom}, ${contenu}`}
      >
        <View style={[styles.onglet, { backgroundColor: fond }]} />
        <View style={[styles.corps, { backgroundColor: fond }]}>
          <Text style={[styles.nom, { color: texte }]} numberOfLines={2}>
            {dossier.nom}
          </Text>
          <Text style={[styles.nombre, { color: texte }]}>{contenu}</Text>
        </View>
      </Pressable>
    </Link>
  );
}

export function NouveauDossier() {
  return (
    <Link href="/dossiers/nouveau" asChild>
      <Pressable style={styles.dossier} accessibilityRole="button">
        <View style={[styles.onglet, styles.ongletVide]} />
        <View style={[styles.corps, styles.corpsVide]}>
          <FolderPlus size={24} color={couleurs.encre} strokeWidth={2.25} />
          <Text style={styles.nouveau}>Nouveau dossier</Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  // Deux par ligne sur un téléphone.
  dossier: { flexBasis: '46%', flexGrow: 1, maxWidth: '48.5%' },
  onglet: {
    width: '42%',
    height: 14,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  corps: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 92,
    padding: 14,
    borderRadius: 18,
    borderTopLeftRadius: 0,
  },
  nom: { fontFamily: polices.titre, fontSize: 20, lineHeight: 24 },
  nombre: { fontFamily: polices.texteMoyen, fontSize: 14 },
  ongletVide: { backgroundColor: '#ECEBF1' },
  corpsVide: { backgroundColor: '#ECEBF1' },
  nouveau: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.encre },
});
