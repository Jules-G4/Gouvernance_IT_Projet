-- D-246 : planifier un entretien déjà passé (la grille d'un entretien passé doit pouvoir être remplie). Fichier IDEMPOTENT (create or replace).
create or replace function public.rec_planifier_entretien(
  p_carte uuid, p_type text, p_debut timestamptz, p_duree integer, p_interlocuteurs integer[], p_auteur integer, p_libelle text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; o public.offres_emploi; nouveau uuid;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  select * into o from public.offres_emploi where id = c.offre_id;
  if c.colonne in ('Intégré','Refusé') then return jsonb_build_object('ok', false, 'code', 'REC_CARTE_FERMEE'); end if;
  if o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'REC_OFFRE_FERMEE'); end if;
  -- D-246 : un entretien déjà passé peut être enregistré (pour remplir sa grille) ; il ne peut pas précéder la candidature
  if (p_debut at time zone 'Europe/Paris')::date < c.date_candidature then return jsonb_build_object('ok', false, 'code', 'REC_INSTANT_PASSE'); end if;
  if p_duree is null or p_duree < 15 or p_duree > 240 or p_duree % 15 <> 0 then return jsonb_build_object('ok', false, 'code', 'REC_DUREE'); end if;
  if p_interlocuteurs is null or cardinality(p_interlocuteurs) < 1 or cardinality(p_interlocuteurs) > 5
     or (select count(distinct x) from unnest(p_interlocuteurs) x) <> cardinality(p_interlocuteurs) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  if (select count(*) from public.collaborateurs where id_collaborateur = any(p_interlocuteurs)
        and public.est_actif(date_embauche, date_fin_contrat)) <> cardinality(p_interlocuteurs) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, cree_par)
  values (p_carte, p_type, p_debut, p_duree, p_interlocuteurs, p_auteur) returning id into nouveau;
  perform public.rec_journaliser('entretien_planifie', p_auteur, p_libelle, c.offre_id, p_carte, null, null,
    p_type || ' ' || (p_debut at time zone 'Europe/Paris')::text || ' interlocuteurs ' || array_to_string(p_interlocuteurs, ','));
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;
revoke all on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) to service_role;
