import { lireRecherche } from '@/lib/recherche';

describe('lireRecherche', () => {
  it('sépare les mots cherchés et l’âge (« 8 ans »)', () => {
    expect(lireRecherche('veillée 8 ans')).toEqual({ mots: 'veillée', age: 8 });
  });

  it('accepte « an » au singulier et l’âge seul', () => {
    expect(lireRecherche('5 an')).toEqual({ mots: '', age: 5 });
  });

  it('garde un nombre hors de 3 à 17 ans comme un simple mot (RG-07)', () => {
    expect(lireRecherche('20 ans de colo')).toEqual({ mots: '20 ans de colo' });
  });

  it('sans âge, ne garde que les mots, sans espaces autour', () => {
    expect(lireRecherche('  loup  ')).toEqual({ mots: 'loup' });
  });
});
