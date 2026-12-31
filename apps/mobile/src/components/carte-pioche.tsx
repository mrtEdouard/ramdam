import { libellesLieuFiche, libellesTheme, libelleType, type FicheResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { duree } from '@/lib/format';
import { imageDeFiche } from '@/lib/images';

type Props = {
  fiche: FicheResume;
  // Un lieu a été demandé : si la fiche n'en indique pas, on le dit.
  lieuDemande: boolean;
};

// Une carte du paquet : la photo, puis ce qu'il faut savoir pour se décider d'un coup d'œil.
// Elle remplit la hauteur donnée par le paquet ; la photo prend la place qui reste.
export function CartePioche({ fiche, lieuDemande }: Props) {
  const { fond, texte } = aplatsTypes[fiche.type];
  const couleur = { color: texte };
  const lieu = fiche.lieu ? libellesLieuFiche[fiche.lieu] : lieuDemande ? 'lieu non précisé' : null;
  return (
    <View style={[styles.carte, { backgroundColor: fond }]}>
      <Image
        source={imageDeFiche(fiche)}
        style={styles.image}
        contentFit="cover"
        // Sur ordinateur, sinon, le navigateur glisse la photo au lieu de la carte.
        pointerEvents="none"
      />
      <View style={styles.textes}>
        <Text style={[styles.info, couleur]} numberOfLines={1}>
          {[libelleType(fiche), lieu].filter(Boolean).join(' · ')}
        </Text>
        <Text style={[styles.titre, couleur]} accessibilityRole="header" numberOfLines={2}>
          {fiche.titre}
        </Text>
        {fiche.themes.length > 0 && (
          <Text style={[styles.themes, couleur]} numberOfLines={1}>
            {fiche.themes.map((theme) => libellesTheme[theme]).join(', ')}
          </Text>
        )}
        <Text style={[styles.info, couleur]} numberOfLines={1}>
          {fiche.ageMin}–{fiche.ageMax} ans · {duree(fiche.dureeMinutes)} · par {fiche.auteur}
        </Text>
        <Text style={[styles.info, couleur]} numberOfLines={1}>
          {fiche.materiel.length > 0
            ? `Il te faut : ${fiche.materiel.join(', ')}`
            : 'Aucun matériel indiqué'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { flex: 1, borderRadius: 24, overflow: 'hidden', userSelect: 'none' },
  image: { flex: 1, minHeight: 90, backgroundColor: couleurs.trait },
  textes: { gap: 5, padding: 20, paddingTop: 14 },
  info: { fontFamily: polices.texteMoyen, fontSize: 15, lineHeight: 21 },
  themes: { fontFamily: polices.texteGras, fontSize: 16, lineHeight: 22 },
  titre: { fontFamily: polices.titre, fontSize: 32, lineHeight: 40 },
});
