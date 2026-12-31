import {
  ajouterJours,
  aplatLibre,
  aplatsTypes,
  ecrireHeure,
  libelleJour,
  libelleType,
  libellesMoment,
  lundiDe,
  materielDeLaSemaine,
  momentsJournee,
  type Creneau,
} from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CalendarClock, Plus, X } from 'lucide-react-native';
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
import { Calendrier } from '@/components/calendrier';
import { MessageErreur } from '@/components/message-erreur';
import { couleurs, polices } from '@/constants/theme';
import { useAgenda } from '@/hooks/use-agenda';
import { appeler, ErreurApi } from '@/lib/api';
import { duree } from '@/lib/format';
import { jourDemande } from '@/lib/jour';
import { sortirPlanning } from '@/lib/planning-pdf';
import { useSession } from '@/session/session-context';

// L'agenda (RG-32, RG-34) : un jour à la fois, matin, après-midi et soirée.
export default function Agenda() {
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const parametres = useLocalSearchParams<{ jour?: string }>();
  const [jour, setJour] = useState(jourDemande(parametres.jour));
  const lundi = lundiDe(jour);
  const { donnees, erreur, recharger } = useAgenda(jour);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const creneaux = donnees?.creneaux ?? [];
  const deLaSemaine = creneaux.filter((c) => c.jour >= lundi && c.jour <= ajouterJours(lundi, 6));
  const materiel = materielDeLaSemaine(deLaSemaine);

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
        Mon agenda
      </Text>

      <View style={styles.feuille}>
        <Calendrier jour={jour} choisir={setJour} creneaux={creneaux} />

        <Text style={styles.titreJour} accessibilityRole="header">
          {libelleJour(jour)}
        </Text>
        {(erreur ?? erreurAction) && <MessageErreur message={(erreur ?? erreurAction)!} />}
        {!donnees && !erreur && <ActivityIndicator color={couleurs.corail} />}

        {donnees &&
          momentsJournee.map((moment) => (
            <View key={moment} style={styles.moment}>
              <View style={styles.enteteMoment}>
                <Text style={styles.titreMoment}>{libellesMoment[moment]}</Text>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/agenda/ajouter', params: { jour, moment } })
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
        {Platform.OS === 'web' && deLaSemaine.length > 0 && (
          <Bouton titre="Sortir la semaine en PDF" onPress={pdf} chargement={envoi} />
        )}
      </View>
    </ScrollView>
  );
}

function Activite({ creneau, retirer }: { creneau: Creneau; retirer: () => void }) {
  const { id, fiche, titre, jour, moment, heure } = creneau;
  const { fond, texte } = fiche ? aplatsTypes[fiche.type] : aplatLibre;
  const textes = (
    <>
      <Text style={[styles.nomActivite, { color: texte }]} numberOfLines={2}>
        {titre}
      </Text>
      {(heure || fiche) && (
        <Text style={[styles.infosActivite, { color: texte }]}>
          {[
            heure && ecrireHeure(heure),
            fiche && libelleType(fiche),
            fiche && duree(fiche.dureeMinutes),
          ]
            .filter(Boolean)
            .join(' · ')}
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
        onPress={() =>
          router.push({
            pathname: '/agenda/ajouter',
            params: { creneauId: id, titre, jour, moment, ...(heure && { heure }) },
          })
        }
        style={styles.retirer}
        accessibilityRole="button"
        accessibilityLabel={`Déplacer ${titre}`}
      >
        <CalendarClock size={21} color={texte} strokeWidth={2.25} />
      </Pressable>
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
  retirer: { width: 46, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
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
