// Crée une base neuve pour les tests de bout en bout de l'API : ramdam_e2e.
// Schéma, toutes les migrations dans l'ordre, puis le jeu d'essai : la même base qu'en production.
// L'API s'y connecte avec le rôle ramdam_app, aux droits limités, comme sur le serveur.
//
// Usage en local (base Docker) : pnpm test:e2e:base
// En CI : E2E_PSQL="psql -h localhost -U postgres" node scripts/preparer-base-e2e.mjs
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const BASE = 'ramdam_e2e';
// Mot de passe de test, propre à cette base locale ou à la base jetable de la CI.
const MOT_DE_PASSE_APP = process.env.E2E_MOT_DE_PASSE_APP ?? 'e2e-ramdam-app';

// Lance psql sur une base : dans le conteneur Docker en local, ou avec la commande de E2E_PSQL.
function psql(base, sql) {
  const [commande, args] = process.env.E2E_PSQL
    ? ['sh', ['-c', `${process.env.E2E_PSQL} -q -v ON_ERROR_STOP=1 -d "$1"`, '--', base]]
    : [
        'docker',
        [
          'compose',
          'exec',
          '-T',
          'postgres',
          'sh',
          '-c',
          'psql -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "${1:-$POSTGRES_DB}"',
          '--',
          base,
        ],
      ];
  const resultat = spawnSync(commande, args, { input: sql, encoding: 'utf8' });
  if (resultat.status !== 0) {
    console.error(resultat.stderr);
    process.exit(1);
  }
}

// 1. Une base vide (WITH FORCE coupe les connexions d'un test précédent resté ouvert).
psql('', `DROP DATABASE IF EXISTS ${BASE} WITH (FORCE);`);
psql('', `CREATE DATABASE ${BASE};`);

// 2. Le schéma, les migrations dans l'ordre de leur numéro, puis le jeu d'essai.
const migrations = readdirSync('database/migrations')
  .filter((fichier) => fichier.endsWith('.sql'))
  .sort()
  .map((fichier) => readFileSync(`database/migrations/${fichier}`, 'utf8'));
psql(
  BASE,
  [
    readFileSync('database/01_schema.sql', 'utf8'),
    ...migrations,
    readFileSync('database/02_jeu_essai.sql', 'utf8'),
  ].join('\n'),
);

// 3. Le rôle de l'API (créé par le schéma) reçoit son mot de passe de test.
psql(BASE, `ALTER ROLE ramdam_app PASSWORD '${MOT_DE_PASSE_APP}';`);

console.log(`Base ${BASE} prête : schéma, ${migrations.length} migrations, jeu d'essai.`);
