import { libellesTypeStructure, type OffreResume } from '@ramdam/shared';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { CalendarDays, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { couleurs, polices } from '@/constants/theme';
import { departProche, dureeOffre, jourEtMois, periode } from '@/lib/format';
import { imageDOffre } from '@/lib/images';

type Props = {
  offre: OffreResume;
  // Position dans la liste : décale l'apparition.
  position: number;
};

// Une offre présentée comme une affiche : la photo avec la date de début en grand,
// puis le poste, la ville et la période.
export function CarteOffre({ offre, position }: Props) {
  const { jour, mois } = jourEtMois(new Date(offre.dateDebut));
  const duree = dureeOffre(offre.dateDebut, offre.dateFin);
  // Clôturée (poste pourvu) ou masquée par la modération : l'offre n'est plus active.
  const cloturee = offre.statut !== 'OUVERTE';
  const bientot = cloturee ? null : departProche(offre.dateDebut);

  // La carte s'enfonce un peu sous le doigt, puis revient avec un léger rebond.
  const echelle = useSharedValue(1);
  const styleAppui = useAnimatedStyle(() => ({ transform: [{ scale: echelle.value }] }));

  return (
    // Apparition en cascade : chaque carte arrive un peu après la précédente (6 au plus).
    <Animated.View entering={FadeInDown.delay((position % 10) * 70).duration(380)}>
      <Link href={{ pathname: '/offres/[id]', params: { id: offre.id } }} asChild>
        <Pressable
          onPressIn={() => (echelle.value = withSpring(0.97, { damping: 15 }))}
          onPressOut={() => (echelle.value = withSpring(1, { damping: 12 }))}
          accessibilityLabel={`${offre.intitule}, ${offre.structure}, ${offre.ville}, ${periode(new Date(offre.dateDebut), new Date(offre.dateFin))}${cloturee ? ', poste pourvu' : ''}`}
        >
          <Animated.View style={[styles.carte, styleAppui]}>
            <View>
              <Image
                source={imageDOffre(offre)}
                style={[styles.photo, cloturee && styles.photoPassee]}
                contentFit="cover"
                transition={200}
              />
              <Text style={styles.type}>{libellesTypeStructure[offre.typeStructure]}</Text>
              {/* La date de début, en grand : c'est elle qui décide si on est disponible. */}
              <View style={styles.date}>
                <Text style={styles.jour}>{jour}</Text>
                <Text style={styles.mois}>{mois}</Text>
              </View>
              {cloturee && (
                <View style={styles.tampon}>
                  <Text style={styles.texteTampon}>
                    {offre.statut === 'MASQUEE' ? 'Masquée' : 'Poste pourvu'}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.textes}>
              {bientot && <Text style={styles.bientot}>{bientot}</Text>}
              <Text style={styles.intitule} numberOfLines={2}>
                {offre.intitule}
              </Text>
              <Text style={styles.structure} numberOfLines={1}>
                {offre.structure}
              </Text>
              <View style={styles.infos}>
                <View style={styles.info}>
                  <MapPin size={15} color={couleurs.encre} strokeWidth={2.2} />
                  <Text style={styles.texteInfo} numberOfLines={1}>
                    <Text style={styles.ville}>{offre.ville}</Text> · {offre.region}
                  </Text>
                </View>
                <View style={styles.info}>
                  <CalendarDays size={15} color={couleurs.encre} strokeWidth={2.2} />
                  <Text style={styles.texteInfo} numberOfLines={1}>
                    {periode(new Date(offre.dateDebut), new Date(offre.dateFin))}
                    {duree && ` · ${duree}`}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </Pressable>
      </Link>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  carte: { borderBottomWidth: 1, borderColor: couleurs.trait },
  photo: { height: 190, borderRadius: 20, backgroundColor: couleurs.trait },
  photoPassee: { opacity: 0.55 },
  type: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopRightRadius: 14,
    backgroundColor: couleurs.surface,
    fontFamily: polices.texteGras,
    fontSize: 13,
    color: couleurs.encre,
  },
  date: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 76,
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 8,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: couleurs.encre,
  },
  jour: { fontFamily: polices.titre, fontSize: 34, lineHeight: 39, color: couleurs.surface },
  mois: { fontFamily: polices.texteGras, fontSize: 14, color: couleurs.surface },
  tampon: {
    position: 'absolute',
    top: 62,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: couleurs.erreur,
    transform: [{ rotate: '-8deg' }],
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  texteTampon: {
    fontFamily: polices.titre,
    fontSize: 19,
    lineHeight: 22,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: couleurs.erreur,
  },
  textes: { gap: 4, paddingTop: 12, paddingBottom: 16 },
  bientot: { fontFamily: polices.texteGras, fontSize: 14, color: couleurs.erreur },
  intitule: { fontFamily: polices.titre, fontSize: 25, lineHeight: 28, color: couleurs.encre },
  structure: { fontFamily: polices.texteMoyen, fontSize: 14, color: couleurs.encre2 },
  infos: { gap: 5, marginTop: 6 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  texteInfo: { flex: 1, fontFamily: polices.texte, fontSize: 14, color: couleurs.encre2 },
  ville: { fontFamily: polices.texteGras, color: couleurs.encre },
});
