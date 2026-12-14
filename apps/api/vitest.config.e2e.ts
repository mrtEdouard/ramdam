import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

// Tests de bout en bout : l'API complète, ses vraies routes, sur une vraie base PostgreSQL
// (ramdam_e2e, créée par scripts/preparer-base-e2e.mjs), avec le rôle ramdam_app de la production.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    // Une seule base partagée : les fichiers passent l'un après l'autre.
    fileParallelism: false,
    testTimeout: 20_000,
    env: {
      DATABASE_URL:
        process.env.E2E_DATABASE_URL ??
        'postgresql://ramdam_app:e2e-ramdam-app@localhost:5432/ramdam_e2e',
      JWT_SECRET: 'secret-des-tests-e2e',
      JWT_DUREE_SECONDES: '3600',
      DOSSIER_IMAGES: join(tmpdir(), 'ramdam-e2e-images'),
    },
  },
});
