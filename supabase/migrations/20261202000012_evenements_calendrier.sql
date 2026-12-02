-- D-203 : événements personnels du calendrier de recrutement (réunion, point, créneau réservé…). Visibles et modifiables par leur seul auteur (RH ou manager).
-- Pas de donnée de candidat : un titre, un horaire, une note facultative. RLS activée, aucun accès direct : fonctions SQL appelées par le serveur.
create table public.evenements_calendrier (
  id              uuid primary key default gen_random_uuid(),
  auteur_id       integer not null,
  titre           text not null check (char_length(titre) between 1 and 100),
  debut           timestamptz not null,
  duree_minutes   integer not null check (duree_minutes between 5 and 1440),
  note            text check (note is null or char_length(note) <= 255),
  cree_le         timestamptz not null default now(),
  modifie_le      timestamptz not null default now()
);
alter table public.evenements_calendrier enable row level security;
create index evenements_calendrier_auteur_idx on public.evenements_calendrier (auteur_id, debut);

create or replace function public.rec_enregistrer_evenement(p_id uuid, p_auteur integer, p_titre text, p_debut timestamptz, p_duree integer, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare nouveau uuid;
begin
  if char_length(coalesce(trim(p_titre), '')) not between 1 and 100 then return jsonb_build_object('ok', false, 'code', 'REC_EVT_VALEUR'); end if;
  if p_debut is null or p_duree is null or p_duree not between 5 and 1440 or char_length(coalesce(p_note, '')) > 255 then return jsonb_build_object('ok', false, 'code', 'REC_EVT_VALEUR'); end if;
  if p_id is null then
    if (select count(*) from public.evenements_calendrier where auteur_id = p_auteur) >= 500 then return jsonb_build_object('ok', false, 'code', 'REC_EVT_LIMITE'); end if;
    insert into public.evenements_calendrier (auteur_id, titre, debut, duree_minutes, note) values (p_auteur, trim(p_titre), p_debut, p_duree, nullif(trim(coalesce(p_note, '')), '')) returning id into nouveau;
  else
    update public.evenements_calendrier set titre = trim(p_titre), debut = p_debut, duree_minutes = p_duree, note = nullif(trim(coalesce(p_note, '')), ''), modifie_le = now()
     where id = p_id and auteur_id = p_auteur returning id into nouveau;
    if nouveau is null then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  end if;
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_enregistrer_evenement(uuid, integer, text, timestamptz, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_evenement(uuid, integer, text, timestamptz, integer, text) to service_role;

create or replace function public.rec_supprimer_evenement(p_id uuid, p_auteur integer)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  delete from public.evenements_calendrier where id = p_id and auteur_id = p_auteur;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_supprimer_evenement(uuid, integer) from public, anon, authenticated;
grant execute on function public.rec_supprimer_evenement(uuid, integer) to service_role;
