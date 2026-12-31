import type { FicheResume } from '@ramdam/shared';
import { adressePioche, preparerPaquet } from '../pioche';

const fiche = (id: string, lieu: FicheResume['lieu']) => ({ id, lieu }) as FicheResume;

describe('adressePioche', () => {
  it('envoie toutes les réponses à l’API', () => {
    expect(
      adressePioche({ themes: ['LOGIQUE'], lieu: 'EXTERIEUR', age: 8, enfants: 12, dureeMax: 60 }),
    ).toBe('/fiches?age=8&participants=12&parPage=50&themes=LOGIQUE&lieu=EXTERIEUR&dureeMax=60');
  });

  it('ne filtre pas sur « peu importe »', () => {
    expect(adressePioche({ themes: [], lieu: null, age: 8, enfants: 12, dureeMax: null })).toBe(
      '/fiches?age=8&participants=12&parPage=50',
    );
  });
});

describe('preparerPaquet', () => {
  const fiches = [fiche('a', null), fiche('b', 'PARTOUT'), fiche('c', 'INTERIEUR')];

  it('garde toutes les fiches, une seule fois chacune', () => {
    const ids = preparerPaquet(fiches, null).map((f) => f.id);
    expect(ids.sort()).toEqual(['a', 'b', 'c']);
  });

  it('met les fiches sans lieu en dernier quand un lieu est demandé (RG-31)', () => {
    for (const hasard of [() => 0, () => 0.5, () => 0.99]) {
      expect(preparerPaquet(fiches, 'INTERIEUR', hasard).at(-1)?.id).toBe('a');
    }
  });
});
