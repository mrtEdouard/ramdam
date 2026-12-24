import { niveauPour, type Profil } from '@ramdam/shared';
import { BadgeCheck, Info } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/avatar';
import { Embleme } from '@/components/embleme';
import { couleurs, polices } from '@/constants/theme';
import { compteur, moisEtAnnee } from '@/lib/format';

type Props = {
  profil: Profil;
  // Sur son propre profil : un appui sur la ligne du niveau affiche le barème d'XP.
  surNiveau?: () => void;
};

// En-tête d'un profil, à la manière d'un réseau social : la photo et les compteurs
// sur une ligne, puis le pseudo, le rôle, le niveau et la bio.
// Utilisé pour son propre profil et pour le profil public des autres animateurs.
export function CarteProfil({ profil, surNiveau }: Props) {
  const { actuel } = niveauPour(profil.xp);
  const niveau = `Niveau ${actuel.numero} · ${actuel.nom}`;

  return (
    <View style={styles.entete}>
      <View style={styles.ligne}>
        {/* La photo et l'emblème du rang posé dessus, comme un badge. */}
        <View>
          <Avatar pseudo={profil.pseudo} url={profil.avatarUrl} taille={88} />
          <View
            style={styles.embleme}
            accessible
            accessibilityLabel={`Emblème niveau ${actuel.numero}, ${actuel.nom}`}
          >
            <Embleme niveau={actuel.numero} taille={46} />
          </View>
        </View>

        <View style={styles.compteurs}>
          <Compteur
            valeur={profil.fichesPubliees}
            libelle={profil.fichesPubliees > 1 ? 'activités' : 'activité'}
          />
          <Compteur valeur={profil.aimesRecus} libelle="j’aime" />
          <Compteur valeur={profil.xp} libelle="XP" />
        </View>
      </View>

      <View style={styles.identite}>
        <View style={styles.lignePseudo}>
          <Text style={styles.pseudo} accessibilityRole="header">
            {profil.pseudo}
          </Text>
          {profil.role === 'DIRECTEUR' && (
            <View style={styles.badge}>
              <BadgeCheck size={14} color={couleurs.encre} strokeWidth={2.2} />
              <Text style={styles.texteBadge}>Directeur</Text>
            </View>
          )}
        </View>

        {surNiveau ? (
          <Pressable
            onPress={surNiveau}
            style={styles.ligneNiveau}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`${niveau}. Comment gagner de l’XP`}
          >
            <Text style={styles.niveau}>{niveau}</Text>
            <Info size={15} color={couleurs.surEncre} strokeWidth={2} />
          </Pressable>
        ) : (
          <Text style={styles.niveau}>{niveau}</Text>
        )}

        {profil.bio && <Text style={styles.bio}>{profil.bio}</Text>}

        <Text style={styles.depuis}>
          {/* Le badge dit déjà « Directeur » : on ne le répète pas ici. */}
          {profil.role === 'DIRECTEUR' ? 'Membre' : 'Animateur · membre'} depuis{' '}
          {moisEtAnnee(new Date(profil.membreDepuis))}
        </Text>
      </View>
    </View>
  );
}

function Compteur({ valeur, libelle }: { valeur: number; libelle: string }) {
  return (
    <View style={styles.compteur} accessible accessibilityLabel={`${valeur} ${libelle}`}>
      <Text style={styles.valeur}>{compteur(valeur)}</Text>
      <Text style={styles.libelle}>{libelle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  entete: {
    gap: 14,
    // Bandeau bord à bord : on annule la marge de la page. Les insignes brillent sur l'encre.
    marginHorizontal: -20,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
    backgroundColor: couleurs.encre,
  },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  embleme: { position: 'absolute', right: -12, bottom: -8 },
  compteurs: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  compteur: { alignItems: 'center', gap: 1, paddingHorizontal: 2 },
  valeur: { fontFamily: polices.titre, fontSize: 27, lineHeight: 31, color: couleurs.surface },
  libelle: { fontFamily: polices.texte, fontSize: 13, color: couleurs.surEncre },
  identite: { gap: 4 },
  lignePseudo: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  pseudo: { fontFamily: polices.titre, fontSize: 33, lineHeight: 38, color: couleurs.surface },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: couleurs.jaune,
  },
  texteBadge: { fontFamily: polices.texteGras, fontSize: 13, color: couleurs.encre },
  ligneNiveau: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  niveau: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.jaune },
  bio: {
    marginTop: 4,
    fontFamily: polices.texte,
    fontSize: 15,
    lineHeight: 21,
    color: couleurs.surface,
  },
  depuis: { marginTop: 2, fontFamily: polices.texte, fontSize: 13, color: couleurs.surEncre },
});
