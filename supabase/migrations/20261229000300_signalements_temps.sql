-- RG-GTA-214 à 217 (D-706) : signalement de charge, de repos ou de déconnexion, du collaborateur vers son manager direct (ou le RH sans manager).
-- Table nouvelle, RLS sans politique (accès par le serveur après contrôle des droits). Aucun solde touché. Idempotente.
create table if not exists public.signalements_temps (
  id uuid primary key default gen_random_uuid(),
  id_collaborateur integer not null,
  nature text not null check (nature in ('charge','repos','deconnexion')),
  message text check (message is null or char_length(btrim(message)) between 1 and 500),
  statut text not null default 'nouveau' check (statut in ('nouveau','pris_en_compte')),
  cree_le timestamptz not null default now(),
  traite_par integer,
  traite_le timestamptz
);
create index if not exists signalements_temps_collab_idx on public.signalements_temps (id_collaborateur, cree_le desc);
alter table public.signalements_temps enable row level security;
revoke all on public.signalements_temps from anon, authenticated;

create or replace function public.st_creer(p_collab integer, p_nature text, p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer; v uuid;
begin
  if p_nature not in ('charge','repos','deconnexion') then return jsonb_build_object('ok', false, 'code', 'nature'); end if;
  select count(*) into n from signalements_temps where id_collaborateur = p_collab and cree_le > now() - interval '1 day';
  if n >= 5 then return jsonb_build_object('ok', false, 'code', 'limite'); end if;
  insert into signalements_temps (id_collaborateur, nature, message)
  values (p_collab, p_nature, nullif(btrim(coalesce(p_message, '')), '')) returning id into v;
  return jsonb_build_object('ok', true, 'id', v);
end $$;

create or replace function public.st_prendre_en_compte(p_id uuid, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.signalements_temps;
begin
  select * into s from signalements_temps where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if s.statut <> 'nouveau' then return jsonb_build_object('ok', false, 'code', 'deja_traite'); end if;
  update signalements_temps set statut = 'pris_en_compte', traite_par = p_auteur, traite_le = now() where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.st_creer(integer, text, text) from public, anon, authenticated;
revoke all on function public.st_prendre_en_compte(uuid, integer) from public, anon, authenticated;
grant execute on function public.st_creer(integer, text, text) to service_role;
grant execute on function public.st_prendre_en_compte(uuid, integer) to service_role;
