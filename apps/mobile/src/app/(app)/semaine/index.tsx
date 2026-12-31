import {
  ajouterJours,
  aplatLibre,
  aplatsTypes,
  libelleType,
  libellesMoment,
  lundiDe,
  materielDeLaSemaine,
  momentsJournee,
  nomsJours,
  numeroDuJour,
  rangDuJour,
  type Creneau,
  type Semaine,
} from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/bouton';
import { ChoixSemaine } from '@/components/choix-semaine';
import { JoursSemaine } from '@/components/jours-semaine';
import { MessageErreur } from '@/components/message-erreur';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { duree } from '@/lib/format';
import { jourDemande } from '@/lib/jour';
import { sortirPlanning } from '@/lib/planning-pdf';
import { useSession } from '@/session/session-context';

// « Ma semaine » (RG-32) : un jour à la fois, matin, après-midi et soirée.
export default function MaSemaine() {
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const parametres = useLocalSearchParams<{ jour?: string }>();
  const [jour, setJour] = useState(jourDemande(parametres.jour));
  const lundi = lundiDe(jour);
  const { donnees, erreur, recharger } = useRequete<Semaine>(`/semaine?jour=${lundi}`);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  // Pendant qu'une autre semaine se charge, on ne montre pas celle d'avant.
  const semaine = donnees?.lundi === lundi ? donnees : null;
  const creneaux = semaine?.creneaux ?? [];
  const materiel = materielDeLaSemaine(creneaux);

  async function retirer(creneau: Creneau) {
    setErreurAction(null);
    try {
      await appeler('DELETE', `/semaine/creneaux/${creneau.id}`, session!.jeton);
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de retirer l’activité.');
    }
    await recharger();
  }

  async function pdf() {
    setEnvoi(true);
    setErreurAction(null);
    try {
      await sortirPlanning(lundi, session!.jeton);
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de créer le PDF.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={[styles.page, { paddingTop: top + 12 }]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={styles.retour}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <ArrowLeft size={28} color={couleurs.encre} strokeWidth={2.5} />
      </Pressable>
      <Text style={styles.titre} accessibilityRole="header">
        Ma semaine
      </Text>

      <View style={styles.feuille}>
        <ChoixSemaine lundi={lundi} changer={(decalage) => setJour(ajouterJours(jour, decalage))} />
        <JoursSemaine lundi={lundi} creneaux={creneaux} choisi={jour} choisir={setJour} />

        <Text style={styles.titreJour} accessibilityRole="header">
          {nomsJours[rangDuJour(jour)]} {numeroDuJour(jour)}
        </Text>
        {(erreur ?? erreurAction) && <MessageErreur message={(erreur ?? erreurAction)!} />}
        {!semaine && !erreur && <ActivityIndicator color={couleurs.corail} />}

        {semaine &&
          momentsJournee.map((moment) => (
            <View key={moment} style={styles.moment}>
              <View style={styles.enteteMoment}>
                <Text style={styles.titreMoment}>{libellesMoment[moment]}</Text>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/semaine/ajouter', params: { jour, moment } })
                  }
                  style={styles.ajouter}
                  accessibilityRole="button"
                  accessibilityLabel={`Ajouter une activité, ${libellesMoment[moment].toLowerCase()}`}
                >
                  <Plus size={22} color={couleurs.encre} strokeWidth={2.5} />
                </Pressable>
              </View>
              {creneaux
                .filter((creneau) => creneau.jour === jour && creneau.moment === moment)
                .map((creneau) => (
                  <Activite key={creneau.id} creneau={creneau} retirer={() => retirer(creneau)} />
                ))}
            </View>
          ))}

        {materiel.length > 0 && (
          <View style={styles.materiel}>
            <Text style={styles.titreMateriel} accessibilityRole="header">
              À préparer cette semaine
            </Text>
            <Text style={styles.texteMateriel}>{materiel.join(', ')}</Text>
          </View>
        )}
        {/* Le PDF passe par le navigateur : l'app est utilisée depuis le site. */}
        {Platform.OS === 'web' && creneaux.length > 0 && (
          <Bouton titre="Sortir le planning en PDF" onPress={pdf} chargement={envoi} />
        )}
      </View>
    </ScrollView>
  );
}

function Activite({ creneau, retirer }: { creneau: Creneau; retirer: () => void }) {
  const { fiche, titre } = creneau;
  const { fond, texte } = fiche ? aplatsTypes[fiche.type] : aplatLibre;
  const textes = (
    <>
      <Text style={[styles.nomActivite, { color: texte }]} numberOfLines={2}>
        {titre}
      </Text>
      {fiche && (
        <Text style={[styles.infosActivite, { color: texte }]}>
          {libelleType(fiche)} · {duree(fiche.dureeMinutes)}
        </Text>
      )}
    </>
  );
  return (
    <View style={[styles.activite, { backgroundColor: fond }]}>
      {fiche ? (
        <Pressable
          style={styles.textesActivite}
          onPress={() => router.push({ pathname: '/fiches/[id]', params: { id: fiche.id } })}
          accessibilityRole="link"
        >
          {textes}
        </Pressable>
      ) : (
        <View style={styles.textesActivite}>{textes}</View>
      )}
      <Pressable
        onPress={retirer}
        style={styles.retirer}
        accessibilityRole="button"
        accessibilityLabel={`Retirer ${titre}`}
      >
        <X size={20} color={texte} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.jaune },
  page: { flexGrow: 1, width: '100%', maxWidth: 720, alignSelf: 'center' },
  retour: { width: 44, height: 44, marginLeft: 20, justifyContent: 'center' },
  titre: {
    paddingHorizontal: 20,
    fontFamily: polices.titre,
    fontSize: 40,
    lineHeight: 46,
    color: couleurs.encre,
  },
  feuille: {
    flexGrow: 1,
    gap: 16,
    marginTop: 18,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: couleurs.fond,
  },
  titreJour: {
    marginTop: 6,
    fontFamily: polices.titre,
    fontSize: 29,
    lineHeight: 33,
    color: couleurs.encre,
  },
  moment: { gap: 8 },
  enteteMoment: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titreMoment: { fontFamily: polices.titre, fontSize: 18, lineHeight: 22, color: couleurs.encre },
  ajouter: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: couleurs.jaune,
  },
  activite: { flexDirection: 'row', alignItems: 'center', borderRadius: 18 },
  textesActivite: { flex: 1, gap: 2, paddingVertical: 14, paddingLeft: 16 },
  nomActivite: { fontFamily: polices.titre, fontSize: 20, lineHeight: 24 },
  infosActivite: { fontFamily: polices.texteMoyen, fontSize: 14, lineHeight: 19 },
  retirer: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  materiel: { gap: 4, marginTop: 8 },
  titreMateriel: {
    fontFamily: polices.titre,
    fontSize: 18,
    lineHeight: 22,
    color: couleurs.encre,
  },
  texteMateriel: {
    fontFamily: polices.texte,
    fontSize: 16,
    lineHeight: 24,
    color: couleurs.encre,
  },
});
