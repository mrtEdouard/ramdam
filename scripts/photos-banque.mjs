// Ajoute (ou retire) les photos de couverture des fiches de la banque d'activités.
// Usage sur le serveur, depuis le dossier de l'application :
//   MIGRER_PSQL="sudo -u postgres psql -d ramdam" node scripts/photos-banque.mjs ajouter
//   MIGRER_PSQL="sudo -u postgres psql -d ramdam" node scripts/photos-banque.mjs retirer
//
// Les photos viennent du jeu Open Images, sous licence CC BY 2.0 : on peut les réutiliser à
// condition de citer l'auteur. Le crédit est donc ajouté à la fin du déroulement de la fiche.
// Elles ne sont pas dans le dépôt : database/banque/photos.json dit où les télécharger.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const action = process.argv[2];
const psql = process.env.MIGRER_PSQL;
if (!['ajouter', 'retirer'].includes(action) || !psql) {
  console.error('Usage : MIGRER_PSQL="..." node photos-banque.mjs ajouter|retirer');
  process.exit(1);
}

const COMPTE = 'Ramdam.officiel';
const ici = dirname(fileURLToPath(import.meta.url));
const app = resolve(process.env.RAMDAM_APP ?? join(ici, '..'));
const liste = process.env.PHOTOS_JSON ?? join(ici, '../database/banque/photos.json');
const photos = JSON.parse(readFileSync(liste, 'utf8')).map((photo) => ({
  ...photo,
  // Toujours le même nom pour une même photo : relancer le script ne crée pas de doublon.
  url: `/images/${identifiant(photo.image)}.webp`,
  credit:
    `\n\nCRÉDIT PHOTO\n« ${photo.titre} » de ${photo.auteur}, licence CC BY 2.0 ` +
    `(creativecommons.org/licenses/by/2.0), photo réduite.\n${photo.page}`,
}));

function identifiant(image) {
  const h = createHash('sha256').update(`ramdam-photo:${image}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

// Même dossier que l'API : DOSSIER_IMAGES, lu depuis apps/api s'il est relatif.
function dossierImages() {
  const env = join(app, '.env');
  const texte = existsSync(env) ? readFileSync(env, 'utf8') : '';
  const valeur = /^DOSSIER_IMAGES=(.*)$/m
    .exec(texte)?.[1]
    .trim()
    .replace(/^["']|["']$/g, '');
  return resolve(app, 'apps/api', process.env.DOSSIER_IMAGES ?? (valeur || 'televersements'));
}
const dossier = dossierImages();
const fichier = (photo) => join(dossier, photo.url.replace('/images/', ''));

function executer(sql) {
  const resultat = spawnSync('sh', ['-c', `${psql} -q -t -A -v ON_ERROR_STOP=1`], {
    input: `SET client_encoding = 'UTF8';\n${sql}`,
    encoding: 'utf8',
  });
  if (resultat.status !== 0) {
    console.error(resultat.stderr || 'La base ne répond pas.');
    process.exit(1);
  }
  return resultat.stdout.trim();
}

const texte = (valeur) => `'${valeur.replaceAll("'", "''")}'`;
const valeurs = (choisies) =>
  choisies.map((p) => `(${texte(p.fiche)}::uuid, ${texte(p.url)}, ${texte(p.credit)})`).join(',\n');

async function preparer(photo, sharp) {
  if (existsSync(fichier(photo))) {
    return;
  }
  const adresse = `https://open-images-dataset.s3.amazonaws.com/${photo.lot}/${photo.image}.jpg`;
  const reponse = await fetch(adresse, { signal: AbortSignal.timeout(60_000) });
  if (!reponse.ok) {
    throw new Error(`réponse ${reponse.status}`);
  }
  const contenu = Buffer.from(await reponse.arrayBuffer());
  // L'empreinte garantit que c'est bien la photo regardée et choisie, pas une autre.
  if (createHash('sha256').update(contenu).digest('hex') !== photo.sha256) {
    throw new Error('la photo a changé');
  }
  const image = await sharp(contenu)
    // Certaines photos sont couchées : la liste donne alors l'angle qui les redresse.
    .rotate(photo.rotation)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();
  writeFileSync(fichier(photo), image);
}

async function ajouter() {
  if (executer(`SELECT count(*) FROM utilisateur WHERE pseudo = ${texte(COMPTE)};`) !== '1') {
    console.error(`Le compte ${COMPTE} n'existe pas : rien n'a été ajouté.`);
    process.exit(1);
  }
  // sharp est installé avec l'API.
  const sharp = createRequire(join(app, 'apps/api/package.json'))('sharp');
  mkdirSync(dossier, { recursive: true });

  const pretes = [];
  const attente = [...photos];
  const travailler = async () => {
    for (let photo = attente.shift(); photo; photo = attente.shift()) {
      try {
        await preparer(photo, sharp);
        pretes.push(photo);
      } catch (erreur) {
        console.error(`Photo ignorée pour « ${photo.activite} » : ${erreur.message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, travailler));
  if (pretes.length === 0) {
    console.error('Aucune photo téléchargée : la base n’a pas changé.');
    process.exit(1);
  }

  // Une fiche qui a déjà une photo n'est jamais modifiée.
  const ajoutees = executer(`
WITH p (fiche, url, credit) AS (VALUES ${valeurs(pretes)}),
faites AS (
  UPDATE fiche f SET image_url = p.url, deroulement = f.deroulement || p.credit
  FROM p, utilisateur u
  WHERE f.id = p.fiche AND u.id = f.auteur_id AND u.pseudo = ${texte(COMPTE)} AND f.image_url IS NULL
  RETURNING 1
)
SELECT count(*) FROM faites;`);
  console.log(
    `${pretes.length} photos prêtes sur ${photos.length}, ajoutées à ${ajoutees} fiches.`,
  );
}

function retirer() {
  const retirees = executer(`
WITH p (fiche, url, credit) AS (VALUES ${valeurs(photos)}),
faites AS (
  UPDATE fiche f SET image_url = NULL, deroulement = replace(f.deroulement, p.credit, '')
  FROM p WHERE f.id = p.fiche AND f.image_url = p.url
  RETURNING 1
)
SELECT count(*) FROM faites;`);
  photos.forEach((photo) => rmSync(fichier(photo), { force: true }));
  console.log(`Photos retirées de ${retirees} fiches.`);
}

await (action === 'ajouter' ? ajouter() : retirer());
