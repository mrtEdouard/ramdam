import { fileURLToPath } from 'node:url';
import {
  aplatLibre,
  aplatsTypes,
  ecrireHeure,
  joursDeLaSemaine,
  libelleSemaine,
  libellesMoment,
  libelleType,
  materielDeLaSemaine,
  momentsJournee,
  nomsJours,
  numeroDuJour,
  type Creneau,
  type Semaine,
} from '@ramdam/shared';
import PDFDocument from 'pdfkit';

const police = (chemin: string) =>
  fileURLToPath(import.meta.resolve(`@expo-google-fonts/${chemin}`));
const POLICES = {
  titre: police('grandstander/800ExtraBold/Grandstander_800ExtraBold.ttf'),
  texte: police('dm-sans/500Medium/DMSans_500Medium.ttf'),
  gras: police('dm-sans/700Bold/DMSans_700Bold.ttf'),
};

const ENCRE = '#1C1A33';
const JAUNE = '#FFC629';
const TRAIT = '#D8D7E0';
const MARGE = 28;
const BANDEAU = 74;
const COLONNE_MOMENTS = 74;
const JOURS = 30; // hauteur de la ligne des jours
const MATERIEL = 62; // hauteur gardée en bas pour le matériel

// Les polices n'ont pas d'emoji : ils sortiraient en petits carrés.
const sansEmoji = (texte: string) =>
  texte.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').trim();

const duree = (minutes: number) => {
  const [heures, reste] = [Math.floor(minutes / 60), minutes % 60];
  if (heures === 0) return `${reste} min`;
  return reste === 0 ? `${heures} h` : `${heures} h ${reste}`;
};

// Le planning sur une page A4 couchée, à accrocher dans la salle d'animation.
export function dessinerSemaine({ lundi, creneaux }: Semaine): Promise<Buffer> {
  const pdf = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 0,
    info: { Title: `Ma semaine, ${libelleSemaine(lundi).toLowerCase()}`, Author: 'Ramdam' },
  });
  const fini = new Promise<Buffer>((resoudre, rejeter) => {
    const morceaux: Buffer[] = [];
    pdf.on('data', (morceau: Buffer) => morceaux.push(morceau));
    pdf.on('end', () => resoudre(Buffer.concat(morceaux)));
    pdf.on('error', rejeter);
  });
  for (const [nom, fichier] of Object.entries(POLICES)) {
    pdf.registerFont(nom, fichier);
  }
  const { width: largeur, height: hauteur } = pdf.page;

  pdf.rect(0, 0, largeur, BANDEAU).fill(JAUNE);
  pdf.fillColor(ENCRE).font('titre').fontSize(30).text('Ma semaine', MARGE, 24);
  pdf
    .font('gras')
    .fontSize(14)
    .text(libelleSemaine(lundi), MARGE, 32, { width: largeur - 2 * MARGE, align: 'right' });

  // Samedi et dimanche ne prennent de la place que s'il s'y passe quelque chose.
  const jours = joursDeLaSemaine(lundi).filter(
    (jour, rang) => rang < 5 || creneaux.some((c) => c.jour >= jour),
  );
  const haut = BANDEAU + 12;
  const colonne = (largeur - 2 * MARGE - COLONNE_MOMENTS) / jours.length;
  const ligne = (hauteur - haut - JOURS - MATERIEL - 12) / momentsJournee.length;

  jours.forEach((jour, rang) => {
    pdf
      .font('titre')
      .fontSize(14)
      .fillColor(ENCRE)
      .text(
        `${nomsJours[rang]} ${numeroDuJour(jour)}`,
        MARGE + COLONNE_MOMENTS + rang * colonne,
        haut + 8,
        { width: colonne, align: 'center', lineBreak: false },
      );
  });

  momentsJournee.forEach((moment, rangMoment) => {
    const y = haut + JOURS + rangMoment * ligne;
    pdf
      .moveTo(MARGE, y)
      .lineTo(largeur - MARGE, y)
      .lineWidth(1)
      .stroke(TRAIT);
    pdf
      .font('titre')
      .fontSize(12)
      .fillColor(ENCRE)
      .text(libellesMoment[moment], MARGE, y + 10, { width: COLONNE_MOMENTS });
    jours.forEach((jour, rang) => {
      const activites = creneaux.filter((c) => c.jour === jour && c.moment === moment);
      const place = (ligne - 8) / Math.max(activites.length, 2);
      activites.forEach((creneau, position) => {
        dessinerActivite(pdf, creneau, {
          x: MARGE + COLONNE_MOMENTS + rang * colonne + 3,
          y: y + 5 + position * place,
          largeur: colonne - 6,
          hauteur: place - 4,
        });
      });
    });
  });

  const bas = hauteur - MATERIEL;
  const materiel = materielDeLaSemaine(creneaux).map(sansEmoji).filter(Boolean);
  pdf
    .moveTo(MARGE, bas - 8)
    .lineTo(largeur - MARGE, bas - 8)
    .stroke(TRAIT);
  if (materiel.length > 0) {
    pdf
      .font('titre')
      .fontSize(12)
      .fillColor(ENCRE)
      .text('À préparer', MARGE, bas + 2, { width: COLONNE_MOMENTS });
    pdf
      .font('texte')
      .fontSize(10)
      .text(materiel.join(', '), MARGE + COLONNE_MOMENTS + 3, bas + 2, {
        width: largeur - 2 * MARGE - COLONNE_MOMENTS - 70,
        height: 40,
        ellipsis: true,
      });
  }
  pdf
    .font('gras')
    .fontSize(9)
    .fillColor(ENCRE)
    .text('ramdam.online', MARGE, hauteur - 26, {
      width: largeur - 2 * MARGE,
      align: 'right',
      lineBreak: false,
    });
  pdf.end();
  return fini;
}

type Cadre = { x: number; y: number; largeur: number; hauteur: number };

function dessinerActivite(
  pdf: PDFKit.PDFDocument,
  { titre, fiche, heure }: Creneau,
  { x, y, largeur, hauteur }: Cadre,
) {
  const { fond, texte } = fiche ? aplatsTypes[fiche.type] : aplatLibre;
  const options = { width: largeur - 14, ellipsis: true };
  pdf.roundedRect(x, y, largeur, hauteur, 7).fill(fond);
  // À trois ou quatre activités dans la même case, il ne reste la place que du titre.
  const avecInfos = fiche !== null && hauteur > 40;
  const placeTitre = hauteur - (avecInfos ? 24 : 8);
  pdf
    .font('gras')
    .fontSize(10)
    .fillColor(texte)
    .text(`${heure ? `${ecrireHeure(heure)} ` : ''}${sansEmoji(titre)}`, x + 7, y + 6, {
      ...options,
      height: Math.max(placeTitre, 13),
    });
  if (avecInfos) {
    pdf
      .font('texte')
      .fontSize(8)
      .text(
        `${sansEmoji(libelleType(fiche))} · ${duree(fiche.dureeMinutes)}`,
        x + 7,
        y + hauteur - 16,
        {
          ...options,
          height: 10,
        },
      );
  }
}
