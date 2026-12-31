-- Nettoyage demandé le 31/12/2026, d'après la liste affichée par lister.sql ce jour-là.
-- Supprime : les comptes lea.demo, sophie.demo et modo.demo avec leurs 4 fiches et 3 offres,
-- et 2 des 3 fiches « Hockey Serpillère » de meeko (on garde 61ff5fe4, celle qui a un « j'aime »).
-- Tout ou rien : si la base ne correspond plus à cette liste, rien n'est supprimé.
\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
BEGIN;
SET LOCAL lock_timeout = '15s';

CREATE TEMP TABLE compte_demo ON COMMIT DROP AS
SELECT id, pseudo FROM utilisateur
WHERE pseudo IN ('lea.demo', 'sophie.demo', 'modo.demo') AND email LIKE '%.test';

CREATE TEMP TABLE hockey ON COMMIT DROP AS
SELECT f.*, left(f.id::text, 8) AS ref FROM fiche f JOIN utilisateur u ON u.id = f.auteur_id
WHERE u.pseudo = 'meeko' AND f.titre = 'Hockey Serpillère' AND f.statut = 'PUBLIEE';

DO $$
DECLARE
  v_refs text;
BEGIN
  IF (SELECT count(*) FROM compte_demo) <> 3 THEN
    RAISE EXCEPTION 'Les 3 comptes de démo ne sont plus tous là. Rien n''a été supprimé.';
  END IF;

  SELECT string_agg(left(id::text, 8), ' ' ORDER BY left(id::text, 8)) INTO v_refs
  FROM fiche WHERE auteur_id IN (SELECT id FROM compte_demo);
  IF v_refs IS DISTINCT FROM '346b3929 41373de6 b32f0f69 ff94ff19' THEN
    RAISE EXCEPTION 'Les fiches de démo ont changé (%). Rien n''a été supprimé.', v_refs;
  END IF;

  SELECT string_agg(left(id::text, 8), ' ' ORDER BY left(id::text, 8)) INTO v_refs
  FROM offre WHERE directeur_id IN (SELECT id FROM compte_demo);
  IF v_refs IS DISTINCT FROM '2e8ec3b9 d9e67580 e8c6652a' THEN
    RAISE EXCEPTION 'Les offres de démo ont changé (%). Rien n''a été supprimé.', v_refs;
  END IF;

  SELECT string_agg(ref, ' ' ORDER BY ref) INTO v_refs FROM hockey;
  IF v_refs IS DISTINCT FROM '0bedf893 61ff5fe4 79322008' THEN
    RAISE EXCEPTION 'Les fiches Hockey Serpillère ont changé (%). Rien n''a été supprimé.', v_refs;
  END IF;

  -- Les deux fiches à retirer doivent dire la même chose que celle qui reste.
  SELECT string_agg(h.ref, ' ') INTO v_refs
  FROM hockey h JOIN hockey g ON g.ref = '61ff5fe4'
  WHERE h.ref <> g.ref AND (
    (h.type, h.age_min, h.age_max, h.duree_minutes, h.nb_participants_min, h.nb_participants_max,
     trim(h.deroulement), h.materiel, h.objectifs)
    IS DISTINCT FROM
    (g.type, g.age_min, g.age_max, g.duree_minutes, g.nb_participants_min, g.nb_participants_max,
     trim(g.deroulement), g.materiel, g.objectifs)
    OR (h.image_url IS NOT NULL AND g.image_url IS NULL)
    OR (SELECT count(*) FROM photo_fiche p WHERE p.fiche_id = h.id)
       > (SELECT count(*) FROM photo_fiche p WHERE p.fiche_id = g.id)
  );
  IF v_refs IS NOT NULL THEN
    RAISE EXCEPTION 'Hockey Serpillère : % n''est pas une simple copie de 61ff5fe4. Rien n''a été supprimé.', v_refs;
  END IF;

  -- Aucun commentaire d'une vraie personne ne doit partir avec une fiche.
  IF EXISTS (
    SELECT 1 FROM commentaire c
    WHERE c.auteur_id NOT IN (SELECT id FROM compte_demo)
      AND (c.fiche_id IN (SELECT id FROM fiche WHERE auteur_id IN (SELECT id FROM compte_demo))
           OR c.fiche_id IN (SELECT id FROM hockey WHERE ref <> '61ff5fe4')
           OR c.parent_id IN (SELECT id FROM commentaire WHERE auteur_id IN (SELECT id FROM compte_demo)))
  ) THEN
    RAISE EXCEPTION 'Une vraie personne a commenté une fiche à supprimer. Rien n''a été supprimé.';
  END IF;
END;
$$;

DELETE FROM fiche WHERE id IN (SELECT id FROM hockey WHERE ref <> '61ff5fe4');
-- Leurs fiches, offres, commentaires, « j'aime », galeries et notifications partent avec eux.
DELETE FROM utilisateur WHERE id IN (SELECT id FROM compte_demo);

\pset footer off
\echo '=== CE QUI RESTE ==='
SELECT u.pseudo, u.role,
       (SELECT count(*) FROM fiche f WHERE f.auteur_id = u.id AND f.statut = 'PUBLIEE') AS fiches_publiees,
       (SELECT count(*) FROM fiche f WHERE f.auteur_id = u.id AND f.statut = 'BROUILLON') AS brouillons,
       (SELECT count(*) FROM offre o WHERE o.directeur_id = u.id) AS offres
FROM utilisateur u ORDER BY u.cree_le;
COMMIT;
\echo 'Nettoyage terminé.'
