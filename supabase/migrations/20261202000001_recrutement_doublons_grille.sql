-- Recrutement, lot F : doublons inter-offres (RG-REC-62) et grille d'évaluation par critères sans note (RG-REC-63).

-- RG-REC-62 : nombre d'AUTRES candidatures de la même personne (même e-mail). Réservé au RH : le manager ne voit pas les autres offres.
create or replace function public.rec_autres_candidatures(p_carte uuid, p_est_rh boolean) returns integer
language sql stable security definer set search_path = public as $$
  select case when not coalesce(p_est_rh, false) then null else (
    select count(*)::int from public.candidatures b, public.candidatures a
     where a.id = p_carte and b.id <> a.id and lower(b.email) = lower(a.email)) end
$$;
revoke all on function public.rec_autres_candidatures(uuid, boolean) from public, anon, authenticated;
grant execute on function public.rec_autres_candidatures(uuid, boolean) to service_role;

-- RG-REC-63 : critères fixes, observation libre, aucune note ni score. Une observation se corrige par un ajout, jamais par écrasement.
create table if not exists public.entretien_criteres (
  id            bigint generated always as identity primary key,
  entretien_id  uuid not null references public.entretiens_recrutement(id),
  critere       text not null check (critere in ('competences','experience','motivation','communication','questions_candidat')),
  observation   text not null check (char_length(observation) between 1 and 1000),
  auteur_id     integer not null,
  cree_le       timestamptz not null default now()
);
create index if not exists entretien_criteres_entretien_idx on public.entretien_criteres (entretien_id);
alter table public.entretien_criteres enable row level security;
revoke all on public.entretien_criteres from public, anon, authenticated;
grant select, insert on public.entretien_criteres to service_role;

create trigger entretien_criteres_immuables before update or delete on public.entretien_criteres
  for each row execute function public.interdire_modification();

create or replace function public.rec_evaluer_critere(p_entretien uuid, p_critere text, p_observation text, p_auteur integer, p_libelle text, p_autorise boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures;
begin
  if not coalesce(p_autorise, false) then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH_OU_MANAGER'); end if;
  select * into e from public.entretiens_recrutement where id = p_entretien;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if e.statut <> 'realise' then return jsonb_build_object('ok', false, 'code', 'REC_ENTRETIEN_NON_REALISE'); end if;
  if p_critere not in ('competences','experience','motivation','communication','questions_candidat') then
    return jsonb_build_object('ok', false, 'code', 'REC_CRITERE_INCONNU');
  end if;
  if char_length(btrim(coalesce(p_observation, ''))) < 1 or char_length(p_observation) > 1000 then
    return jsonb_build_object('ok', false, 'code', 'REC_OBSERVATION_INVALIDE');
  end if;
  insert into public.entretien_criteres (entretien_id, critere, observation, auteur_id) values (p_entretien, p_critere, btrim(p_observation), p_auteur);
  -- Le texte n'est jamais copié dans le journal (même règle que les notes)
  perform public.rec_journaliser('note_ajoutee', p_auteur, p_libelle, c.offre_id, c.id, null, null, 'grille ' || p_critere);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_evaluer_critere(uuid, text, text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.rec_evaluer_critere(uuid, text, text, integer, text, boolean) to service_role;
