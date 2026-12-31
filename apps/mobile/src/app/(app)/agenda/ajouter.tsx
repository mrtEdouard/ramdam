import {
  aplatsTypes,
  ecrireHeure,
  libelleJour,
  libelleType,
  libellesMoment,
  lireHeure,
  momentDe,
  momentsJournee,
  type Creneau,
  type FicheResume,
  type MomentJournee,
} from '@ramdam/shared';
import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/bouton';
import { Calendrier } from '@/components/calendrier';
import { ChampTexte } from '@/components/champ-texte';
import { EcranFormulaire } from '@/components/ecran-formulaire';
import { MessageErreur } from '@/components/message-erreur';
import { Puce } from '@/components/puce';
import { useToast } from '@/components/toast';
import { couleurs, polices } from '@/constants/theme';
import { useAgenda } from '@/hooks/use-agenda';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { duree } from '@/lib/format';
import { jourDemande } from '@/lib/jour';
import { useSession } from '@/session/session-context';

type Parametres = {
  jour?: string;
  moment?: MomentJournee;
  heure?: string;
  // Depuis une fiche : il reste à choisir quand.
  ficheId?: string;
  // Pour déplacer une activité déjà dans l'agenda.
  creneauId?: string;
  titre?: string;
};

// Trois entrées : une fiche à placer, une activité à déplacer, ou un moment de l'agenda à remplir.
export default function PlacerDansAgenda() {
  const { session } = useSession();
  const afficherToast = useToast();
  const parametres = useLocalSearchParams<Parametres>();
  const { ficheId, creneauId } = parametres;
  const [jour, setJour] = useState(jourDemande(parametres.jour));
  const [momentChoisi, setMoment] = useState<MomentJournee>(parametres.moment ?? 'MATIN');
  const [saisieHeure, setSaisieHeure] = useState(
    parametres.heure ? ecrireHeure(parametres.heure) : '',
  );
  const [titre, setTitre] = useState('');
  // Ce qui est en train d'être ajouté : l'identifiant d'une fiche, ou « libre ».
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurHeure, setErreurHeure] = useState<string | undefined>();
  const agenda = useAgenda(jour).donnees;

  // RG-34 : une heure écrite décide du moment.
  const heure = lireHeure(saisieHeure);
  const moment = heure ? momentDe(heure) : momentChoisi;

  async function placer(activite: { ficheId: string } | { titre: string } | null) {
    if (envoi) {
      return;
    }
    if (saisieHeure.trim() && !heure) {
      setErreurHeure('Écris une heure, par exemple 14h30');
      return;
    }
    setEnvoi(activite && 'ficheId' in activite ? activite.ficheId : 'libre');
    setErreur(null);
    try {
      const creneau = await appeler<Creneau>(
        activite ? 'POST' : 'PATCH',
        activite ? '/semaine/creneaux' : `/semaine/creneaux/${creneauId}`,
        session!.jeton,
        { jour, moment, heure, ...activite },
      );
      afficherToast(
        `${creneau.titre} : ${libelleJour(jour).toLowerCase()}, ${
          heure ? ecrireHeure(heure) : libellesMoment[moment].toLowerCase()
        }`,
      );
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace({ pathname: '/agenda', params: { jour } });
      }
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible d’enregistrer l’activité.');
      setEnvoi(null);
    }
  }

  return (
    <EcranFormulaire>
      {creneauId && (
        <>
          <Stack.Screen options={{ title: 'Déplacer' }} />
          <Text style={styles.titre} accessibilityRole="header">
            {parametres.titre}
          </Text>
        </>
      )}
      <Calendrier jour={jour} choisir={setJour} creneaux={agenda?.creneaux ?? []} />
      <Text style={styles.titre}>{libelleJour(jour)}</Text>
      <View style={styles.puces}>
        {momentsJournee.map((valeur) => (
          <Puce
            key={valeur}
            libelle={libellesMoment[valeur]}
            choisie={moment === valeur}
            onPress={() => {
              setMoment(valeur);
              // L'heure écrite est dans un autre moment : elle ne vaut plus.
              if (heure && momentDe(heure) !== valeur) {
                setSaisieHeure('');
              }
            }}
          />
        ))}
      </View>
      <ChampTexte
        libelle="À quelle heure ? (facultatif)"
        placeholder="14h30"
        value={saisieHeure}
        onChangeText={(texte) => {
          setSaisieHeure(texte);
          setErreurHeure(undefined);
        }}
        maxLength={7}
        erreur={erreurHeure}
      />
      {erreur && <MessageErreur message={erreur} />}

      {ficheId || creneauId ? (
        <Bouton
          titre={creneauId ? 'Déplacer ici' : 'Mettre dans mon agenda'}
          onPress={() => placer(ficheId ? { ficheId } : null)}
          chargement={envoi !== null}
        />
      ) : (
        <>
          <ChoixFiche choisir={(id) => placer({ ficheId: id })} envoi={envoi} />
          <ChampTexte
            libelle="Ou écris autre chose"
            placeholder="Piscine, goûter, réunion…"
            value={titre}
            onChangeText={setTitre}
            maxLength={80}
            returnKeyType="done"
            onSubmitEditing={() => titre.trim() && placer({ titre })}
          />
          {titre.trim() !== '' && (
            <Bouton
              titre="Ajouter"
              onPress={() => placer({ titre })}
              chargement={envoi === 'libre'}
            />
          )}
        </>
      )}
    </EcranFormulaire>
  );
}

// Les fiches de ma galerie : les miennes et celles que j'ai gardées.
function ChoixFiche({ choisir, envoi }: { choisir: (id: string) => void; envoi: string | null }) {
  const miennes = useRequete<FicheResume[]>('/fiches/miennes');
  const gardees = useRequete<FicheResume[]>('/fiches/gardees');
  const erreur = miennes.erreur ?? gardees.erreur;
  const fiches = [...(miennes.donnees ?? []), ...(gardees.donnees ?? [])];
  const charge = miennes.donnees && gardees.donnees;

  return (
    <View style={styles.galerie}>
      <Text style={styles.titre} accessibilityRole="header">
        Dans ma galerie
      </Text>
      {erreur && <MessageErreur message={erreur} />}
      {!charge && !erreur && <ActivityIndicator color={couleurs.corail} />}
      {charge && fiches.length === 0 && (
        <Text style={styles.vide}>
          Ta galerie est vide. Ouvre une activité et appuie sur « Mettre dans mon agenda ».
        </Text>
      )}
      {fiches.map((fiche) => {
        const { fond, texte } = aplatsTypes[fiche.type];
        return (
          <Pressable
            key={fiche.id}
            onPress={() => choisir(fiche.id)}
            style={[styles.fiche, { backgroundColor: fond }]}
            accessibilityRole="button"
            accessibilityLabel={`Ajouter ${fiche.titre}`}
          >
            <View style={styles.textes}>
              <Text style={[styles.nomFiche, { color: texte }]} numberOfLines={2}>
                {fiche.titre}
              </Text>
              <Text style={[styles.infos, { color: texte }]}>
                {libelleType(fiche)} · {duree(fiche.dureeMinutes)}
              </Text>
            </View>
            {envoi === fiche.id && <ActivityIndicator color={texte} />}
          </Pressable>
        );
      })}
      <Link href="/trouver" style={styles.lien}>
        Trouver une autre activité
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  galerie: { gap: 10 },
  titre: { fontFamily: polices.titre, fontSize: 20, lineHeight: 24, color: couleurs.encre },
  vide: { fontFamily: polices.texte, fontSize: 15, lineHeight: 22, color: couleurs.encre2 },
  fiche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  textes: { flex: 1, gap: 2 },
  nomFiche: { fontFamily: polices.titre, fontSize: 18, lineHeight: 22 },
  infos: { fontFamily: polices.texteMoyen, fontSize: 14, lineHeight: 19 },
  lien: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    fontFamily: polices.texteGras,
    fontSize: 16,
    textDecorationLine: 'underline',
    color: couleurs.encre,
  },
});
