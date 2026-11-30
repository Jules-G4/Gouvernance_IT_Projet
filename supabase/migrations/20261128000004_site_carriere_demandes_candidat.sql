-- =============================================================================
-- Site carrière : demandes du candidat traitées par le RH_ADMIN (D-124 ; RG-CAR-18 points 5 et 10 ; CT-CAR-35, 36).
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  1. Rectification des coordonnées (nom, prénom, e-mail, téléphone) d'une carte « Site carrière » : fonction car_rectifier.
--     Une carte « Refusé » ou « Intégré » reste en lecture seule pour tout le reste ; seule cette fonction (drapeau local à la transaction)
--     peut corriger nom, prénom et e-mail. Journal et historique ne reçoivent QUE les NOMS des champs modifiés, jamais une valeur.
--  2. Suppression du CV seul à la demande du candidat : fonction car_effacer_cv. La carte reste, sans CV, dans un état valide.
--     Impossible pour une carte « Intégré » (défense en profondeur : le serveur refuse déjà). Le fichier est supprimé AVANT par le serveur.
--  3. Ces deux lignes d'historique ne sont pas un « mouvement » : elles ne repoussent pas la purge à 2 ans sans mouvement (RG-CAR-17 point 5).
--  4. Toutes les fonctions sont réservées à la clé de service (le serveur contrôle le rôle RH_ADMIN avant d'appeler).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Nouveaux événements d'historique et de journal (aucune valeur de personne dedans)
-- -----------------------------------------------------------------------------
alter table public.historique_candidature drop constraint if exists historique_candidature_evenement_check;
alter table public.historique_candidature add constraint historique_candidature_evenement_check
  check (evenement in ('creation','avance','retour','refus','integration','cloture_auto','creation_vivier','coordonnees_corrigees','cv_efface'));

alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check
  check (evenement in (
    'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
    'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
    'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse',
    'depot_annule','purge_carriere','purge_carriere_echec','effacement_carriere','rectification_carriere','cv_efface_carriere'));

-- -----------------------------------------------------------------------------
-- 2. Carte finale (Intégré, Refusé) : lecture seule, SAUF la rectification des coordonnées d'une carte « Site carrière » (drapeau local)
-- -----------------------------------------------------------------------------
create or replace function public.rec_proteger_candidature() returns trigger language plpgsql as $$
begin
  if old.colonne in ('Intégré','Refusé') and new.colonne <> old.colonne then raise exception 'Colonne finale.'; end if;
  if old.colonne in ('Intégré','Refusé') and (new.nom, new.prenom, new.email, new.source, new.date_candidature)
       is distinct from (old.nom, old.prenom, old.email, old.source, old.date_candidature)
     and not (coalesce(current_setting('jules.rectification_carriere', true), '') = 'on' and old.source = 'Site carrière'
              and (new.source, new.date_candidature) is not distinct from (old.source, old.date_candidature)) then
    raise exception 'Carte en lecture seule.';
  end if;
  return new;
end $$;
revoke all on function public.rec_proteger_candidature() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Purge : le « dernier mouvement » ignore les corrections de coordonnées et l'effacement du CV
-- -----------------------------------------------------------------------------
create or replace function public.car_a_purger(p_jour date) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'cv_chemin', x.cv_chemin, 'motif', x.motif, 'partiel', x.partiel)), '[]'::jsonb)
    from (
      select c.id, c.cv_chemin, 'expiration'::text motif, false partiel
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne = 'Refusé' and c.refuse_le is not null
         and ((c.refuse_le at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
      union all
      select c.id, c.cv_chemin, 'inactivite', false
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée')
         and (((select max(h.cree_le) from public.historique_candidature h
                 where h.candidature_id = c.id and h.evenement not in ('coordonnees_corrigees','cv_efface')) at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
      union all
      select c.id, c.cv_chemin, 'expiration', true
        from public.candidatures c
       where c.source = 'Site carrière' and c.colonne = 'Intégré' and c.integre_le is not null
         and ((c.integre_le at time zone 'Europe/Paris')::date + interval '2 years')::date < p_jour
         and (c.cv_chemin is not null or c.message_candidat is not null or exists (select 1 from public.notes_candidature n where n.candidature_id = c.id))
    ) x
$$;
revoke all on function public.car_a_purger(date) from public, anon, authenticated;
grant execute on function public.car_a_purger(date) to service_role;

-- -----------------------------------------------------------------------------
-- 4. Rectification des coordonnées (RG-CAR-18 point 5, QU-CAR-27, 28)
--    Le serveur a déjà contrôlé le rôle et refait les contrôles de forme ; ils sont répétés ici (défense en profondeur).
--    Codes : CAR_INTROUVABLE, CAR_DONNEES (forme), CAR_INCHANGE (rien n'a changé), CAR_DOUBLON_EMAIL (autre carte de la MÊME offre avec cette adresse).
-- -----------------------------------------------------------------------------
create or replace function public.car_rectifier(p_carte uuid, p_nom text, p_prenom text, p_email text, p_tel text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; v_champs text[] := '{}'; v_email text := lower(btrim(coalesce(p_email, ''))); v_tel text := nullif(btrim(coalesce(p_tel, '')), '');
        qui text := coalesce(p_libelle, 'Système');
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' then return jsonb_build_object('ok', false, 'code', 'CAR_INTROUVABLE'); end if;
  if p_nom is null or char_length(btrim(p_nom)) not between 1 and 100 or p_prenom is null or char_length(btrim(p_prenom)) not between 1 and 100
     or char_length(v_email) not between 3 and 254 or position('@' in v_email) < 2 or (v_tel is not null and char_length(v_tel) > 20) then
    return jsonb_build_object('ok', false, 'code', 'CAR_DONNEES');
  end if;
  if c.nom is distinct from btrim(p_nom) then v_champs := v_champs || 'nom'::text; end if;
  if c.prenom is distinct from btrim(p_prenom) then v_champs := v_champs || 'prénom'::text; end if;
  if lower(c.email) is distinct from v_email then v_champs := v_champs || 'adresse e-mail'::text; end if;
  if c.telephone is distinct from v_tel then v_champs := v_champs || 'téléphone'::text; end if;
  if cardinality(v_champs) = 0 then return jsonb_build_object('ok', false, 'code', 'CAR_INCHANGE'); end if;
  if lower(c.email) is distinct from v_email
     and exists (select 1 from public.candidatures x where x.offre_id = c.offre_id and x.id <> p_carte and lower(x.email) = v_email) then
    return jsonb_build_object('ok', false, 'code', 'CAR_DOUBLON_EMAIL');
  end if;
  perform set_config('jules.rectification_carriere', 'on', true);
  begin
    update public.candidatures set nom = btrim(p_nom), prenom = btrim(p_prenom), email = v_email, telephone = v_tel where id = p_carte;
  exception when unique_violation then
    perform set_config('jules.rectification_carriere', 'off', true);
    return jsonb_build_object('ok', false, 'code', 'CAR_DOUBLON_EMAIL');
  end;
  perform set_config('jules.rectification_carriere', 'off', true);
  -- Noms de champs SEULEMENT : ni ancienne ni nouvelle valeur, ni dans l'historique ni dans le journal
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, commentaire)
  values (p_carte, 'coordonnees_corrigees', null, c.colonne, p_auteur, qui, array_to_string(v_champs, ', '));
  perform public.rec_journaliser('rectification_carriere', p_auteur, qui, c.offre_id, p_carte, null, null, left('champs : ' || array_to_string(v_champs, ', '), 120));
  return jsonb_build_object('ok', true, 'champs', to_jsonb(v_champs));
end $$;

-- -----------------------------------------------------------------------------
-- 5. Suppression du CV seul à la demande du candidat (RG-CAR-18 point 10, CT-CAR-35)
--    p_fichier : 'oui' (fichier supprimé par le serveur), 'sans_fichier' (CV sous forme de lien : rien à supprimer), 'non' (échec : rien ne change).
--    p_chemin : le chemin lu par le serveur AVANT de supprimer le fichier ; si la carte a changé entre-temps, rien n'est modifié.
--    Codes : CAR_INTROUVABLE, CAR_INTEGRE (refus), CAR_CV_DEJA (déjà supprimé ou remplacé), CAR_FICHIER (échec de suppression du fichier), CAR_ERREUR.
-- -----------------------------------------------------------------------------
create or replace function public.car_effacer_cv(p_carte uuid, p_chemin text, p_fichier text, p_auteur integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures; qui text := coalesce(p_libelle, 'Système');
begin
  if p_fichier not in ('oui','non','sans_fichier') then return jsonb_build_object('ok', false, 'code', 'CAR_ERREUR'); end if;
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Site carrière' then return jsonb_build_object('ok', false, 'code', 'CAR_INTROUVABLE'); end if;
  if c.colonne = 'Intégré' then return jsonb_build_object('ok', false, 'code', 'CAR_INTEGRE'); end if;
  if (c.cv_type is null and c.cv_chemin is null and c.cv_lien is null) or c.cv_chemin is distinct from p_chemin then
    return jsonb_build_object('ok', false, 'code', 'CAR_CV_DEJA');
  end if;
  if p_fichier = 'non' then
    perform public.rec_journaliser('cv_efface_carriere', p_auteur, qui, c.offre_id, p_carte, null, null, 'fichier non supprime ; reessai');
    return jsonb_build_object('ok', false, 'code', 'CAR_FICHIER');
  end if;
  update public.candidatures set cv_type = null, cv_chemin = null, cv_nom = null, cv_lien = null where id = p_carte;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (p_carte, 'cv_efface', null, c.colonne, p_auteur, qui);
  perform public.rec_journaliser('cv_efface_carriere', p_auteur, qui, c.offre_id, p_carte, null, null, 'fichier ' || p_fichier);
  return jsonb_build_object('ok', true);
end $$;

-- -----------------------------------------------------------------------------
-- 6. Droits : réservées à la clé de service (jamais anon ni utilisateur connecté)
-- -----------------------------------------------------------------------------
revoke all on function public.car_rectifier(uuid, text, text, text, text, integer, text) from public, anon, authenticated;
revoke all on function public.car_effacer_cv(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.car_rectifier(uuid, text, text, text, text, integer, text) to service_role;
grant execute on function public.car_effacer_cv(uuid, text, text, integer, text) to service_role;
