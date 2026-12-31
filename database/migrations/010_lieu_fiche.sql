-- =====================================================================
-- Migration 010 : le lieu d'une fiche, pour « Trouve-moi une activité »
-- RG-31 : une fiche se joue dedans, dehors ou les deux. Le lieu est facultatif : les fiches
--         écrites avant cette migration n'en ont pas, et restent proposées après les autres.
-- =====================================================================
CREATE TYPE lieu_fiche AS ENUM ('INTERIEUR', 'EXTERIEUR', 'PARTOUT');

ALTER TABLE fiche ADD COLUMN lieu lieu_fiche;
