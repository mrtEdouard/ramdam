-- =====================================================================
-- Migration 014 : les dossiers de la galerie (« Été 2026 », « Mercredis »…)
-- RG-35 : chacun range sa galerie dans des dossiers privés. Une fiche peut être dans plusieurs
--         dossiers ; supprimer un dossier ne supprime aucune fiche.
-- =====================================================================
CREATE TABLE dossier (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid NOT NULL REFERENCES utilisateur (id) ON DELETE CASCADE,
  nom            varchar(40) NOT NULL CHECK (length(trim(nom)) > 0),
  cree_le        timestamptz NOT NULL DEFAULT now()
);
-- Pas deux dossiers du même nom, majuscules ou non.
CREATE UNIQUE INDEX dossier_nom_unique ON dossier (utilisateur_id, lower(nom));

CREATE TABLE dossier_fiche (
  dossier_id uuid NOT NULL REFERENCES dossier (id) ON DELETE CASCADE,
  fiche_id   uuid NOT NULL REFERENCES fiche (id) ON DELETE CASCADE,
  range_le   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (dossier_id, fiche_id)
);
CREATE INDEX dossier_fiche_fiche_idx ON dossier_fiche (fiche_id);

-- Moindre privilège : un dossier se renomme, il ne change pas de propriétaire.
GRANT SELECT, INSERT, DELETE ON dossier, dossier_fiche TO ramdam_app;
GRANT UPDATE (nom) ON dossier TO ramdam_app;
