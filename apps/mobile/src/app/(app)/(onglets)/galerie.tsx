import type { Dossier, FicheResume } from '@ramdam/shared';
import { Link } from 'expo-router';
import { Bookmark, Plus, Search } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CarteDossier, NouveauDossier } from '@/components/carte-dossier';
import { ChampTexte } from '@/components/champ-texte';
import { LigneFiche } from '@/components/ligne-fiche';
import { MessageErreur } from '@/components/message-erreur';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { chercherDansGalerie } from '@/lib/galerie';

// La galerie : les fiches de la personne (brouillons compris), puis celles des autres qu'elle y a ajoutées.
// Une fiche gardée est un simple lien : on voit toujours la dernière version écrite par son auteur.
export default function Galerie() {
  const { donnees: fiches, erreur, chargement } = useRequete<FicheResume[]>('/fiches/miennes');
  const gardees = useRequete<FicheResume[]>('/fiches/gardees');
  const dossiers = useRequete<Dossier[]>('/dossiers');
  const [saisie, setSaisie] = useState('');
  const cherche = saisie.trim() !== '';
  const resultats = cherche
    ? chercherDansGalerie(
        [...(fiches ?? []), ...(gardees.donnees ?? [])],
        dossiers.donnees ?? [],
        saisie,
      )
    : [];

  return (
    <SafeAreaView style={styles.ecran} edges={['top']}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.titre} accessibilityRole="header">
          Ma galerie
        </Text>

        <ChampTexte
          libelle="Chercher dans ma galerie"
          icone={Search}
          placeholder="Un titre, du matériel, 8 ans…"
          value={saisie}
          onChangeText={setSaisie}
          autoCorrect={false}
        />

        {cherche ? (
          <>
            <Text style={styles.vide} accessibilityLiveRegion="polite">
              {resultats.length === 0
                ? 'Aucune fiche de ta galerie ne correspond.'
                : `${resultats.length} fiche${resultats.length > 1 ? 's' : ''}`}
            </Text>
            {resultats.map((fiche) => (
              <LigneFiche key={fiche.id} fiche={fiche} avecStatut />
            ))}
          </>
        ) : (
          <>
            <Text style={[styles.titreSection, styles.espace]} accessibilityRole="header">
              Mes dossiers
            </Text>
            {dossiers.erreur && <MessageErreur message={dossiers.erreur} />}
            <View style={styles.dossiers}>
              {dossiers.donnees?.map((dossier) => (
                <CarteDossier key={dossier.id} dossier={dossier} />
              ))}
              <NouveauDossier />
            </View>

            <View style={[styles.enteteSection, styles.espace]}>
              <Text style={styles.titreSection} accessibilityRole="header">
                Mes fiches
              </Text>
              <Link href="/fiches/nouvelle" asChild>
                <Pressable
                  style={styles.nouvelle}
                  accessibilityRole="button"
                  accessibilityLabel="Créer une fiche"
                >
                  <Plus size={18} color={couleurs.surface} strokeWidth={2.5} />
                  <Text style={styles.texteNouvelle}>Nouvelle</Text>
                </Pressable>
              </Link>
            </View>

            {erreur && <MessageErreur message={erreur} />}
            {chargement && !fiches && <ActivityIndicator color={couleurs.corail} />}
            {fiches?.length === 0 && (
              <Text style={styles.vide}>
                Tu n’as pas encore écrit de fiche. Partage ta meilleure activité !
              </Text>
            )}
            {fiches?.map((fiche) => (
              <LigneFiche key={fiche.id} fiche={fiche} avecStatut />
            ))}

            <Text style={[styles.titreSection, styles.espace]} accessibilityRole="header">
              Fiches ajoutées
            </Text>
            {gardees.erreur && <MessageErreur message={gardees.erreur} />}
            {gardees.donnees?.length === 0 && (
              <View style={styles.bientot}>
                <Bookmark size={22} color={couleurs.encre2} />
                <Text style={styles.texteBientot}>
                  Ajoute les fiches des autres animateurs avec « Ajouter à ma galerie » : elles
                  arrivent ici.
                </Text>
              </View>
            )}
            {gardees.donnees?.map((fiche) => (
              <LigneFiche key={fiche.id} fiche={fiche} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  page: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    gap: 12,
    padding: 20,
    paddingBottom: 40,
  },
  titre: {
    fontFamily: polices.titre,
    fontSize: 38,
    lineHeight: 43,
    color: couleurs.encre,
    marginBottom: 6,
  },
  enteteSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titreSection: {
    fontFamily: polices.titre,
    fontSize: 20,
    lineHeight: 23,
    color: couleurs.encre,
  },
  espace: { marginTop: 16 },
  dossiers: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  nouvelle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: couleurs.encre,
  },
  texteNouvelle: { fontFamily: polices.texteGras, fontSize: 14, color: couleurs.surface },
  vide: { fontFamily: polices.texte, fontSize: 15, color: couleurs.encre2 },
  bientot: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  texteBientot: { flex: 1, fontFamily: polices.texte, fontSize: 14, color: couleurs.encre2 },
});
