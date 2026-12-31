import { lundiDe, type Semaine } from '@ramdam/shared';
import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { JoursSemaine } from '@/components/jours-semaine';
import { couleurs, polices } from '@/constants/theme';
import { useRequete } from '@/hooks/use-requete';
import { jourLocal } from '@/lib/jour';

// Sur l'accueil : la semaine en cours d'un coup d'œil. Un appui sur un jour l'ouvre.
export function ApercuSemaine() {
  const aujourdhui = jourLocal();
  const { donnees } = useRequete<Semaine>(`/semaine?jour=${aujourdhui}`);
  return (
    <View style={styles.bloc}>
      <View style={styles.entete}>
        <Text style={styles.titre} accessibilityRole="header">
          Ma semaine
        </Text>
        <Link href="/semaine" style={styles.lien} accessibilityLabel="Ouvrir ma semaine">
          Ouvrir
        </Link>
      </View>
      <JoursSemaine
        lundi={lundiDe(aujourdhui)}
        creneaux={donnees?.creneaux}
        choisir={(jour) => router.push({ pathname: '/semaine', params: { jour } })}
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
