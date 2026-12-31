import { libellesTheme, libelleType, type Dossier, type FicheResume } from '@ramdam/shared';
import { lireRecherche } from './recherche';

// Sans majuscules ni accents : « ete » trouve « Été ».
const simplifier = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

// Cherche chaque mot dans le titre, le type, les thèmes, le matériel, l'auteur et le nom des dossiers.
// « 8 ans » garde les fiches qui conviennent à cet âge, comme sur l'accueil.
export function chercherDansGalerie(fiches: FicheResume[], dossiers: Dossier[], saisie: string) {
  const { mots, age } = lireRecherche(saisie);
  const cherches = simplifier(mots).split(/\s+/).filter(Boolean);
  return fiches.filter((fiche) => {
    const rangee = dossiers.filter((dossier) => dossier.ficheIds.includes(fiche.id));
    const texte = simplifier(
      [
        fiche.titre,
        libelleType(fiche),
        fiche.auteur,
        ...fiche.materiel,
        ...fiche.themes.map((theme) => libellesTheme[theme]),
        ...rangee.map(({ nom }) => nom),
      ].join(' '),
    );
    const bonAge = age === undefined || (fiche.ageMin <= age && age <= fiche.ageMax);
    return bonAge && cherches.every((mot) => texte.includes(mot));
  });
}
