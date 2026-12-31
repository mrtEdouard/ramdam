// Prépare la banque d'activités : lit les fiches de database/banque/source, les vérifie avec les
// mêmes règles que l'API, puis écrit database/banque/ajouter.sql et retirer.sql.
// Usage : pnpm --filter @ramdam/shared build && node scripts/preparer-banque.mjs
//
// Une fiche dans les fichiers source :
//   # Titre
//   type|âges|durée|participants|lieu|thèmes|en équipes (o ou n)
//   o:objectifs   m:matériel   p:préparation   d:étape / étape   v:variante   s:sécurité
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { creerFicheSchema } from '../packages/shared/dist/index.js';

const DOSSIER = 'database/banque';
const TYPES = {
  J: 'JEU',
  G: 'GRAND_JEU',
  V: 'VEILLEE',
  M: 'MANUEL',
  S: 'SPORTIF',
  A: 'AUTRE',
};
const LIEUX = { I: 'INTERIEUR', E: 'EXTERIEUR', P: 'PARTOUT' };
const THEMES = {
  S: 'SPORTIF',
  L: 'LOGIQUE',
  C: 'CREATIF',
  N: 'NATURE',
  O: 'COOPERATION',
  E: 'EXPRESSION',
  M: 'MUSIQUE',
  D: 'DECOUVERTE',
  K: 'CALME',
};

// Apostrophes typographiques, comme dans le reste de l'app.
const typo = (texte) => texte.trim().replaceAll("'", '’');
const mots = (texte) => (texte ? texte.split(',').map(typo) : []);
const bornes = (texte) => texte.split('-').map(Number);

function lireFiche(bloc, fichier) {
  const [titre, entete, ...lignes] = bloc.trim().split('\n');
  const [typeEtNom, ages, duree, participants, lieu, themes, equipes] = entete.split('|');
  const [type, typePersonnalise] = typeEtNom.split(':');
  const champs = {};
  for (const ligne of lignes) {
    const [, cle, valeur] = /^([ompdvs]):(.+)$/.exec(ligne) ?? [];
    if (!cle || champs[cle]) {
      throw new Error(`${fichier}, « ${titre} » : ligne illisible ou en double : ${ligne}`);
    }
    champs[cle] = valeur;
  }
  if (!champs.d || !['o', 'n'].includes(equipes)) {
    throw new Error(`${fichier}, « ${titre} » : déroulement ou choix des équipes manquant`);
  }
  const etapes = champs.d.split(' / ').map((etape, i) => `${i + 1}. ${typo(etape)}`);
  const parties = [
    champs.p && `PRÉPARATION\n${typo(champs.p)}`,
    `DÉROULEMENT\n${etapes.join('\n')}`,
    champs.v && `VARIANTE\n${typo(champs.v)}`,
    champs.s && `SÉCURITÉ\n${typo(champs.s)}`,
  ];
  const [ageMin, ageMax] = bornes(ages);
  const [nbParticipantsMin, nbParticipantsMax] = bornes(participants);
  const resultat = creerFicheSchema.safeParse({
    titre: typo(titre),
    type: TYPES[type],
    typePersonnalise: typePersonnalise ? typo(typePersonnalise) : null,
    ageMin,
    ageMax,
    dureeMinutes: Number(duree),
    nbParticipantsMin,
    nbParticipantsMax,
    lieu: LIEUX[lieu],
    enEquipes: equipes === 'o',
    themes: themes.split(',').map((theme) => THEMES[theme]),
    objectifs: mots(champs.o),
    materiel: mots(champs.m),
    deroulement: parties.filter(Boolean).join('\n\n'),
    publier: true,
  });
  if (!resultat.success) {
    throw new Error(`${fichier}, « ${titre} » : ${resultat.error.message}`);
  }
  return resultat.data;
}

// Identifiant toujours le même pour un même titre : relancer l'ajout ne crée pas de doublon.
function identifiant(titre) {
  const h = createHash('sha256').update(`ramdam-banque:${titre}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const fiches = readdirSync(`${DOSSIER}/source`)
  .filter((fichier) => fichier.endsWith('.txt'))
  .sort()
  .flatMap((fichier) =>
    readFileSync(`${DOSSIER}/source/${fichier}`, 'utf8')
      .split(/^# /m)
      .filter((bloc) => bloc.trim())
      .map((bloc) => lireFiche(bloc, fichier)),
  )
  .map((fiche) => ({ id: identifiant(fiche.titre), ...fiche }))
  // L'ordre des identifiants mélange les types : la liste de l'app reste variée.
  .sort((a, b) => a.id.localeCompare(b.id));

const titres = new Set(fiches.map((fiche) => fiche.titre.toLowerCase()));
if (titres.size !== fiches.length) {
  throw new Error('Deux fiches portent le même titre');
}

const sql = (valeur) => (valeur === null ? 'NULL' : `'${String(valeur).replaceAll("'", "''")}'`);
const liste = (valeurs, type) => `ARRAY[${valeurs.map(sql).join(', ')}]::${type}[]`;
const lignes = fiches.map((f, rang) =>
  [
    sql(f.id),
    rang,
    sql(f.titre),
    sql(f.type),
    sql(f.typePersonnalise),
    f.ageMin,
    f.ageMax,
    f.dureeMinutes,
    f.nbParticipantsMin,
    f.nbParticipantsMax,
    sql(f.lieu),
    f.enEquipes,
    liste(f.themes, 'theme_fiche'),
    liste(f.objectifs, 'text'),
    liste(f.materiel, 'text'),
    sql(f.deroulement),
  ].join(', '),
);

const COMPTE = 'Ramdam.officiel';
const entete =
  '-- Fichier généré par scripts/preparer-banque.mjs : ne pas le modifier à la main.\n';

writeFileSync(
  `${DOSSIER}/ajouter.sql`,
  `${entete}-- Ajoute ${fiches.length} fiches signées ${COMPTE}. Tout ou rien, et sans doublon si on le relance.
-- Le compte doit exister : on le crée d'abord dans l'app, avec son propre mot de passe.
\\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
BEGIN;
SET LOCAL lock_timeout = '15s';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM utilisateur WHERE pseudo = '${COMPTE}') THEN
    RAISE EXCEPTION 'Le compte ${COMPTE} n''existe pas encore : inscris-toi avec ce pseudo dans l''app, puis relance la commande. Rien n''a été ajouté.';
  END IF;
END;
$$;

-- Une fiche de la banque ne rapporte pas d'XP : 50 XP par fiche fausseraient les niveaux.
ALTER TABLE fiche DISABLE TRIGGER fiche_xp;

INSERT INTO fiche (id, auteur_id, titre, type, type_personnalise, age_min, age_max, duree_minutes,
                   nb_participants_min, nb_participants_max, lieu, en_equipes, themes, objectifs,
                   materiel, deroulement, statut, publiee_le)
SELECT b.id::uuid, u.id, b.titre, b.type::type_fiche, b.type_personnalise, b.age_min, b.age_max,
       b.duree, b.nb_min, b.nb_max, b.lieu::lieu_fiche, b.en_equipes, b.themes, b.objectifs,
       b.materiel, b.deroulement, 'PUBLIEE', now() - b.rang * interval '1 second'
FROM (VALUES
  (${lignes.join('),\n  (')})
) AS b (id, rang, titre, type, type_personnalise, age_min, age_max, duree, nb_min, nb_max, lieu,
        en_equipes, themes, objectifs, materiel, deroulement)
JOIN utilisateur u ON u.pseudo = '${COMPTE}'
-- Une activité du même nom déjà publiée par quelqu'un n'est pas ajoutée une seconde fois.
WHERE NOT EXISTS (SELECT 1 FROM fiche f WHERE lower(f.titre) = lower(b.titre))
ON CONFLICT (id) DO NOTHING;

ALTER TABLE fiche ENABLE TRIGGER fiche_xp;

SELECT count(*) || ' fiches publiées par ${COMPTE}' AS resultat
FROM fiche f JOIN utilisateur u ON u.id = f.auteur_id
WHERE u.pseudo = '${COMPTE}' AND f.statut = 'PUBLIEE';
COMMIT;
`,
);

writeFileSync(
  `${DOSSIER}/retirer.sql`,
  `${entete}-- Retire les fiches de la banque, et seulement elles : les autres fiches de ${COMPTE} restent.
-- Leurs « j'aime », commentaires et rangements partent avec elles.
\\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
WITH retirees AS (
  DELETE FROM fiche f USING utilisateur u
  WHERE u.id = f.auteur_id AND u.pseudo = '${COMPTE}' AND f.id IN (
    ${fiches.map((f) => sql(f.id)).join(',\n    ')}
  )
  RETURNING f.id
)
SELECT count(*) || ' fiches de la banque retirées' AS resultat FROM retirees;
`,
);

console.log(`${fiches.length} fiches prêtes dans ${DOSSIER}/ajouter.sql`);
