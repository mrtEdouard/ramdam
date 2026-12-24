import {
  classement,
  faireEquipes,
  horloge,
  lirePrenoms,
  secondesRestantes,
  type Equipe,
} from '@/lib/partie';

describe('lirePrenoms', () => {
  it('accepte une ligne par prénom ou des virgules, et ignore les vides', () => {
    expect(lirePrenoms('Léa\n\n Noah , Inès\n')).toEqual(['Léa', 'Noah', 'Inès']);
  });
});

describe('faireEquipes', () => {
  it('place chaque enfant une seule fois, dans des équipes équilibrées', () => {
    const equipes = faireEquipes({ nombre: 14, prenoms: [] }, 4);
    expect(equipes.map((e) => e.membres.length)).toEqual([4, 4, 3, 3]);
    expect(new Set(equipes.flatMap((e) => e.membres)).size).toBe(14);
  });

  it('garde deux enfants qui portent le même prénom', () => {
    const prenoms = ['Léa', 'Léa', 'Noah', 'Inès'];
    const equipes = faireEquipes({ nombre: 12, prenoms }, 2);
    expect(equipes.flatMap((e) => e.membres).sort()).toEqual([...prenoms].sort());
  });

  it('change l’ordre avec le hasard', () => {
    const groupe = { nombre: 4, prenoms: [] };
    expect(faireEquipes(groupe, 2, () => 0)[0].membres).not.toEqual(
      faireEquipes(groupe, 2, () => 0.99)[0].membres,
    );
  });
});

describe('classement', () => {
  it('donne le même rang aux ex æquo', () => {
    const equipe = (id: number, points: number): Equipe => ({ id, points, nom: '', membres: [] });
    const rangs = classement([equipe(0, 8), equipe(1, 12), equipe(2, 3), equipe(3, 8)]);
    expect(rangs.map((e) => [e.points, e.rang])).toEqual([
      [12, 1],
      [8, 2],
      [8, 2],
      [3, 4],
    ]);
  });
});

describe('minuteur', () => {
  it('calcule le temps restant à partir de l’heure de fin', () => {
    expect(secondesRestantes({ restant: 60, finLe: null }, 0)).toBe(60);
    expect(secondesRestantes({ restant: 60, finLe: 60_000 }, 45_500)).toBe(15);
    expect(secondesRestantes({ restant: 60, finLe: 60_000 }, 999_000)).toBe(0);
  });

  it('affiche les minutes, puis les heures', () => {
    expect(horloge(75)).toBe('1:15');
    expect(horloge(5400)).toBe('1:30:00');
  });
});
