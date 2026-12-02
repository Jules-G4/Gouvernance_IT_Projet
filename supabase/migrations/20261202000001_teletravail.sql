-- =============================================================================
-- D-186 (02/12/2026, RG-GTA-176 et 177) : TÉLÉTRAVAIL, un type de demande avec DOUBLE ACCORD (le manager, puis le RH désigné).
--  * type « TELETRAVAIL » : aucun solde touché, refusable (le refus doit être motivé) ;
--  * le premier accord (manager) est enregistré sur la demande SANS la valider ; le second (RH) passe par decider_absence (valider) ;
--  * ancienneté de 3 mois, plafond de 25 jours par trimestre et circuit sont contrôlés par le serveur AVANT l'appel ; ces fonctions
--    ne sont appelables que par la clé de service.
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.types_absence drop constraint if exists types_absence_code_check;
alter table public.types_absence add constraint types_absence_code_check check (code in (
  'CP','RTT','Maladie','ANR','Autre',
  'ACCIDENT_TRAVAIL','NAISSANCE_ADOPTION','PATERNITE','EVENEMENT_FAMILIAL','PROCHE_AIDANT',
  'DEUIL_ENFANT','JOURNEE_ECOLE','REVISION','RESERVE','HEURES_SYNDICALES','TELETRAVAIL'));
insert into public.types_absence (code, libelle, solde_deduit, refusable) values
  ('TELETRAVAIL', 'Télétravail', null, true)
on conflict (code) do nothing;

alter table public.demandes_absence add column if not exists accord_manager_par integer;
alter table public.demandes_absence add column if not exists accord_manager_le timestamptz;
alter table public.demandes_absence drop constraint if exists demandes_absence_accord_manager_check;
alter table public.demandes_absence add constraint demandes_absence_accord_manager_check check (
  type_absence = 'TELETRAVAIL' or (accord_manager_par is null and accord_manager_le is null));

alter table public.journal_absences drop constraint if exists journal_absences_evenement_check;
alter table public.journal_absences add constraint journal_absences_evenement_check check (evenement in (
  'envoi','indisponibilite','validation','prise_en_compte','refus','annulation_auteur',
  'annulation_rh','annulation_systeme','delegation_creee','delegation_revoquee','tentative_refusee','regularisation','accord_manager'));

create or replace function public.accorder_teletravail(
  p_id uuid, p_auteur integer, p_auteur_libelle text, p_pour_compte integer, p_delegation uuid
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  d public.demandes_absence%rowtype;
begin
  select * into d from public.demandes_absence where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'introuvable'); end if;
  if d.type_absence <> 'TELETRAVAIL' then return jsonb_build_object('ok', false, 'code', 'action_inadaptee'); end if;
  if d.id_collaborateur = p_auteur then return jsonb_build_object('ok', false, 'code', 'propre_demande'); end if;
  if d.statut <> 'en_attente' then
    return jsonb_build_object('ok', false, 'code', 'pas_en_attente', 'statut', d.statut, 'decide_par', d.decide_par, 'decide_le', d.decide_le);
  end if;
  if d.accord_manager_le is not null then
    return jsonb_build_object('ok', false, 'code', 'deja_accorde', 'decide_par', d.accord_manager_par, 'decide_le', d.accord_manager_le);
  end if;
  update public.demandes_absence set accord_manager_par = p_auteur, accord_manager_le = now() where id = p_id;
  insert into public.journal_absences (evenement, auteur_id, auteur_libelle, demande_id, id_collaborateur,
      ancien_statut, nouveau_statut, type_absence, duree, pour_compte_de, delegation_id)
  values ('accord_manager', p_auteur, p_auteur_libelle, p_id, d.id_collaborateur, 'en_attente', 'en_attente', d.type_absence, d.duree, p_pour_compte, p_delegation);
  return jsonb_build_object('ok', true, 'statut', 'en_attente');
end $$;

revoke all on function public.accorder_teletravail(uuid, integer, text, integer, uuid) from public, anon, authenticated;
grant execute on function public.accorder_teletravail(uuid, integer, text, integer, uuid) to service_role;
