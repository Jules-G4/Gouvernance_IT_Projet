-- =============================================================================
-- Module C, E-05 suite (RG-ENT-71, D-473) : la personne évaluée accepte un créneau ou répond « Aucun ne me convient » (motif facultatif de 200 caractères,
-- lu par l'évaluateur seulement). Les créneaux refusés restent en historique ; une nouvelle proposition après un accord est marquée « reprogrammée ».
-- Écriture par fonctions SQL seulement ; le motif vit dans une table à part (la RH lit le statut et la date, jamais le motif).
-- =============================================================================
alter table public.entretien_creneaux drop constraint if exists entretien_creneaux_statut_check;
alter table public.entretien_creneaux add constraint entretien_creneaux_statut_check check (statut in ('propose', 'choisi', 'refuse'));
alter table public.entretien_creneaux add column if not exists reprogramme boolean not null default false;

create table if not exists public.entretien_creneaux_refus (
  id           uuid primary key default gen_random_uuid(),
  entretien_id uuid not null references public.entretiens(id),
  motif        text check (motif is null or char_length(motif) <= 200),
  refuse_par   integer not null,
  refuse_le    timestamptz not null default now()
);
alter table public.entretien_creneaux_refus enable row level security;
drop policy if exists creneaux_refus_evaluateur on public.entretien_creneaux_refus;
create policy creneaux_refus_evaluateur on public.entretien_creneaux_refus for select to authenticated
  using (exists (select 1 from public.entretiens e where e.id = entretien_id and e.id_evaluateur = public.moi_actif()));
revoke all on public.entretien_creneaux_refus from anon;
revoke insert, update, delete on public.entretien_creneaux_refus from authenticated;

-- Proposition : remplace les créneaux « proposés » et « choisis » (reprogrammation) ; les créneaux refusés sont conservés (historique).
create or replace function public.ent_creneaux_proposer(p_id uuid, p_auteur integer, p_libelle text, p_creneaux jsonb, p_aujourdhui date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; c jsonb; n integer; repro boolean;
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
  repro := exists (select 1 from public.entretien_creneaux where entretien_id = p_id and statut = 'choisi');
  delete from public.entretien_creneaux where entretien_id = p_id and statut in ('propose', 'choisi');
  for c in select * from jsonb_array_elements(p_creneaux) loop
    delete from public.entretien_creneaux where entretien_id = p_id and jour = (c->>'jour')::date and heure = c->>'heure' and statut = 'refuse';
    insert into public.entretien_creneaux (entretien_id, jour, heure, duree_min, propose_par, reprogramme)
    values (p_id, (c->>'jour')::date, c->>'heure', (c->>'duree')::smallint, p_auteur, repro) on conflict do nothing;
  end loop;
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, case when repro then 'creneaux reprogrammes' else 'creneaux proposes' end);
  return jsonb_build_object('ok', true);
end $$;

-- Accord : seul un créneau « proposé » ou déjà « choisi » peut être choisi (un créneau refusé n'est plus une option).
create or replace function public.ent_creneau_choisir(p_id uuid, p_auteur integer, p_libelle text, p_jour date, p_heure text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens;
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon', 'en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if not exists (select 1 from public.entretien_creneaux where entretien_id = p_id and jour = p_jour and heure = p_heure and statut in ('propose', 'choisi')) then
    return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
  update public.entretien_creneaux set statut = 'propose', choisi_le = null where entretien_id = p_id and statut = 'choisi';
  update public.entretien_creneaux set statut = 'choisi', choisi_le = now() where entretien_id = p_id and jour = p_jour and heure = p_heure;
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, 'creneau accepte');
  return jsonb_build_object('ok', true);
end $$;

-- Refus : la personne évaluée répond « Aucun ne me convient » (motif facultatif, 200 caractères) ; les créneaux proposés passent « refusés ».
create or replace function public.ent_creneaux_refuser(p_id uuid, p_auteur integer, p_libelle text, p_motif text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens; m text := nullif(trim(coalesce(p_motif, '')), '');
begin
  select * into e from public.entretiens where id = p_id for update;
  if not found or e.id_evalue <> p_auteur then return jsonb_build_object('ok', false, 'code', 'ENT_INTROUVABLE'); end if;
  if e.statut not in ('brouillon', 'en_cours') then return jsonb_build_object('ok', false, 'code', 'ENT_FIGE'); end if;
  if char_length(coalesce(m, '')) > 200 then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAU_MOTIF'); end if;
  if not exists (select 1 from public.entretien_creneaux where entretien_id = p_id and statut = 'propose') then return jsonb_build_object('ok', false, 'code', 'ENT_CRENEAUX'); end if;
  update public.entretien_creneaux set statut = 'refuse' where entretien_id = p_id and statut = 'propose';
  insert into public.entretien_creneaux_refus (entretien_id, motif, refuse_par) values (p_id, m, p_auteur);
  perform public.ent_tracer('entretien_enregistre', p_auteur, p_libelle, p_id, 'creneaux refuses');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.ent_creneaux_proposer(uuid, integer, text, jsonb, date) from public, anon, authenticated;
revoke all on function public.ent_creneau_choisir(uuid, integer, text, date, text) from public, anon, authenticated;
revoke all on function public.ent_creneaux_refuser(uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.ent_creneaux_proposer(uuid, integer, text, jsonb, date) to service_role;
grant execute on function public.ent_creneau_choisir(uuid, integer, text, date, text) to service_role;
grant execute on function public.ent_creneaux_refuser(uuid, integer, text, text) to service_role;
