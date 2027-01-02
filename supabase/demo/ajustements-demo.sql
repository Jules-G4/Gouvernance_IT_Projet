-- Ajustements de DÉMONSTRATION (retours de Marie-Lou du 29/12/2026, points 8, 10, 11 ; D-714). À rejouer après un réimport du CSV,
-- qui remet les valeurs du fichier (id_manager, soldes). Données fictives. Idempotent. Ne touche qu'aux fiches visées.
-- 1) Sophie MEYER (1001) : manager Adrien FRANCOIS (1002) au lieu de Camille MEYER (1006, inactive) ; 10 CP et 2,5 RTT.
update public.collaborateurs set id_manager = 1002, solde_cp = 10, solde_rtt = 2.5 where id_collaborateur = 1001;
-- 2) Régimes de temps de travail : seulement pour les personnes actives sans ligne (cadres : forfait jours 218 ; TAM : 37 h ; employés : 35 h).
--    Accord collectif et convention individuelle cochés = DÉMO (données fictives) ; un cadre est volontairement laissé non coché pour montrer l'alerte.
do $$
declare r record; v_plages jsonb := '{"1":[["09:00","12:30"],["13:30","17:00"]],"2":[["09:00","12:30"],["13:30","17:00"]],"3":[["09:00","12:30"],["13:30","17:00"]],"4":[["09:00","12:30"],["13:30","17:00"]],"5":[["09:00","12:30"],["13:30","17:00"]]}';
begin
  for r in select id_collaborateur, niveau_classification from collaborateurs c
    where (date_fin_contrat is null or date_fin_contrat >= current_date)
      and not exists (select 1 from temps_travail t where t.id_collaborateur = c.id_collaborateur) loop
    if r.niveau_classification like 'Cadre%' then
      perform enregistrer_temps_travail(r.id_collaborateur, 'forfait_jours', current_date, null, null, null, 218, true, true, 0, 1014, 'Démonstration');
    elsif r.niveau_classification like 'TAM%' then
      perform enregistrer_temps_travail(r.id_collaborateur, 'horaire', current_date, 37, null, null, null, false, false, 0, 1014, 'Démonstration');
    else
      perform enregistrer_temps_travail(r.id_collaborateur, 'horaire', current_date, 35, v_plages, null, null, false, false, 0, 1014, 'Démonstration');
    end if;
  end loop;
end $$;

-- 3) Marque « démo » sur les accords fictifs, et un cadre (1020) laissé non coché pour montrer l'alerte.
update public.temps_travail set auteur_libelle = 'Démonstration : accord et convention fictifs' where regime = 'forfait_jours' and accord_collectif and auteur_libelle = 'Démonstration';
update public.temps_travail set accord_collectif = false, convention_individuelle = false, auteur_libelle = 'Démonstration : accords non cochés pour montrer l''alerte'
  where id_collaborateur = 1020 and regime = 'forfait_jours';

-- 4) Salarié dont le manager est inactif (1003 Patrick DUBOIS, manager 1006 parti) avec une demande en attente : le RH la voit « manager inactif ».
insert into public.demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, duree, duree_decomptee, commentaire, envoyee_le)
select 1003,'CP','2027-02-08','2027-02-09','en_attente',2,2,'Démonstration : manager inactif', now()
where not exists (select 1 from public.demandes_absence where id_collaborateur = 1003 and date_debut = '2027-02-08');
