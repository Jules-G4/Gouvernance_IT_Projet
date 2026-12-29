-- RG-GTA-208 à 213 (D-705) : feuille de temps hebdomadaire (prévu et réalisé, sans pointage ni badgeur). Table nouvelle : aucune donnée existante touchée.
-- RLS activée sans politique : tout passe par le serveur (clé de service) après contrôle des droits. Écritures = fonctions SQL réservées à service_role.
-- Rien n'est confirmé automatiquement : la feuille reste « brouillon » tant que la personne ne l'envoie pas ; une feuille validée n'est plus modifiable.
-- Idempotente.
create table if not exists public.feuilles_temps (
  id uuid primary key default gen_random_uuid(),
  id_collaborateur integer not null,
  semaine date not null check (extract(isodow from semaine) = 1),      -- lundi de la semaine
  statut text not null default 'brouillon' check (statut in ('brouillon','envoyee','validee','a_corriger')),
  jours jsonb not null default '{}'::jsonb,                            -- { "AAAA-MM-JJ": { regime, prevu, conforme, declare } } ; le prévu est figé à l'enregistrement
  envoyee_le timestamptz,
  decide_par integer,
  decide_le timestamptz,
  motif text check (motif is null or char_length(btrim(motif)) between 1 and 255),
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  unique (id_collaborateur, semaine)
);
create index if not exists feuilles_temps_statut_idx on public.feuilles_temps (statut, semaine desc);
alter table public.feuilles_temps enable row level security;
revoke all on public.feuilles_temps from anon, authenticated;

-- Enregistre (brouillon) ou envoie la feuille de la semaine ; seulement tant qu'elle est « brouillon » ou « à corriger ».
create or replace function public.ft_enregistrer(p_collab integer, p_semaine date, p_jours jsonb, p_envoyer boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.feuilles_temps;
begin
  if extract(isodow from p_semaine) <> 1 then return jsonb_build_object('ok', false, 'code', 'semaine'); end if;
  select * into f from feuilles_temps where id_collaborateur = p_collab and semaine = p_semaine for update;
  if found and f.statut in ('envoyee','validee') then return jsonb_build_object('ok', false, 'code', 'verrouillee', 'statut', f.statut); end if;
  if not found then
    insert into feuilles_temps (id_collaborateur, semaine, statut, jours, envoyee_le)
    values (p_collab, p_semaine, case when p_envoyer then 'envoyee' else 'brouillon' end, p_jours, case when p_envoyer then now() end)
    returning * into f;
  else
    update feuilles_temps set jours = p_jours, modifie_le = now(),
      statut = case when p_envoyer then 'envoyee' else statut end,
      envoyee_le = case when p_envoyer then now() else envoyee_le end,
      motif = case when p_envoyer then null else motif end
    where id = f.id returning * into f;
  end if;
  return jsonb_build_object('ok', true, 'id', f.id, 'statut', f.statut);
end $$;

-- Décision du valideur sur une feuille envoyée : valider, ou renvoyer à corriger avec un motif obligatoire.
create or replace function public.ft_decider(p_id uuid, p_auteur integer, p_action text, p_motif text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f public.feuilles_temps;
begin
  if p_action not in ('valider','refuser') then return jsonb_build_object('ok', false, 'code', 'action'); end if;
  if p_action = 'refuser' and (p_motif is null or char_length(btrim(p_motif)) = 0) then return jsonb_build_object('ok', false, 'code', 'motif'); end if;
  select * into f from feuilles_temps where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if f.statut <> 'envoyee' then return jsonb_build_object('ok', false, 'code', 'deja_traitee', 'statut', f.statut); end if;
  update feuilles_temps set statut = case when p_action = 'valider' then 'validee' else 'a_corriger' end, decide_par = p_auteur, decide_le = now(),
    motif = case when p_action = 'refuser' then btrim(p_motif) else null end, modifie_le = now()
  where id = p_id returning * into f;
  return jsonb_build_object('ok', true, 'statut', f.statut);
end $$;

revoke all on function public.ft_enregistrer(integer, date, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.ft_decider(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.ft_enregistrer(integer, date, jsonb, boolean) to service_role;
grant execute on function public.ft_decider(uuid, integer, text, text) to service_role;
