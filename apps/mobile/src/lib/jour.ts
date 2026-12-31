// Le jour d'aujourd'hui, à l'heure du téléphone : « 2027-01-05 ».
// (toISOString donnerait la veille entre minuit et une heure du matin en France.)
export function jourLocal(date = new Date()) {
  const deuxChiffres = (nombre: number) => String(nombre).padStart(2, '0');
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

// Le jour demandé dans l'adresse, ou aujourd'hui s'il manque ou n'existe pas (« 2027-02-31 »).
export function jourDemande(jour: string | undefined) {
  const date = new Date(`${jour}T00:00:00Z`);
  const existe = !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === jour;
  return existe ? jour : jourLocal();
}
