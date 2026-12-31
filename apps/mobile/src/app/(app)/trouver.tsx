import type { FicheResume, PageDeFiches } from '@ramdam/shared';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/bouton';
import { CartePioche } from '@/components/carte-pioche';
import { MessageErreur } from '@/components/message-erreur';
import { PasAPas } from '@/components/pas-a-pas';
import { Puce } from '@/components/puce';
import { couleurs, polices } from '@/constants/theme';
import { ErreurApi, lire } from '@/lib/api';
import { duree } from '@/lib/format';
import { effectif, ENFANTS_MAX } from '@/lib/partie';
import { adressePioche, preparerPaquet, type Reponses } from '@/lib/pioche';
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

// « Trouve-moi une activité » : quatre réponses, puis une carte piochée à la fois.
export default function Trouver() {
  const { session } = useSession();
  const { top } = useSafeAreaInsets();
  const [reponses, setReponses] = useState<Reponses>({
    lieu: null,
    age: 8,
    enfants: 12,
    dureeMax: 60,
  });
  // Les fiches trouvées, mélangées ; null tant qu'on répond aux questions.
  const [paquet, setPaquet] = useState<FicheResume[] | null>(null);
  const [position, setPosition] = useState(0);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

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
    try {
      const page = await lire<PageDeFiches>(adressePioche(reponses), session.jeton);
      setPaquet(preparerPaquet(page.fiches, reponses.lieu));
      setPosition(0);
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de chercher une activité.');
    } finally {
      setChargement(false);
    }
  }

  const ouvrirFiche = (id: string) => router.push({ pathname: '/fiches/[id]', params: { id } });

  // Le nombre d'enfants suit jusqu'aux équipes, sauf si des prénoms y sont déjà écrits.
  async function lancer(id: string) {
    const groupe = await lireGroupe();
    if (!groupe?.prenoms.length) {
      await enregistrerGroupe({ nombre: reponses.enfants, prenoms: [] });
    }
    router.push({ pathname: '/fiches/[id]/lancer', params: { id } });
  }

  function retour() {
    if (paquet) {
      setPaquet(null);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  const fiche = paquet?.[position];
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
        {!paquet ? 'On joue à quoi ?' : fiche ? 'Et pourquoi pas…' : 'Rien trouvé'}
      </Text>

      <View style={styles.feuille}>
        {!paquet && (
          <>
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

        {paquet && fiche && (
          <>
            <CartePioche
              fiche={fiche}
              lieuDemande={reponses.lieu !== null}
              paquet={paquet.length > 1}
            />
            <Text style={styles.compte} accessibilityLiveRegion="polite">
              {paquet.length > 1
                ? `${position + 1} sur ${paquet.length}`
                : 'C’est la seule qui correspond'}
            </Text>
            {/* RG-33 : une activité sans équipes ne se lance pas, on lit sa fiche. */}
            {fiche.enEquipes ? (
              <Bouton titre="Lancer l’activité" onPress={() => lancer(fiche.id)} />
            ) : (
              <Bouton titre="Lire la fiche" onPress={() => ouvrirFiche(fiche.id)} />
            )}
            {paquet.length > 1 && (
              <Bouton
                titre="Pioches-en une autre"
                variante="secondaire"
                // Arrivé au bout du paquet, on reprend au début.
                onPress={() => setPosition((position + 1) % paquet.length)}
              />
            )}
            {fiche.enEquipes && (
              <Pressable
                onPress={() => ouvrirFiche(fiche.id)}
                style={styles.lien}
                accessibilityRole="button"
              >
                <Text style={styles.texteLien}>Lire la fiche</Text>
              </Pressable>
            )}
          </>
        )}

        {paquet && !fiche && (
          <>
            <Text style={styles.vide}>
              Aucune activité ne va avec toutes tes réponses. Essaie avec plus de temps, ou « Peu
              importe » pour le lieu.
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
  lien: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  texteLien: {
    fontFamily: polices.texteGras,
    fontSize: 16,
    textDecorationLine: 'underline',
    color: couleurs.encre,
  },
  vide: { fontFamily: polices.texte, fontSize: 16, lineHeight: 24, color: couleurs.encre },
});
