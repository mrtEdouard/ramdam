import { departProche, dureeOffre, periode } from '@/lib/format';

describe('dureeOffre', () => {
  it('compte en jours une offre de moins de 10 jours, premier et dernier jour compris', () => {
    expect(dureeOffre('2027-02-13', '2027-02-20')).toBe('8 jours');
    expect(dureeOffre('2027-07-05', '2027-07-05')).toBe('1 jour');
  });

  it('compte en semaines au-delà', () => {
    expect(dureeOffre('2027-07-05', '2027-07-25')).toBe('3 semaines');
  });

  it('ne dit rien pour un poste à l’année (plus de deux mois)', () => {
    expect(dureeOffre('2027-02-08', '2027-07-31')).toBeNull();
  });
});

describe('departProche', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-14T10:00:00Z'));
  });
  afterEach(() => jest.useRealTimers());

  it('annonce un départ dans les 30 jours', () => {
    expect(departProche('2026-12-15')).toBe('Commence demain');
    expect(departProche('2026-12-24')).toBe('Commence dans 10 j');
  });

  it('signale une offre déjà commencée', () => {
    expect(departProche('2026-12-01')).toBe('En cours');
  });

  it('se tait quand le départ est loin', () => {
    expect(departProche('2027-07-05')).toBeNull();
  });
});

describe('periode', () => {
  it('écrit la période en français', () => {
    expect(periode(new Date(2027, 6, 5), new Date(2027, 6, 26))).toBe('du 5 juil. au 26 juil.');
  });
});
