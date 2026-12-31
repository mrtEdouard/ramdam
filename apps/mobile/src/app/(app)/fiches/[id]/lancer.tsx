import type { EtatAnimation, FicheDetail } from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/bouton';
import { Camp } from '@/components/camp';
import { Chasuble } from '@/components/chasuble';
import { ChampTexte } from '@/components/champ-texte';
import { MessageErreur } from '@/components/message-erreur';
import { Minuteur } from '@/components/minuteur';
import { PasAPas } from '@/components/pas-a-pas';
import { Puce } from '@/components/puce';
import { aplatsEquipes, aplatsTypes, couleurs, polices, type Aplat } from '@/constants/theme';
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
  // RG-33 : le bouton n'existe pas sur ces fiches, mais on peut arriver ici par un lien direct.
  if (fiche && !fiche.enEquipes) {
    return (
      <View style={styles.centre}>
        <Text style={styles.sansEquipes}>Cette activité ne se joue pas en équipes.</Text>
        <Bouton
          titre="Lire la fiche"
          onPress={() => router.replace({ pathname: '/fiches/[id]', params: { id } })}
        />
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
  return (
    <Jeu
      depart={depart}
      titre={fiche?.titre ?? ''}
      dureeFiche={fiche?.dureeMinutes ?? 5}
      aplat={aplatsTypes[fiche?.type ?? 'JEU']}
    />
  );
}

const durees = [5, 10, 15, 20];

type PropsJeu = { depart: Depart; titre: string; dureeFiche: number; aplat: Aplat };

function Jeu({ depart, titre, dureeFiche, aplat }: PropsJeu) {
  const { session } = useSession();
  const [groupe, setGroupe] = useState(depart.groupe);
  const [saisiePrenoms, setSaisiePrenoms] = useState(depart.groupe.prenoms.join('\n'));
  const [partie, setPartie] = useState(depart.partie);
  // Une partie déjà commencée se rouvre directement sur le terrain.
  const [surLeTerrain, setSurLeTerrain] = useState(depart.partie.equipes.length > 0);
  const [prenomsOuverts, setPrenomsOuverts] = useState(depart.groupe.prenoms.length > 0);
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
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
    setSurLeTerrain(true);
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

  if (surLeTerrain) {
    const duel = partie.equipes.length === 2;
    const minuteur = (
      <Minuteur
        etat={partie.minuteur}
        changer={(nouveau) => changerPartie({ minuteur: nouveau })}
      />
    );
    return (
      <View style={[styles.terrain, { paddingTop: top, paddingBottom: bottom }]}>
        <View style={styles.barre}>
          <Pressable
            onPress={() => setSurLeTerrain(false)}
            style={styles.actionBarre}
            accessibilityRole="button"
          >
            <Text style={styles.texteBarre}>Équipes</Text>
          </Pressable>
          <Text style={styles.titreBarre} numberOfLines={1} accessibilityRole="header">
            {titre}
          </Text>
          <Pressable
            onPress={terminer}
            disabled={envoi}
            style={[styles.actionBarre, styles.fin]}
            accessibilityRole="button"
            accessibilityLabel="Terminer l’activité"
          >
            <Text style={styles.texteBarre}>{envoi ? '…' : 'Terminer'}</Text>
          </Pressable>
        </View>
        {erreur && <MessageErreur message={erreur} />}
        {!duel && <View style={styles.rondEnHaut}>{minuteur}</View>}
        <ScrollView
          contentContainerStyle={[styles.camps, !duel && styles.grille]}
          keyboardShouldPersistTaps="handled"
        >
          {partie.equipes.map((equipe) => (
            <Camp
              key={equipe.id}
              equipe={equipe}
              grand={duel}
              marquer={(points) => changerEquipe(equipe.id, (e) => ({ points: e.points + points }))}
              renommer={(nom) => changerEquipe(equipe.id, () => ({ nom }))}
            />
          ))}
          {/* Duel : la ligne médiane et le rond central, comme au sol d'un gymnase. */}
          {duel && (
            <View style={styles.mediane} pointerEvents="box-none">
              <View style={styles.ligne} />
              {minuteur}
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: aplat.fond }}
      contentContainerStyle={[
        styles.preparation,
        { paddingTop: top + 12, paddingBottom: bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        onPress={() => quitter(partie.ficheId)}
        style={styles.retour}
        accessibilityRole="button"
        accessibilityLabel="Retour à la fiche"
      >
        <ArrowLeft size={28} color={aplat.texte} strokeWidth={2.5} />
      </Pressable>
      <Text
        style={[styles.affiche, height < 700 && styles.affichePetite, { color: aplat.texte }]}
        accessibilityRole="header"
      >
        {titre}
      </Text>

      <View style={styles.feuille}>
        {groupe.prenoms.length === 0 ? (
          <PasAPas
            libelle="Combien d’enfants ?"
            valeur={groupe.nombre}
            min={1}
            max={ENFANTS_MAX}
            changer={(nombre) => changerGroupe({ ...groupe, nombre })}
          />
        ) : (
          <Text style={styles.question}>
            {enfants} enfant{enfants > 1 ? 's' : ''}
          </Text>
        )}
        {prenomsOuverts ? (
          <ChampTexte
            libelle="Leurs prénoms, un par ligne"
            placeholder={'Léa\nNoah\nInès'}
            multiline
            value={saisiePrenoms}
            onChangeText={(texte) => {
              setSaisiePrenoms(texte);
              changerGroupe({ ...groupe, prenoms: lirePrenoms(texte) });
            }}
            autoCapitalize="words"
            autoCorrect={false}
            aide={<Text style={styles.note}>Ils restent sur ton appareil, rien n’est envoyé.</Text>}
          />
        ) : (
          <Pressable
            onPress={() => setPrenomsOuverts(true)}
            style={styles.lien}
            accessibilityRole="button"
          >
            <Text style={styles.texteLien}>Écrire leurs prénoms</Text>
          </Pressable>
        )}

        <View style={styles.bloc}>
          <Text style={styles.question}>
            {nombreEquipes} équipe{nombreEquipes > 1 ? 's' : ''}
          </Text>
          {/* On sort autant de chasubles que d'équipes. */}
          <View style={styles.chasubles}>
            {aplatsEquipes.map((equipe, position) => (
              <Pressable
                key={equipe.fond}
                onPress={() => changerPartie({ nombreEquipes: position + 1 })}
                disabled={position >= equipesMax}
                style={[styles.chasuble, position >= equipesMax && styles.inactif]}
                accessibilityRole="button"
                accessibilityState={{ selected: position + 1 === nombreEquipes }}
                accessibilityLabel={`${position + 1} équipe${position > 0 ? 's' : ''}`}
              >
                <Chasuble couleur={equipe.fond} taille={36} portee={position < nombreEquipes} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.bloc}>
          <Text style={styles.question}>Pendant combien de temps ?</Text>
          <View style={styles.durees}>
            {[...new Set([...durees, dureeFiche])]
              .sort((a, b) => a - b)
              .map((minutes) => (
                <Puce
                  key={minutes}
                  libelle={`${minutes} min`}
                  choisie={partie.minuteur.restant === minutes * 60}
                  onPress={() =>
                    changerPartie({ minuteur: { restant: minutes * 60, finLe: null } })
                  }
                />
              ))}
          </View>
        </View>

        <Bouton
          titre={partie.equipes.length ? 'Refaire les équipes' : 'Faire les équipes'}
          variante={partie.equipes.length ? 'secondaire' : 'principal'}
          onPress={repartir}
        />
        {partie.equipes.length > 0 && (
          <Bouton titre="Revenir au jeu" onPress={() => setSurLeTerrain(true)} />
        )}
      </View>
    </ScrollView>
  );
}

// Ouvert par un lien direct, il n'y a pas d'écran précédent : on va à la fiche.
function quitter(ficheId: string) {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace({ pathname: '/fiches/[id]', params: { id: ficheId } });
  }
}

type PropsBilan = { titre: string; equipes: Equipe[]; xpGagne: number };

const HAUTEUR_BARRES = 230;
const HAUTEUR_MIN = 34;

// Fin de l'activité : l'écran prend la couleur des gagnants, et les scores deviennent
// des barres de bruit, comme celles du logo.
function Bilan({ titre, equipes, xpGagne }: PropsBilan) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { top, bottom } = useSafeAreaInsets();
  const premiers = classement(equipes).filter((equipe) => equipe.rang === 1);
  const meilleur = Math.max(1, ...equipes.map((equipe) => equipe.points));
  const avecScore = equipes.some((equipe) => equipe.points > 0);
  const gagnant = avecScore && premiers.length === 1 ? premiers[0] : null;
  const { fond, texte } = gagnant ? aplatsEquipes[gagnant.id] : aplatsTypes.JEU;
  const couleur = { color: texte };

  return (
    <ScrollView
      style={{ backgroundColor: fond }}
      contentContainerStyle={[styles.bilan, { paddingTop: top + 28, paddingBottom: bottom + 24 }]}
    >
      <View>
        <Text style={[styles.sousTitre, couleur]}>{titre}</Text>
        <Text style={[styles.affiche, couleur]} accessibilityRole="header">
          {gagnant ? `Victoire\n${gagnant.nom}` : avecScore ? 'Égalité !' : 'C’est animé !'}
        </Text>
      </View>

      {avecScore && (
        <View style={styles.barres}>
          {equipes.map((equipe) => (
            <View
              key={equipe.id}
              style={styles.colonne}
              accessible
              accessibilityLabel={`${equipe.nom}, ${equipe.points} points`}
            >
              <Text style={[styles.score, couleur]}>{equipe.points}</Text>
              <View
                style={[
                  styles.barreScore,
                  {
                    height:
                      HAUTEUR_MIN +
                      (Math.max(0, equipe.points) / meilleur) * (HAUTEUR_BARRES - HAUTEUR_MIN),
                    // La barre des gagnants ressort sur leur propre couleur.
                    backgroundColor:
                      equipe.id === gagnant?.id ? texte : aplatsEquipes[equipe.id].fond,
                    borderColor: texte,
                  },
                ]}
              />
              <Text style={[styles.nomScore, couleur]} numberOfLines={2}>
                {equipe.nom}
              </Text>
            </View>
          ))}
        </View>
      )}

      <Text style={[styles.sousTitre, couleur]}>
        {xpGagne > 0
          ? `Et +${xpGagne} XP pour toi.`
          : 'Pas d’XP cette fois : une fiche en rapporte une seule fois, et 3 fiches par jour au plus.'}
      </Text>
      <View style={styles.actionsBilan}>
        <Bouton
          titre="Voir mon profil"
          variante="secondaire"
          onPress={() => router.replace('/profil')}
        />
        <Pressable onPress={() => quitter(id)} style={styles.lienBilan} accessibilityRole="button">
          <Text style={[styles.texteLien, couleur]}>Retour à la fiche</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 20,
    backgroundColor: couleurs.fond,
  },
  sansEquipes: {
    textAlign: 'center',
    fontFamily: polices.titre,
    fontSize: 24,
    lineHeight: 29,
    color: couleurs.encre,
  },

  // Préparation : l'affiche du jeu, puis une feuille blanche jusqu'en bas.
  preparation: { flexGrow: 1, paddingHorizontal: 20 },
  retour: { width: 44, height: 44, justifyContent: 'center' },
  affiche: { fontFamily: polices.titre, fontSize: 56, lineHeight: 64 },
  affichePetite: { fontSize: 40, lineHeight: 46 },
  feuille: {
    flexGrow: 1,
    gap: 22,
    marginTop: 22,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginHorizontal: -20,
    marginBottom: -24,
    padding: 20,
    paddingTop: 26,
    paddingBottom: 32,
    backgroundColor: couleurs.fond,
  },
  bloc: { gap: 10 },
  question: { fontFamily: polices.titre, fontSize: 22, lineHeight: 25, color: couleurs.encre },
  chasubles: { flexDirection: 'row', justifyContent: 'space-between' },
  chasuble: { minHeight: 44, justifyContent: 'center' },
  inactif: { opacity: 0.3 },
  durees: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { fontFamily: polices.texte, fontSize: 15, lineHeight: 21, color: couleurs.encre2 },
  lien: { minHeight: 44, justifyContent: 'center', marginTop: -14, alignSelf: 'flex-start' },
  texteLien: {
    fontFamily: polices.texteGras,
    fontSize: 16,
    textDecorationLine: 'underline',
    color: couleurs.encre,
  },

  // Le terrain.
  terrain: { flex: 1, backgroundColor: couleurs.encre },
  barre: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  actionBarre: { minWidth: 84, minHeight: 52, justifyContent: 'center', paddingHorizontal: 8 },
  fin: { alignItems: 'flex-end' },
  texteBarre: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.surface },
  titreBarre: {
    flex: 1,
    textAlign: 'center',
    fontFamily: polices.titre,
    fontSize: 18,
    lineHeight: 21,
    color: couleurs.surface,
  },
  camps: { flexGrow: 1 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'stretch' },
  rondEnHaut: { alignItems: 'center', paddingBottom: 16 },
  mediane: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 18,
  },
  ligne: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 6,
    marginTop: -3,
    backgroundColor: couleurs.surface,
  },

  // Le bilan.
  bilan: { flexGrow: 1, gap: 24, justifyContent: 'space-between', paddingHorizontal: 20 },
  sousTitre: { fontFamily: polices.texteGras, fontSize: 18, lineHeight: 25 },
  barres: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  colonne: { flex: 1, maxWidth: 84, alignItems: 'center', gap: 6 },
  barreScore: { width: '80%', borderRadius: 40, borderWidth: 4 },
  score: { fontFamily: polices.titre, fontSize: 34, lineHeight: 39 },
  nomScore: { minHeight: 36, textAlign: 'center', fontFamily: polices.texteGras, fontSize: 13 },
  actionsBilan: { gap: 4 },
  lienBilan: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
