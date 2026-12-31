import type { INestApplication } from '@nestjs/common';
import { appeler, demarrerApi, ficheValide, inscrire } from './outils.js';

// Règles tenues par la base elle-même (triggers, contraintes), vérifiées à travers l'API.
describe('Règles métier tenues par la base (e2e)', () => {
  let app: INestApplication;
  let auteur: Awaited<ReturnType<typeof inscrire>>;
  let lecteur: Awaited<ReturnType<typeof inscrire>>;
  let ficheId: string;
  const auth = (compte: { jeton: string }) => ({ Authorization: `Bearer ${compte.jeton}` });
  const xp = async (compte: { jeton: string }) =>
    (await appeler(app).get('/profils/moi').set(auth(compte)).expect(200)).body.xp as number;

  beforeAll(async () => {
    app = await demarrerApi();
    auteur = await inscrire(app, 'ANIMATEUR');
    lecteur = await inscrire(app, 'ANIMATEUR');
    const creee = await appeler(app)
      .post('/fiches')
      .set(auth(auteur))
      .send(ficheValide)
      .expect(201);
    ficheId = creee.body.id;
  });
  afterAll(async () => {
    await app.close();
  });

  it('publier une fiche rapporte 50 XP, donnés par un trigger de la base (RG-17)', async () => {
    expect(await xp(auteur)).toBe(50);
  });

  it('un « j’aime » rapporte 2 XP à l’auteur, une seule fois même si on aime à nouveau (RG-18)', async () => {
    await appeler(app).put(`/fiches/${ficheId}/aime`).set(auth(lecteur)).expect(200);
    await appeler(app).delete(`/fiches/${ficheId}/aime`).set(auth(lecteur)).expect(200);
    await appeler(app).put(`/fiches/${ficheId}/aime`).set(auth(lecteur)).expect(200);
    expect(await xp(auteur)).toBe(52);
  });

  it('animer une activité rapporte 10 XP, une fois par fiche et 3 fois par jour (RG-30)', async () => {
    const animateur = await inscrire(app, 'ANIMATEUR');
    const animer = async (id: string) =>
      (await appeler(app).put(`/fiches/${id}/animation`).set(auth(animateur)).expect(200)).body
        .xpGagne as number;

    expect(await animer(ficheId)).toBe(10);
    expect(await animer(ficheId)).toBe(0);

    const gains: number[] = [];
    for (let n = 0; n < 3; n++) {
      const { body } = await appeler(app)
        .post('/fiches')
        .set(auth(auteur))
        .send(ficheValide)
        .expect(201);
      gains.push(await animer(body.id as string));
    }
    // La 4e fiche de la journée est enregistrée, mais ne rapporte plus rien.
    expect(gains).toEqual([10, 10, 0]);
    expect(await xp(animateur)).toBe(30);
  });

  it('la recherche guidée respecte le lieu, le temps et le nombre d’enfants (RG-31)', async () => {
    const compte = await inscrire(app, 'ANIMATEUR');
    const creer = (titre: string, champs: object) =>
      appeler(app)
        .post('/fiches')
        .set('Authorization', `Bearer ${compte.jeton}`)
        .send({ ...ficheValide, titre, dureeMinutes: 30, ...champs })
        .expect(201);
    await creer('Dedans', { lieu: 'INTERIEUR' });
    await creer('Dehors', { lieu: 'EXTERIEUR' });
    await creer('Partout', { lieu: 'PARTOUT', nbParticipantsMin: 8, nbParticipantsMax: 20 });
    await creer('Sans lieu', {});
    await creer('Trop long', { lieu: 'INTERIEUR', dureeMinutes: 90 });
    await creer('Trop petit groupe', { lieu: 'INTERIEUR', nbParticipantsMax: 6 });

    const { body } = await appeler(app)
      .get(`/fiches?lieu=INTERIEUR&dureeMax=45&participants=12&age=8&auteur=${compte.pseudo}`)
      .set('Authorization', `Bearer ${compte.jeton}`)
      .expect(200);
    // La fiche sans lieu est proposée, mais après les autres.
    expect(body.fiches.map((fiche: { titre: string }) => fiche.titre)).toEqual([
      'Dedans',
      'Partout',
      'Sans lieu',
    ]);
  });

  it('seules les activités en équipes se lancent, au choix de l’auteur (RG-33)', async () => {
    const creer = async (champs: object) =>
      (
        await appeler(app)
          .post('/fiches')
          .set(auth(auteur))
          .send({ ...ficheValide, ...champs })
          .expect(201)
      ).body as { id: string; enEquipes: boolean };
    const animer = (id: string) => appeler(app).put(`/fiches/${id}/animation`).set(auth(lecteur));

    // Sans réponse de l'auteur, le type décide : un grand jeu oui, une activité manuelle non.
    expect((await creer({})).enEquipes).toBe(true);
    const calme = await creer({ type: 'MANUEL' });
    expect(calme.enEquipes).toBe(false);
    await animer(calme.id).expect(409);

    await appeler(app)
      .patch(`/fiches/${calme.id}`)
      .set(auth(auteur))
      .send({ enEquipes: true })
      .expect(200);
    await animer(calme.id).expect(200);
  });

  it('un second signalement du même contenu par la même personne est refusé (409, RG-28)', async () => {
    const signalement = { cible: 'FICHE', cibleId: ficheId, motif: 'SPAM' };
    await appeler(app).post('/signalements').set(auth(lecteur)).send(signalement).expect(201);
    await appeler(app).post('/signalements').set(auth(lecteur)).send(signalement).expect(409);
  });

  it('une recherche piégée reste un simple texte cherché (pas d’injection SQL)', async () => {
    const reponse = await appeler(app)
      .get('/fiches')
      .query({ recherche: "' OR 1=1; DROP TABLE fiche; --" })
      .set(auth(lecteur))
      .expect(200);
    expect(reponse.body.total).toBe(0);
    await appeler(app).get(`/fiches/${ficheId}`).set(auth(lecteur)).expect(200);
  });

  it('refuse un fichier qui n’est pas une image, même annoncé comme JPEG (400)', async () => {
    await appeler(app)
      .post(`/fiches/${ficheId}/photos`)
      .set(auth(auteur))
      .attach('image', Buffer.from('<script>alert(1)</script>'), {
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
      })
      .expect(400);
  });

  it('le planning reste privé et survit à la suppression d’une fiche (RG-32)', async () => {
    const [lea, tom] = [lecteur, auteur];
    const { body: fiche } = await appeler(app)
      .post('/fiches')
      .set(auth(tom))
      .send(ficheValide)
      .expect(201);
    const ajouter = (champs: object) =>
      appeler(app)
        .post('/semaine/creneaux')
        .set(auth(lea))
        .send({ jour: '2027-01-10', moment: 'SOIREE', ...champs });
    const { body: planifiee } = await ajouter({ ficheId: fiche.id }).expect(201);
    await ajouter({ titre: 'Piscine', moment: 'MATIN' }).expect(201);
    await ajouter({ titre: 'Rangement', jour: '2027-01-11' }).expect(201);

    const lire = async (compte: { jeton: string }) =>
      (await appeler(app).get('/semaine?jour=2027-01-06').set(auth(compte)).expect(200)).body
        .creneaux as { titre: string; fiche: object | null }[];
    // Le dimanche 10 est dans la semaine, le lundi 11 non ; le matin passe avant la soirée.
    expect((await lire(lea)).map((c) => c.titre)).toEqual(['Piscine', ficheValide.titre]);
    expect(await lire(tom)).toEqual([]);

    await appeler(app).delete(`/semaine/creneaux/${planifiee.id}`).set(auth(tom)).expect(404);
    await appeler(app).delete(`/fiches/${fiche.id}`).set(auth(tom)).expect(204);
    expect((await lire(lea))[1]).toMatchObject({ titre: ficheValide.titre, fiche: null });

    const pdf = await appeler(app)
      .get('/semaine/pdf?jour=2027-01-06')
      .set(auth(lea))
      .expect(200)
      .expect('Content-Type', 'application/pdf');
    expect(pdf.body.subarray(0, 5).toString()).toBe('%PDF-');
    await appeler(app).get('/semaine/pdf?jour=2027-01-06').expect(401);

    await appeler(app).delete(`/semaine/creneaux/${planifiee.id}`).set(auth(lea)).expect(204);
    expect(await lire(lea)).toHaveLength(1);
  });

  it('une activité se déplace dans l’agenda, et son heure décide du moment (RG-34)', async () => {
    const { body: creneau } = await appeler(app)
      .post('/semaine/creneaux')
      .set(auth(lecteur))
      .send({ jour: '2027-03-31', moment: 'MATIN', titre: 'Piscine' })
      .expect(201);
    const deplacer = (compte: { jeton: string }) =>
      appeler(app)
        .patch(`/semaine/creneaux/${creneau.id}`)
        .set(auth(compte))
        .send({ jour: '2027-04-20', moment: 'MATIN', heure: '20:45' });
    await deplacer(auteur).expect(404);
    await deplacer(lecteur).expect(200);

    const mois = async (jour: string) =>
      (await appeler(app).get(`/semaine/mois?jour=${jour}`).set(auth(lecteur)).expect(200)).body
        .creneaux as object[];
    expect(await mois('2027-03-15')).toEqual([]);
    expect(await mois('2027-04-01')).toMatchObject([
      { titre: 'Piscine', jour: '2027-04-20', moment: 'SOIREE', heure: '20:45' },
    ]);
  });

  it('range la galerie dans des dossiers privés, sans perdre de fiche (RG-35)', async () => {
    const creer = (nom: string) => appeler(app).post('/dossiers').set(auth(lecteur)).send({ nom });
    const { body: ete } = await creer('Été 2026').expect(201);
    await creer('été 2026').expect(409);

    const ranger = (compte: { jeton: string }) =>
      appeler(app).put(`/dossiers/${ete.id}/fiches/${ficheId}`).set(auth(compte));
    // La fiche doit d'abord être dans la galerie ; le dossier d'un autre n'existe pas pour moi.
    await appeler(app).delete(`/fiches/${ficheId}/malle`).set(auth(lecteur));
    await ranger(lecteur).expect(404);
    await appeler(app).put(`/fiches/${ficheId}/malle`).set(auth(lecteur)).expect(200);
    await ranger(lecteur).expect(204);
    await ranger(lecteur).expect(204);
    await ranger(auteur).expect(404);

    const lister = async (compte: { jeton: string }) =>
      (await appeler(app).get('/dossiers').set(auth(compte)).expect(200)).body as object[];
    expect(await lister(lecteur)).toEqual([{ id: ete.id, nom: 'Été 2026', ficheIds: [ficheId] }]);
    expect(await lister(auteur)).toEqual([]);

    await appeler(app)
      .patch(`/dossiers/${ete.id}`)
      .set(auth(lecteur))
      .send({ nom: 'Été 2027' })
      .expect(204);
    await appeler(app).delete(`/dossiers/${ete.id}`).set(auth(lecteur)).expect(204);
    expect(await lister(lecteur)).toEqual([]);
    await appeler(app).get(`/fiches/${ficheId}`).set(auth(lecteur)).expect(200);
  });

  it('trouve les fiches par thème, choisi par l’auteur ou dit par le type (RG-36)', async () => {
    const creer = (titre: string, champs: object, statut = 201) =>
      appeler(app)
        .post('/fiches')
        .set(auth(lecteur))
        .send({ ...ficheValide, titre, ...champs })
        .expect(statut);
    await creer('Échecs vivants', { themes: ['LOGIQUE', 'COOPERATION'] });
    await creer('Relais sans étiquette', { type: 'SPORTIF' });
    await creer('Sans thème', {});
    await creer('Trop', { themes: ['LOGIQUE', 'CALME', 'NATURE', 'MUSIQUE'] }, 400);

    const trouver = async (themes: string) =>
      (
        await appeler(app)
          .get(`/fiches?themes=${themes}&auteur=${lecteur.pseudo}`)
          .set(auth(lecteur))
          .expect(200)
      ).body.fiches.map((fiche: { titre: string }) => fiche.titre) as string[];
    expect(await trouver('LOGIQUE')).toEqual(['Échecs vivants']);
    expect((await trouver('LOGIQUE,SPORTIF')).sort()).toEqual([
      'Relais sans étiquette',
      'Échecs vivants',
    ]);
    expect(await trouver('MUSIQUE')).toEqual([]);
    await appeler(app).get('/fiches?themes=INCONNU').set(auth(lecteur)).expect(400);
  });

  it('la pioche sort toutes les fiches, une seule fois, les lieux précisés d’abord (RG-31)', async () => {
    for (let n = 0; n < 7; n++) {
      await appeler(app)
        .post('/fiches')
        .set(auth(lecteur))
        .send({
          ...ficheValide,
          titre: `Pioche ${n}`,
          themes: ['MUSIQUE'],
          ...(n < 5 && { lieu: 'INTERIEUR' }),
        })
        .expect(201);
    }
    const piocher = async (graine: number) => {
      const titres: string[] = [];
      for (let page = 1; page <= 3; page++) {
        const { body } = await appeler(app)
          .get(
            `/fiches/pioche?themes=MUSIQUE&auteur=${lecteur.pseudo}&lieu=INTERIEUR&parPage=3&page=${page}&graine=${graine}`,
          )
          .set(auth(lecteur))
          .expect(200);
        expect(body).toMatchObject({ total: 7, pages: 3 });
        titres.push(...body.fiches.map((fiche: { titre: string }) => fiche.titre));
      }
      return titres;
    };
    const tirage = await piocher(1);
    expect(new Set(tirage).size).toBe(7);
    expect(tirage.slice(5).sort()).toEqual(['Pioche 5', 'Pioche 6']);
    expect(await piocher(1)).toEqual(tirage);
    // D'autres graines donnent d'autres ordres.
    const ordres = new Set([tirage.join(), (await piocher(2)).join(), (await piocher(3)).join()]);
    expect(ordres.size).toBeGreaterThan(1);
  });
});
