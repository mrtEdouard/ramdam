import { dossierSchema, type Dossier } from '@ramdam/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { EcranFormulaire } from '@/components/ecran-formulaire';
import { appeler, ErreurApi } from '@/lib/api';
import { useSession } from '@/session/session-context';

// Un nouveau dossier. Créé depuis une fiche, il la contient déjà.
export default function NouveauDossier() {
  const { session } = useSession();
  const { ficheId } = useLocalSearchParams<{ ficheId?: string }>();
  const [nom, setNom] = useState('');
  const [erreur, setErreur] = useState<string | undefined>();
  const [envoi, setEnvoi] = useState(false);

  async function creer() {
    const resultat = dossierSchema.safeParse({ nom });
    if (!resultat.success) {
      setErreur(resultat.error.issues[0].message);
      return;
    }
    setEnvoi(true);
    try {
      const { id } = await appeler<Dossier>('POST', '/dossiers', session!.jeton, resultat.data);
      if (ficheId) {
        await appeler('PUT', `/dossiers/${id}/fiches/${ficheId}`, session!.jeton);
      }
      if (ficheId && router.canGoBack()) {
        router.back();
      } else {
        // On enchaîne sur le choix des fiches à y ranger.
        router.replace({ pathname: '/dossiers/[id]', params: { id, choisir: '1' } });
      }
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de créer le dossier.');
      setEnvoi(false);
    }
  }

  return (
    <EcranFormulaire>
      <ChampTexte
        libelle="Nom du dossier"
        placeholder="Été 2026"
        value={nom}
        onChangeText={(texte) => {
          setNom(texte);
          setErreur(undefined);
        }}
        maxLength={40}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={creer}
        erreur={erreur}
      />
      <Bouton titre="Créer le dossier" onPress={creer} chargement={envoi} />
    </EcranFormulaire>
  );
}
