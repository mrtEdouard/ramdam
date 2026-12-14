import type { INestApplication } from '@nestjs/common';
import { appeler, base, demarrerApi, inscrire, MOT_DE_PASSE } from './outils.js';

// Tests de sécurité de l'authentification, sur la vraie base.
// L'inscription est limitée à 5 par minute et par adresse : un même compte sert à plusieurs tests.
describe('Authentification (e2e)', () => {
  let app: INestApplication;
  let compte: Awaited<ReturnType<typeof inscrire>>;
  beforeAll(async () => {
    app = await demarrerApi();
    compte = await inscrire(app, 'ANIMATEUR');
  });
  afterAll(async () => {
    await app.close();
  });

  it('ne garde jamais le mot de passe en clair, seulement une empreinte Argon2id', async () => {
    const ligne = await base(app).utilisateur.findUniqueOrThrow({ where: { id: compte.id } });
    expect(ligne.mot_de_passe_hash).toMatch(/^\$argon2id\$/);
    expect(ligne.mot_de_passe_hash).not.toContain(MOT_DE_PASSE);
  });

  it('refuse un e-mail déjà utilisé (409), même écrit en majuscules (RG-01)', async () => {
    await appeler(app)
      .post('/auth/inscription')
      .send({
        email: compte.email.toUpperCase(),
        pseudo: `autre_${Date.now().toString(36)}`,
        motDePasse: MOT_DE_PASSE,
        role: 'ANIMATEUR',
        cguAcceptees: true,
      })
      .expect(409);
  });

  it('refuse une inscription invalide champ par champ (400, Zod)', async () => {
    const reponse = await appeler(app)
      .post('/auth/inscription')
      .send({
        email: 'pas-un-email',
        pseudo: 'a b',
        motDePasse: 'court',
        role: 'ADMIN',
        cguAcceptees: false,
      })
      .expect(400);
    const champs = reponse.body.erreurs.map((e: { champ: string }) => e.champ);
    // On ne peut pas se donner le rôle ADMIN à l'inscription (RG-02).
    expect(champs).toEqual(
      expect.arrayContaining(['email', 'pseudo', 'motDePasse', 'role', 'cguAcceptees']),
    );
  });

  it('donne le même message pour un e-mail inconnu et un mauvais mot de passe', async () => {
    const inconnu = await appeler(app)
      .post('/auth/connexion')
      .send({ email: 'personne@ramdam.test', motDePasse: MOT_DE_PASSE })
      .expect(401);
    const mauvais = await appeler(app)
      .post('/auth/connexion')
      .send({ email: compte.email, motDePasse: 'Mauvais-mot-de-passe-1!' })
      .expect(401);
    // Sinon, on pourrait deviner quels e-mails ont un compte.
    expect(inconnu.body.message).toBe(mauvais.body.message);
  });

  it('refuse une route protégée sans jeton, ou avec un jeton falsifié (401)', async () => {
    await appeler(app).get('/profils/moi').expect(401);
    await appeler(app)
      .get('/profils/moi')
      .set('Authorization', 'Bearer faux.jeton.signe')
      .expect(401);
  });

  it('coupe l’accès d’un compte supprimé, même avec un jeton encore valide', async () => {
    const { jeton } = await inscrire(app, 'ANIMATEUR');
    const auth = { Authorization: `Bearer ${jeton}` };
    await appeler(app).get('/profils/moi').set(auth).expect(200);
    await appeler(app)
      .delete('/profils/moi')
      .set(auth)
      .send({ motDePasse: MOT_DE_PASSE })
      .expect(204);
    await appeler(app).get('/profils/moi').set(auth).expect(401);
  });

  it('bloque les essais de mot de passe en série : 429 après 5 tentatives par minute', async () => {
    const statuts: number[] = [];
    for (let essai = 0; essai < 7; essai++) {
      const reponse = await appeler(app)
        .post('/auth/connexion')
        .send({ email: 'cible@ramdam.test', motDePasse: `essai-${essai}` });
      statuts.push(reponse.status);
    }
    expect(statuts).toContain(429);
  });
});
