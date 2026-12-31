import {
  libellesLieuFiche,
  libellesTheme,
  libelleType,
  type EtatAime,
  type FicheDetail,
} from '@ramdam/shared';
import { Image } from 'expo-image';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Bookmark, BookmarkCheck, Heart, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '@/components/avatar';
import { BoutonSignaler } from '@/components/bouton-signaler';
import { Bouton } from '@/components/bouton';
import { DossiersDeFiche } from '@/components/dossiers-de-fiche';
import { Commentaires } from '@/components/commentaires';
import { MessageErreur } from '@/components/message-erreur';
import { aplatsTypes, couleurs, polices } from '@/constants/theme';
import { useToast } from '@/components/toast';
import { useRequete } from '@/hooks/use-requete';
import { appeler, ErreurApi } from '@/lib/api';
import { confirmer } from '@/lib/confirmer';
import { depuis, duree } from '@/lib/format';
import { adresseImage, imageDeFiche } from '@/lib/images';
import { useSession } from '@/session/session-context';

export default function DetailFiche() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const { donnees: fiche, erreur, recharger } = useRequete<FicheDetail>(`/fiches/${id}`);
  const [action, setAction] = useState<'publier' | 'supprimer' | null>(null);
  // Réponses de l'API après un « j'aime » ou un ajout à la galerie : elles remplacent
  // les valeurs de la fiche chargée, sans avoir à la recharger en entier.
  const [etatAime, setEtatAime] = useState<EtatAime | null>(null);
  const [dansLaMalle, setDansLaMalle] = useState<boolean | null>(null);
  const afficherToast = useToast();
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  // Photo de la galerie affichée en grand, ou null.
  const [photoOuverte, setPhotoOuverte] = useState<string | null>(null);

  if (erreur) {
    return (
      <View style={styles.centre}>
        <MessageErreur message={erreur} />
      </View>
    );
  }
  if (!fiche || !session) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator color={couleurs.corail} accessibilityLabel="Chargement de la fiche" />
      </View>
    );
  }

  async function publier() {
    setAction('publier');
    try {
      await appeler('PATCH', `/fiches/${id}`, session!.jeton, { publier: true });
      await recharger();
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de publier la fiche.');
    } finally {
      setAction(null);
    }
  }

  async function supprimer() {
    const ok = await confirmer(
      'Supprimer cette fiche ?',
      'Elle disparaîtra pour tout le monde. C’est définitif.',
      'Supprimer',
    );
    if (!ok) {
      return;
    }
    setAction('supprimer');
    try {
      await appeler('DELETE', `/fiches/${id}`, session!.jeton);
      // Retour à l'écran précédent ; ouvert par un lien direct, il n'y en a pas : on va à la galerie.
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/galerie');
      }
    } catch (e) {
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de supprimer la fiche.');
      setAction(null);
    }
  }

  const aimes = etatAime?.aimes ?? fiche.aimes;
  const aimeeParMoi = etatAime?.aimeeParMoi ?? fiche.aimeeParMoi;
  const dansMaMalle = dansLaMalle ?? fiche.dansMaMalle;

  // Le bouton change tout de suite (mise à jour « optimiste ») ; si l'API refuse,
  // on revient à l'état précédent et on affiche le message.
  async function basculerAime() {
    const precedent = { aimes, aimeeParMoi, xpGagne: 0 };
    setEtatAime({ aimes: aimes + (aimeeParMoi ? -1 : 1), aimeeParMoi: !aimeeParMoi, xpGagne: 0 });
    try {
      const etat = await appeler<EtatAime>(
        aimeeParMoi ? 'DELETE' : 'PUT',
        `/fiches/${id}/aime`,
        session!.jeton,
      );
      setEtatAime(etat);
      if (etat.xpGagne > 0) {
        afficherToast(`+${etat.xpGagne} XP pour avoir aimé cette fiche`);
      }
    } catch (e) {
      setEtatAime(precedent);
      setErreurAction(
        e instanceof ErreurApi ? e.message : 'Impossible d’enregistrer ton « j’aime ».',
      );
    }
  }

  async function basculerMalle() {
    setDansLaMalle(!dansMaMalle);
    try {
      await appeler(dansMaMalle ? 'DELETE' : 'PUT', `/fiches/${id}/malle`, session!.jeton);
    } catch (e) {
      setDansLaMalle(dansMaMalle);
      setErreurAction(e instanceof ErreurApi ? e.message : 'Impossible de modifier ta galerie.');
    }
  }

  const aplat = aplatsTypes[fiche.type];
  const participants =
    fiche.nbParticipantsMin && fiche.nbParticipantsMax
      ? `${fiche.nbParticipantsMin} à ${fiche.nbParticipantsMax}`
      : fiche.nbParticipantsMin
        ? `${fiche.nbParticipantsMin} et plus`
        : fiche.nbParticipantsMax
          ? `jusqu’à ${fiche.nbParticipantsMax}`
          : null;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Image
        source={imageDeFiche(fiche)}
        style={styles.image}
        contentFit="cover"
        transition={150}
      />

      <View style={[styles.bandeau, { backgroundColor: aplat.fond }]}>
        <View style={styles.ligneType}>
          <Text style={[styles.type, { color: aplat.texte }]}>
            {libelleType(fiche)}
            {fiche.lieu && ` · ${libellesLieuFiche[fiche.lieu]}`}
          </Text>
          {fiche.statut === 'BROUILLON' && <Text style={styles.brouillon}>Brouillon</Text>}
          {fiche.statut === 'MASQUEE' && (
            <Text style={styles.masquee}>Masquée par la modération</Text>
          )}
        </View>
        <Text style={[styles.titre, { color: aplat.texte }]} accessibilityRole="header">
          {fiche.titre}
        </Text>
        {fiche.themes.length > 0 && (
          <Text style={[styles.themes, { color: aplat.texte }]}>
            {fiche.themes.map((theme) => libellesTheme[theme]).join(', ')}
          </Text>
        )}
      </View>

      <View style={styles.contenu}>
        <View style={styles.auteur}>
          {/* Le pseudo de l'auteur mène à son profil public. */}
          <Link href={{ pathname: '/profils/[pseudo]', params: { pseudo: fiche.auteur } }} asChild>
            <Pressable
              style={styles.lienAuteur}
              accessibilityRole="link"
              accessibilityLabel={`Voir le profil de ${fiche.auteur}`}
            >
              <Avatar pseudo={fiche.auteur} url={fiche.auteurAvatar} taille={32} />
              <Text style={styles.pseudo}>{fiche.auteur}</Text>
            </Pressable>
          </Link>
          {fiche.publieeLe && (
            <Text style={styles.date}>· {depuis(new Date(fiche.publieeLe))}</Text>
          )}
          {fiche.estAuteur && (
            <View style={styles.aimes} accessibilityLabel={`${aimes} j'aime`}>
              <Heart
                size={18}
                color={couleurs.corail}
                fill={aimes > 0 ? couleurs.corail : 'none'}
              />
              <Text style={styles.nombreAimes}>{aimes}</Text>
            </View>
          )}
        </View>

        {/* On aime et on garde les fiches des autres, pas les siennes. */}
        {!fiche.estAuteur && (
          <View style={styles.reactions}>
            <Pressable
              onPress={basculerAime}
              style={[styles.reaction, aimeeParMoi && styles.reactionActive]}
              accessibilityRole="button"
              aria-selected={aimeeParMoi}
              accessibilityLabel={`${aimeeParMoi ? 'Retirer mon j’aime' : 'J’aime'}, ${aimes} j’aime`}
            >
              <Heart
                size={20}
                color={couleurs.corail}
                fill={aimeeParMoi ? couleurs.corail : 'none'}
                strokeWidth={2}
              />
              <Text style={styles.texteReaction}>{aimes}</Text>
            </Pressable>
            <Pressable
              onPress={basculerMalle}
              style={[styles.reaction, styles.reactionMalle, dansMaMalle && styles.reactionActive]}
              accessibilityRole="button"
              aria-selected={dansMaMalle}
            >
              {dansMaMalle ? (
                <BookmarkCheck size={20} color={couleurs.corail} strokeWidth={2} />
              ) : (
                <Bookmark size={20} color={couleurs.encre} strokeWidth={2} />
              )}
              <Text style={styles.texteReaction}>
                {dansMaMalle ? 'Dans ma galerie' : 'Ajouter à ma galerie'}
              </Text>
            </Pressable>
          </View>
        )}
        {!fiche.estAuteur && erreurAction && <MessageErreur message={erreurAction} />}

        <View style={styles.infos}>
          <Info libelle="Âges" valeur={`${fiche.ageMin} à ${fiche.ageMax} ans`} />
          <Info libelle="Durée" valeur={duree(fiche.dureeMinutes)} />
          {participants && <Info libelle="Participants" valeur={participants} />}
        </View>

        {/* Équipes, minuteur, scores, puis XP à la fin (RG-30) : une fiche publiée, même la sienne,
            et seulement si l'activité se joue en équipes (RG-33). */}
        {fiche.statut === 'PUBLIEE' && fiche.enEquipes && (
          <Bouton
            titre="Lancer l’activité"
            onPress={() =>
              router.push({ pathname: '/fiches/[id]/lancer', params: { id: fiche.id } })
            }
          />
        )}

        {(fiche.statut === 'PUBLIEE' || fiche.estAuteur) && (
          <Bouton
            titre="Mettre dans mon agenda"
            variante="secondaire"
            onPress={() =>
              router.push({ pathname: '/agenda/ajouter', params: { ficheId: fiche.id } })
            }
          />
        )}

        {(fiche.estAuteur || dansMaMalle) && <DossiersDeFiche ficheId={fiche.id} />}

        {fiche.objectifs.length > 0 && (
          <Section titre="Objectifs">
            <Liste mots={fiche.objectifs} couleur={aplat.fond} />
          </Section>
        )}
        {fiche.materiel.length > 0 && (
          <Section titre="Matériel">
            <Liste mots={fiche.materiel} couleur={aplat.fond} />
          </Section>
        )}
        <Section titre="Déroulement">
          <Text style={styles.texte}>{fiche.deroulement}</Text>
        </Section>

        {fiche.photos.length > 0 && (
          <Section titre={`Photos (${fiche.photos.length})`}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.galerie}
            >
              {fiche.photos.map((photo, position) => (
                <Pressable
                  key={photo.id}
                  onPress={() => setPhotoOuverte(photo.url)}
                  accessibilityRole="imagebutton"
                  accessibilityLabel={`Agrandir la photo ${position + 1}`}
                >
                  <Image
                    source={adresseImage(photo.url)}
                    style={styles.vignette}
                    contentFit="cover"
                  />
                </Pressable>
              ))}
            </ScrollView>
          </Section>
        )}

        {/* Actions réservées à l'auteur (RG-06). L'API vérifie aussi : ce n'est qu'un affichage. */}
        {fiche.estAuteur && (
          <View style={styles.actions}>
            {erreurAction && <MessageErreur message={erreurAction} />}
            {fiche.statut === 'BROUILLON' && (
              <Bouton
                titre="Publier la fiche"
                onPress={publier}
                chargement={action === 'publier'}
              />
            )}
            <Bouton
              titre="Modifier"
              variante="secondaire"
              onPress={() =>
                router.push({ pathname: '/fiches/[id]/modifier', params: { id: fiche.id } })
              }
            />
            <Bouton
              titre="Supprimer"
              variante="danger"
              onPress={supprimer}
              chargement={action === 'supprimer'}
            />
          </View>
        )}

        {/* Signaler la fiche d'un autre (RG-20), discrètement, avant les commentaires. */}
        {!fiche.estAuteur && fiche.statut === 'PUBLIEE' && (
          <View style={styles.signaler}>
            <BoutonSignaler cible="FICHE" cibleId={fiche.id} />
          </View>
        )}

        {/* On ne commente qu'une fiche publiée (l'API le vérifie aussi). */}
        {fiche.statut === 'PUBLIEE' && <Commentaires ficheId={fiche.id} />}
      </View>

      {/* Photo de la galerie en plein écran ; un appui n'importe où la referme. */}
      <Modal
        visible={photoOuverte !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPhotoOuverte(null)}
      >
        <Pressable
          style={styles.plein}
          onPress={() => setPhotoOuverte(null)}
          accessibilityLabel="Fermer la photo"
        >
          {photoOuverte && (
            <Image
              source={adresseImage(photoOuverte)}
              style={styles.photoPleine}
              contentFit="contain"
            />
          )}
          <View style={styles.fermer}>
            <X size={22} color={couleurs.surface} />
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

// Une ligne par mot, avec un plot carré à la couleur du type d'activité.
function Liste({ mots, couleur }: { mots: string[]; couleur: string }) {
  return (
    <View style={styles.listeMots}>
      {mots.map((mot) => (
        <View key={mot} style={styles.ligneMot}>
          <View style={[styles.plot, { backgroundColor: couleur }]} />
          <Text style={styles.mot}>{mot}</Text>
        </View>
      ))}
    </View>
  );
}

function Info({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <View style={styles.info} accessible accessibilityLabel={`${libelle} : ${valeur}`}>
      <Text style={styles.libelleInfo}>{libelle}</Text>
      <Text style={styles.valeurInfo}>{valeur}</Text>
    </View>
  );
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.titreSection} accessibilityRole="header">
        {titre}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: couleurs.fond,
  },
  page: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingBottom: 40 },
  image: { height: 220, backgroundColor: couleurs.trait },
  bandeau: { gap: 6, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18 },
  contenu: { gap: 18, padding: 20 },
  ligneType: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  type: {
    fontFamily: polices.texteGras,
    fontSize: 15,
  },
  brouillon: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: couleurs.trait,
    fontFamily: polices.texteGras,
    fontSize: 12,
    color: couleurs.encre2,
  },
  signaler: { alignItems: 'flex-end' },
  masquee: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: couleurs.erreurDoux,
    fontFamily: polices.texteGras,
    fontSize: 12,
    color: couleurs.erreur,
  },
  themes: { fontFamily: polices.texteMoyen, fontSize: 16, lineHeight: 22 },
  titre: { fontFamily: polices.titre, fontSize: 40, lineHeight: 46 },
  auteur: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pseudo: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.encre },
  date: { fontFamily: polices.texte, fontSize: 14, color: couleurs.encre2 },
  aimes: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 'auto' },
  lienAuteur: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nombreAimes: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.encre },
  reactions: { flexDirection: 'row', gap: 10 },
  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  reactionMalle: { flex: 1 },
  reactionActive: { borderColor: couleurs.corail, backgroundColor: couleurs.corailDoux },
  texteReaction: { fontFamily: polices.texteGras, fontSize: 15, color: couleurs.encre },
  infos: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: couleurs.trait,
  },
  info: { flex: 1, gap: 0, paddingVertical: 12, paddingRight: 8 },
  libelleInfo: { fontFamily: polices.texte, fontSize: 13, color: couleurs.encre2 },
  valeurInfo: { fontFamily: polices.titre, fontSize: 20, lineHeight: 23, color: couleurs.encre },
  section: { gap: 6 },
  titreSection: {
    fontFamily: polices.titre,
    fontSize: 18,
    lineHeight: 21,
    color: couleurs.encre,
  },
  texte: { fontFamily: polices.texte, fontSize: 16, lineHeight: 24, color: couleurs.encre },
  actions: { gap: 10, marginTop: 8, borderRadius: 4 },
  listeMots: { gap: 6 },
  ligneMot: { flexDirection: 'row', gap: 10 },
  plot: { width: 8, height: 8, marginTop: 8 },
  mot: { flex: 1, fontFamily: polices.texte, fontSize: 16, lineHeight: 24, color: couleurs.encre },
  galerie: { gap: 10 },
  vignette: { width: 120, height: 120, borderRadius: 14, backgroundColor: couleurs.trait },
  plein: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 14, 25, 0.95)',
  },
  photoPleine: { width: '100%', height: '80%' },
  fermer: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
});
