-- Filtres enregistrés pour les autres écrans : candidatures (Kanban) et vivier. Même principe : par personne, un seul par défaut et par module.
alter table public.filtres_enregistres drop constraint if exists filtres_enregistres_module_check;
alter table public.filtres_enregistres add constraint filtres_enregistres_module_check check (module in ('offres','candidatures','vivier'));
