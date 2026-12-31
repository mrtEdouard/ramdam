import {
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

it('le matériel de la semaine n’a pas de doublon', () => {
  const avec = (materiel: string[]) => ({ fiche: { materiel } }) as unknown as Creneau;
  const libre = { fiche: null } as Creneau;
  expect(materielDeLaSemaine([avec(['Plots', 'Ballons']), libre, avec(['ballons'])])).toEqual([
    'Ballons',
    'Plots',
  ]);
});
