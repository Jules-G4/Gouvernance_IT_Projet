-- =============================================================================
-- Absences : mémoire des valideurs au moment de l'envoi (RG-GTA-81, CT-ABS-24)
--
-- Le valideur d'une demande n'est jamais figé : il est recalculé à chaque affichage et à chaque action. Pour pouvoir
-- dire « Tu n'es plus le valideur de cette demande » à l'ancien valideur (réimport qui change le manager, manager
-- devenu inactif), et seulement à lui, on garde les identifiants des personnes qui étaient valideurs à l'envoi.
-- Aucune autre personne ne l'apprend : elle reçoit le refus neutre (QR-23). Colonne écrite par le serveur seulement
-- (la RLS de la migration précédente interdit toute écriture directe).
-- =============================================================================
alter table public.demandes_absence
  add column valideurs_connus integer[] not null default '{}';
