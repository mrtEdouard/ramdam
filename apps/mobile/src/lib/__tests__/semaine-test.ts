import {
  ajouterMois,
  ecrireHeure,
  grilleDuMois,
  lireHeure,
  joursDeLaSemaine,
  libelleSemaine,
  lundiDe,
  materielDeLaSemaine,
  type Creneau,
} from '@ramdam/shared';
import { jourDemande, jourLocal } from '../jour';

describe('les dates de « Ma semaine »', () => {
  it('commence le lundi, même demandé un dimanche', () => {
    expect(lundiDe('2027-01-10')).toBe('2027-01-04');
    expect(lundiDe('2027-01-04')).toBe('2027-01-04');
  });

  it('passe d’un mois et d’une année à l’autre', () => {
    expect(joursDeLaSemaine('2026-12-28').at(-1)).toBe('2027-01-03');
    expect(libelleSemaine('2026-12-28')).toBe('Du 28 décembre 2026 au 3 janvier 2027');
    expect(libelleSemaine('2027-01-04')).toBe('Du 4 au 10 janvier 2027');
    expect(libelleSemaine('2027-03-29')).toBe('Du 29 mars au 4 avril 2027');
  });

  it('ignore un jour impossible dans l’adresse', () => {
    expect(jourDemande('2027-01-05')).toBe('2027-01-05');
    expect(jourDemande('2027-02-31')).toBe(jourLocal());
    expect(jourDemande(undefined)).toBe(jourLocal());
  });

  it('donne le jour du téléphone, pas celui de Londres', () => {
    expect(jourLocal(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05');
  });
});

describe('l’agenda', () => {
  it('le calendrier du mois ne contient que des semaines entières', () => {
    const janvier = grilleDuMois('2027-01-15');
    expect([janvier[0], janvier.at(-1), janvier.length]).toEqual(['2026-12-28', '2027-01-31', 35]);
    // Février 2027 commence un lundi et finit un dimanche.
    expect(grilleDuMois('2027-02-10')).toHaveLength(28);
  });

  it('change de mois sans en sauter un', () => {
    expect(ajouterMois('2027-01-31', 1)).toBe('2027-02-28');
    expect(ajouterMois('2027-01-31', -1)).toBe('2026-12-31');
    expect(ajouterMois('2026-12-05', 1)).toBe('2027-01-05');
  });

  it.each([
    ['14h30', '14:30'],
    ['14:30', '14:30'],
    ['9 h', '09:00'],
    ['9', '09:00'],
    ['25h', null],
    ['14h75', null],
    ['midi', null],
  ])('comprend l’heure « %s »', (texte, heure) => {
    expect(lireHeure(texte)).toBe(heure);
  });

  it('écrit l’heure comme on la dit', () => {
    expect([ecrireHeure('09:00'), ecrireHeure('14:05')]).toEqual(['9h', '14h05']);
  });
});

it('le matériel de la semaine n’a pas de doublon', () => {
  const avec = (materiel: string[]) => ({ fiche: { materiel } }) as unknown as Creneau;
  const libre = { fiche: null } as Creneau;
  expect(materielDeLaSemaine([avec(['Plots', 'Ballons']), libre, avec(['ballons'])])).toEqual([
    'Ballons',
    'Plots',
  ]);
});
