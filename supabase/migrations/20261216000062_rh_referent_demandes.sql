-- D-580 : RH référent du manager. Une demande de recrutement n'arrive que chez le RH référent du manager qui la dépose.
-- Sans référent (ou référent inactif / plus RH_ADMIN) : repli = tous les RH voient la demande. Fichier IDEMPOTENT, aucune donnée modifiée.
alter table public.collaborateurs add column if not exists id_rh_referent integer references public.collaborateurs(id_collaborateur);
alter table public.collaborateurs drop constraint if exists collaborateurs_rh_referent_pas_soi;
alter table public.collaborateurs add constraint collaborateurs_rh_referent_pas_soi check (id_rh_referent is null or id_rh_referent <> id_collaborateur);
create index if not exists collaborateurs_rh_referent_idx on public.collaborateurs (id_rh_referent) where id_rh_referent is not null;

-- Le RH p_rh peut-il traiter les demandes du manager p_manager ? (référent effectif = référent actif RH_ADMIN, sinon tous les RH)
create or replace function public.rec_rh_peut_traiter(p_rh integer, p_manager integer)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when r.id_collaborateur is null then true else r.id_collaborateur = p_rh end
      from public.collaborateurs m
      left join public.collaborateurs r on r.id_collaborateur = m.id_rh_referent and r.profil_acces = 'RH_ADMIN' and public.est_actif(r.date_embauche, r.date_fin_contrat)
     where m.id_collaborateur = p_manager), true)
$$;
revoke all on function public.rec_rh_peut_traiter(integer, integer) from public, anon, authenticated;
grant execute on function public.rec_rh_peut_traiter(integer, integer) to service_role;
