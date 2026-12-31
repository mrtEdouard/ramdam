import { lundiDe, type Semaine } from '@ramdam/shared';
import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { JoursSemaine } from '@/components/jours-semaine';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { jourLocal } from '@/lib/jour';

// Sur l'accueil : la semaine en cours d'un coup d'œil. Un appui sur un jour l'ouvre.
export function ApercuAgenda() {
  const aujourdhui = jourLocal();
  const { donnees } = useRequete<Semaine>(`/semaine?jour=${aujourdhui}`);
  return (
    <View style={styles.bloc}>
      <View style={styles.entete}>
        <Text style={styles.titre} accessibilityRole="header">
          Mon agenda
        </Text>
        <Link href="/agenda" style={styles.lien} accessibilityLabel="Ouvrir mon agenda">
          Ouvrir
        </Link>
      </View>
      <JoursSemaine
        lundi={lundiDe(aujourdhui)}
        creneaux={donnees?.creneaux}
        choisir={(jour) => router.push({ pathname: '/agenda', params: { jour } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 12, marginTop: 28 },
  entete: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  titre: { fontFamily: polices.titre, fontSize: 20, lineHeight: 23, color: couleurs.encre },
  lien: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.corail },
});
