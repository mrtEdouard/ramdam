import { ajouterCreneauSchema, type Creneau, type FicheResume } from '@ramdam/shared';
import type { UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { dessinerSemaine } from './semaine.pdf.js';
import { SemaineService } from './semaine.service.js';

const prisma = {
  creneau: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    deleteMany: vi.fn(),
  },
  fiche: { findUnique: vi.fn() },
};
const service = new SemaineService(prisma as unknown as PrismaService);
const lea: UtilisateurJwt = { sub: 'id-lea', role: 'ANIMATEUR' };
const ajout = { jour: '2027-01-05', moment: 'MATIN' } as const;

const enBase = (champs: object = {}) => ({
  id: 'id-creneau',
  jour: new Date('2027-01-05T00:00:00Z'),
  moment: 'MATIN',
  heure: null,
  titre: 'Piscine',
  fiche: null,
  ...champs,
});

beforeEach(() => vi.resetAllMocks());

describe('SemaineService (RG-32)', () => {
  it('lit du lundi au dimanche, seulement le planning de la personne connectée', async () => {
    prisma.creneau.findMany.mockResolvedValue([enBase()]);

    await expect(service.lire('2027-01-07', lea)).resolves.toEqual({
      lundi: '2027-01-04',
      creneaux: [
        {
          id: 'id-creneau',
          jour: '2027-01-05',
          moment: 'MATIN',
          heure: null,
          titre: 'Piscine',
          fiche: null,
        },
      ],
    });
    expect(prisma.creneau.findMany.mock.calls[0][0].where).toEqual({
      utilisateur_id: 'id-lea',
      jour: { gte: new Date('2027-01-04T00:00:00Z'), lte: new Date('2027-01-10T00:00:00Z') },
    });
  });

  it('ne montre plus que le titre d’une fiche masquée depuis', async () => {
    const fiche = { statut: 'MASQUEE', auteur_id: 'id-tom', titre: 'Nouveau titre' };
    prisma.creneau.findMany.mockResolvedValue([enBase({ fiche })]);

    const { creneaux } = await service.lire('2027-01-07', lea);
    expect(creneaux[0]).toMatchObject({ titre: 'Piscine', fiche: null });
  });

  it('refuse le brouillon de quelqu’un d’autre', async () => {
    prisma.fiche.findUnique.mockResolvedValue({ statut: 'BROUILLON', auteur_id: 'id-tom' });

    await expect(service.ajouter({ ...ajout, ficheId: 'id-fiche' }, lea)).rejects.toThrow(
      'Fiche introuvable',
    );
    expect(prisma.creneau.create).not.toHaveBeenCalled();
  });

  it('refuse une cinquième activité au même moment', async () => {
    prisma.creneau.count.mockResolvedValue(4);

    await expect(service.ajouter({ ...ajout, titre: 'Piscine' }, lea)).rejects.toThrow('plein');
  });

  it('déplace une activité : l’heure décide du moment, sans se compter elle-même (RG-34)', async () => {
    prisma.creneau.findFirst.mockResolvedValue(enBase());
    prisma.creneau.count.mockResolvedValue(3);
    prisma.creneau.update.mockResolvedValue(enBase({ heure: new Date('1970-01-01T14:30:00Z') }));

    const place = { jour: '2027-02-02', moment: 'MATIN', heure: '14:30' } as const;
    await expect(service.deplacer('id-creneau', place, lea)).resolves.toMatchObject({
      heure: '14:30',
    });
    expect(prisma.creneau.count.mock.calls[0][0].where).toMatchObject({
      moment: 'APRES_MIDI',
      id: { not: 'id-creneau' },
    });
    expect(prisma.creneau.update.mock.calls[0][0]).toMatchObject({
      where: { id: 'id-creneau', utilisateur_id: 'id-lea' },
      data: { moment: 'APRES_MIDI', heure: new Date('1970-01-01T14:30:00Z') },
    });
  });

  it('ne déplace pas l’activité de quelqu’un d’autre', async () => {
    prisma.creneau.findFirst.mockResolvedValue(null);
    await expect(service.deplacer('id-creneau', ajout, lea)).rejects.toThrow('introuvable');
    expect(prisma.creneau.update).not.toHaveBeenCalled();
  });

  it('ne retire que ses propres activités', async () => {
    prisma.creneau.deleteMany.mockResolvedValue({ count: 0 });

    await expect(service.retirer('id-creneau', lea)).rejects.toThrow('introuvable');
    expect(prisma.creneau.deleteMany).toHaveBeenCalledWith({
      where: { id: 'id-creneau', utilisateur_id: 'id-lea' },
    });
  });
});

describe('ajouterCreneauSchema', () => {
  const ficheId = '10000000-0000-0000-0000-000000000001';
  it.each([
    ['une fiche', { ficheId }, true],
    ['un titre libre', { titre: 'Piscine' }, true],
    ['ni l’un ni l’autre', {}, false],
    ['les deux', { ficheId, titre: 'Piscine' }, false],
    ['un titre vide', { titre: '   ' }, false],
    ['une heure', { titre: 'Piscine', heure: '14:30' }, true],
    ['une heure impossible', { titre: 'Piscine', heure: '25:00' }, false],
    ['un jour impossible', { titre: 'Piscine', jour: '2027-02-31' }, false],
  ])('%s', (_, champs, valide) => {
    expect(ajouterCreneauSchema.safeParse({ ...ajout, ...champs }).success).toBe(valide);
  });
});

describe('dessinerSemaine', () => {
  it('tient sur une page, même avec une semaine pleine et des titres très longs', async () => {
    const fiche = { type: 'SPORTIF', dureeMinutes: 90, materiel: Array(40).fill('Ballons 🏐') };
    const creneaux = Array.from({ length: 84 }, (_, i) => ({
      id: String(i),
      jour: `2027-01-${String(4 + (i % 7)).padStart(2, '0')}`,
      moment: (['MATIN', 'APRES_MIDI', 'SOIREE'] as const)[Math.floor(i / 7) % 3],
      heure: '14:30',
      titre: 'Ballon prisonnier géant dans la forêt '.repeat(3).trim(),
      fiche: i % 2 ? (fiche as unknown as FicheResume) : null,
    })) satisfies Creneau[];

    const pdf = await dessinerSemaine({ lundi: '2027-01-04', creneaux });
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(1);
  });
});
