-- =====================================================================
-- Migration 011 : « Ma semaine », le planning personnel
-- RG-32 : chacun range ses activités par jour et par moment (matin, après-midi, soirée).
--         Le planning est privé. Une activité vient d'une fiche, ou s'écrit librement (piscine, goûter).
-- =====================================================================
CREATE TYPE moment_journee AS ENUM ('MATIN', 'APRES_MIDI', 'SOIREE');

CREATE TABLE creneau (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid NOT NULL REFERENCES utilisateur (id) ON DELETE CASCADE,
  jour           date NOT NULL,
  moment         moment_journee NOT NULL,
  -- Le titre est recopié : si la fiche est supprimée, le planning garde le nom de l'activité.
  titre          varchar(120) NOT NULL CHECK (length(trim(titre)) > 0),
  fiche_id       uuid REFERENCES fiche (id) ON DELETE SET NULL,
  cree_le        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creneau_semaine_idx ON creneau (utilisateur_id, jour);
CREATE INDEX creneau_fiche_idx ON creneau (fiche_id);

-- Moindre privilège : on ajoute ou on retire une activité, on ne la modifie pas.
GRANT SELECT, INSERT, DELETE ON creneau TO ramdam_app;
