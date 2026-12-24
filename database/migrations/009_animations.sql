-- =====================================================================
-- Migration 009 : « Lancer l'activité »
-- RG-30 : terminer une activité lancée depuis une fiche publiée (la sienne ou celle d'un autre)
--         rapporte +10 XP, une seule fois par fiche (contrainte historique_xp_unique_gain, RG-18)
--         et 3 fois par jour au plus : enchaîner les activités sans les animer ne sert à rien.
-- Rien sur les enfants n'est enregistré ici : prénoms, équipes et scores restent sur l'appareil.
-- =====================================================================
ALTER TYPE action_xp ADD VALUE IF NOT EXISTS 'FICHE_ANIMEE';

-- Une ligne par personne et par fiche : animer à nouveau met seulement la date à jour.
CREATE TABLE animation (
  utilisateur_id uuid NOT NULL REFERENCES utilisateur (id) ON DELETE CASCADE,
  fiche_id       uuid NOT NULL REFERENCES fiche (id) ON DELETE CASCADE,
  animee_le      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (utilisateur_id, fiche_id)
);
CREATE INDEX animation_fiche_idx ON animation (fiche_id);

CREATE FUNCTION xp_fiche_animee() RETURNS trigger AS $$
DECLARE
  v_gains_du_jour integer;
BEGIN
  SELECT count(*) INTO v_gains_du_jour
  FROM historique_xp
  WHERE utilisateur_id = NEW.utilisateur_id
    AND action = 'FICHE_ANIMEE'
    AND gagne_le >= date_trunc('day', now());
  IF v_gains_du_jour < 3 THEN
    PERFORM attribuer_xp(NEW.utilisateur_id, 'FICHE_ANIMEE', 10::smallint,
                         NEW.fiche_id, NEW.utilisateur_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- UPDATE aussi : une fiche terminée après la limite du jour peut rapporter son XP un autre jour.
CREATE TRIGGER animation_xp AFTER INSERT OR UPDATE ON animation
  FOR EACH ROW EXECUTE FUNCTION xp_fiche_animee();

-- Moindre privilège : l'API ajoute une animation et met sa date à jour, rien de plus.
GRANT SELECT, INSERT ON animation TO ramdam_app;
GRANT UPDATE (animee_le) ON animation TO ramdam_app;
