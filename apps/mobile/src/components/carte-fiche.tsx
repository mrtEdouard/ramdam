import { libelleType, type FicheResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { imageDeFiche } from '@/lib/images';
import { duree } from '@/lib/format';

// Carte d'une fiche dans un carrousel : la photo, puis le titre sur l'aplat de son type.
// Link rend un vrai lien <a> sur le web ; asChild garde notre Pressable.
export function CarteFiche({ fiche }: { fiche: FicheResume }) {
  const { fond, texte } = aplatsTypes[fiche.type];
  return (
    <Link href={{ pathname: '/fiches/[id]', params: { id: fiche.id } }} asChild>
      <Pressable
        // Link asChild n'accepte pas une liste de styles sur le web : on les fusionne.
        style={{ ...styles.carte, backgroundColor: fond }}
        accessibilityLabel={`${fiche.titre}, ${libelleType(fiche)}, ${fiche.ageMin} à ${fiche.ageMax} ans, par ${fiche.auteur}`}
      >
        <Image
          source={imageDeFiche(fiche)}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
        <View style={styles.textes}>
          <Text style={[styles.type, { color: texte }]}>{libelleType(fiche)}</Text>
          <Text style={[styles.titre, { color: texte }]} numberOfLines={3}>
            {fiche.titre}
          </Text>
          <Text style={[styles.infos, { color: texte }]}>
            {fiche.ageMin}–{fiche.ageMax} ans · {duree(fiche.dureeMinutes)}
          </Text>
          <Text style={[styles.infos, { color: texte }]} numberOfLines={1}>
            par {fiche.auteur}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  carte: { width: 200, borderRadius: 20, overflow: 'hidden' },
  image: { height: 120, backgroundColor: couleurs.trait },
  textes: { padding: 14, paddingTop: 10 },
  type: { fontFamily: polices.texteGras, fontSize: 13 },
  // Hauteur fixe de trois lignes : les cartes restent alignées, que le titre soit court ou long.
  titre: { height: 78, marginVertical: 4, fontFamily: polices.titre, fontSize: 23, lineHeight: 26 },
  infos: { fontFamily: polices.texteMoyen, fontSize: 14, lineHeight: 20 },
});
