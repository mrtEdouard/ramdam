import { ErreurApi, URL_API } from '@/lib/api';

// Récupère le planning en PDF (dessiné par l'API). Sur téléphone, ouvre le partage : on l'envoie
// à l'équipe ou on l'enregistre. Sur ordinateur, ou si le partage est refusé, le télécharge.
export async function sortirPlanning(lundi: string, jeton: string) {
  let reponse: Response;
  try {
    reponse = await fetch(`${URL_API}/semaine/pdf?jour=${lundi}`, {
      headers: { Authorization: `Bearer ${jeton}` },
    });
  } catch {
    throw new ErreurApi(0, 'Impossible de joindre le serveur. Vérifie ta connexion.');
  }
  if (!reponse.ok) {
    throw new ErreurApi(reponse.status, 'Impossible de créer le PDF. Réessaie.');
  }
  const nom = `semaine-${lundi}.pdf`;
  const fichier = new File([await reponse.blob()], nom, { type: 'application/pdf' });

  const tactile = window.matchMedia('(pointer: coarse)').matches;
  if (tactile && navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier] });
      return;
    } catch (e) {
      // Partage refermé par la personne : elle a changé d'avis, on ne télécharge rien.
      if (e instanceof Error && e.name === 'AbortError') {
        return;
      }
    }
  }
  const adresse = URL.createObjectURL(fichier);
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = nom;
  lien.click();
  // Un peu de temps avant de libérer le fichier : certains navigateurs le lisent après le clic.
  setTimeout(() => URL.revokeObjectURL(adresse), 60_000);
}
