-- =====================================================================
-- Migration 015 : les thèmes d'une fiche
-- RG-36 : le type dit la forme de l'activité (veillée, grand jeu…), les thèmes disent ce qu'on y
--         cherche (logique, nature, calme…). Trois au plus, choisis par l'auteur, facultatifs.
-- =====================================================================
CREATE TYPE theme_fiche AS ENUM (
  'SPORTIF', 'LOGIQUE', 'CREATIF', 'NATURE', 'COOPERATION',
  'EXPRESSION', 'MUSIQUE', 'DECOUVERTE', 'CALME'
);

ALTER TABLE fiche ADD COLUMN themes theme_fiche[] NOT NULL DEFAULT '{}'
  CONSTRAINT fiche_themes_check CHECK (cardinality(themes) <= 3);
