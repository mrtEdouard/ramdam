import { Minus, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { couleurs, polices } from '@/constants/theme';

type Props = {
  libelle: string;
  valeur: number;
  min: number;
  max: number;
  changer: (valeur: number) => void;
};

// Nombre réglable avec deux gros boutons : plus simple qu'un clavier, dehors et debout.
export function PasAPas({ libelle, valeur, min, max, changer }: Props) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.libelle}>{libelle}</Text>
      <Pas
        icone={Minus}
        libelle={`Moins, ${libelle}`}
        inactif={valeur <= min}
        onPress={() => changer(valeur - 1)}
      />
      <Text style={styles.valeur} accessibilityLabel={`${libelle} : ${valeur}`}>
        {valeur}
      </Text>
      <Pas
        icone={Plus}
        libelle={`Plus, ${libelle}`}
        inactif={valeur >= max}
        onPress={() => changer(valeur + 1)}
      />
    </View>
  );
}

type PropsPas = {
  icone: typeof Plus;
  libelle: string;
  inactif: boolean;
  onPress: () => void;
};

function Pas({ icone: Icone, libelle, inactif, onPress }: PropsPas) {
  return (
    <Pressable
      onPress={onPress}
      disabled={inactif}
      style={[styles.pas, inactif && styles.inactif]}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactif }}
      accessibilityLabel={libelle}
    >
      <Icone size={20} color={couleurs.encre} strokeWidth={2.25} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  libelle: {
    flex: 1,
    fontFamily: polices.titre,
    fontSize: 20,
    lineHeight: 23,
    color: couleurs.encre,
  },
  valeur: {
    minWidth: 40,
    textAlign: 'center',
    fontFamily: polices.titre,
    fontSize: 30,
    lineHeight: 34,
    color: couleurs.encre,
  },
  pas: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.surface,
  },
  inactif: { opacity: 0.35 },
});
