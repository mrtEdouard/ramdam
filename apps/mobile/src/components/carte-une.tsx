import { libelleType, type FicheResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { duree } from '@/lib/format';
import { imageDeFiche } from '@/lib/images';

// « À la une » : comme une affiche, d'un bord à l'autre de l'écran.
// La photo en haut, puis le titre en très grand sur l'aplat du type d'activité.
export function CarteUne({ fiche }: { fiche: FicheResume }) {
  const { fond, texte } = aplatsTypes[fiche.type];
  return (
    <Link href={{ pathname: '/fiches/[id]', params: { id: fiche.id } }} asChild>
      <Pressable
        // Link asChild n'accepte pas une liste de styles sur le web : on les fusionne.
        style={{ ...styles.affiche, backgroundColor: fond }}
        accessibilityLabel={`À la une : ${fiche.titre}, ${libelleType(fiche)}, par ${fiche.auteur}, ${fiche.aimes} j'aime`}
      >
        <Image
          source={imageDeFiche(fiche)}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
        <View style={styles.textes}>
          <Text style={[styles.info, { color: texte }]}>
            {libelleType(fiche)}, l’activité la plus aimée de la semaine
          </Text>
          <Text style={[styles.titre, { color: texte }]} numberOfLines={3}>
            {fiche.titre}
          </Text>
          <Text style={[styles.info, { color: texte }]}>
            {fiche.ageMin}–{fiche.ageMax} ans · {duree(fiche.dureeMinutes)} · par {fiche.auteur}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  // Déborde de la marge de l'accueil jusqu'aux bords de l'écran.
  affiche: { marginHorizontal: -20 },
  image: { height: 190, backgroundColor: couleurs.trait },
  textes: { gap: 6, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20 },
  titre: { fontFamily: polices.titre, fontSize: 40, lineHeight: 46 },
  info: { fontFamily: polices.texteMoyen, fontSize: 15, lineHeight: 21 },
});
