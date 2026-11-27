-- Filtres enregistrés pour les écrans dont les filtres vivent dans l'adresse : collaborateurs et entretiens.
alter table public.filtres_enregistres drop constraint if exists filtres_enregistres_module_check;
alter table public.filtres_enregistres add constraint filtres_enregistres_module_check check (module in ('offres','candidatures','vivier','collaborateurs','entretiens','incoherences'));
