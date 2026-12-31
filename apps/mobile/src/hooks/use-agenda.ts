import type { Mois } from '@ramdam/shared';
import { useRequete } from './use-requete';

// Les activités de tout le mois affiché : passer d'un jour ou d'une semaine à l'autre
// ne redemande rien à l'API.
export function useAgenda(jour: string) {
  return useRequete<Mois>(`/semaine/mois?jour=${jour.slice(0, 7)}-01`);
}
