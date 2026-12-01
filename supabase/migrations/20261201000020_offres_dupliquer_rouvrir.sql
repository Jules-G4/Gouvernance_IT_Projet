-- D-176 : dupliquer une offre (même déjà Pourvue ou Annulée) en brouillon, et rouvrir une offre Pourvue ou Annulée (RH_ADMIN, fonctions SQL, tracé).
-- La protection RG-REC-02 (offre figée) reste la règle ; seule rec_rouvrir_offre lève la protection, pour sa transaction (drapeau local).
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere',
    'offre_rouverte','offre_dupliquee','grille_enregistree','grille_terminee'));

create or replace function public.rec_proteger_offre() returns trigger language plpgsql as $$
begin
  if old.statut in ('pourvue','annulee') then
    if new.statut = 'publiee' and current_setting('jules.rouverture', true) = '1' then return new; end if;
    raise exception 'Offre figée.';
  end if;
  if old.statut = 'publiee' and new.statut = 'brouillon' then raise exception 'Dépublication interdite.'; end if;
  if old.date_publication is not null and new.date_publication is distinct from old.date_publication then
    raise exception 'Date de publication non modifiable.';
  end if;
  return new;
end $$;

create or replace function public.rec_dupliquer_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; nouveau uuid;
begin
  select * into o from public.offres_emploi where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  insert into public.offres_emploi (intitule, code_service, type_contrat, niveau_classification, description, profil_recherche, competences, poste_reference, id_manager, date_cloture, cree_par)
  values (left(o.intitule, 90) || ' (copie)', o.code_service, o.type_contrat, o.niveau_classification, o.description, o.profil_recherche, o.competences, o.poste_reference, o.id_manager, null, p_auteur)
  returning id into nouveau;
  perform public.rec_journaliser('offre_dupliquee', p_auteur, p_libelle, nouveau, null, null, null, 'copie de ' || p_id::text);
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;

create or replace function public.rec_rouvrir_offre(p_id uuid, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi;
begin
  select * into o from public.offres_emploi where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if o.statut not in ('pourvue','annulee') then return jsonb_build_object('ok', false, 'code', 'REC_TRANSITION_OFFRE'); end if;
  perform set_config('jules.rouverture', '1', true);
  update public.offres_emploi set statut = 'publiee', date_cloture = null, modifie_le = now() where id = p_id;
  perform public.rec_journaliser('offre_rouverte', p_auteur, p_libelle, p_id, null, o.statut, 'publiee');
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.rec_dupliquer_offre(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.rec_rouvrir_offre(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_dupliquer_offre(uuid, integer, text) to service_role;
grant execute on function public.rec_rouvrir_offre(uuid, integer, text) to service_role;
