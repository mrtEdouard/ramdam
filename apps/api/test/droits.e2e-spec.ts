import type { INestApplication } from '@nestjs/common';
import { appeler, base, demarrerApi, inscrire, offreValide } from './outils.js';

// Contrôle d'accès par rôle et par propriétaire, de la route jusqu'à la base.
describe('Droits d’accès (e2e)', () => {
  let app: INestApplication;
  let animateur: Awaited<ReturnType<typeof inscrire>>;
  let directeur: Awaited<ReturnType<typeof inscrire>>;
  let autreDirecteur: Awaited<ReturnType<typeof inscrire>>;
  const auth = (compte: { jeton: string }) => ({ Authorization: `Bearer ${compte.jeton}` });

  beforeAll(async () => {
    app = await demarrerApi();
    animateur = await inscrire(app, 'ANIMATEUR');
    directeur = await inscrire(app, 'DIRECTEUR');
    autreDirecteur = await inscrire(app, 'DIRECTEUR');
  });
  afterAll(async () => {
    await app.close();
  });

  it('un animateur ne publie pas d’offre (403, RG-15)', async () => {
    await appeler(app).post('/offres').set(auth(animateur)).send(offreValide).expect(403);
  });

  it('un directeur publie ; un autre directeur ne peut ni modifier ni supprimer son offre', async () => {
    const creee = await appeler(app)
      .post('/offres')
      .set(auth(directeur))
      .send(offreValide)
      .expect(201);
    const id = creee.body.id;
    await appeler(app).put(`/offres/${id}`).set(auth(autreDirecteur)).send(offreValide).expect(403);
    await appeler(app).delete(`/offres/${id}`).set(auth(autreDirecteur)).expect(403);
    await appeler(app).delete(`/offres/${id}`).set(auth(directeur)).expect(204);
  });

  it('refuse une offre dont la fin précède le début (400, RG-16)', async () => {
    await appeler(app)
      .post('/offres')
      .set(auth(directeur))
      .send({ ...offreValide, dateDebut: '2099-07-26', dateFin: '2099-07-05' })
      .expect(400);
  });

  it('la modération est réservée à l’administrateur, rôle lu en base à chaque requête', async () => {
    await appeler(app).get('/moderation/signalements').set(auth(animateur)).expect(403);
    // Nommé administrateur en base : l'accès est immédiat, sans se reconnecter.
    await base(app).utilisateur.update({ where: { id: animateur.id }, data: { role: 'ADMIN' } });
    await appeler(app).get('/moderation/signalements').set(auth(animateur)).expect(200);
    await base(app).utilisateur.update({
      where: { id: animateur.id },
      data: { role: 'ANIMATEUR' },
    });
  });

  it('refuse un identifiant qui n’est pas un UUID, sans aller jusqu’à la base (400)', async () => {
    await appeler(app).get('/offres/1%20OR%201=1').set(auth(animateur)).expect(400);
  });
});
