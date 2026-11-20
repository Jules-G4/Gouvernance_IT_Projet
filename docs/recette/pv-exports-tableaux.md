# PV de recette locale : exports d'absences, de candidats et d'entretiens (D-105, D-106)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit `e0861ea` (local, **pas d'URL publique**). Spécification : `docs/regles/export-tableaux.md` (RG-EXP-01 à 12), `docs/maquettes/export-tableaux.md` (M-EXP-17 à 24), `docs/rgpd/export-tableaux.md` (CT-EXP-01 à 17, N-01 à 04).
- **Méthode** : lint, tests, build ; 7 scripts à moi dans `docs/recette/scripts/` (`exports-absences`, `exports-candidats`, `exports-entretiens`, `exports-action`, `exports-import-formules`, `migrations-rejeu` en vitest, `exports-rendu.js` en Playwright) : vrais services, **vraie action serveur `actionExporter`** appelée en direct (session et vue simulées), **vraie base PostgreSQL embarquée (PGlite) avec les 18 migrations** pour le journal, le compteur de débit et la purge ; attendus recomptés par mon propre code à partir de `docs/donnees/collaborateurs.csv` (ligne hiérarchique, 13 entretiens, durées) ; **fichiers CSV et Excel générés puis ouverts** (octets, XML des feuilles, `docProps`). Rendu : copie hors dépôt (proxy retiré, action serveur remplacée par un bouchon, page d'exemple `/demo-export`, vrais composants et feuilles de style, mode développement) dans Chromium.
- **Limites** : aucune session Supabase réelle ni lecture réelle de la base (l'adaptateur `demandesPourExport` et la RLS en ligne ne sont couverts que par lecture de code et par PGlite) ; pages complètes (`/absences/demandes`, Kanban, suivi de campagne, « Mon équipe ») non rendues avec une vraie session ; pas de lecture à l'œil de vrais fichiers ouverts dans Excel ; aucune URL publique.

## Verdict : **Recette KO au sens de la définition de « terminé » (non testé en ligne, validation de l'équipe absente), mais 0 anomalie bloquante, 0 majeure, 6 mineures**

Sur le périmètre testable en local, les droits, les colonnes, la neutralisation, le journal et la migration sont conformes. Il manque les conditions 3 (URL publique) et 4 (équipe).

## 1. Lint, tests, build

| Contrôle | Résultat |
|---|---|
| `npm run lint` | OK, 0 erreur |
| `npm test` | OK : 116 fichiers, **1906 tests** passés |
| `npm run build` | OK |
| Scripts QA (`vitest.recette.config.mts`) | **111 tests à moi : 111 OK** (6 fichiers) |

## 2. Droits : 3 listes x profils, par l'action serveur et par les services

Profils : RH 1091 (vue RH), manager de la ligne (1002 sur 1004 ; 1046 sur VENTES), manager N+2 (1094), manager hors ligne (1002 sur VENTES, 1046 sur RH), collaborateur (1004, 1042), RH en vue manager, RH en vue collaborateur. CSV et Excel.

| Cas | Résultat |
|---|---|
| Absences, recomptées à la main : RH = 9 lignes (6 Validée, 1 En attente, 1 Refusée, 1 Annulée ; brouillon et demande de 2020 exclus) ; 1002 = 2 lignes (1004 seulement, jamais lui-même) ; 1094 (N+2) = 6 ; 1046 = 1 (1042) | **OK**, chiffres égaux à mon recomptage |
| Candidats « Chargé(e) de paie » : 1091 et 1002 reçoivent 3 lignes (4 avec mon jeu élargi) ; **1094 (N+2), 1046, 1004, 1042, RH vue manager, RH vue collaborateur : refus** | **OK** |
| Entretiens VENTES (13, dont Signé x2) : RH 13 ; managers = leur ligne recalculée (BFS sur le CSV) sans leur propre ligne ; 1002 hors ligne et collaborateurs : refus | **OK** |
| **Refus identiques** : offre ou campagne inexistante, mal écrite (`x'; drop`), objet `{$ne:1}`, `undefined`, nombre = même réponse, **octet pour octet**, que l'offre ou la campagne réelle non rattachée (1094, 1046, 1002, 1004, RH vue collaborateur) ; réponse `{statut, motif, message}` sans aucune donnée | **OK** (temps de réponse non mesuré) |
| Brouillon d'offre rattachée à 1002 : refus pour le manager ; offre sans candidature : « Aucune ligne à exporter » | OK |
| Session absente ou inactive : `{"statut":"session"}`, ni journal ni compteur ; manager ou RH **inactif** (fin de contrat) : refus total ; subordonné **inactif** : absent du fichier du manager, présent chez le RH | OK (D-004, D-024) |
| Noms de liste `salaires`, `journal-absences`, `__proto__`, `constructor`, `ABSENCES`, `null`, objet : refus « droits », aucun fichier | OK |
| RH en vue manager (absences) : refus « aucune ligne » (1091 n'a pas de subordonné) ; (candidats) : refus ; (entretiens) : refus | OK |

## 3. Colonnes et exclusions (fichiers générés ouverts)

| Cas | Résultat |
|---|---|
| Colonnes **Type**, **Statut** (manager), **E-mail**, téléphone, motif, commentaire, solde, salaire, potentiel, neuf-box, évaluation, notes, objectifs, naissance, CV, compétences, colonne en double, liste vide, filtre ou tri sur colonne interdite | **OK : refus total**, aucun fichier, trace « colonne_interdite » (3 listes, RH et manager) |
| Contenu des fichiers générés (CSV et Excel, 3 listes, tous profils autorisés) (CSV + XML de chaque feuille Excel, texte des cellules seul) : « Maladie », « grippe », motif de refus, « annulée : erreur de saisie », RTT, e-mails, 06 xx, motif de refus de candidat, bilan, « Dépasse les attentes », potentiel, 9-box, 5850, 4483, 1975, 17/05/1975 | **Aucun résultat** ; en-têtes exactement ceux de RG-EXP-04, 06, 08 |
| Feuille « Informations » : tableau, date Paris, vue, nombre de lignes, mention de confidentialité ; **candidats : + mention des 2 ans** ; `docProps/core.xml` sans nom d'auteur (« jules. ») | OK |
| Excel : aucune formule (`<f>`) dans les feuilles ; nom de fichier `sirh_<liste>_AAAA-MM-JJ_HHhMM.<ext>` sans intitulé d'offre ni nom de campagne ; heure de Paris (14h30, 09h05, 11h00) | OK |

## 4. Neutralisation, accents, BOM

| Cas | Résultat |
|---|---|
| CSV : nom `=1+1`, prénom `@x`, service `=2+2` (injecté côté service), nom `-x`, prénom `+cmd`, tabulation, retour chariot, source `+33…` : cellule `'…` ; aucune cellule du fichier ne commence par `= + - @ tab CR` ; `;` et guillemets entre guillemets (`"DUPONT; Marie ""x"""`) ; Excel : texte, aucune formule | **OK** |
| Évaluateur `=BLANC`/`@P` (texte libre importé) et nom de campagne `=HYPERLINK(1)` | OK (`'@P =BLANC`, `'=HYPERLINK(1)`) |
| BOM `EF BB BF`, séparateur `;`, `\r\n`, « Prénom », « Présélectionné », « Étape » lisibles | OK |
| **L'import rejette déjà** une valeur qui commence par `= + - @` (M-IMP-37 : service `=2+2`, nom `=1+1`, prénom `@x`, poste `+cmd`) et la base refuse un service hors liste (contrainte) ; la source d'un candidat est limitée à 5 valeurs en base | La neutralisation à l'export est donc une **seconde barrière** ; voir ANO-EX-04 |

## 5. Journal, débit, avertissement, agrégats

| Cas | Résultat |
|---|---|
| Journal écrit **avant** l'envoi : trace refusée = « journal », aucun fichier ; contenu : auteur, profil, vue, liste, format, nb de lignes, colonnes, filtres par code, identifiant d'offre ou de campagne ; **aucun nom, valeur ni texte de recherche** (filtre « fon » = `{nom: true}`) | OK, vérifié dans la table PGlite après appel de la vraie action |
| Limite : 5 refus de 1094 puis le 6e « Trop d'exports… Ce compteur compte tous tes exports » ; **compteur en base** `limites_debit` = 6 ; le 6e tracé « debit » ; compteur partagé entre les 9 listes (3 absences + 2 candidats + 1 entretiens = 6e refusé) ; liste inconnue comptée et tracée `inconnu` sans écrire le nom reçu | **OK** (N-04) |
| Plafond : 5 000 lignes acceptées, 5 001 « plafond », 0 « vide » | OK |
| Avertissement **à l'écran avant** le téléchargement : présent **pour Excel et CSV** (la case ne change rien) sur les 3 listes ; « Ne pas conserver plus de 2 ans après le dernier contact » **seulement pour les candidats** ; focus initial sur « Annuler » ; notification « C'est prêt : 7 lignes exportées dans … » | OK (Chromium, 18 états) |
| Aucun agrégat : les fichiers ne contiennent que des lignes nominatives ; seul « Nombre de lignes » (total) figure dans « Informations » ; aucun effectif par catégorie (CT-EXP-17) | OK |
| Journal : lecture RLS réservée au RH (un « authenticated » non RH voit 0 ligne ; insertion, suppression : refusées ; `anon` : refusé) | OK ; **aucun écran de lecture** : ANO-EX-03 |

## 6. Migration `20261125000001_journal_exports_conservation` (relue et jouée)

- **Idempotence** : `create or replace function`, `drop trigger if exists` + `create trigger` ; rejouée deux fois de plus sur PGlite sans erreur ni changement (empreinte du déclencheur et des fonctions identique).
- **Verrou de purge** : le déclencheur n'autorise la suppression que si le drapeau `app.purge_journal_exports` vaut `on` **et** que la ligne a plus de 12 mois ; **même avec le drapeau forgé à la main**, une ligne de 11 mois reste intacte (« Historique non modifiable ») ; la mise à jour est toujours refusée ; le drapeau est remis à `off` à la fin de la fonction.
- **Fonction réservée** : `revoke … from public, anon, authenticated`, `grant … to service_role` ; mesuré : anon non, authenticated non, public non, service_role oui. `security definer`, `search_path = public`.
- **RLS** : inchangée (lecture RH, aucune écriture pour `authenticated`) ; **ordre** : dernière dans l'ordre alphabétique, dépend de `20261120000003` (table) et `20261122000001` (format csv), `controle-migrations.sql` mis à jour (2 fonctions + déclencheur + nom de migration).
- Purge mesurée : une ligne de 25 mois supprimée, 1 retourné, la ligne de 11 mois conservée. Remarques sans anomalie : (a) `TRUNCATE` n'est pas couvert par le déclencheur de ligne (réservé au propriétaire, comme avant) ; (b) la purge s'exécute après chaque trace réussie (index `cree_le` présent, coût faible) ; (c) `search_path` pourrait inclure `pg_temp` en dernier (bonne pratique).

## 7. Jugement des écarts du développeur

| Écart | Jugement |
|---|---|
| **Onglet « Demandes » créé** (`/absences/demandes`) | **Accepté**, nécessaire pour que « ce qui est affiché est ce qui est exporté » (RG-EXP-02) : même fonction `listerDemandes` pour l'écran et l'export, collaborateur et RH en vue collaborateur refusés, page `AccesRefuse`. **À faire valider par l'équipe** : le manager voit désormais à l'écran 12 mois d'absences validées de sa ligne (« Absent(e) », jamais le type) ; la matrice des droits ne cite pas cette page (ANO-EX-05). |
| **Pas de filtre « Étape »** sur le Kanban | **Accepté** : le Kanban montre toutes les étapes, l'export aussi (même périmètre) ; le serveur sait filtrer (testé : Refusé = 1 ligne). Le critère « filtre Refusé affiché » de RG-EXP-05 n'est pas jouable à l'écran (ANO-EX-04). |
| **RH en vue manager : aucun accès aux candidats** (plus strict que la matrice « offres rattachées à lui ») | **Accepté, c'est le plus sûr** et c'est la règle de l'écran (`accesCandidats`) ; aucun droit élargi. À aligner dans la matrice et RG-EXP-01 (ANO-EX-05). |
| **Colonnes masquées par défaut** (RH : Identifiant et Matin/après-midi) | **Accepté** : RG-EXP-02 point 1 dit « colonnes choisies » et le serveur recalcule tout ; point de vigilance : un export RH par défaut perd le détail matin/après-midi d'une demi-journée (durée 0,5 conservée). Recommandation : le dire dans la fenêtre ou ne pas masquer par défaut (non bloquant). |

## 8. Rendu Chromium 390 / 768 / 1280 px (6 états x 3 largeurs, page d'exemple)

0 px de débordement horizontal dans les 18 cas ; boutons de 44 px de haut, libellés accessibles complets (« Exporter les demandes d'absence », « …les candidats de l'offre », « …les entretiens de la campagne ») ; liste vide : bouton désactivé **et** texte « Aucune candidature à exporter pour cette offre. » ; fenêtre lisible, sans défilement, boutons empilés à 390 et 768 px. Captures : `docs/recette/preuves/exports-retest-rh-1280.png`, `exports-retest-manager-1280.png`, `exports-retest-candidats-390.png`, `exports-retest-entretiens-768.png`.

## 9. Non-régression

- **Aucun test supprimé ou affaibli** : diff `6fae00a^..HEAD` sur `tests/` = 703 lignes ajoutées, 0 retirée (1906 tests aujourd'hui contre 1855 au PV précédent).
- **6 exports existants inchangés** : `collaborateurs/export`, `tableau-de-bord/services`, `import/export-import` non modifiés, leurs tests passent. Seul le **moteur commun** change : refus désormais comptés dans la limite de 5 (N-04, voulu), mention de confidentialité allongée (N-01), « inconnu » au journal.
- **Aucun droit élargi** : `src/proxy.ts` et la RLS inchangés ; une seule migration (journal) ; l'unique élargissement de lecture à l'écran est l'onglet « Demandes » (voir 7).

## Anomalies (0 bloquante, 0 majeure, 6 mineures)

| N° | Gravité | Anomalie | Statut |
|---|---|---|---|
| ANO-EX-01 | Mineure | Fenêtre d'export : libellés « Excel » / « CSV » de **19 px de haut** (à 390 px : 19 et 43 px) au lieu de 48 px sur téléphone (maquette §6) ; bouton « Exporter » de 44 px au lieu de 48 px à 390 px. | Corrigée (à voir à l'œil en ligne) |
| ANO-EX-02 | Mineure | À 768 px, la fenêtre est **plein écran** (1024 px de haut, grand vide) alors que la maquette ne le prévoit que sur téléphone. | Corrigée (à voir à l'œil en ligne) |
| ANO-EX-03 | Mineure | **Le journal des exports n'a aucun écran de lecture** : le critère de RG-EXP-10 (« 1091 ouvre le journal et lit … ») n'est jouable que dans Supabase (RLS RH). Même état que les 6 exports existants. À confirmer par l'équipe (acceptable ou à planifier). | Limite connue (non corrigée, voulu) |
| ANO-EX-04 | Mineure | **Critères non reproductibles tels qu'écrits** : source `=1+1` (RG-EXP-02) et service `=2+2` « à l'import » (N-02) : la base limite la source à 5 valeurs, l'import rejette (M-IMP-37) ; filtre « Refusé » affiché (RG-EXP-05) : pas de filtre à l'écran. La neutralisation est vérifiée sur nom, prénom, évaluateur, nom de campagne et service injecté côté service. Réécrire les critères (rh-metier, rgpd-securite). | Documentée (critères à réécrire par rh-metier et rgpd-securite) |
| ANO-EX-05 | Mineure | **Matrice des droits à mettre à jour** : page `/absences/demandes` absente ; RH en vue manager sur les candidats (« offres rattachées à lui » alors que le code refuse toujours). | Documentée (matrice à mettre à jour par rgpd-securite) |
| ANO-EX-06 | Mineure | Libellé : « Le salaire et la date de naissance ne sont jamais exportés » est affiché aussi sur la liste des **candidats**, qui n'en contient pas (M-EXP-11 : texte voulu pour les trois fenêtres, à reformuler par ux-ui). | Corrigée |

## Corrections (21/11/2026, développeur)

| N° | Ce qui a été fait | Mesure (Chromium, page d'exemple, 390 / 768 / 1280 px) |
|---|---|---|
| ANO-EX-01 | Les libellés « Excel » et « CSV » et les boutons « Annuler » et « Exporter » de la fenêtre font **44 px** jusqu'à 1023 px (jeton `--jules-cible-tactile`). 44 px (cible tactile de la charte) et non 48 px, choix de l'équipe. | 390 px : libellés 44, boutons 44 ; 768 px : 44 ; 1280 px : 24 px (souris, inchangé) |
| ANO-EX-02 | À 768 px la fenêtre d'export est une fenêtre **centrée** (560 px de large), plein écran seulement à 767 px et moins. Les panneaux latéraux (fiche candidat, entretien) restent plein écran jusqu'à 1023 px. | 390 px : 390 x 1024 (plein écran) ; 768 px : 560 x 512 ; 1280 px : 560 x 436 ; 0 px de débordement |
| ANO-EX-03 | **Aucun écran de journal créé** (ce serait une nouvelle fonction). Consigné en **limite connue** (README) : le journal des exports se lit dans Supabase par le RH. À planifier si l'équipe le souhaite. | sans objet |
| ANO-EX-04 | Documentation seulement : les critères RG-EXP-02 (source `=1+1`), N-02 (service `=2+2` « à l'import ») et RG-EXP-05 (filtre « Refusé ») ne sont pas reproductibles tels quels ; la neutralisation reste vérifiée sur nom, prénom, évaluateur, nom de campagne et service injecté côté service. À réécrire par rh-metier et rgpd-securite. | sans objet |
| ANO-EX-05 | Documentation seulement : la matrice des droits ne cite pas `/absences/demandes` et dit « offres rattachées à lui » pour le RH en vue manager sur les candidats alors que le code refuse toujours. À mettre à jour par rgpd-securite (le code n'a pas changé, aucun droit élargi). | sans objet |
| ANO-EX-06 | La phrase « Le salaire et la date de naissance ne sont jamais exportés. » n'est plus affichée sur la fenêtre des **candidats** (le fichier n'en contient pas) ; la mention propre aux candidats (M-EXP-18) reste. Restent inchangées : collaborateurs, demandes d'absence, historique des imports, entretiens. | fenêtre candidats : 0 occurrence de « salaire » |

Tests : `tests/exports-corrections-ano.test.ts` (7). Aucun test existant modifié. Reste à voir à l'œil en ligne : la fenêtre d'export sur téléphone et tablette réels.

## Reste à voir à l'œil en ligne

1. Télécharger réellement un CSV et un Excel depuis les 3 écrans avec 1091, 1002 et 1094 et les ouvrir dans Excel : accents (BOM), colonnes, dates, aucune formule exécutée ; nom du fichier.
2. Le bouton « Exporter » sur la **vraie** page `/absences/demandes` (RH et manager), le Kanban de « Chargé(e) de paie » (1091, 1002 ; absent pour 1094 et 1004), le suivi de campagne (1091) et « Mon équipe › Entretiens » (1002, 1046) ; les chiffres d'écran = lignes du fichier avec de vraies données.
3. 1004 et 1042 : aucun bouton, URL `/absences/demandes` tapée à la main = « Oups, cette page n'est pas pour toi ».
4. Après la migration n° 18 en ligne : `controle-migrations.sql` = « OK » ; faire 6 exports de suite : le 6e est refusé ; lire `journal_exports` dans Supabase (aucun nom).
5. Rendu à l'œil à 390 et 768 px avec le menu et la barre du bas réels (ANO-EX-01, 02).
