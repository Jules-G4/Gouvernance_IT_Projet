-- Recrutement, lot B (statut de la proposition ; refus des autres à l'intégration).
-- Règles : docs/regles/recrutement-lot-b.md (RG-REC-54 et 55).


-- Le journal accepte le nouvel événement « proposition » (liste d'origine : 20261121000001, sans autre ajout depuis).
alter table public.journal_recrutement drop constraint if exists journal_recrutement_evenement_check;
alter table public.journal_recrutement add constraint journal_recrutement_evenement_check check (evenement in (
  'offre_creee','offre_modifiee','offre_publiee','offre_annulee','offre_reaffectee','candidature_creee',
  'mouvement','refus','cloture_auto','note_ajoutee','entretien_planifie','entretien_realise','entretien_annule',
  'integre','tache_cochee','tache_decochee','arrivee_corrigee','collaborateur_cree','export_pdf','cv_modifie','acces_refuse','proposition'));

-- RG-REC-54 : statut détaillé de la proposition, sous « Offre envoyée ». Vide tant que la carte n'est pas en « Offre envoyée ».
alter table public.candidatures add column if not exists proposition_statut text
  check (proposition_statut is null or proposition_statut in ('envoyee','acceptee','declinee','negociation'));
alter table public.candidatures add column if not exists proposition_le timestamptz;

create or replace function public.rec_changer_proposition(p_carte uuid, p_statut text, p_auteur integer, p_libelle text, p_est_rh boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.candidatures;
begin
  select * into c from public.candidatures where id = p_carte for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if not p_est_rh then return jsonb_build_object('ok', false, 'code', 'REC_RESERVE_RH'); end if;
  if c.colonne <> 'Offre envoyée' then return jsonb_build_object('ok', false, 'code', 'REC_PROPOSITION_HORS_COLONNE'); end if;
  if p_statut not in ('envoyee','acceptee','declinee','negociation') then return jsonb_build_object('ok', false, 'code', 'REC_PROPOSITION_INCONNUE'); end if;
  if c.proposition_statut = 'acceptee' then return jsonb_build_object('ok', false, 'code', 'REC_PROPOSITION_FIGEE'); end if;
  update public.candidatures set proposition_statut = p_statut, proposition_le = now() where id = p_carte;
  perform public.rec_journaliser('proposition', p_auteur, p_libelle, c.offre_id, p_carte, c.proposition_statut, p_statut);
  return jsonb_build_object('ok', true, 'proposition_statut', p_statut);
end $$;
revoke all on function public.rec_changer_proposition(uuid, text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.rec_changer_proposition(uuid, text, integer, text, boolean) to service_role;

-- RG-REC-55 : à l'intégration d'un candidat, les autres cartes actives de la même offre passent en « Refusé »
-- avec le motif « Autre candidat retenu ». Les autres clôtures (offre pourvue ou annulée) gardent leur motif.
-- Le paramètre p_sauf n'est renseigné que par l'intégration : c'est ce qui distingue les deux cas.
create or replace function public.rec_cloturer_cartes(p_offre uuid, p_auteur integer, p_libelle text, p_sauf uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare c record; n integer := 0; motif text;
begin
  motif := case when p_sauf is null then 'Poste pourvu ou offre annulée' else 'Autre candidat retenu' end;
  for c in select id, colonne from public.candidatures
            where offre_id = p_offre and colonne in ('Nouveau','Présélectionné','Entretien planifié','Offre envoyée')
              and (p_sauf is null or id <> p_sauf) for update loop
    update public.candidatures set colonne = 'Refusé', motif_refus = motif, refuse_le = now() where id = c.id;
    update public.entretiens_recrutement set statut = 'annule' where candidature_id = c.id and statut = 'planifie';
    insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif)
    values (c.id, 'cloture_auto', c.colonne, 'Refusé', null, 'Système (déclenché par ' || p_libelle || ')', motif);
    perform public.rec_journaliser('cloture_auto', p_auteur, p_libelle, p_offre, c.id, c.colonne, 'Refusé', left(motif, 120));
    n := n + 1;
  end loop;
  return n;
end $$;
