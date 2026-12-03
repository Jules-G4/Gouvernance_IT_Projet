-- D-208 : documents complémentaires facultatifs d'une candidature (lettre de motivation, lettre de recommandation), en PDF, joints au dépôt du site carrière
-- et à la candidature interne. Données du candidat : ils suivent la candidature (suppression en cascade ; les FICHIERS sont supprimés par le serveur avant la ligne,
-- comme le CV ; effacement partiel d'un candidat intégré compris). RLS activée, aucun accès direct : fonction SQL appelée par le serveur.
create table if not exists public.documents_candidature (
  id              uuid primary key default gen_random_uuid(),
  candidature_id  uuid not null references public.candidatures(id) on delete cascade,
  genre           text not null check (genre in ('lettre_motivation','lettre_recommandation')),
  chemin          text not null check (char_length(chemin) <= 200),
  nom             text not null check (char_length(nom) between 1 and 100),
  cree_le         timestamptz not null default now(),
  unique (candidature_id, genre)
);
alter table public.documents_candidature enable row level security;

create or replace function public.rec_definir_document(p_carte uuid, p_genre text, p_chemin text, p_nom text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ancien text;
begin
  if p_genre not in ('lettre_motivation','lettre_recommandation') or char_length(coalesce(p_chemin,'')) not between 1 and 200 or char_length(coalesce(trim(p_nom),'')) not between 1 and 100 then
    return jsonb_build_object('ok', false, 'code', 'REC_DOC_VALEUR');
  end if;
  if not exists (select 1 from public.candidatures where id = p_carte) then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select chemin into ancien from public.documents_candidature where candidature_id = p_carte and genre = p_genre;
  insert into public.documents_candidature (candidature_id, genre, chemin, nom) values (p_carte, p_genre, p_chemin, trim(p_nom))
  on conflict (candidature_id, genre) do update set chemin = excluded.chemin, nom = excluded.nom, cree_le = now();
  return jsonb_build_object('ok', true, 'ancien_chemin', ancien);
end $$;
revoke all on function public.rec_definir_document(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.rec_definir_document(uuid, text, text, text) to service_role;

-- Effacement et purge : les documents suivent la candidature (effacement partiel d'un candidat intégré compris)
create or replace function public.car_supprimer(p_carte uuid, p_motif text, p_fichier text, p_jour date, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; qui text := coalesce(p_libelle, 'Système (site carrière)'); v_evt text; v_mois date;
begin
  if p_motif not in ('expiration','inactivite','effacement') or p_fichier not in ('oui','non','sans_cv') then
    return jsonb_build_object('ok', false, 'code', 'CAR_ERREUR');
  end if;
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' then return jsonb_build_object('ok', false, 'code', 'CAR_INTROUVABLE'); end if;
  v_evt := case when p_motif = 'effacement' then 'effacement_carriere' else 'purge_carriere' end;
  if p_fichier = 'non' then
    perform public.rec_journaliser('purge_carriere_echec', p_auteur, qui, c.offre_id, p_carte, null, null, 'fichier non supprime ; reessai');
    return jsonb_build_object('ok', false, 'code', 'CAR_FICHIER');
  end if;
  perform set_config('jules.purge_carriere', 'on', true);
  if c.colonne = 'Intégré' then
    update public.candidatures set cv_type = null, cv_chemin = null, cv_nom = null, message_candidat = null where id = p_carte;
    delete from public.notes_candidature where candidature_id = p_carte;
    delete from public.reponses_candidature where candidature_id = p_carte;
    delete from public.documents_candidature where candidature_id = p_carte;
    perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('partiel : CV, message, notes ; fichier ' || p_fichier, 120));
    return jsonb_build_object('ok', true, 'partiel', true);
  end if;
  if exists (select 1 from public.vivier_fiches where carte_origine_id = p_carte)
     or exists (select 1 from public.vivier_reactivations where carte_id = p_carte) then
    return jsonb_build_object('ok', false, 'code', 'CAR_VIVIER');
  end if;
  v_mois := date_trunc('month', c.date_candidature)::date;
  delete from public.entretiens_recrutement where candidature_id = p_carte;
  delete from public.notes_candidature where candidature_id = p_carte;
  delete from public.reponses_candidature where candidature_id = p_carte;
  delete from public.documents_candidature where candidature_id = p_carte;
  delete from public.historique_candidature where candidature_id = p_carte;
  delete from public.carriere_consultations where candidature_id = p_carte;
  delete from public.candidatures where id = p_carte;
  insert into public.carriere_traces_anonymes (offre_id, source, mois, colonne, nombre) values (c.offre_id, 'Site carrière', v_mois, c.colonne, 1)
  on conflict (offre_id, source, mois, colonne) do update set nombre = public.carriere_traces_anonymes.nombre + 1;
  perform public.rec_journaliser(v_evt, p_auteur, qui, c.offre_id, p_carte, null, null, left('fiche oui ; fichier ' || p_fichier || ' ; motif ' || p_motif, 120));
  return jsonb_build_object('ok', true, 'partiel', false);
end $$;
revoke all on function public.car_supprimer(uuid, text, text, date, integer, text) from public, anon, authenticated;
grant execute on function public.car_supprimer(uuid, text, text, date, integer, text) to service_role;
