# PV de recette locale : People Insights (« Aide à la lecture ») et corrections ANO-EX-01 à 06 des exports

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, dépôt au commit `a7f02dc` (le HEAD `dac8502` n'ajoute que de la documentation du vivier). **Aucune URL publique** : recette locale seulement (D-107, D-108).
- **Référence** : `docs/regles/people-insights.md` (RG-PIN-01 à 15 amendées), `docs/maquettes/people-insights.md`, `docs/rgpd/people-insights.md` (CT-PIN-01 à 24, bloquants 02, 03, 04, 06, 07, 08, 09, 10, 13, 14, 20), `docs/recette/pv-exports-tableaux.md` (ANO-EX-01 à 06).
- **Méthode** : lint, tests et build du dépôt ; script vitest à moi (10 cas, hors dépôt) qui appelle les **vrais services** `lireIndicateur` et `lireCarte` avec le fichier fictif, attendus **recomptés par mon propre code** à partir de `docs/donnees/collaborateurs.csv` (2e e-mail en double rejeté, mes jours ouvrés) ; copie hors dépôt du commit (proxy retiré, actions serveur remplacées par des bouchons, pages d'exemple `/demo-pin` et `/demo-export`, vrais composants et vraies feuilles de style) rendue dans Chromium. **Rien modifié hors de `docs/recette/`.** Mes scripts sont dans le dossier temporaire de session, pas dans `docs/recette/scripts/` (consigne : un seul fichier de PV) : à me dire si l'équipe veut les versionner.

## Verdict : **Recette locale OK, avec réserves. Pas de « Recette OK » déclarable** (rien testé en ligne ; CT-PIN-07, 08, 20 non rejouables ici, voir section 7).

0 anomalie bloquante, 0 majeure, 2 mineures. C'est l'équipe qui déclare la fonctionnalité terminée.

## 1. Lint, tests, build

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | **120 fichiers, 2004 tests passés**, 0 échec |
| `npm run build` | OK (toutes les routes générées) |
| Mon script | 10 cas passés (après correction de 3 erreurs de **mon** script : vue « absente » mal simulée, 14 appels sur une même session au lieu de sessions distinctes, expression régulière trop large sur « nombre ») |

## 2. Droits (RH_ADMIN en vue RH seul)

Jeu : fichier fictif au 15/12/2026. Comptes : 1091 RH_ADMIN ; 1094 MANAGER (DIR) ; 1002 MANAGER (RH, ma « manager hors ligne » de 1094) ; 1001 COLLABORATEUR.

| Cas | Résultat |
|---|---|
| 1091 en vue RH, 3 indicateurs | `statut: ok` ×3, **aucune trace** au journal (CT-PIN-01, 18) |
| Manager 1094, manager 1002, collaborateur 1001, 1091 en vue manager, en vue collaborateur, vue absente (`null`), vue inventée (`admin`), vue `rh` forgée par 1094 et par 1001 : 9 profils × 3 indicateurs, avec en plus un profil `RH_ADMIN`, une vue `rh`, l'id 1091 et une date envoyés comme arguments | **27 réponses strictement identiques** `{"statut":"refuse"}` (comparaison de chaîne), **0 lecture de donnée** (le dépôt n'est jamais interrogé), 27 traces `auteur / bloc / code="droit"` sans autre champ (CT-PIN-02, 03, 04, 05, 06) |
| Appel direct (`lireIndicateur` = ce que l'action serveur appelle) | même résultat ; l'action ne transmet que le nom de l'indicateur (lecture du code) |
| 1091 avec `date` 2025-01-01, `service`, `type`, `id`, `2020-02-30` | réponse **égale** à l'appel sans paramètre, journal vide (CT-PIN-12) |
| Indicateurs exclus ou inconnus : `export`, `salaire`, `9-box`, `rotation-par-service`, `<img src=x onerror=alert(1)>`, `' OR 1=1 --`, `__proto__`, vide, nombre, `null`, `undefined`, objet, tableau | refus neutre ×13 ; trace `bloc: inconnu`, code `exclue` ou `inconnue` ; **aucun texte reçu dans le journal** (CT-PIN-17, 21) |
| Débit : 12 appels d'une session | 10 `ok`, 2 `limite`, **1 seule trace** « debit » ; 10 appels du bloc puis 21 lectures de la carte « Effectifs » : 20 `ok`, la 21e `limite` ; 28 lectures de cartes puis les 3 indicateurs : `ok, ok, limite` (**compteur commun**, CT-PIN-19) |
| Un manager qui martèle | jamais `limite`, toujours le même refus (aucune fuite de l'existence du compteur) |

Lecture du code (non exécutable ici) : `src/lib/tableau-de-bord-rh/adaptateurs.ts` relit rôle, statut actif et vue côté serveur à chaque appel ; anonyme ou inactif renvoie `session` (message d'écran identique), non connecté renvoyé à la connexion (CT-PIN-05) ; `next.config.ts` pose `Cache-Control: no-store` partout (CT-PIN-20, à confirmer en ligne).

## 3. Calculs recomptés indépendamment

**Recomptage depuis le CSV (mon code, 98 lignes importées, 1038 et 1100 rejetées pour e-mail en double)** : 73 actifs au 15/12/2026, dont 7 freelances, donc **66** ; somme 8 293 mois, moyenne 125,7 mois = **10,5 ans** ; tranches **15 / 20 / 16 / 15** ; services IT 12, LOG 11, VENTES 13, autres 30 (RH 7, MKT 7, COMPTA 6, DIR 5, ACHAT 3, JUR 2) ; rotation : E0 = 67, E1 = 66, 0 entrée, 1 sortie (1081). **Identique** à la réponse de l'application et aux critères.

| Cas | Attendu (mon calcul, 11 jours ouvrés au 15/12) | Obtenu |
|---|---|---|
| Ancienneté | 66 ; 10,5 ; 15 / 20 / 16 / 15 | identique |
| Absentéisme sans absence | 4 lignes IT, LOG, VENTES, Autres à 0,0 | identique ; clés `statut, lignes` ; chaque ligne `libelle, valeur, regroupe` ; ni DIR, MKT, COMPTA, ACHAT, JUR, RH ; **aucun** des nombres 12, 11, 13, 30, 66 ; ni type ni « Maladie » (CT-PIN-09, 10) |
| Absences injectées : IT 3 j (mer-ven), LOG 2 j (Maladie), VENTES 4 j, RH 2 j (Maladie, dans « Autres »), **plus** un week-end IT (0 j) et une demande « En attente » VENTES (non comptée) | IT 3 ÷ 132 = **2,3** ; LOG 2 ÷ 121 = **1,7** ; VENTES 4 ÷ 143 = **2,8** ; Autres 2 ÷ 330 = **0,6** | **identique** ; carte « Absences » **1,5 %** |
| Rotation, fichier remis | « Moins de 5 sorties », 0 entrée, **pas de taux, pas d'effectif moyen** ; ni 1,5 ni 66,5 ni 67 ni 66 dans la réponse | identique : `sorties: moins_de_5`, `detail: masque` |
| 5 sorties (4 fins de contrat au 30/06/2026 + 1081) | E0 67, E1 62, moyen 64,5, 5 ÷ 64,5 = **7,8 %** | identique |
| 4 sorties | masqué, ni taux, ni moyen, ni nombre | identique |
| La réponse ne contient ni effectif, ni numérateur, ni dénominateur, ni type d'absence | | **Confirmé** sur les 3 réponses (recherche de `effectif`, `jours`, `id`, `nom`, `salaire`, `solde`, `maladie`, `@`, 1004, 1081, mots de RG-PIN-11) ; seul `effectifMoyen` existe, et seulement quand la rotation est affichable |

### Jugement sur l'écart du développeur (effectif moyen et taux masqués aussi quand 1 à 4 **entrées** sont masquées)

**Écart justifié, à conserver ; c'est le texte des règles qui est en retard** (ANO-PIN-01). Raisonnement : l'écran affiche déjà la population (E1 = 66, « N personnes prises en compte ») ; l'effectif moyen vaut (E0 + E1) ÷ 2, donc E0 = 2 × moyen − E1, et entrées = E1 − E0 + sorties. Afficher l'effectif moyen avec 1 à 4 entrées masquées permettrait de **retrouver le nombre exact d'entrées** (et, avec un taux visible, le nombre de sorties masquées : sorties = taux × moyen). Cela annulerait NC-PIN-01. Rejoué : 5 sorties + 1 entrée (embauche du 02/02/2026) donne `entrees: moins_de_5`, `detail: masque` ; 5 entrées + 5 sorties donne le détail affiché (moyen 62, 8,1 %). Coût : un cas de démonstration de moins (5 sorties et 1 à 4 entrées n'affiche plus 7,8 %), sans effet sur le scénario du 15/12 (0 entrée).

## 4. Rendu Chromium 390 / 768 / 1280 px (page d'exemple, 8 états × 3 largeurs)

| Point | Mesure |
|---|---|
| Bloc **fermé** | 0 px de débordement ; bouton de bascule 44 px de haut (324, 694, 1118 px de large) ; `aria-expanded=false` ; **phrase « Aide à la lecture, pas une décision. Ces chiffres décrivent des groupes, jamais une personne. » visible** ; aucun titre d'indicateur ni aucune valeur affichée |
| Bloc **ouvert** | 1 colonne à 390, 2 à 768 (rotation pleine largeur), 3 à 1280 ; 0 débordement dans les 24 cas (normal, absences, attente, erreur, limite, vide, petit effectif, « Non applicable ») |
| Vrai composant (action bouchonnée) | **0 appel avant ouverture, 3 appels à l'ouverture** (corps : `["anciennete"]`, `["absenteisme"]`, `["rotation"]`, rien d'autre) ; refermer et rouvrir : toujours 3 ; **rechargement : le bloc se referme** ; sortie masquée lue, pas de taux (390, 768, 1280) |
| Infobulles au clavier (1280) | Tab : bascule, puis 3 boutons « Définition : … » de 44 px, contour 2 px ; Entrée ouvre, Échap ferme, Espace rouvre ; `aria-expanded` à jour |
| Cibles 44 px | **0 cible sous 44 px** (largeur et hauteur) dans tous les états, aux 3 largeurs |
| Couleurs et mots | aucune couleur à teinte rouge ou orange saturée sur le bloc ; aucun mot de RG-PIN-11, aucune flèche (CT-PIN-22) ; barre « Autres » **hachurée** (pas seulement une couleur) ; état erreur : `role=alert` + bouton « Réessayer » |
| Fenêtre d'export (ANO-EX-01, 02) | **390 px** : plein écran 390 × 844, « Excel » et « CSV » 44 px, « Annuler » et « Exporter » 342 × 44 ; **768 px** : fenêtre **centrée 560 × 464** (plus plein écran), libellés 44 px, boutons 512 × 44 ; **1280 px** : 560 × 388, libellés 24 px (souris, inchangé) ; 0 débordement ; bouton « Exporter » de la page 117 × 44 aux 3 largeurs |

Remarques : la bulle de Jules est saumon (charte, pas une alerte) ; le « 3 » et le logo « N » visibles sur la capture sont des artefacts de ma page d'exemple.

Captures (4) : `docs/recette/preuves/people-insights-retest-normal-1280.png`, `people-insights-retest-absences-768.png`, `people-insights-retest-erreur-390.png`, `people-insights-retest-export-768.png`.

## 5. Non-régression

- **Aucun test supprimé ni affaibli** : diff `34fa5bd..a7f02dc` sur `tests/` = 0 ligne retirée hors 2 lignes remplacées : (a) `refus-journal.test.ts`, un `import` complété ; (b) `tableau-de-bord-rh-integration.test.tsx`, `<section ` passé de **7 à 8**. **Justifié** : le bloc dépliable « Aide à la lecture » ajoute exactement une `<section>` (bloc + 6 cartes + bloc People Insights) ; le test a même été **renforcé** par un compte de `data-carte` = 6.
- **Aucune migration** (`supabase/` et `src/proxy.ts` inchangés) ; la trace réutilise `tentatives_refusees` (colonne texte libre) et `consommer_debit`.
- **Aucun droit élargi** : seuls fichiers existants touchés : `BlocTableauRh.tsx` (ajout du bloc), `adaptateurs.ts` (contexte), `services.ts` du tableau de bord (extraction `demiJoursParPersonne`, carte « Absences » inchangée : 1,5 % confirmé), `refus.ts` (ajout), `KanbanClient.tsx`, `BoutonExport.tsx`, `ui.module.css`.
- **6 exports + 3 nouveaux exports inchangés** : leurs 9 fichiers de tests passent dans les 2004 ; seul le libellé de la fenêtre des candidats change (ANO-EX-06, 0 occurrence de « salaire »).

## 6. Anomalies (0 bloquante, 0 majeure, 2 mineures)

| N° | Gravité | Anomalie | Statut |
|---|---|---|---|
| ANO-PIN-01 | Mineure | **Règles en retard sur le code** : RG-PIN-08 point 8 et RG-PIN-09 point 1 disent que l'effectif moyen et le taux sont masqués seulement quand les **sorties** sont de 1 à 4 ; le code les masque aussi quand les **entrées** sont de 1 à 4 (justifié, section 3). Attendu : texte aligné (rh-metier) et critère « 5 sorties + 1 entrée = masqué » ajouté. | Ouverte (documentaire, code juste) |
| ANO-PIN-02 | Mineure | **Critères de démonstration à compléter** : RG-PIN-15 et la maquette ne donnent aucun cas d'entrées de 1 à 4 ; CT-PIN-11, 16 et 23 sont couverts par les tests du développeur mais **pas rejoués par moi** (voir section 7). | Ouverte (à traiter avant la recette en ligne) |

## 7. Reste à voir (non rejoué ici) et à l'œil en ligne

1. **CT-PIN-07 et 08** (bloquants) : copie dont 1091 devient MANAGER ou inactive avec session ouverte ; 1094 lit en direct, avec la clé publique, toute table ou fonction du bloc (RLS) : exige la base Supabase réelle. Le code relit rôle et statut à chaque appel (lu, pas exécuté).
2. **CT-PIN-20** (bloquant) : 1091 consulte, se déconnecte, 1094 se connecte sur le même navigateur, bouton « Retour » : aucune donnée ; `Cache-Control: no-store` vu dans `next.config.ts`, à constater dans les en-têtes de la vraie réponse.
3. Lire les traces `pin:{indicateur}:{code}` dans Supabase après 1094 et 1001 en appel direct (aucune valeur) ; une seule trace « debit » par minute ; contrôler en ligne que `consommer_debit` accepte la clé `pin:`.
4. CT-PIN-11 (ACHAT fusionné), CT-PIN-16 (tranche de 4 fusionnée), CT-PIN-23 (panne d'un indicateur, journaux Vercel et Supabase), CT-PIN-24 (coupure du tableau de bord RH du 19/12) : non rejoués par moi.
5. Le bloc sur le **vrai** tableau de bord RH avec 1091, puis en vue manager et en vue collaborateur (le bloc disparaît ou l'appel est refusé), 1094 et 1004 (page de tableau de bord RH refusée) ; chiffres du 15/12/2026 avec les vraies données (66, 10,5 ans, 15/20/16/15, 0,0 sur 4 lignes, « Moins de 5 sorties »).
6. Rendu à l'œil sur téléphone et tablette réels avec le menu et la barre du bas, et la fenêtre d'export (ANO-EX-01, 02).
7. À confirmer par l'équipe : D-108 est « par défaut, à confirmer » (seuils de 10 et « moins de 5 », démonstration sur IT, LOG, VENTES).
