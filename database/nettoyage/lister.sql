-- Avant un nettoyage : liste les comptes, les fiches et les offres. Lecture seule, rien n'est modifié.
-- Aucun e-mail n'est affiché : « démo » veut dire que l'adresse finit par .test, une fausse adresse.
\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
BEGIN READ ONLY;
\pset footer off
\echo '=== COMPTES ==='
SELECT u.pseudo, u.role, CASE WHEN u.email LIKE '%.test' THEN 'démo' ELSE '' END AS adresse,
       u.cree_le::date AS inscrit_le,
       (SELECT count(*) FROM fiche f WHERE f.auteur_id = u.id) AS fiches,
       (SELECT count(*) FROM offre o WHERE o.directeur_id = u.id) AS offres,
       (SELECT count(*) FROM commentaire c WHERE c.auteur_id = u.id) AS commentaires,
       (SELECT count(*) FROM favori g WHERE g.utilisateur_id = u.id) AS galerie,
       (SELECT count(*) FROM creneau a WHERE a.utilisateur_id = u.id) AS agenda
FROM utilisateur u ORDER BY u.cree_le;
\echo '=== FICHES (sauf Ramdam.officiel) ==='
SELECT u.pseudo AS auteur, left(f.id::text, 8) AS ref,
       CASE WHEN f.statut = 'BROUILLON' THEN '(brouillon)' ELSE f.titre END AS titre,
       f.statut, f.cree_le::date AS creee_le,
       (SELECT count(*) FROM aimer a WHERE a.fiche_id = f.id) AS aimes,
       (SELECT count(*) FROM commentaire c WHERE c.fiche_id = f.id) AS commentaires
FROM fiche f JOIN utilisateur u ON u.id = f.auteur_id
WHERE u.pseudo <> 'Ramdam.officiel' ORDER BY u.pseudo, f.titre, f.cree_le;
\echo '=== OFFRES ==='
SELECT u.pseudo AS directeur, left(o.id::text, 8) AS ref, o.intitule, o.structure, o.statut,
       o.date_debut
FROM offre o JOIN utilisateur u ON u.id = o.directeur_id ORDER BY u.pseudo, o.date_debut;
COMMIT;
