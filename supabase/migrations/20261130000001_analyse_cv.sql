-- =============================================================================
-- Analyse automatique des CV et correspondance avec l'offre (D-140 ; RG-REC-54 à 61, RG-FIL-19 à 22 ; avis docs/rgpd/analyse-cv.md).
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  * Table cv_textes : texte lu dans le CV PDF d'une candidature OU d'une fiche du vivier, pour le chemin de fichier lu (un CV remplacé
--    rend l'ancien texte caduc). RLS activée, AUCUNE règle : ni la clé publique ni un utilisateur connecté ne peuvent la lire (ACV-07).
--    Le serveur ne renvoie jamais le texte entier : pourcentage, mots trouvés et manquants, extrait de 160 caractères (RG-REC-58, RG-FIL-21).
--  * Le texte suit le sort du CV DANS LA MÊME OPÉRATION (RG-REC-61) : suppression en cascade avec la candidature ou la fiche (purge,
--    effacement, retrait du vivier) ; un déclencheur supprime le texte dès que le CV de la carte ou de la fiche change ou disparaît
--    (remplacement, CV supprimé à la demande du candidat, effacement partiel d'un « Intégré »).
--  * Fonction cv_enregistrer_texte (clé de service seulement) : n'enregistre que si le chemin lu est TOUJOURS celui de la carte ou de la fiche.
--  * Texte d'information du site carrière VERSION 4 (immuable) : « pas de score, pas de tri automatique » devient faux (avis §2).
-- =============================================================================

create table if not exists public.cv_textes (
  id               bigint generated always as identity primary key,
  candidature_id   uuid unique references public.candidatures(id) on delete cascade,
  fiche_vivier_id  uuid unique references public.vivier_fiches(id) on delete cascade,
  cv_chemin        text not null check (char_length(cv_chemin) <= 300),
  lisible          boolean not null,
  texte            text not null default '' check (char_length(texte) <= 50000),
  lu_le            timestamptz not null default now(),
  constraint cv_textes_une_cible_check check ((candidature_id is null) <> (fiche_vivier_id is null)),
  constraint cv_textes_illisible_vide_check check (lisible or texte = '')
);
alter table public.cv_textes enable row level security;
revoke all on public.cv_textes from anon, authenticated;

-- Le texte disparaît dès que le CV change ou disparaît (RG-REC-54 point 5, RG-REC-61)
create or replace function public.cv_texte_caduc() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.cv_chemin is distinct from old.cv_chemin or new.cv_type is distinct from old.cv_type then
    if tg_table_name = 'candidatures' then
      delete from public.cv_textes where candidature_id = new.id and cv_chemin is distinct from new.cv_chemin;
    else
      delete from public.cv_textes where fiche_vivier_id = new.id and cv_chemin is distinct from new.cv_chemin;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists candidatures_cv_texte_caduc on public.candidatures;
create trigger candidatures_cv_texte_caduc after update of cv_chemin, cv_type on public.candidatures
  for each row execute function public.cv_texte_caduc();
drop trigger if exists vivier_fiches_cv_texte_caduc on public.vivier_fiches;
create trigger vivier_fiches_cv_texte_caduc after update of cv_chemin, cv_type on public.vivier_fiches
  for each row execute function public.cv_texte_caduc();

-- Enregistrement du texte lu (RG-REC-54) : seulement si le chemin lu est encore celui de la cible (sinon le CV a changé entre-temps : rien)
create or replace function public.cv_enregistrer_texte(p_candidature uuid, p_fiche uuid, p_chemin text, p_lisible boolean, p_texte text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_actuel text; v_texte text := case when p_lisible then left(coalesce(p_texte, ''), 50000) else '' end;
begin
  if (p_candidature is null) = (p_fiche is null) or p_chemin is null then return false; end if;
  if p_candidature is not null then
    select cv_chemin into v_actuel from public.candidatures where id = p_candidature and cv_type = 'pdf';
    if v_actuel is distinct from p_chemin then return false; end if;
    insert into public.cv_textes (candidature_id, cv_chemin, lisible, texte) values (p_candidature, p_chemin, p_lisible, v_texte)
    on conflict (candidature_id) do update set cv_chemin = excluded.cv_chemin, lisible = excluded.lisible, texte = excluded.texte, lu_le = now();
  else
    select cv_chemin into v_actuel from public.vivier_fiches where id = p_fiche and cv_type = 'pdf';
    if v_actuel is distinct from p_chemin then return false; end if;
    insert into public.cv_textes (fiche_vivier_id, cv_chemin, lisible, texte) values (p_fiche, p_chemin, p_lisible, v_texte)
    on conflict (fiche_vivier_id) do update set cv_chemin = excluded.cv_chemin, lisible = excluded.lisible, texte = excluded.texte, lu_le = now();
  end if;
  return true;
end $$;

revoke all on function public.cv_texte_caduc() from public, anon, authenticated;
revoke all on function public.cv_enregistrer_texte(uuid, uuid, text, boolean, text) from public, anon, authenticated;
grant execute on function public.cv_enregistrer_texte(uuid, uuid, text, boolean, text) to service_role;

-- Texte d'information du site carrière, VERSION 4 (D-140). Identique, mot pour mot, au gabarit de src/lib/carriere/texte-information.ts (un test le vérifie).
insert into public.carriere_textes_information (version, texte) values (4,
'**Qui est responsable de vos données** : [raison sociale de l''organisation]. Contact pour toute question : [adresse e-mail RH].
**Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire, 2 Mo au plus)**. Merci de **ne pas** y indiquer de photo, d''âge, d''informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l''examen de votre candidature. **Le CV est obligatoire : ce site ne propose pas d''autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à [adresse e-mail RH]. Ce message ne remplace pas une candidature.**
**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Votre CV est lu automatiquement pour repérer les compétences demandées par l''offre : le service RH voit un pourcentage de correspondance et la liste des compétences repérées. C''est une aide à la lecture : chaque candidature est examinée par une personne, et **aucune décision n''est prise automatiquement**. Vous pouvez demander quelles compétences ont été repérées dans votre CV.
**Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].
**Combien de temps** : si votre candidature n''aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
**Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse e-mail RH] **depuis l''adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. **Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.** Vous pouvez aussi saisir la CNIL (cnil.fr).
**Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l''écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d''autres entreprises.
**Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n''a aucune autre conséquence.
Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n''y est pas prévenu. Par ce site, **le responsable de l''offre peut voir votre nom**.')
on conflict (version) do nothing;
