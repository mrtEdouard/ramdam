import Svg, { Path } from 'react-native-svg';

type Props = { couleur: string; taille: number; portee: boolean };

// Une chasuble d'équipe. Pas encore choisie : seulement son contour.
export function Chasuble({ couleur, taille, portee }: Props) {
  return (
    <Svg width={taille} height={taille * 1.1} viewBox="0 0 40 44">
      <Path
        d="M11 3 C11 12 29 12 29 3 L36 5 C33 13 34 18 38 22 L38 41 L2 41 L2 22 C6 18 7 13 4 5 Z"
        fill={portee ? couleur : 'none'}
        stroke={couleur}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
