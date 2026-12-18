-- =============================================================================
-- Module C, E-05 (RG-ENT-62, D-452) : l'évaluateur propose 1 à 5 créneaux, la personne évaluée en choisit un ; l'entretien est alors « planifié ».
-- Heure de Paris stockée telle quelle (jour + heure), comme l'invitation .ics du module B (heures flottantes). Écriture par fonction SQL seulement.
-- =============================================================================
create table if not exists public.entretien_creneaux (
  entretien_id uuid not null references public.entretiens(id),
  jour         date not null,
  heure        text not null check (heure ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  duree_min    smallint not null check (duree_min in (30, 45, 60, 90)),
  statut       text not null default 'propose' check (statut in ('propose', 'choisi')),
  propose_par  integer not null,
  propose_le   timestamptz not null default now(),
  choisi_le    timestamptz,
  primary key (entretien_id, jour, heure),
  check ((statut = 'choisi') = (choisi_le is not null))
);
create unique index if not exists entretien_creneaux_un_choisi on public.entretien_creneaux (entretien_id) where statut = 'choisi';
alter table public.entretien_creneaux enable row level security;
drop policy if exists creneaux_lecture_rh on public.entretien_creneaux;
create policy creneaux_lecture_rh on public.entretien_creneaux for select to authenticated using (public.est_rh_admin_actif());
drop policy if exists creneaux_lecture_parties on public.entretien_creneaux;
create policy creneaux_lecture_parties on public.entretien_creneaux for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and (e.id_evaluateur = public.moi_actif() or e.id_evalue = public.moi_actif())));
revoke all on public.entretien_creneaux from anon;
revoke insert, update, delete on public.entretien_creneaux from authenticated;

-- L'évaluateur seul propose ; une nouvelle proposition remplace les précédentes (y compris un créneau déjà choisi : reprogrammation).
create or replace function public.ent_creneaux_proposer(p_id uuid, p_auteur integer, p_libelle text, p_creneaux jsonb, p_aujourdhui date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; c jsonb; n integer;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evaluateur <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon', 'en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if p_creneaux is null or jsonb_typeof(p_creneaux) <> 'array' then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
  n := jsonb_array_length(p_creneaux);
  if n < 1 or n > 5 then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
  for c in select * from jsonb_array_elements(p_creneaux) loop
    if coalesce(c->>'jour', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(c->>'heure', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       or coalesce(c->>'duree', '') not in ('30', '45', '60', '90') then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
    if (c->>'jour')::date < p_aujourdhui then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAU_PASSE'); end if;
  end loop;
  delete from public.entretien_creneaux where entretien_id = p_id;
  for c in select * from jsonb_array_elements(p_creneaux) loop
    insert into public.entretien_creneaux (entretien_id, jour, heure, duree_min, propose_par)
    values (p_id, (c->>'jour')::date, c->>'heure', (c->>'duree')::smallint, p_auteur) on conflict do nothing;
  end loop;
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, 'creneaux proposes');
  return jsonb_build_object('ok', true);
end $$;

-- La personne évaluée seule choisit un des créneaux proposés ; le précédent choix, s'il y en avait un, est annulé.
create or replace function public.ent_creneau_choisir(p_id uuid, p_auteur integer, p_libelle text, p_jour date, p_heure text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon', 'en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if not exists (select 1 from public.entretien_creneaux where entretien_id = p_id and jour = p_jour and heure = p_heure) then
    return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
  update public.entretien_creneaux set statut = 'propose', choisi_le = null where entretien_id = p_id and statut = 'choisi';
  update public.entretien_creneaux set statut = 'choisi', choisi_le = now() where entretien_id = p_id and jour = p_jour and heure = p_heure;
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, 'creneau choisi');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_creneaux_proposer(uuid, integer, text, jsonb, date) from public, anon, authenticated;
revoke all on function public.ent_creneau_choisir(uuid, integer, text, date, text) from public, anon, authenticated;
grant execute on function public.ent_creneaux_proposer(uuid, integer, text, jsonb, date) to service_role;
grant execute on function public.ent_creneau_choisir(uuid, integer, text, date, text) to service_role;
