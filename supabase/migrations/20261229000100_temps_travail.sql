-- RG-GTA-203 à 207 (D-692) : régime de temps de travail par collaborateur (horaire ou forfait jours), avec historique sans effet rétroactif.
-- Table nouvelle : aucune donnée existante touchée. RLS activée sans politique : tout passe par le serveur (clé de service) après contrôle du rôle.
-- L'écriture est une fonction SQL : enregistrement du régime + crédit éventuel de RTT au solde du fichier (option B de Marie-Lou, 29/12/2026) + trace, en une opération.
-- Idempotente.
create table if not exists public.temps_travail (
  id uuid primary key default gen_random_uuid(),
  id_collaborateur integer not null,
  regime text not null check (regime in ('horaire','forfait_jours')),
  date_effet date not null,
  heures_hebdo numeric(4,1) check (heures_hebdo is null or (heures_hebdo > 0 and heures_hebdo <= 60)),
  plages jsonb,                     -- {"1":[["09:00","12:30"],["14:00","17:30"]], … "5":[…]} (1 = lundi) ; null pour le forfait jours
  cycle text check (cycle is null or char_length(cycle) <= 60),
  jours_forfait integer check (jours_forfait is null or (jours_forfait between 1 and 366)),
  accord_collectif boolean not null default false,
  convention_individuelle boolean not null default false,
  rtt_credites numeric(5,1) not null default 0 check (rtt_credites >= 0),   -- jours de RTT ajoutés au solde par CET enregistrement (régime horaire au-delà de 35 h)
  auteur_id integer not null,
  auteur_libelle text not null,
  cree_le timestamptz not null default now(),
  check ((regime = 'horaire' and heures_hebdo is not null) or (regime = 'forfait_jours' and heures_hebdo is null and plages is null))
);
create index if not exists temps_travail_collab_idx on public.temps_travail (id_collaborateur, date_effet desc, cree_le desc);
alter table public.temps_travail enable row level security;
revoke all on public.temps_travail from anon, authenticated;

create or replace function public.enregistrer_temps_travail(
  p_collab integer, p_regime text, p_date_effet date, p_heures numeric, p_plages jsonb, p_cycle text, p_jours_forfait integer,
  p_accord boolean, p_convention boolean, p_rtt_credit numeric, p_auteur integer, p_libelle text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_credit numeric := greatest(coalesce(p_rtt_credit, 0), 0);
begin
  if not exists (select 1 from collaborateurs where id_collaborateur = p_collab) then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if p_regime = 'forfait_jours' then v_credit := 0; end if;
  insert into temps_travail (id_collaborateur, regime, date_effet, heures_hebdo, plages, cycle, jours_forfait, accord_collectif, convention_individuelle, rtt_credites, auteur_id, auteur_libelle)
  values (p_collab, p_regime, p_date_effet, case when p_regime = 'horaire' then p_heures end, case when p_regime = 'horaire' then p_plages end,
          nullif(btrim(p_cycle), ''), case when p_regime = 'forfait_jours' then p_jours_forfait end, coalesce(p_accord, false), coalesce(p_convention, false), v_credit, p_auteur, p_libelle)
  returning id into v_id;
  if v_credit > 0 then
    update collaborateurs set solde_rtt = coalesce(solde_rtt, 0) + v_credit, modifie_le = now() where id_collaborateur = p_collab;
  end if;
  return jsonb_build_object('ok', true, 'id', v_id, 'rtt_credites', v_credit);
end $$;
revoke all on function public.enregistrer_temps_travail(integer, text, date, numeric, jsonb, text, integer, boolean, boolean, numeric, integer, text) from public, anon, authenticated;
grant execute on function public.enregistrer_temps_travail(integer, text, date, numeric, jsonb, text, integer, boolean, boolean, numeric, integer, text) to service_role;
