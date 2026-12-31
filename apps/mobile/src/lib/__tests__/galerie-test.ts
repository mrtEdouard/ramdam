import type { Dossier, FicheResume } from '@ramdam/shared';
import { chercherDansGalerie } from '../galerie';

const fiche = (id: string, champs: Partial<FicheResume>) =>
  ({
    id,
    type: 'JEU',
    auteur: 'lea',
    materiel: [],
    themes: [],
    ageMin: 6,
    ageMax: 12,
    ...champs,
  }) as FicheResume;
const fiches = [
  fiche('a', { titre: 'Béret express', materiel: ['Foulards'] }),
  fiche('b', { titre: 'Loup-garou', type: 'VEILLEE', themes: ['LOGIQUE'], ageMin: 9 }),
];
const dossiers: Dossier[] = [{ id: 'd', nom: 'Été 2026', ficheIds: ['b'] }];
const ids = (saisie: string) => chercherDansGalerie(fiches, dossiers, saisie).map((f) => f.id);

describe('chercherDansGalerie', () => {
  it.each([
    ['', ['a', 'b']],
    ['beret', ['a']],
    ['FOULARD', ['a']],
    ['veillée', ['b']],
    ['ete 2026', ['b']],
    ['logique', ['b']],
    ['7 ans', ['a']],
    ['loup 10 ans', ['b']],
    ['loup foulard', []],
  ])('« %s »', (saisie, attendu) => {
    expect(ids(saisie)).toEqual(attendu);
  });
});
