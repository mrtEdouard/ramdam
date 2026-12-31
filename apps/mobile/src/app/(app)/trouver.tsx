import { libellesTheme, themesFiche, type FicheResume, type PageDeFiches } from '@ramdam/shared';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/bouton';
import { LigneFiche } from '@/components/ligne-fiche';
import { MessageErreur } from '@/components/message-erreur';
import { PaquetDeCartes } from '@/components/paquet-de-cartes';
import { PasAPas } from '@/components/pas-a-pas';
import { Puce } from '@/components/puce';
import { couleurs, polices } from '@/constants/theme';
import { appeler, ErreurApi, lire } from '@/lib/api';
import { duree } from '@/lib/format';
import { effectif, ENFANTS_MAX } from '@/lib/partie';
import { adressePioche, CARTES_PAR_PIOCHE, nouvelleGraine, type Reponses } from '@/lib/pioche';
import { enregistrerGroupe, lireGroupe } from '@/lib/stockage-partie';
import { useSession } from '@/session/session-context';

const lieux: { valeur: Reponses['lieu']; libelle: string }[] = [
  { valeur: 'INTERIEUR', libelle: 'Dedans' },
  { valeur: 'EXTERIEUR', libelle: 'Dehors' },
  { valeur: null, libelle: 'Peu importe' },
];
const temps: { valeur: Reponses['dureeMax']; libelle: string }[] = [
  ...[30, 60, 120].map((minutes) => ({ valeur: minutes, libelle: duree(minutes) })),
  { valeur: null, libelle: 'Tout mon temps' },
];

type Choix = { fiche: FicheResume; garder: boolean };

// « Trouve-moi une activité » : quelques réponses, puis un paquet de cartes à trier.
// Garder une activité l'ajoute à la galerie.
export default function Trouver() {
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const [reponses, setReponses] = useState<Reponses>({
    themes: [],
    lieu: null,
    age: 8,
    enfants: 12,
    dureeMax: 60,
  });
  // Les fiches trouvées, mélangées ; null tant qu'on répond aux questions.
  const [paquet, setPaquet] = useState<FicheResume[] | null>(null);
  // Le mélange en cours : la même graine donne la suite du même paquet. suite : la page
  // suivante, ou null quand toutes les fiches sont sorties.
  const [tirage, setTirage] = useState({ graine: 0, total: 0, suite: null as number | null });
  const [choix, setChoix] = useState<Choix[]>([]);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  // Les fiches déjà dans la galerie avant de piocher : revenir en arrière ne les en retire pas.
  const dejaGardees = useRef(new Set<string>());
  // Les envois à l'API partent l'un après l'autre : garder puis revenir finit bien par un retrait.
  const envois = useRef(Promise.resolve());

  // Le groupe de la dernière activité lancée sert de point de départ.
  useEffect(() => {
    lireGroupe().then((groupe) => {
      if (groupe) {
        setReponses((actuelles) => ({ ...actuelles, enfants: effectif(groupe) }));
      }
    });
  }, []);

  const repondre = (reponse: Partial<Reponses>) => setReponses({ ...reponses, ...reponse });

  async function piocher() {
    if (!session) {
      return;
    }
    setChargement(true);
    setErreur(null);
    const graine = nouvelleGraine();
    try {
      const [page, gardees] = await Promise.all([
        lire<PageDeFiches>(adressePioche(reponses, graine, 1), session.jeton),
        lire<FicheResume[]>('/fiches/gardees', session.jeton),
      ]);
      dejaGardees.current = new Set(gardees.map((f) => f.id));
      // Le nombre d'enfants suit jusqu'aux équipes, sauf si des prénoms y sont déjà écrits.
      const groupe = await lireGroupe();
      if (!groupe?.prenoms.length) {
        await enregistrerGroupe({ nombre: reponses.enfants, prenoms: [] });
      }
      setPaquet(page.fiches);
      setTirage({ graine, total: page.total, suite: page.pages > 1 ? 2 : null });
      setChoix([]);
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de chercher une activité.');
    } finally {
      setChargement(false);
    }
  }

  // Les cartes suivantes du même mélange, posées après celles déjà triées.
  async function continuer(page: number) {
    setChargement(true);
    setErreur(null);
    try {
      const suite = await lire<PageDeFiches>(
        adressePioche(reponses, tirage.graine, page),
        session!.jeton,
      );
      // Une fiche publiée entre-temps peut décaler les pages : jamais deux fois la même carte.
      const nouvelles = suite.fiches.filter((f) => !paquet!.some((p) => p.id === f.id));
      setPaquet([...paquet!, ...nouvelles]);
      setTirage({ ...tirage, total: suite.total, suite: page < suite.pages ? page + 1 : null });
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de piocher la suite.');
    } finally {
      setChargement(false);
    }
  }

  function changerGalerie(fiche: FicheResume, garder: boolean) {
    // Mes propres fiches sont toujours dans ma galerie.
    const mienne = fiche.auteur === session!.utilisateur.pseudo;
    if (mienne || dejaGardees.current.has(fiche.id)) {
      return;
    }
    envois.current = envois.current.then(async () => {
      try {
        await appeler(garder ? 'PUT' : 'DELETE', `/fiches/${fiche.id}/malle`, session!.jeton);
      } catch {
        setErreur(
          garder
            ? `« ${fiche.titre} » n’a pas pu être ajoutée à ta galerie.`
            : `« ${fiche.titre} » n’a pas pu être retirée de ta galerie.`,
        );
      }
    });
  }

  function decider(garder: boolean) {
    const fiche = paquet![choix.length];
    setErreur(null);
    setChoix([...choix, { fiche, garder }]);
    if (garder) {
      changerGalerie(fiche, true);
    }
  }

  // Reprend la dernière carte, et l'enlève de la galerie si elle venait d'y entrer.
  function annuler() {
    const dernier = choix.at(-1)!;
    setErreur(null);
    setChoix(choix.slice(0, -1));
    if (dernier.garder) {
      changerGalerie(dernier.fiche, false);
    }
  }

  const ouvrirFiche = (id: string) => router.push({ pathname: '/fiches/[id]', params: { id } });

  function retour() {
    if (paquet) {
      setPaquet(null);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  const restantes = paquet?.slice(choix.length) ?? [];
  const gardees = choix.filter(({ garder }) => garder).map(({ fiche }) => fiche);
  const titre = !paquet
    ? 'On joue à quoi ?'
    : paquet.length === 0
      ? 'Rien trouvé'
      : restantes.length > 0
        ? 'Et pourquoi pas…'
        : 'Ta sélection';
  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={[styles.page, { paddingTop: top + 12 }]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={retour}
        style={styles.retour}
        accessibilityRole="button"
        accessibilityLabel={paquet ? 'Changer mes réponses' : 'Retour'}
      >
        <ArrowLeft size={28} color={couleurs.encre} strokeWidth={2.5} />
      </Pressable>
      <Text style={styles.titre} accessibilityRole="header">
        {titre}
      </Text>

      <View style={styles.feuille}>
        {!paquet && (
          <>
            <View style={styles.bloc}>
              <Text style={styles.question}>Envie de quoi ?</Text>
              <View style={styles.puces}>
                {themesFiche.map((theme) => (
                  <Puce
                    key={theme}
                    libelle={libellesTheme[theme]}
                    choisie={reponses.themes.includes(theme)}
                    onPress={() =>
                      repondre({
                        themes: reponses.themes.includes(theme)
                          ? reponses.themes.filter((t) => t !== theme)
                          : [...reponses.themes, theme],
                      })
                    }
                  />
                ))}
                <Puce
                  libelle="Peu importe"
                  choisie={reponses.themes.length === 0}
                  onPress={() => repondre({ themes: [] })}
                />
              </View>
            </View>
            <View style={styles.bloc}>
              <Text style={styles.question}>Vous êtes où ?</Text>
              <View style={styles.puces}>
                {lieux.map(({ valeur, libelle }) => (
                  <Puce
                    key={libelle}
                    libelle={libelle}
                    choisie={reponses.lieu === valeur}
                    onPress={() => repondre({ lieu: valeur })}
                  />
                ))}
              </View>
            </View>
            <PasAPas
              libelle="Quel âge ?"
              valeur={reponses.age}
              min={3}
              max={17}
              changer={(age) => repondre({ age })}
            />
            <PasAPas
              libelle="Combien d’enfants ?"
              valeur={reponses.enfants}
              min={1}
              max={ENFANTS_MAX}
              changer={(enfants) => repondre({ enfants })}
            />
            <View style={styles.bloc}>
              <Text style={styles.question}>Combien de temps ?</Text>
              <View style={styles.puces}>
                {temps.map(({ valeur, libelle }) => (
                  <Puce
                    key={libelle}
                    libelle={libelle}
                    choisie={reponses.dureeMax === valeur}
                    onPress={() => repondre({ dureeMax: valeur })}
                  />
                ))}
              </View>
            </View>
            {erreur && <MessageErreur message={erreur} />}
            <Bouton titre="Pioche une activité" onPress={piocher} chargement={chargement} />
          </>
        )}

        {paquet && erreur && <MessageErreur message={erreur} />}
        {paquet && restantes.length > 0 && (
          <>
            <Text style={styles.compte} accessibilityLiveRegion="polite">
              {choix.length + 1} sur {tirage.total}
              {gardees.length > 0 && ` · ${gardees.length} gardée${gardees.length > 1 ? 's' : ''}`}
            </Text>
            <PaquetDeCartes
              fiches={restantes}
              lieuDemande={reponses.lieu !== null}
              decider={decider}
              annuler={choix.length > 0 ? annuler : null}
              ouvrir={ouvrirFiche}
            />
            {choix.length === 0 && (
              <Text style={styles.compte}>Glisse à droite pour garder, à gauche pour passer.</Text>
            )}
          </>
        )}

        {paquet && paquet.length > 0 && restantes.length === 0 && (
          <>
            <Text style={styles.vide}>
              {gardees.length > 0
                ? 'C’est dans ta galerie. Ouvre une activité pour la lancer ou la mettre dans ton agenda.'
                : 'Tu as tout passé pour l’instant.'}
            </Text>
            {gardees.map((fiche) => (
              <LigneFiche key={fiche.id} fiche={fiche} />
            ))}
            {tirage.suite !== null && (
              <Bouton
                titre={`Continuer, il en reste ${tirage.total - (tirage.suite - 1) * CARTES_PAR_PIOCHE}`}
                onPress={() => continuer(tirage.suite!)}
                chargement={chargement}
              />
            )}
            <Bouton
              titre="Changer mes réponses"
              variante={tirage.suite === null ? 'principal' : 'secondaire'}
              onPress={() => setPaquet(null)}
            />
            {tirage.suite === null && gardees.length < paquet.length && (
              <Bouton
                titre="Revoir celles que j’ai passées"
                variante="secondaire"
                onPress={() => {
                  const passees = choix.filter((c) => !c.garder).map((c) => c.fiche);
                  setPaquet(passees);
                  setTirage({ ...tirage, total: passees.length });
                  setChoix([]);
                }}
              />
            )}
          </>
        )}

        {paquet?.length === 0 && (
          <>
            <Text style={styles.vide}>
              Aucune activité ne va avec toutes tes réponses. Essaie avec plus de temps, ou « Peu
              importe » pour les thèmes ou le lieu.
            </Text>
            <Bouton titre="Changer mes réponses" onPress={() => setPaquet(null)} />
          </>
        )}
      </View>
    </ScrollView>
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
    gap: 24,
    marginTop: 18,
    padding: 20,
    paddingTop: 28,
    paddingBottom: 32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: couleurs.fond,
  },
  bloc: { gap: 12 },
  question: { fontFamily: polices.titre, fontSize: 20, lineHeight: 23, color: couleurs.encre },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  compte: {
    textAlign: 'center',
    fontFamily: polices.texteMoyen,
    fontSize: 14,
    color: couleurs.encre2,
  },
  vide: { fontFamily: polices.texte, fontSize: 16, lineHeight: 24, color: couleurs.encre },
});
