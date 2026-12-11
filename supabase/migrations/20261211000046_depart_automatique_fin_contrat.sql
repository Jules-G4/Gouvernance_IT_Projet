-- D-402 (RG-OFF-06) : ouverture AUTOMATIQUE du dossier de départ à l'approche de la fin d'un CDD ou d'une alternance (tâche planifiée, sans session).
-- ouvert_par NULL = ouvert automatiquement. Un seul dossier par personne (clé primaire) : jamais de doublon, jamais de réouverture d'un dossier clos ou annulé.
alter table public.departs drop constraint if exists departs_motif_check;
alter table public.departs add constraint departs_motif_check check (motif in ('demission','rupture_conventionnelle','licenciement','fin_cdd','fin_alternance','fin_periode_essai','retraite','mutation','autre'));

create or replace function public.rec_depart_ouvrir_auto(p_collaborateur integer, p_jour date, p_delai integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.collaborateurs; m text;
begin
  select * into c from public.collaborateurs where id_collaborateur = p_collaborateur;
  if not found then return jsonb_build_object('ok', false, 'code', 'REC_INTROUVABLE'); end if;
  if c.type_contrat not in ('CDD','Alternance') or c.date_fin_contrat is null
     or c.date_fin_contrat < p_jour or c.date_fin_contrat > p_jour + p_delai or c.date_embauche > p_jour then
    return jsonb_build_object('ok', false, 'code', 'REC_DEPART_NON_CONCERNE'); end if;
  if exists (select 1 from public.departs where id_collaborateur = p_collaborateur) then
    return jsonb_build_object('ok', false, 'code', 'REC_DEPART_EXISTE'); end if;
  m := case when c.type_contrat = 'CDD' then 'fin_cdd' else 'fin_alternance' end;
  insert into public.departs (id_collaborateur, date_depart, motif, statut, ouvert_par, ouvert_le) values (p_collaborateur, c.date_fin_contrat, m, 'en_cours', null, now())
  on conflict (id_collaborateur) do nothing;
  perform public.rec_journaliser('depart_ouvert', null, 'Automatique (fin de contrat)', null, null, null, 'en_cours', m);
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rec_depart_ouvrir_auto(integer, date, integer) from public, anon, authenticated;
grant execute on function public.rec_depart_ouvrir_auto(integer, date, integer) to service_role;
