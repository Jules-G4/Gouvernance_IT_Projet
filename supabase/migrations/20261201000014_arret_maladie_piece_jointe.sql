-- =============================================================================
-- D-151 (RG-GTA-166) : pièce jointe de l'arrêt maladie, vérifiée par le RH désigné.
-- Donnée de SANTÉ (RGPD art. 9) :
--  * espace de fichiers PRIVÉ (non public), PDF, JPEG ou PNG de 5 Mo au plus ; aucune règle d'accès pour un utilisateur connecté :
--    tout passe par le serveur (clé de service), après contrôle du droit ; lecture par adresse signée de 60 secondes, jamais enregistrée ;
--  * le manager ne lit jamais cette table (aucune politique, PA-06) et l'application n'envoie jamais ces colonnes dans une vue d'équipe ;
--  * seule une demande Maladie peut porter un fichier (contrainte).
-- Idempotente : peut être rejouée sans effet de bord.
-- =============================================================================
alter table public.demandes_absence add column if not exists arret_fichier text;
alter table public.demandes_absence add column if not exists arret_fichier_nom text;
alter table public.demandes_absence add column if not exists arret_depose_le timestamptz;
alter table public.demandes_absence add column if not exists arret_verifie_le timestamptz;
alter table public.demandes_absence add column if not exists arret_verifie_par integer;

alter table public.demandes_absence drop constraint if exists demandes_absence_arret_fichier_check;
alter table public.demandes_absence add constraint demandes_absence_arret_fichier_check check (
  type_absence = 'Maladie'
  or (arret_fichier is null and arret_fichier_nom is null and arret_depose_le is null and arret_verifie_le is null and arret_verifie_par is null));

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('arrets-maladie', 'arrets-maladie', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png'])
    on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png'];
  end if;
end $$;
