import type { EtatAnimation, FicheDetail } from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/bouton';
import { CarteEquipe, teintesEquipes } from '@/components/carte-equipe';
import { ChampTexte } from '@/components/champ-texte';
import { MessageErreur } from '@/components/message-erreur';
import { Minuteur } from '@/components/minuteur';
import { PasAPas } from '@/components/pas-a-pas';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { confirmer } from '@/lib/confirmer';
import {
  classement,
  effectif,
  ENFANTS_MAX,
  EQUIPES_MAX,
  faireEquipes,
  lirePrenoms,
  type Equipe,
  type Groupe,
  type Partie,
} from '@/lib/partie';
import {
  effacerPartie,
  enregistrerGroupe,
  enregistrerPartie,
  lireGroupe,
  lirePartie,
} from '@/lib/stockage-partie';
import { useSession } from '@/session/session-context';

type Depart = { groupe: Groupe; partie: Partie };

// « Lancer l'activité » : on charge la fiche et la partie gardée sur l'appareil, puis on joue.
export default function LancerActivite() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees: fiche, erreur } = useRequete<FicheDetail>(`/fiches/${id}`);
  const [depart, setDepart] = useState<Depart | null>(null);

  useEffect(() => {
    if (!fiche || depart) {
      return;
    }
    Promise.all([lireGroupe(), lirePartie(fiche.id)]).then(([groupe, partie]) =>
      setDepart({
        groupe: groupe ?? { nombre: fiche.nbParticipantsMin ?? 12, prenoms: [] },
        partie: partie ?? {
          ficheId: fiche.id,
          nombreEquipes: 2,
          equipes: [],
          minuteur: { restant: fiche.dureeMinutes * 60, finLe: null },
        },
      }),
    );
  }, [fiche, depart]);

  // Une partie commencée continue même si la fiche ne se recharge pas (réseau perdu en plein air).
  if (erreur && !depart) {
    return (
      <View style={styles.centre}>
        <MessageErreur message={erreur} />
      </View>
    );
  }
  if (!depart) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator color={couleurs.corail} accessibilityLabel="Chargement de l’activité" />
      </View>
    );
  }
  return <Jeu depart={depart} titre={fiche?.titre ?? ''} dureeFiche={fiche?.dureeMinutes ?? 5} />;
}

type PropsJeu = { depart: Depart; titre: string; dureeFiche: number };

function Jeu({ depart, titre, dureeFiche }: PropsJeu) {
  const { session } = useSession();
  const [groupe, setGroupe] = useState(depart.groupe);
  const [saisiePrenoms, setSaisiePrenoms] = useState(depart.groupe.prenoms.join('\n'));
  const [partie, setPartie] = useState(depart.partie);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  // XP gagnée une fois l'activité terminée ; null tant qu'elle est en cours.
  const [xpGagne, setXpGagne] = useState<number | null>(null);

  function changerPartie(changement: Partial<Partie>) {
    const nouvelle = { ...partie, ...changement };
    setPartie(nouvelle);
    enregistrerPartie(nouvelle);
  }

  function changerGroupe(nouveau: Groupe) {
    setGroupe(nouveau);
    enregistrerGroupe(nouveau);
  }

  const enfants = effectif(groupe);
  // Pas plus d'équipes que d'enfants.
  const equipesMax = Math.max(1, Math.min(EQUIPES_MAX, enfants));
  const nombreEquipes = Math.min(partie.nombreEquipes, equipesMax);

  async function repartir() {
    if (partie.equipes.some((equipe) => equipe.points !== 0)) {
      const ok = await confirmer(
        'Refaire les équipes ?',
        'Les scores repartiront à zéro.',
        'Refaire',
      );
      if (!ok) {
        return;
      }
    }
    changerPartie({ nombreEquipes, equipes: faireEquipes(groupe, nombreEquipes) });
  }

  function changerEquipe(id: number, changement: (equipe: Equipe) => Partial<Equipe>) {
    changerPartie({
      equipes: partie.equipes.map((equipe) =>
        equipe.id === id ? { ...equipe, ...changement(equipe) } : equipe,
      ),
    });
  }

  async function terminer() {
    const ok = await confirmer(
      'Terminer l’activité ?',
      'Le minuteur s’arrête et les scores deviennent définitifs.',
      'Terminer',
    );
    if (!ok || !session) {
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const etat = await appeler<EtatAnimation>(
        'PUT',
        `/fiches/${partie.ficheId}/animation`,
        session.jeton,
      );
      await effacerPartie();
      setXpGagne(etat.xpGagne);
    } catch (e) {
      // La partie reste enregistrée : on peut réessayer quand le réseau revient.
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de terminer l’activité.');
    } finally {
      setEnvoi(false);
    }
  }

  if (xpGagne !== null) {
    return <Bilan titre={titre} equipes={partie.equipes} xpGagne={xpGagne} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.titre} accessibilityRole="header">
        {titre}
      </Text>

      <Section titre="Minuteur">
        <Minuteur
          etat={partie.minuteur}
          changer={(minuteur) => changerPartie({ minuteur })}
          dureeFiche={dureeFiche}
        />
      </Section>

      <Section titre="Équipes">
        {groupe.prenoms.length === 0 ? (
          <PasAPas
            libelle="Nombre d’enfants"
            valeur={groupe.nombre}
            min={1}
            max={ENFANTS_MAX}
            changer={(nombre) => changerGroupe({ ...groupe, nombre })}
          />
        ) : (
          <Text style={styles.note}>
            {enfants} prénom{enfants > 1 ? 's' : ''} dans ton groupe
          </Text>
        )}
        <PasAPas
          libelle="Nombre d’équipes"
          valeur={nombreEquipes}
          min={1}
          max={equipesMax}
          changer={(nombre) => changerPartie({ nombreEquipes: nombre })}
        />
        <ChampTexte
          libelle="Prénoms (facultatif)"
          placeholder="Un prénom par ligne"
          multiline
          value={saisiePrenoms}
          onChangeText={(texte) => {
            setSaisiePrenoms(texte);
            changerGroupe({ ...groupe, prenoms: lirePrenoms(texte) });
          }}
          autoCapitalize="words"
          autoCorrect={false}
        />
        <Text style={styles.note}>
          Les prénoms et les scores restent sur ton appareil. Rien n’est envoyé.
        </Text>
        <Bouton
          titre={partie.equipes.length ? 'Mélanger encore' : 'Faire les équipes'}
          variante={partie.equipes.length ? 'secondaire' : 'principal'}
          onPress={repartir}
        />
        {partie.equipes.map((equipe) => (
          <CarteEquipe
            key={equipe.id}
            equipe={equipe}
            marquer={(points) => changerEquipe(equipe.id, (e) => ({ points: e.points + points }))}
            renommer={(nom) => changerEquipe(equipe.id, () => ({ nom }))}
          />
        ))}
      </Section>

      {erreur && <MessageErreur message={erreur} />}
      <Bouton titre="Terminer l’activité" onPress={terminer} chargement={envoi} />
    </ScrollView>
  );
}

type PropsBilan = { titre: string; equipes: Equipe[]; xpGagne: number };

// Fin de l'activité : le classement des équipes et l'XP de l'animateur.
function Bilan({ titre, equipes, xpGagne }: PropsBilan) {
  const avecScore = equipes.some((equipe) => equipe.points !== 0);
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.titre} accessibilityRole="header">
        Bravo, c’est animé !
      </Text>
      <Text style={styles.note}>{titre}</Text>

      <View style={styles.xp}>
        <Text style={styles.gain}>{xpGagne > 0 ? `+${xpGagne} XP` : 'Activité terminée'}</Text>
        <Text style={styles.texteXp}>
          {xpGagne > 0
            ? 'pour avoir animé cette activité'
            : 'Pas d’XP cette fois : une fiche rapporte une seule fois, et 3 fiches par jour au plus.'}
        </Text>
      </View>

      {avecScore && (
        <Section titre="Classement">
          {classement(equipes).map((equipe) => (
            <View
              key={equipe.id}
              style={[styles.rang, { borderLeftColor: teintesEquipes[equipe.id] }]}
              accessible
              accessibilityLabel={`${equipe.rang}. ${equipe.nom}, ${equipe.points} points`}
            >
              <Text style={styles.numero}>{equipe.rang}</Text>
              <Text style={styles.nomEquipe}>{equipe.nom}</Text>
              <Text style={styles.numero}>{equipe.points}</Text>
            </View>
          ))}
        </Section>
      )}

      <Bouton titre="Voir mon profil" onPress={() => router.replace('/profil')} />
      <Bouton
        titre="Retour à la fiche"
        variante="secondaire"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </ScrollView>
  );
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.titreSection} accessibilityRole="header">
        {titre}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: couleurs.fond,
  },
  page: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    gap: 24,
    padding: 20,
    paddingBottom: 40,
  },
  titre: {
    fontFamily: polices.titre,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -1,
    color: couleurs.encre,
  },
  section: { gap: 12 },
  titreSection: {
    fontFamily: polices.titre,
    fontSize: 21,
    letterSpacing: -0.6,
    color: couleurs.encre,
  },
  note: { fontFamily: polices.texte, fontSize: 15, lineHeight: 21, color: couleurs.encre2 },
  xp: { gap: 4, padding: 20, borderRadius: 10, backgroundColor: couleurs.sapinDoux },
  gain: {
    fontFamily: polices.titre,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    color: couleurs.sapin,
  },
  texteXp: { fontFamily: polices.texteMoyen, fontSize: 15, lineHeight: 21, color: couleurs.encre },
  rang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderLeftWidth: 8,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  numero: { fontFamily: polices.titre, fontSize: 21, color: couleurs.encre },
  nomEquipe: { flex: 1, fontFamily: polices.texteGras, fontSize: 17, color: couleurs.encre },
});
