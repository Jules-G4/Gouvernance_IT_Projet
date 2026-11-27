-- Recrutement, lot A (D2, D5 ; docs/regles/recrutement-lot-a.md, RG-REC-52 et 53).
-- D5 : les interlocuteurs d'un entretien sont limités au RH (profil RH_ADMIN), au N+1 (manager de l'offre)
--      et au N+2 (manager du manager de l'offre). Contrôle serveur ET en base : le navigateur ne décide pas.
-- D2 : planifier un entretien fait passer la carte de « Nouveau » ou « Présélectionné » à « Entretien planifié ».
--      Aucune autre colonne n'est touchée ; une carte déjà plus avancée garde sa colonne.

-- Un collaborateur actif est-il autorisé à être interlocuteur d'un entretien sur cette offre ? (RG-REC-52)
create or replace function public.rec_interlocuteur_autorise(p_offre uuid, p_id integer) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.offres_emploi o, public.collaborateurs c
     where o.id = p_offre and c.id_collaborateur = p_id
       and public.est_actif(c.date_embauche, c.date_fin_contrat)
       and (c.profil_acces = 'RH_ADMIN'
            or p_id = o.id_manager                                                             -- N+1
            or p_id = (select m.id_manager from public.collaborateurs m where m.id_collaborateur = o.id_manager))  -- N+2
  )
$$;
revoke all on function public.rec_interlocuteur_autorise(uuid, integer) from public, anon, authenticated;
grant execute on function public.rec_interlocuteur_autorise(uuid, integer) to service_role;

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
  if p_debut <= now() then return jsonb_build_object('ok', false, 'code', 'REC_INSTANT_PASSE'); end if;
  if p_duree is null or p_duree < 15 or p_duree > 240 or p_duree % 15 <> 0 then return jsonb_build_object('ok', false, 'code', 'REC_DUREE'); end if;
  if p_interlocuteurs is null or cardinality(p_interlocuteurs) < 1 or cardinality(p_interlocuteurs) > 5
     or (select count(distinct x) from unnest(p_interlocuteurs) x) <> cardinality(p_interlocuteurs) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  -- D5 : chaque interlocuteur doit être le RH, le N+1 ou le N+2 de cette offre, et actif
  if exists (select 1 from unnest(p_interlocuteurs) x where not public.rec_interlocuteur_autorise(c.offre_id, x)) then
    return jsonb_build_object('ok', false, 'code', 'REC_INTERLOCUTEURS');
  end if;
  insert into public.entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, cree_par)
  values (p_carte, p_type, p_debut, p_duree, p_interlocuteurs, p_auteur) returning id into nouveau;
  perform public.rec_journaliser('entretien_planifie', p_auteur, p_libelle, c.offre_id, p_carte, null, null,
    p_type || ' ' || (p_debut at time zone 'Europe/Paris')::text || ' interlocuteurs ' || array_to_string(p_interlocuteurs, ','));
  -- D2 : passage automatique à « Entretien planifié » depuis « Nouveau » ou « Présélectionné » (RG-REC-53)
  if c.colonne in ('Nouveau','Présélectionné') then
    update public.candidatures set colonne = 'Entretien planifié' where id = p_carte;
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
    values (p_carte, 'avance', c.colonne, 'Entretien planifié', p_auteur, p_libelle);
    perform public.rec_journaliser('mouvement', p_auteur, p_libelle, c.offre_id, p_carte, c.colonne, 'Entretien planifié', 'automatique');
  end if;
  return jsonb_build_object('ok', true, 'id', nouveau, 'colonne', (select colonne from public.candidatures where id = p_carte));
end $$;
revoke all on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) from public, anon, authenticated;
grant execute on function public.rec_planifier_entretien(uuid, text, timestamptz, integer, integer[], integer, text) to service_role;
