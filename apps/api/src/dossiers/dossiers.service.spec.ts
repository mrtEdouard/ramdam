import type { UtilisateurJwt } from '../auth/jwt-auth.guard.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { DossiersService } from './dossiers.service.js';

const prisma = {
  dossier: { count: vi.fn(), create: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn() },
  fiche: { count: vi.fn() },
  dossier_fiche: { createMany: vi.fn(), deleteMany: vi.fn() },
};
const service = new DossiersService(prisma as unknown as PrismaService);
const lea: UtilisateurJwt = { sub: 'id-lea', role: 'ANIMATEUR' };

beforeEach(() => vi.resetAllMocks());

describe('DossiersService (RG-35)', () => {
  it('s’arrête à 50 dossiers', async () => {
    prisma.dossier.count.mockResolvedValue(50);
    await expect(service.creer({ nom: 'Été 2026' }, lea)).rejects.toThrow('50 dossiers maximum');
  });

  it('ne renomme ni ne supprime le dossier de quelqu’un d’autre', async () => {
    prisma.dossier.updateMany.mockResolvedValue({ count: 0 });
    prisma.dossier.deleteMany.mockResolvedValue({ count: 0 });
    await expect(service.renommer('id', { nom: 'Été' }, lea)).rejects.toThrow('introuvable');
    await expect(service.supprimer('id', lea)).rejects.toThrow('introuvable');
    const sien = { id: 'id', utilisateur_id: 'id-lea' };
    expect(prisma.dossier.updateMany.mock.calls[0][0].where).toEqual(sien);
    expect(prisma.dossier.deleteMany.mock.calls[0][0].where).toEqual(sien);
  });

  it('ne range qu’une fiche de la galerie, dans un de ses dossiers', async () => {
    prisma.dossier.count.mockResolvedValue(1);
    prisma.fiche.count.mockResolvedValue(0);
    await expect(service.ranger('id', 'id-fiche', lea)).rejects.toThrow('galerie');
    prisma.dossier.count.mockResolvedValue(0);
    await expect(service.ranger('id', 'id-fiche', lea)).rejects.toThrow('Dossier introuvable');
    expect(prisma.dossier_fiche.createMany).not.toHaveBeenCalled();
  });
});
