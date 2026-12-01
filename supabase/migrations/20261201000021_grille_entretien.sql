-- D-177 : grille d'entretien de recrutement (préparation, notes, appréciation par critère SANS score ni total, RG-REC-27).
-- « Terminer la grille » marque l'entretien « réalisé » dans la même opération. RLS activée, aucun accès direct : fonction SQL via le serveur.
create table public.grilles_entretien (
  id               uuid primary key default gen_random_uuid(),
  entretien_id     uuid not null unique references public.entretiens_recrutement(id),
  criteres         jsonb not null default '[]'::jsonb check (jsonb_typeof(criteres) = 'array' and jsonb_array_length(criteres) <= 12),
  questions        text check (questions is null or char_length(questions) <= 2000),
  synthese         text check (synthese is null or char_length(synthese) <= 2000),
  terminee_le      timestamptz,
  terminee_par     integer,
  modifie_le       timestamptz not null default now(),
  modifie_par      integer
);
alter table public.grilles_entretien enable row level security;

create or replace function public.rec_enregistrer_grille(p_entretien uuid, p_criteres jsonb, p_questions text, p_synthese text, p_terminer boolean, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures; g public.grilles_entretien; x jsonb;
begin
  select * into e from public.entretiens_recrutement where id = p_entretien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if e.statut = 'annule' then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_ENTRETIEN'); end if;
  select * into g from public.grilles_entretien where entretien_id = p_entretien;
  if found and g.terminee_le is not null then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_TERMINEE'); end if;
  if p_criteres is null or jsonb_typeof(p_criteres) <> 'array' or jsonb_array_length(p_criteres) > 12 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  for x in select * from jsonb_array_elements(p_criteres) loop
    if jsonb_typeof(x) <> 'object' or char_length(coalesce(x->>'libelle','')) not between 1 and 100
       or char_length(coalesce(x->>'note','')) > 1000
       or coalesce(x->>'appreciation','') not in ('', 'a_approfondir', 'satisfaisant', 'tres_satisfaisant') then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR');
    end if;
  end loop;
  if char_length(coalesce(p_questions,'')) > 2000 or char_length(coalesce(p_synthese,'')) > 2000 then return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_VALEUR'); end if;
  if p_terminer then
    if exists (select 1 from jsonb_array_elements(p_criteres) y where coalesce(y->>'appreciation','') = '') or jsonb_array_length(p_criteres) = 0 then
      return jsonb_build_object('ok', false, 'code', 'REC_GRILLE_INCOMPLETE');
    end if;
    if e.debut > now() then return jsonb_build_object('ok', false, 'code', 'REC_PAS_COMMENCE'); end if;
  end if;
  insert into public.grilles_entretien (entretien_id, criteres, questions, synthese, modifie_par, terminee_le, terminee_par)
  values (p_entretien, p_criteres, nullif(p_questions,''), nullif(p_synthese,''), p_auteur, case when p_terminer then now() end, case when p_terminer then p_auteur end)
  on conflict (entretien_id) do update set criteres = excluded.criteres, questions = excluded.questions, synthese = excluded.synthese,
    modifie_le = now(), modifie_par = p_auteur, terminee_le = excluded.terminee_le, terminee_par = excluded.terminee_par;
  perform public.rec_journaliser(case when p_terminer then 'grille_terminee' else 'grille_enregistree' end, p_auteur, p_libelle, c.offre_id, c.id);
  if p_terminer and e.statut = 'planifie' then
    update public.entretiens_recrutement set statut = 'realise' where id = p_entretien;
    perform public.rec_journaliser('entretien_realise', p_auteur, p_libelle, c.offre_id, c.id, 'planifie', 'realise', 'grille terminée');
  end if;
  return jsonb_build_object('ok', true, 'terminee', p_terminer);
end $$;

revoke all on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.rec_enregistrer_grille(uuid, jsonb, text, text, boolean, integer, text) to service_role;

-- Lien de visio de l'entretien (https seulement, 255 caractères au plus) : renseigné à la planification ou ensuite, jamais lu par le serveur.
alter table public.entretiens_recrutement add column lien_visio text check (lien_visio is null or (char_length(lien_visio) <= 255 and lien_visio ~ '^https://[^ ]+\.[^ ]+$'));

create or replace function public.rec_definir_lien_visio(p_entretien uuid, p_lien text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e public.entretiens_recrutement; c public.candidatures;
begin
  select * into e from public.entretiens_recrutement where id = p_entretien for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into c from public.candidatures where id = e.candidature_id;
  if c.colonne in ('Intégré','Refusé') or e.statut = 'annule' then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if p_lien is not null and p_lien <> '' and (char_length(p_lien) > 255 or p_lien !~ '^https://[^ ]+\.[^ ]+$') then return jsonb_build_object('ok', false, 'code', 'REC_LIEN_VISIO'); end if;
  update public.entretiens_recrutement set lien_visio = nullif(p_lien, '') where id = p_entretien;
  perform public.rec_journaliser('grille_enregistree', p_auteur, p_libelle, c.offre_id, c.id, null, null, 'lien visio');
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_definir_lien_visio(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.rec_definir_lien_visio(uuid, text, integer, text) to service_role;
