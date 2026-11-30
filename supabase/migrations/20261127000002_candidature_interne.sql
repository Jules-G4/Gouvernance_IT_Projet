-- =============================================================================
-- Candidature interne (RG-INT-01 à 16, D-114, D-115 ; avis RGPD docs/rgpd/candidature-interne.md)
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--  * Source « Interne » ajoutée à la liste fermée des sources (jamais saisie à la main, RG-INT-06 point 5).
--  * Lien durable carte → collaborateur par IDENTIFIANT (collaborateur_id, lisible du seul RH : jamais renvoyé au manager de l'offre, NC-2) et
--    message facultatif de 300 caractères (RG-INT-04). Une seule candidature par collaborateur et par offre, à vie (RG-INT-02 point 3).
--  * Deux fonctions réservées à la clé de service : envoi (tout ou rien, double clic = 1 carte) et retrait (refus « Désistement du candidat »).
--  * RLS inchangée : aucune règle d'accès direct n'est ajoutée ; tout passe par le serveur après contrôle de la session, du rôle et de la vue.
-- =============================================================================
alter table public.candidatures add column if not exists collaborateur_id integer;
alter table public.candidatures add column if not exists message_interne text;
alter table public.candidatures drop constraint if exists candidatures_message_interne_check;
alter table public.candidatures add constraint candidatures_message_interne_check
  check (message_interne is null or char_length(message_interne) <= 300);

alter table public.candidatures drop constraint if exists candidatures_source_check;
alter table public.candidatures add constraint candidatures_source_check
  check (source in ('LinkedIn','Indeed','Candidature spontanée','Cooptation','Autre','Vivier','Interne','Site carrière'));
-- une carte « Interne » porte toujours l'identifiant de la personne ; aucune autre source n'en porte
alter table public.candidatures drop constraint if exists candidatures_interne_collaborateur_check;
alter table public.candidatures add constraint candidatures_interne_collaborateur_check
  check ((source = 'Interne') = (collaborateur_id is not null));
create unique index if not exists candidatures_collaborateur_offre on public.candidatures (offre_id, collaborateur_id) where collaborateur_id is not null;

-- Envoi (RG-INT-01 à 06) : l'identité est celle de la FICHE lue ici, jamais celle d'un paramètre ; contrat, profil, offre, clôture et doublon relus en base.
create or replace function public.rec_postuler_interne(
  p_offre uuid, p_collab integer, p_comp text[], p_message text, p_libelle text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.offres_emploi; p public.collaborateurs; nouveau uuid; jour date := public.date_du_jour_paris();
begin
  select * into p from public.collaborateurs where id_collaborateur = p_collab;
  if not found or p.type_contrat not in ('CDI','CDD','Alternance') or p.profil_acces not in ('COLLABORATEUR','MANAGER')
     or p.date_embauche > jour or (p.date_fin_contrat is not null and p.date_fin_contrat < jour) then
    return jsonb_build_object('ok', false, 'code', 'INT_NON_ELIGIBLE');
  end if;
  select * into o from public.offres_emploi where id = p_offre for update;
  if not found or o.statut <> 'publiee' then return jsonb_build_object('ok', false, 'code', 'INT_OFFRE_NON_PUBLIEE'); end if;
  if o.date_cloture is not null and jour > o.date_cloture then return jsonb_build_object('ok', false, 'code', 'INT_CLOTURE'); end if;
  if o.id_manager = p_collab then return jsonb_build_object('ok', false, 'code', 'INT_CONFLIT'); end if;
  if p_message is not null and char_length(p_message) > 300 then return jsonb_build_object('ok', false, 'code', 'INT_MESSAGE_LONG'); end if;
  if p_comp is not null and cardinality(p_comp) > 20 then return jsonb_build_object('ok', false, 'code', 'INT_COMPETENCES'); end if;
  if exists (select 1 from public.candidatures where offre_id = p_offre and (collaborateur_id = p_collab or lower(email) = lower(p.email))) then
    return jsonb_build_object('ok', false, 'code', 'INT_DEJA');
  end if;
  insert into public.candidatures (offre_id, nom, prenom, email, source, date_candidature, competences, collaborateur_id, message_interne, cree_par)
  values (p_offre, p.nom, p.prenom, p.email, 'Interne', jour, coalesce(p_comp, '{}'), p_collab, nullif(btrim(p_message), ''), p_collab)
  returning id into nouveau;
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle)
  values (nouveau, 'creation', null, 'Nouveau', p_collab, p_libelle);
  perform public.rec_journaliser('candidature_creee', p_collab, p_libelle, p_offre, nouveau, null, null, 'interne');
  return jsonb_build_object('ok', true, 'id', nouveau);
end $$;

-- Retrait (RG-INT-10) : seule transition faite par un collaborateur ; refus « Désistement du candidat », auteur = la personne, entretiens à venir annulés.
create or replace function public.rec_retirer_interne(p_carte uuid, p_collab integer, p_libelle text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found or c.source <> 'Interne' or c.collaborateur_id is distinct from p_collab then
    return jsonb_build_object('ok', false, 'code', 'INT_INTROUVABLE');
  end if;
  if c.colonne not in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée') then
    return jsonb_build_object('ok', false, 'code', 'INT_RETRAIT_IMPOSSIBLE');
  end if;
  update public.candidatures set colonne = 'Refusé', motif_refus = 'Désistement du candidat', commentaire_refus = null, refuse_le = now() where id = p_carte;
  update public.entretiens_recrutement set statut = 'annule' where candidature_id = p_carte and statut = 'planifie';
  insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif)
  values (p_carte, 'refus', c.colonne, 'Refusé', p_collab, p_libelle, 'Désistement du candidat');
  perform public.rec_journaliser('refus', p_collab, p_libelle, c.offre_id, p_carte, c.colonne, 'Refusé', 'retrait par le candidat');
  return jsonb_build_object('ok', true, 'refuse_le', (select refuse_le from public.candidatures where id = p_carte));
end $$;

revoke all on function public.rec_postuler_interne(uuid, integer, text[], text, text) from public, anon, authenticated;
revoke all on function public.rec_retirer_interne(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.rec_postuler_interne(uuid, integer, text[], text, text) to service_role;
grant execute on function public.rec_retirer_interne(uuid, integer, text) to service_role;
