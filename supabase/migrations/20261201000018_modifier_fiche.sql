-- D-164, RG-FIC-01 à 08 : modification d'une fiche collaborateur (validée par Elsa PAYAN le 01/12/2026).
-- Une seule fonction fait la modification ET la trace (journal_acces, sans aucune valeur) : tout ou rien.
-- Qui peut quoi (relu ici, jamais décidé par le navigateur) :
--   * RH_ADMIN en vue RH (p_est_rh) : nom, prénom, e-mail, date de naissance, embauche, fin de contrat, contrat, service, poste, catégorie,
--     taux de temps de travail, niveau de formation, compétences, manager. Jamais le salaire, les soldes, le profil d'accès ni l'identifiant.
--   * chaque personne, sur SA fiche : e-mail, niveau de formation, compétences.
--   * le manager ne modifie rien sur les autres.
alter table public.journal_acces drop constraint journal_acces_evenement_check;
alter table public.journal_acces add constraint journal_acces_evenement_check check (evenement in (
  'limite_recherche','recherche_refusee','liste_refusee','fiche_refusee','vue_rh','vue_refusee','vue_changee',
  'revelation','revelation_refusee','correction_refusee','fiche_modifiee','fiche_modification_refusee'));

create or replace function public.modifier_fiche_collaborateur(p_cible integer, p_auteur integer, p_est_rh boolean, p_champs jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c public.collaborateurs;
  autorises text[];
  cle text;
  n integer := 0;
  mgr public.collaborateurs;
  boucle boolean;
  nouveau_mgr integer;
begin
  select * into c from public.collaborateurs where id_collaborateur = p_cible for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'FIC_INTROUVABLE'); end if;
  if p_est_rh then
    autorises := array['nom','prenom','email','date_naissance','date_embauche','date_fin_contrat','type_contrat','code_service','intitule_poste','categorie',
                       'taux_temps_travail','niveau_formation','competences_cles','id_manager'];
  elsif p_auteur = p_cible then
    autorises := array['email','niveau_formation','competences_cles'];
  else
    return jsonb_build_object('ok', false, 'code', 'FIC_DROIT');
  end if;
  if p_champs is null or jsonb_typeof(p_champs) <> 'object' or p_champs = '{}'::jsonb then
    return jsonb_build_object('ok', false, 'code', 'FIC_RIEN');
  end if;
  for cle in select jsonb_object_keys(p_champs) loop
    if not (cle = any(autorises)) then return jsonb_build_object('ok', false, 'code', 'FIC_CHAMP_INTERDIT'); end if;
    n := n + 1;
  end loop;

  -- manager : existe, actif, différent de la personne, sans boucle dans la ligne hiérarchique
  if p_champs ? 'id_manager' and p_champs->>'id_manager' is not null then
    nouveau_mgr := (p_champs->>'id_manager')::integer;
    if nouveau_mgr = p_cible then return jsonb_build_object('ok', false, 'code', 'FIC_MANAGER'); end if;
    select * into mgr from public.collaborateurs where id_collaborateur = nouveau_mgr;
    if not found or not public.est_actif(mgr.date_embauche, mgr.date_fin_contrat) then return jsonb_build_object('ok', false, 'code', 'FIC_MANAGER'); end if;
    with recursive haut(id, idm, prof) as (
      select id_collaborateur, id_manager, 0 from public.collaborateurs where id_collaborateur = nouveau_mgr
      union all
      select x.id_collaborateur, x.id_manager, h.prof + 1 from public.collaborateurs x join haut h on x.id_collaborateur = h.idm where h.prof < 50)
    select exists (select 1 from haut where id = p_cible) into boucle;
    if boucle then return jsonb_build_object('ok', false, 'code', 'FIC_MANAGER_BOUCLE'); end if;
  end if;

  begin
    update public.collaborateurs set
      nom = case when p_champs ? 'nom' then p_champs->>'nom' else nom end,
      prenom = case when p_champs ? 'prenom' then p_champs->>'prenom' else prenom end,
      email = case when p_champs ? 'email' then p_champs->>'email' else email end,
      date_naissance = case when p_champs ? 'date_naissance' then (p_champs->>'date_naissance')::date else date_naissance end,
      date_embauche = case when p_champs ? 'date_embauche' then (p_champs->>'date_embauche')::date else date_embauche end,
      date_fin_contrat = case when p_champs ? 'date_fin_contrat' then (p_champs->>'date_fin_contrat')::date else date_fin_contrat end,
      type_contrat = case when p_champs ? 'type_contrat' then p_champs->>'type_contrat' else type_contrat end,
      code_service = case when p_champs ? 'code_service' then p_champs->>'code_service' else code_service end,
      intitule_poste = case when p_champs ? 'intitule_poste' then p_champs->>'intitule_poste' else intitule_poste end,
      categorie = case when p_champs ? 'categorie' then p_champs->>'categorie' else categorie end,
      taux_temps_travail = case when p_champs ? 'taux_temps_travail' then (p_champs->>'taux_temps_travail')::numeric else taux_temps_travail end,
      niveau_formation = case when p_champs ? 'niveau_formation' then p_champs->>'niveau_formation' else niveau_formation end,
      competences_cles = case when p_champs ? 'competences_cles' then p_champs->>'competences_cles' else competences_cles end,
      id_manager = case when p_champs ? 'id_manager' then (p_champs->>'id_manager')::integer else id_manager end,
      modifie_le = now()
    where id_collaborateur = p_cible;
  exception
    when unique_violation then return jsonb_build_object('ok', false, 'code', 'FIC_EMAIL_PRIS');
    when check_violation or invalid_text_representation or invalid_datetime_format or datetime_field_overflow or numeric_value_out_of_range then
      return jsonb_build_object('ok', false, 'code', 'FIC_VALEUR');
  end;
  if exists (select 1 from public.collaborateurs where id_collaborateur = p_cible and date_fin_contrat is not null and date_fin_contrat < date_embauche) then
    raise exception 'FIC_DATES' using errcode = 'P0001';
  end if;
  insert into public.journal_acces (auteur_id, evenement, detail) values (p_auteur, 'fiche_modifiee', p_cible::text || ':' || n::text);
  return jsonb_build_object('ok', true, 'champs', n);
exception when raise_exception then
  return jsonb_build_object('ok', false, 'code', 'FIC_DATES');
end $$;

revoke all on function public.modifier_fiche_collaborateur(integer, integer, boolean, jsonb) from public, anon, authenticated;
