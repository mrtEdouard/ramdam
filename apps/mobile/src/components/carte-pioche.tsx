import { libellesLieuFiche, libelleType, type FicheResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInRight } from 'react-native-reanimated';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { duree } from '@/lib/format';
import { imageDeFiche } from '@/lib/images';

type Props = {
  fiche: FicheResume;
  // Un lieu a été demandé : si la fiche n'en indique pas, on le dit.
  lieuDemande: boolean;
  // D'autres cartes attendent : on voit le paquet dépasser derrière.
  paquet: boolean;
};

// La carte piochée : la photo, puis ce qu'il faut savoir pour se décider d'un coup d'œil.
export function CartePioche({ fiche, lieuDemande, paquet }: Props) {
  const { fond, texte } = aplatsTypes[fiche.type];
  const couleur = { color: texte };
  const lieu = fiche.lieu ? libellesLieuFiche[fiche.lieu] : lieuDemande ? 'lieu non précisé' : null;
  return (
    <View>
      {paquet && <View style={[styles.dos, styles.dosGauche]} aria-hidden />}
      {paquet && <View style={[styles.dos, styles.dosDroite]} aria-hidden />}
      {/* key : chaque nouvelle fiche refait entrer la carte. */}
      <Animated.View
        key={fiche.id}
        entering={SlideInRight.duration(260)}
        style={[styles.carte, { backgroundColor: fond }]}
      >
        <Image source={imageDeFiche(fiche)} style={styles.image} contentFit="cover" />
        <View style={styles.textes}>
          <Text style={[styles.info, couleur]}>
            {[libelleType(fiche), lieu].filter(Boolean).join(' · ')}
          </Text>
          <Text style={[styles.titre, couleur]} accessibilityRole="header" numberOfLines={3}>
            {fiche.titre}
          </Text>
          <Text style={[styles.info, couleur]}>
            {fiche.ageMin}–{fiche.ageMax} ans · {duree(fiche.dureeMinutes)} · par {fiche.auteur}
          </Text>
          <Text style={[styles.materiel, couleur]} numberOfLines={2}>
            {fiche.materiel.length > 0
              ? `Il te faut : ${fiche.materiel.join(', ')}`
              : 'Aucun matériel indiqué'}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  dos: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: couleurs.encre,
    backgroundColor: couleurs.surface,
  },
  dosGauche: { transform: [{ rotate: '-4deg' }] },
  dosDroite: { transform: [{ rotate: '3deg' }] },
  carte: { borderRadius: 24, overflow: 'hidden' },
  image: { height: 200, backgroundColor: couleurs.trait },
  textes: { gap: 6, padding: 20, paddingTop: 16 },
  info: { fontFamily: polices.texteMoyen, fontSize: 15, lineHeight: 21 },
  titre: { fontFamily: polices.titre, fontSize: 34, lineHeight: 38 },
  materiel: { fontFamily: polices.texteGras, fontSize: 15, lineHeight: 21, marginTop: 4 },
});
