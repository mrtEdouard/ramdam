import type { Dossier } from '@ramdam/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MessageErreur } from '@/components/message-erreur';
import { Puce } from '@/components/puce';
import { aplatDossier, couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { useSession } from '@/session/session-context';

// Sur une fiche de ma galerie : un appui sur un dossier l'y range, un second l'en sort.
export function DossiersDeFiche({ ficheId }: { ficheId: string }) {
  const { session } = useSession();
  const { donnees: dossiers, recharger } = useRequete<Dossier[]>('/dossiers');
  const [erreur, setErreur] = useState<string | null>(null);
  if (!dossiers) {
    return null;
  }

  async function basculer(dossier: Dossier) {
    setErreur(null);
    try {
      await appeler(
        dossier.ficheIds.includes(ficheId) ? 'DELETE' : 'PUT',
        `/dossiers/${dossier.id}/fiches/${ficheId}`,
        session!.jeton,
      );
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : 'Impossible de ranger la fiche.');
    }
    await recharger();
  }

  return (
    <View style={styles.bloc}>
      <Text style={styles.titre} accessibilityRole="header">
        Ranger dans un dossier
      </Text>
      <View style={styles.puces}>
        {dossiers.map((dossier) => (
          <Puce
            key={dossier.id}
            libelle={dossier.nom}
            choisie={dossier.ficheIds.includes(ficheId)}
            aplat={aplatDossier(dossier.id)}
            onPress={() => basculer(dossier)}
          />
        ))}
        <Puce
          libelle="+ Nouveau"
          choisie={false}
          onPress={() => router.push({ pathname: '/dossiers/nouveau', params: { ficheId } })}
        />
      </View>
      {erreur && <MessageErreur message={erreur} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 10 },
  titre: { fontFamily: polices.titre, fontSize: 18, lineHeight: 22, color: couleurs.encre },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
