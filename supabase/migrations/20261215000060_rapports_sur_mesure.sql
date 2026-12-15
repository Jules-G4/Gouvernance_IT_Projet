-- D-486 (RG-PA-RAP-10 à 13) : rapports People analytics sur mesure. Plusieurs champs (mesures), champs calculés (liste fermée d'opérations) et diffusion.
-- Toujours aucune donnée de personne : seulement des codes. Diffusion : moi (créateur seul), equipe (même responsable que le créateur), tous (tout le service RH).
-- Les rapports déjà enregistrés (D-359) étaient partagés entre les personnes du service RH : ils restent « tous ». RLS inchangée (sans politique : accès serveur après contrôle RH).
alter table public.rapports_pa_enregistres add column if not exists mesures text[];
alter table public.rapports_pa_enregistres add column if not exists calculs jsonb not null default '[]'::jsonb;
alter table public.rapports_pa_enregistres add column if not exists diffusion text not null default 'tous';
alter table public.rapports_pa_enregistres drop constraint if exists rapports_pa_diffusion_valide;
alter table public.rapports_pa_enregistres add constraint rapports_pa_diffusion_valide check (diffusion in ('moi','equipe','tous'));
alter table public.rapports_pa_enregistres drop constraint if exists rapports_pa_mesures_bornees;
alter table public.rapports_pa_enregistres add constraint rapports_pa_mesures_bornees check (mesures is null or cardinality(mesures) between 1 and 4);
