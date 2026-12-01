-- =============================================================================
-- D-143 (retours du 01/12/2026, accueil collaborateur) : offres internes suggérées au collaborateur.
-- RG-SUG-03 : les souhaits déclarés dans l'entretien annuel ne servent aux suggestions QUE si le collaborateur l'a accepté
-- (changement de finalité, RGPD art. 6 et 7) : accord daté, retirable à tout moment. Une ligne par collaborateur, aucune autre donnée.
-- Lecture et écriture par le serveur seulement (clé de service, après relecture de la session) : RLS active, aucun droit anon / authenticated.
-- =============================================================================
create table if not exists public.accords_suggestions (
  collaborateur_id integer     primary key,
  entretien        boolean     not null default false,
  modifie_le       timestamptz not null default now()
);

alter table public.accords_suggestions enable row level security;
revoke all on public.accords_suggestions from anon, authenticated;
