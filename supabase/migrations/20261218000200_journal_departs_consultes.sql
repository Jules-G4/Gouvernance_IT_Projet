-- Lot Talents (D-671, RG-ENT-84, matrice 11.13 TAL-06) : la consultation de la liste NOMINATIVE des départs critiques est tracée
-- (qui, quand, filtre, nombre de lignes ; jamais de noms). Nouvel événement du journal, en reprenant la liste courante de la contrainte.
do $$
declare def text;
begin
  select pg_get_constraintdef(oid) into def from pg_constraint where conname = 'journal_entretiens_evenement_check' and conrelid = 'public.journal_entretiens'::regclass;
  if def is not null and def not like '%departs_consultes%' then
    execute 'alter table public.journal_entretiens drop constraint journal_entretiens_evenement_check';
    execute 'alter table public.journal_entretiens add constraint journal_entretiens_evenement_check ' || replace(def, '''acces_refuse''', '''acces_refuse'', ''departs_consultes''');
  end if;
end $$;
