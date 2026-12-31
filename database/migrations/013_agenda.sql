-- =====================================================================
-- Migration 013 : l'agenda (suite de « Ma semaine »)
-- RG-34 : une activité peut avoir une heure, et se déplacer à un autre jour ou un autre moment.
-- =====================================================================
ALTER TABLE creneau ADD COLUMN heure time(0);

-- Moindre privilège : déplacer change le jour, le moment et l'heure, jamais l'activité ni son propriétaire.
GRANT UPDATE (jour, moment, heure) ON creneau TO ramdam_app;
