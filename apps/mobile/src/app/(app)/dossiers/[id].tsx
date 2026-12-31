import { dossierSchema, libelleType, type Dossier, type FicheResume } from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/bouton';
import { nombreDeFiches } from '@/components/carte-dossier';
import { CaseACocher } from '@/components/case-a-cocher';
import { ChampTexte } from '@/components/champ-texte';
import { LigneFiche } from '@/components/ligne-fiche';
import { MessageErreur } from '@/components/message-erreur';
import { aplatDossier, couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { confirmer } from '@/lib/confirmer';
import { useSession } from '@/session/session-context';

// Un dossier de la galerie (RG-35) : ses fiches, ou toute la galerie à cocher pour le remplir.
export default function DetailDossier() {
  const { id, choisir } = useLocalSearchParams<{ id: string; choisir?: string }>();
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const dossiers = useRequete<Dossier[]>('/dossiers');
  const miennes = useRequete<FicheResume[]>('/fiches/miennes');
  const gardees = useRequete<FicheResume[]>('/fiches/gardees');
  const [mode, setMode] = useState<'lire' | 'choisir' | 'renommer'>(choisir ? 'choisir' : 'lire');
  const [nom, setNom] = useState('');
  const [erreurNom, setErreurNom] = useState<string | undefined>();
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const dossier = dossiers.donnees?.find((d) => d.id === id);
  const charge = dossiers.donnees && miennes.donnees && gardees.donnees;
  const galerie = [...(miennes.donnees ?? []), ...(gardees.donnees ?? [])];
  const fiches = (dossier?.ficheIds ?? []).flatMap((f) => galerie.find((g) => g.id === f) ?? []);
  const { fond, texte } = aplatDossier(id);
  const erreur = dossiers.erreur ?? miennes.erreur ?? gardees.erreur ?? erreurAction;

  const retour = () => (router.canGoBack() ? router.back() : router.replace('/galerie'));

  async function basculer(ficheId: string, ranger: boolean) {
    setErreurAction(null);
    try {
      await appeler(ranger ? 'PUT' : 'DELETE', `/dossiers/${id}/fiches/${ficheId}`, session!.jeton);
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de ranger la fiche.');
    }
    await dossiers.recharger();
  }

  async function renommer() {
    const resultat = dossierSchema.safeParse({ nom });
    if (!resultat.success) {
      setErreurNom(resultat.error.issues[0].message);
      return;
    }
    setEnvoi(true);
    try {
      await appeler('PATCH', `/dossiers/${id}`, session!.jeton, resultat.data);
      await dossiers.recharger();
      setMode('lire');
    } catch (e) {
      setErreurNom(e instanceof ErreurApi ? e.message : 'Impossible de renommer le dossier.');
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer() {
    const ok = await confirmer(
      'Supprimer ce dossier ?',
      'Tes fiches restent dans ta galerie.',
      'Supprimer',
    );
    if (!ok) {
      return;
    }
    try {
      await appeler('DELETE', `/dossiers/${id}`, session!.jeton);
      retour();
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de supprimer le dossier.');
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: fond }}
      contentContainerStyle={[styles.page, { paddingTop: top + 12 }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={retour}
        style={styles.retour}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <ArrowLeft size={28} color={texte} strokeWidth={2.5} />
      </Pressable>
      <Text style={[styles.titre, { color: texte }]} accessibilityRole="header">
        {dossier?.nom ?? (charge ? 'Dossier introuvable' : ' ')}
      </Text>
      <Text style={[styles.nombre, { color: texte }]}>
        {dossier ? nombreDeFiches(fiches.length) : ' '}
      </Text>

      <View style={styles.feuille}>
        {erreur && <MessageErreur message={erreur} />}
        {!charge && !erreur && <ActivityIndicator color={couleurs.corail} />}

        {charge && dossier && mode === 'lire' && (
          <>
            {fiches.map((fiche) => (
              <LigneFiche key={fiche.id} fiche={fiche} avecStatut />
            ))}
            {fiches.length === 0 && (
              <Text style={styles.texte}>Ce dossier est vide. Choisis les fiches à y ranger.</Text>
            )}
            <Bouton titre="Choisir les fiches" onPress={() => setMode('choisir')} />
            <Bouton
              titre="Renommer"
              variante="secondaire"
              onPress={() => {
                setNom(dossier.nom);
                setErreurNom(undefined);
                setMode('renommer');
              }}
            />
            <Bouton titre="Supprimer le dossier" variante="danger" onPress={supprimer} />
          </>
        )}

        {charge && dossier && mode === 'choisir' && (
          <>
            {galerie.length === 0 && (
              <Text style={styles.texte}>
                Ta galerie est vide. Écris une fiche, ou ajoute celles des autres animateurs.
              </Text>
            )}
            {galerie.map((fiche) => {
              const cochee = dossier.ficheIds.includes(fiche.id);
              return (
                <CaseACocher
                  key={fiche.id}
                  cochee={cochee}
                  onChange={(ranger) => basculer(fiche.id, ranger)}
                >
                  <Text style={styles.nomFiche}>{fiche.titre}</Text>
                  <Text style={styles.texte}>{libelleType(fiche)}</Text>
                </CaseACocher>
              );
            })}
            <Bouton titre="Terminé" onPress={() => setMode('lire')} />
          </>
        )}

        {dossier && mode === 'renommer' && (
          <>
            <ChampTexte
              libelle="Nom du dossier"
              value={nom}
              onChangeText={(saisie) => {
                setNom(saisie);
                setErreurNom(undefined);
              }}
              maxLength={40}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={renommer}
              erreur={erreurNom}
            />
            <Bouton titre="Enregistrer" onPress={renommer} chargement={envoi} />
            <Bouton titre="Annuler" variante="secondaire" onPress={() => setMode('lire')} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, width: '100%', maxWidth: 720, alignSelf: 'center' },
  retour: { width: 44, height: 44, marginLeft: 20, justifyContent: 'center' },
  titre: { paddingHorizontal: 20, fontFamily: polices.titre, fontSize: 40, lineHeight: 46 },
  nombre: { paddingHorizontal: 20, fontFamily: polices.texteMoyen, fontSize: 16, lineHeight: 22 },
  feuille: {
    flexGrow: 1,
    gap: 14,
    marginTop: 18,
    padding: 20,
    paddingTop: 26,
    paddingBottom: 32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: couleurs.fond,
  },
  texte: { fontFamily: polices.texte, fontSize: 15, lineHeight: 22, color: couleurs.encre2 },
  nomFiche: { fontFamily: polices.texteGras, fontSize: 17, lineHeight: 23, color: couleurs.encre },
});
