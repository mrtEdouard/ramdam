import {
  ajouterJours,
  aplatsTypes,
  libelleType,
  libellesMoment,
  lundiDe,
  momentsJournee,
  nomsJours,
  rangDuJour,
  type Creneau,
  type FicheResume,
  type MomentJournee,
  type Semaine,
} from '@ramdam/shared';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { ChoixSemaine } from '@/components/choix-semaine';
import { EcranFormulaire } from '@/components/ecran-formulaire';
import { JoursSemaine } from '@/components/jours-semaine';
import { MessageErreur } from '@/components/message-erreur';
import { Puce } from '@/components/puce';
import { useToast } from '@/components/toast';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { duree } from '@/lib/format';
import { jourDemande } from '@/lib/jour';
import { useSession } from '@/session/session-context';

type Parametres = { jour?: string; moment?: MomentJournee; ficheId?: string };

// Deux entrées : depuis une fiche (il reste à choisir quand), ou depuis un moment de la semaine
// (il reste à choisir quoi).
export default function AjouterALaSemaine() {
  const { session } = useSession();
  const afficherToast = useToast();
  const parametres = useLocalSearchParams<Parametres>();
  const { ficheId } = parametres;
  const [jour, setJour] = useState(jourDemande(parametres.jour));
  const [moment, setMoment] = useState<MomentJournee>(parametres.moment ?? 'MATIN');
  const [titre, setTitre] = useState('');
  // Ce qui est en train d'être ajouté : l'identifiant d'une fiche, ou « libre ».
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const lundi = lundiDe(jour);
  const semaine = useRequete<Semaine>(`/semaine?jour=${lundi}`).donnees;

  async function ajouter(activite: { ficheId: string } | { titre: string }) {
    if (envoi) {
      return;
    }
    setEnvoi('ficheId' in activite ? activite.ficheId : 'libre');
    setErreur(null);
    try {
      const creneau = await appeler<Creneau>('POST', '/semaine/creneaux', session!.jeton, {
        jour,
        moment,
        ...activite,
      });
      afficherToast(
        `${creneau.titre} : ${nomsJours[rangDuJour(jour)].toLowerCase()}, ${libellesMoment[moment].toLowerCase()}`,
      );
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace({ pathname: '/semaine', params: { jour } });
      }
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible d’ajouter l’activité.');
      setEnvoi(null);
    }
  }

  return (
    <EcranFormulaire>
      <View>
        <ChoixSemaine lundi={lundi} changer={(decalage) => setJour(ajouterJours(jour, decalage))} />
        <JoursSemaine
          lundi={lundi}
          creneaux={semaine?.lundi === lundi ? semaine.creneaux : []}
          choisi={jour}
          choisir={setJour}
        />
      </View>
      <View style={styles.puces}>
        {momentsJournee.map((valeur) => (
          <Puce
            key={valeur}
            libelle={libellesMoment[valeur]}
            choisie={moment === valeur}
            onPress={() => setMoment(valeur)}
          />
        ))}
      </View>
      {erreur && <MessageErreur message={erreur} />}

      {ficheId ? (
        <Bouton
          titre="Mettre dans ma semaine"
          onPress={() => ajouter({ ficheId })}
          chargement={envoi !== null}
        />
      ) : (
        <>
          <ChoixFiche choisir={(id) => ajouter({ ficheId: id })} envoi={envoi} />
          <ChampTexte
            libelle="Ou écris autre chose"
            placeholder="Piscine, goûter, réunion…"
            value={titre}
            onChangeText={setTitre}
            maxLength={80}
            returnKeyType="done"
            onSubmitEditing={() => titre.trim() && ajouter({ titre })}
          />
          {titre.trim() !== '' && (
            <Bouton
              titre="Ajouter"
              onPress={() => ajouter({ titre })}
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
          Ta galerie est vide. Ouvre une activité et appuie sur « Mettre dans ma semaine ».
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
