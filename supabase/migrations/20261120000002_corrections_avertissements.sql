-- =============================================================================
-- Correction des avertissements d'un rapport d'import par le RH_ADMIN (RG-GTA-88 à 94, 110 à 113)
-- Droits : docs/rgpd/rectifications-d053.md (COR-01 à 03, CT-COR-01 à 13) ; D-049, D-053, D-054, D-059, D-062, D-063
--
-- Principes :
--  * Le rapport d'un import n'est JAMAIS réécrit (RG-GTA-92) : la correction est une trace À CÔTÉ, non modifiable.
--  * Un seul passage par avertissement et par type : le premier enregistré gagne (concurrence, RG-GTA-91 point 5).
--  * Fiche, trace, journal des modifications sensibles et nouveaux avertissements s'écrivent EN UNE SEULE OPÉRATION
--    (fonction SQL appelée par le serveur seulement, après contrôle du rôle, de la vue et de la fiche).
--  * RLS dès la création : lecture réservée aux RH_ADMIN actifs, aucune écriture directe (P-05, P-06).
--  * Aucun nom ni prénom, jamais de date de naissance ou de salaire en clair dans la trace (valeur masquée).
-- =============================================================================

-- Nouveaux avertissements issus d'une correction (RG-GTA-90 point 6) : ajoutés au rapport avec la mention « Issu d'une correction »
alter table public.anomalies_import add column issu_correction boolean not null default false;

-- Trace d'une correction ou d'une vérification d'avertissement
create table public.corrections_avertissements (
  id                bigint generated always as identity primary key,
  cree_le           timestamptz not null default now(),
  anomalie_id       bigint not null references public.anomalies_import(id),
  import_id         uuid not null references public.imports(id),
  id_collaborateur  integer not null,
  type              text not null check (type in ('corrige','verifie')),
  -- [{colonne, avant, apres}] ; salaire et date de naissance déjà masqués (« valeur masquée »). null pour une vérification.
  changements       jsonb,
  motif             text check (motif is null or motif in ('Erreur de saisie dans le fichier','Régularisation demandée par la direction','Autre')),
  commentaire       text check (commentaire is null or char_length(commentaire) <= 255),
  auteur_id         integer not null,
  auteur_libelle    text not null,
  unique (anomalie_id, type)
);
create index corrections_avertissements_import_idx on public.corrections_avertissements (import_id);

create trigger corrections_avertissements_immuable before update or delete on public.corrections_avertissements
  for each row execute function public.interdire_modification();

alter table public.corrections_avertissements enable row level security;
create policy corrections_lecture_rh on public.corrections_avertissements
  for select to authenticated using (public.est_rh_admin_actif());
revoke all on public.corrections_avertissements from anon;
revoke insert, update, delete on public.corrections_avertissements from authenticated;

-- Journal d'accès : tentatives de correction refusées (RG-GTA-112 point 6) ; liste fermée, aucune valeur
alter table public.journal_acces drop constraint journal_acces_evenement_check;
alter table public.journal_acces add constraint journal_acces_evenement_check check (evenement in (
  'limite_recherche','recherche_refusee','liste_refusee','fiche_refusee',
  'vue_rh','vue_refusee','vue_changee','revelation','revelation_refusee',
  'correction_refusee'));

-- -----------------------------------------------------------------------------
-- Application atomique d'une correction ou d'une vérification.
--   p_type        : 'corrige' | 'verifie'
--   p_colonnes    : colonnes modifiées parmi date_naissance, date_embauche, date_fin_contrat, id_manager (clés absentes = inchangées)
--   p_attendu     : valeurs ACTUELLES de ces colonnes telles que lues par le serveur juste avant ; refus si la fiche a bougé entre-temps
--   p_changements : trace [{colonne, avant, apres}] déjà masquée par le serveur
--   p_journal     : [{champ, ancienne, nouvelle}] pour le journal des modifications sensibles (RH_ADMIN seulement)
--   p_nouveaux    : nouveaux avertissements [{ligne, id_collaborateur, colonne, valeur, niveau, code, raison, action}]
-- Retourne {statut: 'ok' | 'deja' | 'modifiee' | 'introuvable', ...}
-- -----------------------------------------------------------------------------
create or replace function public.appliquer_correction_avertissement(
  p_anomalie bigint, p_type text, p_auteur_id integer, p_auteur_libelle text, p_id integer,
  p_colonnes jsonb, p_attendu jsonb, p_changements jsonb, p_motif text, p_commentaire text,
  p_journal jsonb, p_nouveaux jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  a record;
  f public.collaborateurs%rowtype;
  v_deja record;
  v_cle text;
  v_ordre integer;
  j jsonb;
  n jsonb;
begin
  if p_type not in ('corrige','verifie') then raise exception 'type invalide'; end if;
  select * into a from public.anomalies_import where id = p_anomalie;
  if not found or a.id_collaborateur is distinct from p_id or a.niveau <> 'avertissement' then
    return jsonb_build_object('statut', 'introuvable');
  end if;

  -- Verrou sur la fiche : deux corrections simultanées passent l'une après l'autre
  select * into f from public.collaborateurs where id_collaborateur = p_id for update;
  if not found then return jsonb_build_object('statut', 'introuvable'); end if;

  -- Déjà traité ? (le premier enregistré gagne ; une vérification interdit aussi une seconde vérification et une trace « corrigé » interdit la vérification)
  select auteur_id, auteur_libelle, cree_le, type into v_deja from public.corrections_avertissements
    where anomalie_id = p_anomalie and (type = p_type or p_type = 'verifie') limit 1;
  if found then
    return jsonb_build_object('statut', 'deja', 'par', v_deja.auteur_libelle, 'par_id', v_deja.auteur_id, 'le', v_deja.cree_le);
  end if;

  -- La fiche a-t-elle bougé entre la lecture du serveur et maintenant ? (colonnes visées)
  for v_cle in select jsonb_object_keys(p_attendu) loop
    if (to_jsonb(f) -> v_cle) is distinct from (p_attendu -> v_cle) then
      return jsonb_build_object('statut', 'modifiee');
    end if;
  end loop;

  if p_type = 'corrige' then
    update public.collaborateurs set
      date_naissance   = case when p_colonnes ? 'date_naissance'   then (p_colonnes ->> 'date_naissance')::date   else date_naissance end,
      date_embauche    = case when p_colonnes ? 'date_embauche'    then (p_colonnes ->> 'date_embauche')::date    else date_embauche end,
      date_fin_contrat = case when p_colonnes ? 'date_fin_contrat' then (p_colonnes ->> 'date_fin_contrat')::date else date_fin_contrat end,
      id_manager       = case when p_colonnes ? 'id_manager'       then (p_colonnes ->> 'id_manager')::integer    else id_manager end,
      modifie_le = now()
    where id_collaborateur = p_id;

    for j in select * from jsonb_array_elements(coalesce(p_journal, '[]'::jsonb)) loop
      insert into public.journal_modifications (auteur_id, auteur_libelle, id_collaborateur, champ, ancienne_valeur, nouvelle_valeur, origine, import_id)
      values (p_auteur_id, p_auteur_libelle, p_id, j ->> 'champ', j ->> 'ancienne', j ->> 'nouvelle',
              'correction de l''avertissement n° ' || p_anomalie || ' de l''import n° ' || (select numero from public.imports where id = a.import_id), a.import_id);
    end loop;
  end if;

  insert into public.corrections_avertissements (anomalie_id, import_id, id_collaborateur, type, changements, motif, commentaire, auteur_id, auteur_libelle)
  values (p_anomalie, a.import_id, p_id, p_type, case when p_type = 'corrige' then p_changements else null end, p_motif, p_commentaire, p_auteur_id, p_auteur_libelle);

  select coalesce(max(ordre), 0) into v_ordre from public.anomalies_import where import_id = a.import_id;
  for n in select * from jsonb_array_elements(coalesce(p_nouveaux, '[]'::jsonb)) loop
    v_ordre := v_ordre + 1;
    insert into public.anomalies_import (import_id, ordre, ligne, id_collaborateur, colonne, valeur, niveau, code, raison, action, issu_correction)
    values (a.import_id, v_ordre, a.ligne, p_id, n ->> 'colonne', n ->> 'valeur', 'avertissement', n ->> 'code', n ->> 'raison', n ->> 'action', true);
  end loop;

  return jsonb_build_object('statut', 'ok');
end $$;

revoke all on function public.appliquer_correction_avertissement(bigint, text, integer, text, integer, jsonb, jsonb, jsonb, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.appliquer_correction_avertissement(bigint, text, integer, text, integer, jsonb, jsonb, jsonb, text, text, jsonb, jsonb) to service_role;
