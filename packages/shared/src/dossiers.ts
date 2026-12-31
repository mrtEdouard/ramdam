import { z } from 'zod';

// RG-35 : les dossiers privés de la galerie.
export const DOSSIERS_MAX = 50;

export const dossierSchema = z.object({
  nom: z
    .string('Donne un nom au dossier')
    .trim()
    .min(1, 'Donne un nom au dossier')
    .max(40, '40 caractères maximum'),
});
export type DossierDto = z.infer<typeof dossierSchema>;

export type Dossier = { id: string; nom: string; ficheIds: string[] };
