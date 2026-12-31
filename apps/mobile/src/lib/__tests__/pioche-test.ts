import { adressePioche } from '../pioche';

describe('adressePioche', () => {
  it('envoie toutes les réponses à l’API', () => {
    expect(
      adressePioche(
        { themes: ['LOGIQUE'], lieu: 'EXTERIEUR', age: 8, enfants: 12, dureeMax: 60 },
        7,
        2,
      ),
    ).toBe(
      '/fiches/pioche?age=8&participants=12&parPage=20&graine=7&page=2&themes=LOGIQUE&lieu=EXTERIEUR&dureeMax=60',
    );
  });

  it('ne filtre pas sur « peu importe »', () => {
    expect(
      adressePioche({ themes: [], lieu: null, age: 8, enfants: 12, dureeMax: null }, 7, 1),
    ).toBe('/fiches/pioche?age=8&participants=12&parPage=20&graine=7&page=1');
  });
});
