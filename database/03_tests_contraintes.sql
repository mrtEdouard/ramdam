-- =====================================================================
-- Ramdam : tests des contraintes (à lancer sur le jeu d'essai)
-- Chaque bloc tente une opération interdite et doit afficher « OK ».
-- Tout s'exécute dans une transaction annulée : la base reste intacte.
-- =====================================================================

\set ON_ERROR_STOP on
BEGIN;

-- Fonction d'aide : exécute une requête qui DOIT échouer
CREATE FUNCTION pg_temp.doit_echouer(p_regle text, p_sql text) RETURNS void AS $$
BEGIN
  EXECUTE p_sql;
  RAISE EXCEPTION 'ÉCHEC % : la requête aurait dû être refusée', p_regle;
EXCEPTION
  WHEN unique_violation OR check_violation OR foreign_key_violation
       OR not_null_violation OR insufficient_privilege THEN
    RAISE NOTICE 'OK % (%)', p_regle, SQLERRM;
END;
$$ LANGUAGE plpgsql;

SELECT pg_temp.doit_echouer('RG-01 email unique (casse ignorée)',
  $q$INSERT INTO utilisateur (email, mot_de_passe_hash, pseudo, cgu_acceptees_le)
     VALUES ('LEA@ramdam.test', 'x', 'autre_lea', now())$q$);

SELECT pg_temp.doit_echouer('RG-01 format du pseudo',
  $q$INSERT INTO utilisateur (email, mot_de_passe_hash, pseudo, cgu_acceptees_le)
     VALUES ('x@ramdam.test', 'x', 'a b', now())$q$);

SELECT pg_temp.doit_echouer('RG-07 âge minimum > âge maximum',
  $q$INSERT INTO fiche (auteur_id, titre, type, age_min, age_max, duree_minutes, deroulement)
     VALUES ('00000000-0000-0000-0000-000000000004', 'Test', 'JEU', 12, 6, 30, 'x')$q$);

SELECT pg_temp.doit_echouer('RG-08 fiche publiée sans date de publication',
  $q$INSERT INTO fiche (auteur_id, titre, type, age_min, age_max, duree_minutes, deroulement, statut)
     VALUES ('00000000-0000-0000-0000-000000000004', 'Test', 'JEU', 6, 12, 30, 'x', 'PUBLIEE')$q$);

SELECT pg_temp.doit_echouer('RG-11 réponse sur une autre fiche que son parent',
  $q$INSERT INTO commentaire (fiche_id, auteur_id, parent_id, contenu)
     VALUES ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004',
             '20000000-0000-0000-0000-000000000001', 'x')$q$);

SELECT pg_temp.doit_echouer('RG-11 réponse à une réponse (un seul niveau)',
  $q$INSERT INTO commentaire (fiche_id, auteur_id, parent_id, contenu)
     VALUES ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006',
             '20000000-0000-0000-0000-000000000002', 'x')$q$);

SELECT pg_temp.doit_echouer('RG-12 aimer deux fois la même fiche',
  $q$INSERT INTO aimer (utilisateur_id, fiche_id)
     VALUES ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001')$q$);

SELECT pg_temp.doit_echouer('RG-14 mettre sa propre fiche en favori',
  $q$INSERT INTO favori (utilisateur_id, fiche_id)
     VALUES ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001')$q$);

SELECT pg_temp.doit_echouer('RG-15 offre publiée par un animateur',
  $q$INSERT INTO offre (directeur_id, intitule, structure, type_structure, description, region,
                        date_debut, date_fin, contact_externe)
     VALUES ('00000000-0000-0000-0000-000000000004', 'x', 'x', 'ALSH', 'x', 'x',
             '2027-01-01', '2027-01-31', 'x')$q$);

SELECT pg_temp.doit_echouer('RG-16 date de début après la date de fin',
  $q$INSERT INTO offre (directeur_id, intitule, structure, type_structure, description, region,
                        date_debut, date_fin, contact_externe)
     VALUES ('00000000-0000-0000-0000-000000000002', 'x', 'x', 'ALSH', 'x', 'x',
             '2027-03-01', '2027-01-31', 'x')$q$);

SELECT pg_temp.doit_echouer('RG-20 signalement visant deux cibles',
  $q$INSERT INTO signalement (auteur_id, fiche_id, offre_id, motif)
     VALUES ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001',
             '30000000-0000-0000-0000-000000000001', 'x')$q$);

SELECT pg_temp.doit_echouer('RG-21 fiche de type AUTRE sans nom de type',
  $q$INSERT INTO fiche (auteur_id, titre, type, age_min, age_max, duree_minutes, deroulement)
     VALUES ('00000000-0000-0000-0000-000000000004', 'x', 'AUTRE', 6, 10, 30, 'x')$q$);

SELECT pg_temp.doit_echouer('RG-21 nom de type sur une fiche qui n''est pas AUTRE',
  $q$INSERT INTO fiche (auteur_id, titre, type, type_personnalise, age_min, age_max, duree_minutes, deroulement)
     VALUES ('00000000-0000-0000-0000-000000000004', 'x', 'JEU', 'Théâtre', 6, 10, 30, 'x')$q$);

SELECT pg_temp.doit_echouer('Plus de 30 mots de matériel',
  $q$INSERT INTO fiche (auteur_id, titre, type, age_min, age_max, duree_minutes, deroulement, materiel)
     VALUES ('00000000-0000-0000-0000-000000000004', 'x', 'JEU', 6, 10, 30, 'x',
             array_fill('plot'::text, ARRAY[31]))$q$);

-- RG-23 : aimer la fiche d'un autre rapporte +1 XP, une seule fois par fiche
DO $$
DECLARE
  avant integer;
  apres integer;
BEGIN
  SELECT xp INTO avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000007';
  INSERT INTO aimer (utilisateur_id, fiche_id)
    VALUES ('00000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000005');
  DELETE FROM aimer WHERE utilisateur_id = '00000000-0000-0000-0000-000000000007'
    AND fiche_id = '10000000-0000-0000-0000-000000000005';
  INSERT INTO aimer (utilisateur_id, fiche_id)
    VALUES ('00000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000005');
  SELECT xp INTO apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000007';
  IF apres - avant <> 1 THEN
    RAISE EXCEPTION 'ÉCHEC RG-23 : % XP gagnés au lieu de 1', apres - avant;
  END IF;
  RAISE NOTICE 'OK RG-23 aimer rapporte 1 XP, une seule fois par fiche';
END;
$$;

-- RG-24 : aimer prévient l'auteur une seule fois, même après avoir retiré puis remis son « j'aime »
DO $$
DECLARE
  nombre integer;
BEGIN
  INSERT INTO aimer (utilisateur_id, fiche_id)
    VALUES ('00000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000003');
  DELETE FROM aimer WHERE utilisateur_id = '00000000-0000-0000-0000-000000000006'
    AND fiche_id = '10000000-0000-0000-0000-000000000003';
  INSERT INTO aimer (utilisateur_id, fiche_id)
    VALUES ('00000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000003');
  SELECT count(*) INTO nombre FROM notification
    WHERE acteur_id = '00000000-0000-0000-0000-000000000006'
      AND fiche_id = '10000000-0000-0000-0000-000000000003';
  IF nombre <> 1 THEN
    RAISE EXCEPTION 'ÉCHEC RG-24 : % notifications au lieu de 1', nombre;
  END IF;
  RAISE NOTICE 'OK RG-24 une seule notification par personne et par fiche';
END;
$$;

-- RG-25 : commenter la fiche d'un autre rapporte 5 XP une seule fois ; sa propre fiche, rien
DO $$
DECLARE
  avant integer;
  apres integer;
  auteur_avant integer;
  auteur_apres integer;
BEGIN
  SELECT xp INTO avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000006';
  SELECT xp INTO auteur_avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  INSERT INTO commentaire (fiche_id, auteur_id, contenu) VALUES
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006', 'Premier'),
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006', 'Second'),
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', 'De l''auteur');
  SELECT xp INTO apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000006';
  SELECT xp INTO auteur_apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  IF apres <> avant + 5 OR auteur_apres <> auteur_avant THEN
    RAISE EXCEPTION 'ÉCHEC RG-25 : commentateur % -> %, auteur % -> %',
      avant, apres, auteur_avant, auteur_apres;
  END IF;
  RAISE NOTICE 'OK RG-25 +5 XP une seule fois par fiche, rien sur sa propre fiche';
END;
$$;

-- RG-26 : un commentaire prévient l'auteur de la fiche, une réponse l'auteur du commentaire
DO $$
BEGIN
  INSERT INTO commentaire (fiche_id, auteur_id, parent_id, contenu)
    VALUES ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006',
            '20000000-0000-0000-0000-000000000001', 'Bien vu');
  IF NOT EXISTS (SELECT 1 FROM notification WHERE type = 'COMMENTAIRE'
                   AND destinataire_id = '00000000-0000-0000-0000-000000000005'
                   AND acteur_id = '00000000-0000-0000-0000-000000000006')
     OR NOT EXISTS (SELECT 1 FROM notification WHERE type = 'REPONSE'
                   AND destinataire_id = '00000000-0000-0000-0000-000000000004'
                   AND acteur_id = '00000000-0000-0000-0000-000000000006') THEN
    RAISE EXCEPTION 'ÉCHEC RG-26 : notification de commentaire ou de réponse absente';
  END IF;
  RAISE NOTICE 'OK RG-26 commentaire et réponse notifiés';
END;
$$;

SELECT pg_temp.doit_echouer('RG-24 l''API ne crée pas de notification elle-même',
  $q$SET LOCAL ROLE ramdam_app;
     INSERT INTO notification (destinataire_id, acteur_id, type, fiche_id)
     VALUES ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000005',
             'FICHE_AIMEE', '10000000-0000-0000-0000-000000000003')$q$);
RESET ROLE;

-- RG-17 et RG-18 : XP attribuée une seule fois, même après un like retiré puis remis
DO $$
DECLARE
  avant integer;
  apres integer;
BEGIN
  SELECT xp INTO avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  DELETE FROM aimer WHERE utilisateur_id = '00000000-0000-0000-0000-000000000004'
                      AND fiche_id = '10000000-0000-0000-0000-000000000001';
  INSERT INTO aimer (utilisateur_id, fiche_id)
  VALUES ('00000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001');
  SELECT xp INTO apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  IF avant <> apres THEN
    RAISE EXCEPTION 'ÉCHEC RG-18 : XP passée de % à %', avant, apres;
  END IF;
  RAISE NOTICE 'OK RG-18 like retiré puis remis : XP inchangée (%)', apres;
END;
$$;

-- RG-17 : le total d'XP est égal à la somme de l'historique
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM utilisateur u
    WHERE u.xp <> (SELECT coalesce(sum(points), 0) FROM historique_xp h WHERE h.utilisateur_id = u.id)
  ) THEN
    RAISE EXCEPTION 'ÉCHEC RG-17 : total XP incohérent';
  END IF;
  RAISE NOTICE 'OK RG-17 total XP = somme de l''historique';
END;
$$;

-- RG-09 : supprimer une fiche supprime ses commentaires, likes et favoris
DO $$
BEGIN
  DELETE FROM fiche WHERE id = '10000000-0000-0000-0000-000000000001';
  IF EXISTS (SELECT 1 FROM commentaire WHERE fiche_id = '10000000-0000-0000-0000-000000000001')
     OR EXISTS (SELECT 1 FROM aimer WHERE fiche_id = '10000000-0000-0000-0000-000000000001')
     OR EXISTS (SELECT 1 FROM favori WHERE fiche_id = '10000000-0000-0000-0000-000000000001') THEN
    RAISE EXCEPTION 'ÉCHEC RG-09 : suppression en cascade incomplète';
  END IF;
  RAISE NOTICE 'OK RG-09 suppression en cascade';
END;
$$;

-- RG-27 : 6 photos au plus par offre ; la 7e est refusée
INSERT INTO photo_offre (offre_id, url)
SELECT '30000000-0000-0000-0000-000000000001', '/images/test-' || n || '.webp'
FROM generate_series(1, 6) AS n;
SELECT pg_temp.doit_echouer('RG-27 septième photo sur une offre',
  $q$INSERT INTO photo_offre (offre_id, url)
     VALUES ('30000000-0000-0000-0000-000000000001', '/images/test-7.webp')$q$);

-- RG-28 : le même contenu ne peut pas être signalé deux fois par la même personne en attente
-- (le jeu d'essai contient déjà le signalement de karim_gj sur l'offre 2)
SELECT pg_temp.doit_echouer('RG-28 deuxième signalement en attente du même contenu',
  $q$INSERT INTO signalement (auteur_id, offre_id, motif)
     VALUES ('00000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000002', 'x')$q$);

-- RG-30 : animer une fiche rapporte 10 XP, une seule fois par fiche
DO $$
DECLARE
  avant integer;
  apres integer;
BEGIN
  SELECT xp INTO avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  INSERT INTO animation (utilisateur_id, fiche_id)
  VALUES ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000006');
  UPDATE animation SET animee_le = now()
  WHERE utilisateur_id = '00000000-0000-0000-0000-000000000005';
  SELECT xp INTO apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000005';
  IF apres <> avant + 10 THEN
    RAISE EXCEPTION 'ÉCHEC RG-30 : XP attendue %, obtenue %', avant + 10, apres;
  END IF;
  RAISE NOTICE 'OK RG-30 activité animée : +10 XP, une seule fois';
END;
$$;

-- RG-32 : une activité du planning a toujours un nom
SELECT pg_temp.doit_echouer('RG-32 activité sans nom dans le planning',
  $q$INSERT INTO creneau (utilisateur_id, jour, moment, titre)
     VALUES ('00000000-0000-0000-0000-000000000004', '2027-01-05', 'MATIN', '  ')$q$);

-- RG-35 : pas deux dossiers du même nom, majuscules ou non
SELECT pg_temp.doit_echouer('RG-35 deux dossiers du même nom',
  $q$INSERT INTO dossier (utilisateur_id, nom)
     VALUES ('00000000-0000-0000-0000-000000000004', 'Colo'),
            ('00000000-0000-0000-0000-000000000004', 'COLO')$q$);

-- Sécurité : le rôle applicatif ne peut pas modifier l'XP lui-même
SET LOCAL ROLE ramdam_app;
SELECT pg_temp.doit_echouer('Sécurité : ramdam_app modifie le total d''XP',
  $q$UPDATE utilisateur SET xp = 99999 WHERE id = '00000000-0000-0000-0000-000000000004'$q$);
SELECT pg_temp.doit_echouer('Sécurité : ramdam_app écrit dans l''historique XP',
  $q$INSERT INTO historique_xp (utilisateur_id, action, points, source_id, declencheur_id)
     VALUES ('00000000-0000-0000-0000-000000000004', 'FICHE_PUBLIEE', 500,
             gen_random_uuid(), gen_random_uuid())$q$);

-- Et l'XP continue d'être attribuée par les triggers quand l'API agit
DO $$
DECLARE
  avant integer;
  apres integer;
BEGIN
  SELECT xp INTO avant FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000006';
  INSERT INTO favori (utilisateur_id, fiche_id)
  VALUES ('00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000006');
  SELECT xp INTO apres FROM utilisateur WHERE id = '00000000-0000-0000-0000-000000000006';
  IF apres <> avant + 10 THEN
    RAISE EXCEPTION 'ÉCHEC : XP attendue %, obtenue %', avant + 10, apres;
  END IF;
  RAISE NOTICE 'OK triggers XP fonctionnels avec ramdam_app (+10 XP)';
END;
$$;
RESET ROLE;

ROLLBACK;
