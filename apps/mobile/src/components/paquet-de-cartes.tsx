import type { FicheResume } from '@ramdam/shared';
import { Heart, Undo2, X } from 'lucide-react-native';
import { useImperativeHandle, useRef, type ReactNode, type Ref } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { CartePioche } from '@/components/carte-pioche';
import { couleurs, polices } from '@/constants/theme';

// Au-delà de cette distance, ou d'un geste vif, la carte part.
const SEUIL = 100;
const VITESSE = 700;

type Props = {
  fiches: FicheResume[]; // celles qui restent, la première sur le dessus
  lieuDemande: boolean;
  decider: (garder: boolean) => void;
  annuler: (() => void) | null; // null : aucune carte jouée
  ouvrir: (id: string) => void;
};

// Le paquet : on glisse la carte à droite pour garder l'activité, à gauche pour passer.
// Les boutons font la même chose, pour la souris, le clavier et les lecteurs d'écran.
export function PaquetDeCartes({ fiches, lieuDemande, decider, annuler, ouvrir }: Props) {
  const { height } = useWindowDimensions();
  const carte = useRef<CommandeCarte>(null);
  const [fiche, suivante] = fiches;
  // L'en-tête, les boutons et la barre du bas restent visibles, même sur un petit téléphone.
  const hauteur = Math.min(Math.max(height - 430, 300), 480);

  return (
    <GestureHandlerRootView style={styles.paquet}>
      <View style={{ height: hauteur }}>
        {suivante && (
          <View style={styles.dessous} aria-hidden pointerEvents="none">
            <CartePioche fiche={suivante} lieuDemande={lieuDemande} />
          </View>
        )}
        {/* key : chaque fiche a sa propre carte, posée au centre. */}
        <CarteAGlisser key={fiche.id} ref={carte} decider={decider}>
          <CartePioche fiche={fiche} lieuDemande={lieuDemande} />
        </CarteAGlisser>
      </View>

      <View style={styles.boutons}>
        <BoutonRond
          libelle="Passer"
          fond={couleurs.erreur}
          onPress={() => carte.current?.partir(false)}
        >
          <X size={32} color={couleurs.surface} strokeWidth={3} />
        </BoutonRond>
        <View style={styles.milieu}>
          <Pressable
            onPress={() => ouvrir(fiche.id)}
            style={styles.lien}
            accessibilityRole="button"
          >
            <Text style={styles.texteLien}>Lire la fiche</Text>
          </Pressable>
          {annuler && (
            <Pressable onPress={annuler} style={styles.annuler} accessibilityRole="button">
              <Undo2 size={18} color={couleurs.encre} strokeWidth={2.5} />
              <Text style={styles.texteAnnuler}>Revenir</Text>
            </Pressable>
          )}
        </View>
        <BoutonRond
          libelle="Garder"
          fond={couleurs.sapin}
          onPress={() => carte.current?.partir(true)}
        >
          <Heart size={30} color={couleurs.surface} fill={couleurs.surface} />
        </BoutonRond>
      </View>
    </GestureHandlerRootView>
  );
}

type CommandeCarte = { partir: (garder: boolean) => void };

function CarteAGlisser({
  decider,
  children,
  ref,
}: {
  decider: (garder: boolean) => void;
  children: ReactNode;
  ref: Ref<CommandeCarte>;
}) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  // Une carte ne se joue qu'une fois, même si on appuie deux fois très vite.
  const partie = useRef(false);

  function partir(garder: boolean) {
    if (partie.current) {
      return;
    }
    partie.current = true;
    x.value = withTiming((garder ? 1 : -1) * (width + 80), { duration: 240 }, () => {
      scheduleOnRN(decider, garder);
    });
  }
  useImperativeHandle(ref, () => ({ partir }));

  const glisser = usePanGesture({
    // Un geste vertical fait défiler la page : la carte ne prend que l'horizontal.
    activeOffsetX: [-12, 12],
    failOffsetY: [-16, 16],
    onUpdate: (e) => {
      'worklet';
      x.value = e.translationX;
    },
    onDeactivate: (e) => {
      'worklet';
      const vif = Math.abs(e.velocityX) > VITESSE && e.velocityX * e.translationX > 0;
      if (!e.canceled && (vif || Math.abs(e.translationX) > SEUIL)) {
        scheduleOnRN(partir, e.translationX > 0);
      } else {
        x.value = withSpring(0, { damping: 18 });
      }
    },
  });

  const position = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { rotate: `${interpolate(x.value, [-300, 300], [-14, 14])}deg` },
    ],
  }));
  const tamponGarde = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [15, SEUIL], [0, 1], 'clamp'),
  }));
  const tamponPasse = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [-SEUIL, -15], [1, 0], 'clamp'),
  }));

  return (
    <GestureDetector gesture={glisser} touchAction="pan-y">
      <Animated.View style={[styles.dessus, position]}>
        {children}
        <Animated.View style={[styles.tampon, styles.garde, tamponGarde]} aria-hidden>
          <Text style={styles.texteTampon}>Je garde !</Text>
        </Animated.View>
        <Animated.View style={[styles.tampon, styles.passe, tamponPasse]} aria-hidden>
          <Text style={styles.texteTampon}>Je passe</Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

function BoutonRond({
  libelle,
  fond,
  onPress,
  children,
}: {
  libelle: string;
  fond: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.rond, { backgroundColor: fond }, pressed && styles.appuye]}
      accessibilityRole="button"
      accessibilityLabel={libelle}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // GestureHandlerRootView prend tout l'écran par défaut : ici, seulement la hauteur du paquet.
  paquet: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', gap: 18 },
  dessus: { flex: 1, cursor: 'grab' },
  dessous: { ...StyleSheet.absoluteFill, transform: [{ translateY: 10 }, { scale: 0.95 }] },
  tampon: {
    position: 'absolute',
    top: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: couleurs.surface,
  },
  garde: { left: 20, backgroundColor: couleurs.sapin, transform: [{ rotate: '-10deg' }] },
  passe: { right: 20, backgroundColor: couleurs.erreur, transform: [{ rotate: '10deg' }] },
  texteTampon: {
    fontFamily: polices.titre,
    fontSize: 28,
    lineHeight: 34,
    color: couleurs.surface,
  },
  boutons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rond: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appuye: { transform: [{ scale: 0.93 }] },
  milieu: { flexShrink: 1, alignItems: 'center' },
  lien: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  texteLien: {
    fontFamily: polices.texteGras,
    fontSize: 16,
    textDecorationLine: 'underline',
    color: couleurs.encre,
  },
  annuler: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  texteAnnuler: { fontFamily: polices.texteMoyen, fontSize: 15, color: couleurs.encre },
});
