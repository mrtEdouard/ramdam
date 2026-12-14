import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

// Démarre l'API complète (tous les modules, gardes et validations), sans ouvrir de port.
export async function demarrerApi() {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = module.createNestApplication();
  await app.init();
  return app;
}

export const appeler = (app: INestApplication) => request(app.getHttpServer());

// Accès direct à la base (avec le rôle ramdam_app) pour vérifier ce que l'API a écrit.
export const base = (app: INestApplication) => app.get(PrismaService);

// Un suffixe unique par compte : les tests peuvent tourner plusieurs fois sur la même base.
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const MOT_DE_PASSE = 'Mot-de-passe-e2e-1!';

export async function inscrire(app: INestApplication, role: 'ANIMATEUR' | 'DIRECTEUR') {
  const id = unique();
  const email = `e2e-${id}@ramdam.test`;
  const pseudo = `e2e_${id}`.slice(0, 30);
  const reponse = await appeler(app)
    .post('/auth/inscription')
    .send({ email, pseudo, motDePasse: MOT_DE_PASSE, role, cguAcceptees: true })
    .expect(201);
  return {
    email,
    pseudo,
    jeton: reponse.body.jeton as string,
    id: reponse.body.utilisateur.id as string,
  };
}

export const ficheValide = {
  titre: 'Chasse au trésor e2e',
  type: 'GRAND_JEU',
  ageMin: 6,
  ageMax: 10,
  dureeMinutes: 90,
  objectifs: ['Coopérer'],
  materiel: ['Cartes'],
  deroulement: 'Les équipes suivent les indices jusqu’au coffre caché dans la forêt.',
  publier: true,
};

export const offreValide = {
  intitule: 'Animateur séjour e2e',
  structure: 'Les Mouettes',
  typeStructure: 'SEJOUR',
  region: 'Bretagne',
  ville: 'Saint-Malo',
  dateDebut: '2099-07-05',
  dateFin: '2099-07-26',
  description: 'Séjour de trois semaines au bord de la mer avec des 8-12 ans.',
  diplomeRequis: 'BAFA',
  contactExterne: 'contact@mouettes.test',
};
