import { libelleType, type FicheResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { duree } from '@/lib/format';
import { imageDeFiche } from '@/lib/images';

const statuts = {
  BROUILLON: { libelle: 'Brouillon', couleur: couleurs.encre },
  MASQUEE: { libelle: 'Masquée', couleur: couleurs.erreur },
  PUBLIEE: null,
};

// Une fiche dans une liste : la photo à gauche, les informations sur l'aplat de son type.
// avecStatut affiche « Brouillon » ou « Masquée » (utile dans « Mes fiches »).
export function LigneFiche({
  fiche,
  avecStatut = false,
}: {
  fiche: FicheResume;
  avecStatut?: boolean;
}) {
  const statut = avecStatut ? statuts[fiche.statut] : null;
  const { fond, texte } = aplatsTypes[fiche.type];

  return (
    <Link href={{ pathname: '/fiches/[id]', params: { id: fiche.id } }} asChild>
      <Pressable
        // Link asChild n'accepte pas une liste de styles sur le web : on les fusionne.
        style={{ ...styles.ligne, backgroundColor: fond }}
        accessibilityLabel={`${fiche.titre}, ${libelleType(fiche)}, ${fiche.ageMin} à ${fiche.ageMax} ans, par ${fiche.auteur}${statut ? `, ${statut.libelle}` : ''}`}
      >
        <Image
          source={imageDeFiche(fiche)}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
        <View style={styles.textes}>
          <View style={styles.entete}>
            <Text style={[styles.type, { color: texte }]}>{libelleType(fiche)}</Text>
            {statut && (
              <Text style={[styles.statut, { color: statut.couleur }]}>{statut.libelle}</Text>
            )}
          </View>
          <Text style={[styles.titre, { color: texte }]} numberOfLines={2}>
            {fiche.titre}
          </Text>
          <View style={styles.infos}>
            <Text style={[styles.texteInfo, { color: texte }]}>
              {fiche.ageMin}–{fiche.ageMax} ans · {duree(fiche.dureeMinutes)} · {fiche.auteur}
            </Text>
            {fiche.aimes > 0 && (
              <View style={styles.aimes}>
                <Heart size={13} color={texte} fill={texte} />
                <Text style={[styles.texteInfo, { color: texte }]}>{fiche.aimes}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', minHeight: 116, borderRadius: 20, overflow: 'hidden' },
  image: { width: 116, backgroundColor: couleurs.trait },
  textes: { flex: 1, justifyContent: 'center', gap: 3, padding: 12 },
  entete: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  type: { fontFamily: polices.texteGras, fontSize: 13 },
  statut: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: couleurs.surface,
    fontFamily: polices.texteGras,
    fontSize: 11,
  },
  titre: { fontFamily: polices.titre, fontSize: 20, lineHeight: 23 },
  infos: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  texteInfo: { fontFamily: polices.texteMoyen, fontSize: 13 },
  aimes: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
