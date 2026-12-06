-- D-335 : nouvel indicateur « delai_embauche » dans les références du marché, avec la première valeur sourcée (RG-PA-RAP-04).
-- Valeur : 39 jours, Tellent (« state of hiring industry report »), cité par France Travail le 01/07/2025 (délai moyen du processus de recrutement, France).
alter table public.references_externes drop constraint if exists references_externes_indicateur_check;
alter table public.references_externes add constraint references_externes_indicateur_check
  check (indicateur in ('anciennete_moyenne','salaire_moyen','turnover','taux_integration','delai_embauche'));
insert into public.references_externes (indicateur, valeur, source, annee)
values ('delai_embauche', 39, 'Tellent, State of hiring (cité par France Travail, 01/07/2025) : délai moyen du processus de recrutement en France', 2025)
on conflict (indicateur) do nothing;
