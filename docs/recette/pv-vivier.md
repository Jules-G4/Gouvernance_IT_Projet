# PV de recette locale : vivier avancé (D-109, D-110)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, dépôt au commit `1555f11` (étapes 1 à 5 : `f2319a5`, `8ea30e8`, `66422cc`, `3b5bfcc`, `1555f11`). **Aucune URL publique** : recette locale seulement.
- **Références** : `docs/regles/vivier.md` (RG-VIV-01 à 16), `docs/maquettes/vivier.md`, `docs/rgpd/vivier.md` (CT-VIV-01 à 28, bloquants 01 à 04, 12, 13, 19, 21 à 24), `docs/decisions.md` D-109 et D-110 (**« à confirmer » : pas encore validées par l'équipe**).
- **Méthode** : lint, tests et build du dépôt ; script à moi `docs/recette/scripts/vivier-recette.test.ts` (23 cas, base PGlite avec les 19 migrations, stockage privé en mémoire, attendus tirés des règles) ; relecture du SQL, des services, des actions, des deux routes ; copie hors dépôt du HEAD (proxy retiré, actions serveur remplacées par un bouchon, pages d'exemple `/demo-vivier/*`, vrais composants et vraies feuilles de style) rendue dans Chromium 390 / 768 / 1280 px.

## Verdict : **Recette locale OK, avec réserves. Pas de « Recette OK » déclarable** (rien testé en ligne ; voir section 10).

**0 anomalie bloquante, 0 majeure, 4 mineures.** C'est l'équipe qui déclare la fonctionnalité terminée.

## 1. Lint, tests, build

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | **127 fichiers, 2089 tests passés**, 0 échec |
| `npm run build` | OK (routes `/recrutement/vivier` et `/recrutement/vivier/cv/[id]` générées) |
| Mon script | **23 cas passés** (après correction de 6 erreurs de **mon** script : nom de fonction, dates lues comme `Date`, stockage non vidé entre cas, regex trop large sur `into public`, purge déjà faite « au passage » par la lecture, compteur de journal cumulé) |

## 2. Droits (CT-VIV-01 à 06, 15, 19, 27)

5 profils × appels directs : 1091 en vue manager, 1091 en vue collaborateur, 1002 (rattaché à l'offre d'origine), 1094 (N+2), 1004. Pour chacun : 10 **actions serveur** (liste avec et sans filtre, fiche, fiche inexistante, ajout, étiquettes, renouvellement, retrait, offres publiées, réactivation) + la **route du CV** (fiche existante et inexistante).

| Constat | Résultat |
|---|---|
| Réponses des 10 actions | `{statut: "refuse"}` **identique** pour les 5 profils et pour un identifiant inexistant ; **aucun chiffre** dans les réponses (compteurs « expirent bientôt » et « purgées » compris) |
| Route du CV | 404 « Oups, cette page n'est pas pour toi. », **même corps** pour une fiche existante ou non, pas d'en-tête `Location` ; non connecté : 401 ; 1091 en vue RH : 302 vers une adresse contenant `duree=60` |
| Base après les appels | fiches, cartes et fichiers **inchangés** |
| Fiche candidat et Kanban vus par 1002, 1094, 1091 en vue manager | aucune occurrence de « vivier », de score ou de pertinence (CT-VIV-06, 17) |
| Non connecté | `{statut: "session"}` |
| Utilisateur inactif (D-004) | **non rejoué** : `avecCtx` renvoie `session` pour `inactif` (lecture du code), mais le contexte est simulé dans mes tests |

Lecture du code : `garde()` (`ctx.estRh` = RH_ADMIN **et** vue `rh`, relus en base par `contexteRec`) précède toute lecture ; la date de référence vient de `dateDuJourParis()` (aucune variable d'environnement ni paramètre ne permet de l'injecter hors test) ; l'auteur et le libellé viennent du serveur.

## 3. Consentement, retrait, réactivation (CT-VIV-07 à 12, 16, 22, 26)

| Cas | Résultat |
|---|---|
| Sans case, case `"true"` (texte), sans mode, mode `oral` | refus, **0 fiche** |
| Requête avec `consentement_le: 2020-01-01`, `expire_le: 2099-01-01`, `commentaire`, `motif`, `note` | ajout accepté, date **18/12/2026** et expiration **18/12/2028** (serveur), aucun des textes dans la fiche |
| 4 étiquettes, hors liste, aucun domaine, 2 niveaux, doublon, liste vide | refus ; la **base** refuse aussi toute valeur invalide posée en SQL (5 cas) |
| E-mail en majuscules déjà au vivier ; carte active | `VIV_DOUBLON` ; `VIV_CARTE_NON_REFUSEE` |
| Texte d'information | lu dans `vivier-regles.ts` et vu à l'écran : durée, droits, **destinataires** (responsable de l'offre, mention « issu du vivier »), « aucune décision automatique », « Votre choix est libre » (V-02, V-04) |
| Case « intérêt confirmé » | absente ou `false` : `VIV_INTERET`, aucune carte créée |
| **Retrait** | fiche supprimée, **copie du CV du vivier supprimée** (espace `cv-vivier` vide), le fichier de la carte d'origine **toujours présent** et différent de la copie, carte d'origine toujours « Refusé » ; relecture de la fiche : refus |
| **Réactivation** le 05/01/2027 | nouvelle carte « Nouveau », source « Vivier », date de candidature 05/01/2027, **copie propre du CV** (chemin différent de celui de la fiche et de celui de la carte d'origine), carte d'origine **octet pour octet inchangée**, expiration de la fiche toujours 18/12/2028, ni motif, ni commentaire, ni note dans la nouvelle carte |
| Doublon sur la même offre ; offre annulée | `REC_DOUBLON` ; `REC_OFFRE_NON_PUBLIEE`, absente de la liste des offres proposées |
| Retrait de la fiche après réactivation | la nouvelle carte et **son** CV subsistent (CT-VIV-26) |
| Consentement expiré (19/12/2028) | réactivation `VIV_EXPIREE`, fiche, CV et renouvellement refusés |
| Renouvellement la veille de l'expiration (18/12/2028) | nouvelle expiration **18/12/2030** ; sans la case : refus |

## 4. Expiration et purge (CT-VIV-24, 25 ; V-06)

| Cas | Attendu (règles) | Résultat |
|---|---|---|
| 18/12/2026 + 2 ans | 18/12/2028 | OK |
| **29/02/2028** + 2 ans | **28/02/2030** | OK |
| 31/12/2026, 28/02/2027 | 31/12/2028, 28/02/2029 | OK |
| Badge « Expire bientôt » (expiration 18/12/2028) | absent le 17/11, présent le 18/11 (30 jours avant) et le jour de l'expiration, compteur 0 puis 1 | OK |
| Purge au **18/12/2028** | rien supprimé (active jusqu'à l'expiration incluse) | `{purgees: 0}`, 2 fiches, 1 fichier |
| Purge au **19/12/2028** (consentement du 18/12/2026) | fiche **et** fichier supprimés ; fiche sans CV purgée aussi | `{purgees: 2}`, 0 fiche, 0 fichier ; contrôles de cohérence `expireesPresentes 0`, `fichiersOrphelins 0` |
| Preuve de purge | identifiant opaque, auteur « Système », motif en code, `fiche_supprimee` et `fichier_supprime` oui/non | 2 lignes conformes ; recherche de nom, prénom, e-mail, compétence, `.pdf` dans **tout** le journal : aucune occurrence |
| Carte d'origine après purge | conservée (S-REC-11) | OK |
| Fichier impossible à supprimer | la fiche reste, trace « non », jamais affichée ni ouvrable (liste, fiche, CV refusés à J+1), purge rejouée ensuite | OK |
| Fuseau | 23 h 30 UTC le 18/12/2028 = **19/12/2028** à Paris ; 22 h 30 UTC le 18/12 = 18/12 ; 22 h 30 UTC le 18/06/2028 = 19/06 (été) | OK |
| Route `/api/cron/vivier-purge` | sans secret configuré, sans en-tête, `s3cret` sans `Bearer`, mauvais secret : **401**, rien purgé ; bon secret : 200 `{purgees: 1, echecs: 0}` | OK |

## 5. Liste, journal, étiquettes, CV (CT-VIV-12, 13, 17, 18, 20, 21, 23, 28)

- Liste : aucun `@`, téléphone, note, motif, commentaire, « score » ni « pertinence » ; ordre alphabétique ; aucun bouton d'export (lu à l'écran et dans le code).
- Fiche : ni motif, ni commentaire, ni note, ni historique de la carte d'origine.
- Journal : `UPDATE` et `DELETE` refusés ; aucune colonne de donnée personnelle ; messages d'erreur et traces : aucun `console.*` dans les services du vivier ni dans les routes.
- Adresse du CV : 60 secondes, construite en base à partir de l'identifiant de fiche, jamais d'un chemin reçu, jamais enregistrée ; refusée à 1002, 1094, 1004, 1091 en vue manager et collaborateur.
- **Non vérifiable en local** : CT-VIV-20 (adresse inopérante après retrait) et CT-VIV-21 (lien direct vers le bucket) dépendent de Supabase Storage réel.

## 6. Migration `20261126000001_vivier.sql` (relue et rejouée)

| Point | Résultat |
|---|---|
| Idempotence | rejouée **deux fois** sur une base remplie : sans erreur, structure, contraintes, déclencheurs, droits et données identiques (constructions `if not exists`, `drop … if exists` puis `create`, `create or replace`, `on conflict do update`) |
| RLS dès la création | `enable row level security` sur les 3 tables juste après leur création, **0 politique**, `revoke all … from anon, authenticated` ; aucun droit `select/insert/update/delete` pour `anon` ni `authenticated` (12 vérifications) |
| Fonctions | 10 fonctions `viv_*` : `revoke … from public, anon, authenticated` puis `grant … to service_role` ; 8 en `security definer` avec `search_path = public`, les 2 de validation d'étiquettes en `immutable` sans accès aux données |
| Bucket `cv-vivier` | `public = false`, 2 097 152 octets, `application/pdf` seul ; bloc ignoré sans service de stockage ; **aucune politique** sur `storage.objects` |
| Ordre | dépend de `date_du_jour_paris`, `interdire_modification` (n° 1), `consommer_debit` (n° 2), `rec_journaliser` et `candidatures` (n° 9) : toutes **antérieures** ; la migration est la dernière (n° 19) |
| Contraintes ajoutées | `candidatures_source_check` (+ « Vivier »), `historique_candidature_evenement_check` (+ `creation_vivier`) : sources et événements existants conservés |
| Contrôle des migrations | `supabase/controle-migrations.sql` couvre les tables, colonnes et RLS du vivier ; **ne regarde pas le bucket** (observation O-1) |

## 7. Écarts du développeur : mon avis

| Écart | Avis |
|---|---|
| **Libellés des 9 domaines** : Ressources humaines, Informatique, Comptabilité, Ventes, Logistique, Marketing, Juridique, Direction, Achats (codes de service D-005 stockés, libellés affichés) | **Acceptable.** RG-VIV-06 demande « le libellé affiché dans l'application » sans le fixer ; aucun libellé de service n'existe ailleurs dans l'application. L'exemple « Paie » des règles et de la maquette n'est pas dans la liste de 12 : écart déjà signalé dans S-VIV-04 ; j'ai joué les critères avec « Ressources humaines ». À faire **valider** par l'équipe. |
| **6e ligne « Vivier »** dans la répartition des sources (RG-REC-38) | **Acceptable, conforme à D-109 / Q-VIV-01 option A** (« la répartition par source montre l'effet du vivier »). Le test existant n'est **pas affaibli** : une ligne attendue ajoutée + une assertion nouvelle (2 « Vivier » sur 4 = 50 %). Le texte de RG-REC-38 (5 sources) reste à amender (ANO-VIV-04). « Vivier » n'est pas proposé dans la saisie manuelle (`SOURCES_SAISIE`). |

## 8. Rendu Chromium (copie hors dépôt, pages d'exemple, 4 états × 3 largeurs)

| Contrôle | 390 px | 768 px | 1280 px |
|---|---|---|---|
| Débordement horizontal | 0 | 0 | 0 |
| Liste | **cartes** empilées (1 tableau en `display: block`) | cartes | tableau 6 colonnes |
| Fenêtre de consentement | plein écran 390 × 844, **12 cases + case d'accord = 13**, boutons « Ajouter au vivier » et « Annuler » visibles, pleine largeur | fenêtre centrée | idem |
| Fenêtre ouverte dans le panneau (renouveler, proposer une offre) | 2 `dialog` imbriqués, **Échap ferme seulement la fenêtre du dessus** (1 `dialog` restant) | idem | idem |
| Cibles < 44 px (boutons, listes, champs, cases par leur étiquette) | aucune dans les fenêtres ; le bouton du nom (21 px) étend sa zone à **toute la carte** : tap au coin bas droit d'une carte ouvre la fiche (vérifié) | idem | clic au coin de la ligne ouvre la fiche (vérifié) ; **lien « Ouvrir le CV » : 36 px** (ANO-VIV-03) |
| Clavier | Entrée sur le nom ouvre la fiche | idem | idem |

Captures (la pastille « N » ronde est la barre de développement de ma copie, pas de l'application) : `docs/recette/preuves/vivier-retest-consent-390.png`, `vivier-retest-liste-390.png`, `vivier-retest-liste-1280.png`, `vivier-retest-reactiv-768.png`.

## 9. Non-régression

- **Aucun test supprimé ni affaibli** : sur les 5 commits, 997 lignes ajoutées et **1 ligne retirée** dans `tests/` (la répartition des sources, remplacée par la même attente avec une ligne de plus, plus une assertion).
- **Kanban inchangé hors bouton** : `KanbanClient.tsx` ne change que `SOURCES` → `SOURCES_SAISIE` (la liste de saisie reste à 5 valeurs) ; le bouton « Ajouter au vivier » est dans la fiche d'une carte « Refusé », visible du seul RH en vue RH.
- **Statistiques** : seule la répartition des sources gagne la ligne « Vivier » (0 tant qu'aucune réactivation).
- `src/proxy.ts` : seul changement, l'exclusion de `api/cron/` du contrôle de session (route protégée par `CRON_SECRET`, seule route concernée).
- Menu principal : aucune entrée ajoutée (4e onglet de Recrutement, RH seul).

## 10. Anomalies (4, toutes mineures)

| N° | Gravité | Constat | Attendu |
|---|---|---|---|
| **ANO-VIV-01** | Mineure **(devient Majeure si D-111 est confirmée avant le gel)** | Les filtres de la liste sont ceux d'avant amendement : « Compétence » en égalité exacte, « Nom ou prénom » en « contient ». « Excel » **ne trouve pas** « Microsoft Excel », et aucun refus des mots sensibles (RG-FIL-16). | RG-VIV-07 amendée par RG-FIL-15 (D-111, « à confirmer ») : barre unique par mots entiers et débuts de mot ; critère « Excel » trouvé. Le chantier « filtre » n'est pas encore livré : à reprendre avec lui. |
| **ANO-VIV-02** | Mineure | À 1280 px, avec un badge d'état long, la date « Jusqu'au » est **coupée au milieu** (« 18/12/202 » puis « 8 »), voir `vivier-retest-liste-1280.png`. | Date jamais coupée (ne pas passer à la ligne). Libellé d'offre de 65 caractères dans mon jeu d'essai, mais la date se coupe dès que la colonne État est large. |
| **ANO-VIV-03** | Mineure | Lien « Ouvrir le CV » de la fiche : 36 px de haut à 1280 px. | Cibles de 44 px (maquette, principe 3). |
| **ANO-VIV-04** | Mineure (documentation) | `docs/regles/vivier.md` RG-VIV-14 points 2 et 3 dit encore « sans nouvelle copie » (contredit D-110 V-01 et le code) ; RG-REC-38 liste 5 sources ; ces amendements ne sont pas reportés. | Règles alignées sur D-110 et Q-VIV-01. |

**Observations (hors anomalies)** : **O-1** `controle-migrations.sql` ne vérifie pas le bucket `cv-vivier` : contrôle manuel dans Storage (ajouté à `demo-en-ligne.md`). **O-2** `vivier_fiches.carte_origine_id` et `vivier_reactivations.carte_id` n'ont pas de `on delete` : le jour où une purge réelle des cartes (RG-REC-21) existera en production, elle sera bloquée par ces clés étrangères ; sans effet pendant le projet (aucune purge de carte dans le code). **O-3** D-109 et D-110 sont « à confirmer » : aucune ligne de validation de l'équipe (circuit, étape 4). **O-4** Le vouvoiement du texte d'information (lu au candidat) et le tutoiement du reste de l'écran sont conformes aux règles ; je n'ai pas relu la section RGPD du rapport.

## 11. Reste à voir à l'œil, **en ligne** (rien de ceci n'a été rejoué)

1. Migration n° 19 appliquée dans Supabase, contrôle des migrations « OK », bucket `cv-vivier` **privé** (CT-VIV-21 : un lien direct `…/storage/v1/object/public/cv-vivier/…` doit être refusé).
2. `CRON_SECRET` posé sur Vercel ; `curl -i` de la route sans en-tête : **401** ; première exécution réelle de la tâche (Vercel › Cron Jobs › Run) : réponse en nombres seulement.
3. Parcours complet avec les vrais comptes : 1091 (ajout avec un vrai PDF, ouverture du CV, réactivation, retrait), puis 1002, 1094, 1004 sur `/recrutement/vivier` et sur l'adresse du CV (CT-VIV-19).
4. CT-VIV-20 : adresse du CV copiée avant un retrait, rouverte après : ne doit plus fonctionner ; durée de 60 secondes mesurée.
5. Persistance après rechargement et après redéploiement ; journaux techniques de Vercel et de Supabase : aucun nom, e-mail ni extrait de CV (CT-VIV-23).
6. Rendu réel sur téléphone et tablette (cartes sous 1024 px, fenêtre de consentement avec ses 12 cases, bulle de Jules), et le PDF du CV ouvert depuis la fiche.
7. Lecture directe de la base avec la clé publique (`docs/recette/scripts/rls-lecture-directe.sh`) sur les 3 nouvelles tables : 0 ligne, refus.
8. Confirmation par l'équipe de D-109 et D-110, et décision sur ANO-VIV-01 (D-111).

## 12. Compte rendu

- **Cas joués** : 2089 tests du dépôt + 23 cas à moi + 4 états rendus × 3 largeurs + relecture du SQL et du code : tous réussis ; 4 constats mineurs.
- **Anomalies ouvertes** : 0 bloquante, 0 majeure, 4 mineures.
- **Verdict** : recette locale OK avec réserves ; **« Recette OK » non déclarable** tant que la section 11 n'est pas jouée en ligne. C'est l'équipe qui déclare la fonctionnalité terminée.
