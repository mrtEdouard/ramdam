-- =====================================================================
-- Migration 012 : l'activité se joue-t-elle en équipes ?
-- RG-33 : « Lancer l'activité » (équipes, minuteur, scores) est réservé aux activités en équipes.
--         L'auteur le précise sur sa fiche. Les fiches déjà écrites suivent leur type :
--         oui pour « Sportif » et « Grand jeu », non pour les autres.
-- =====================================================================
ALTER TABLE fiche ADD COLUMN en_equipes boolean NOT NULL DEFAULT false;

-- Ce n'est pas une modification faite par l'auteur : la date de modification ne bouge pas.
ALTER TABLE fiche DISABLE TRIGGER fiche_modifie_le;
UPDATE fiche SET en_equipes = true WHERE type IN ('SPORTIF', 'GRAND_JEU');
ALTER TABLE fiche ENABLE TRIGGER fiche_modifie_le;
