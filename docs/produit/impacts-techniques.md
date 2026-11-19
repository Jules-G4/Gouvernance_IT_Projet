# Impacts techniques des demandes de l'équipe (analyse du 18/11/2026)

> Analyse seule : aucun code modifié. Source : `docs/produit/demandes-equipe.md` (section B, 22 demandes). État vérifié dans le code au commit `0c35667`.
> Les heures sont celles d'un seul développeur, tests et correction des tests existants compris, **hors recette de testeur-qa** et hors étapes de spécification (règles, droits, maquette, validation humaine : circuit §7).

## 1. État des lieux technique du dépôt

| Élément | Quantité |
|---|---|
| Pages (fichiers `page.tsx`) | 23, plus `not-found`, `error`, `loading`, 1 route de déconnexion |
| Fichiers d'actions serveur | 8 (collaborateurs, absences, tableau de bord, export, import, corrections, incohérences, connexion) |
| Écrans connectés (hors connexion) | accueil, Moi, Agenda, Absences (5 : mes absences, poser, détail, à valider, mes décisions), Collaborateurs (liste, fiche), Administration (hub, import, rapport d'import, correction, suivi des imports à 3 onglets, détail d'incohérence, historique des incohérences, délégation), page de démo des composants |
| Redirections d'anciennes adresses | 3 (`import/historique`, `incoherences`, `[...reste]`) |
| Composants (`src/components`) | 22 fichiers : coquille (menu, barre du bas, sélecteur de vue), interface (tableau interactif, bouton d'export, onglets...), Jules, absences, tableau de bord, pages |
| Logique métier (`src/lib`) | environ 50 fichiers (absences, import, collaborateurs, export, tableau de bord) |
| Tests | 31 fichiers, environ 650 cas (Vitest, dont base PostgreSQL simulée pour les migrations) |
| Migrations de base | 8 (`supabase/migrations`) |
| Moteur d'export | `src/lib/export/moteur.ts` (192 lignes) + `xlsx.ts` (113 lignes), 6 tableaux exportables |

Constat : la structure est saine (calculs isolés, droits relus côté serveur, tableau commun). Le point sensible pour les demandes de navigation est que **le menu est écrit à trois endroits** (`navigation.ts` pour la barre latérale et la barre du bas, `Coquille.tsx` pour le titre mobile et les astuces de Jules, `libelles.ts`) et que **quatre fichiers de test** vérifient des textes ou des entrées de menu.

## 2. Analyse des 22 demandes

Légende : **Fait** = déjà dans le code ; **En partie** ; **À faire**.

| N° | Demande | État réel | Heures restantes |
|---|---|---|---|
| 1 | Supprimer la phrase « Une vue ne te donne jamais plus de droits... » | **À faire** | 0,5 |
| 2 | Barre latérale réduire / agrandir / replier | **À faire** | 10 |
| 3 | Regrouper Collaborateurs / Import / Suivi | **À faire** (trois propositions en §3) | 6 à 10 selon variante |
| 4 | Agenda en widget d'accueil, sans entrée de menu | **En partie** | 10,5 |
| 5 | Jules : conseils hors barre latérale, roadmap « Poser une question » | **En partie** | 3 (roadmap : 0) |
| 6 | « Commentaire (facultatif) » impossible à refermer | **À faire** (défaut confirmé) | 1 |
| 7 | Message « Elle risque d'être refusée » | **À faire** | 1 |
| 8 | Valideur : Prénom Nom + rôle | **À faire** (arbitrage nécessaire) | 3 |
| 9 | RH référente nommée | **À faire** (même arbitrage que 8) | 2 |
| 10 | Délégations dans « Gestion des absences » | **À faire** | 5 |
| 11 | Le RH pose son congé depuis la vue Collaborateur | **En partie** | 3 |
| 12 | Recherche partielle sans numéro de ligne | **Fait** | 0 |
| 13 | Avertissements corrigeables par le RH | **Fait** | 0 |
| 14 | Supprimer le bloc « dernier rapport » | **Fait** | 0 |
| 15 | Aide au format en tableau | **En partie** (en-têtes différents) | 0,5 |
| 16 | Fusion historiques + incohérences | **Fait** (une page à 3 onglets) | 0 (suite possible : variante du §3) |
| 17 | « Moi » fusionné avec le profil | **Fait** | 0 (option 3) |
| 18 | Recherche globale depuis l'accueil | **Fait** | 0 |
| 19 | Tableaux : masquer, afficher, redimensionner | **Fait** (avec limites) | 0 |
| 20 | Export Excel et CSV | **En partie** (Excel seul) | 7 |
| 21 | Colonne « Valeur en cause » : typographie | **En partie** | 1,5 |
| 22 | Slogan : propositions sur l'accueil | **En partie** (slogan en ligne sur la connexion seulement) | 2 |

### Détail par demande

**1. Phrase sur les vues.** À faire. Le texte est `VUE.aide` dans `src/lib/libelles.ts` (ligne 748), affiché dans `SelecteurVue.tsx` (ligne 100). Impact : un test attend ce texte (`tests/vue-rh-import.test.tsx`, ligne 109), à retirer. Risque : nul. Dépendance : aucune.

**2. Barre latérale.** À faire. Largeur figée par la variable `--jules-largeur-nav` (220 px, 200 px entre 1024 et 1279 px : `theme.css` lignes 61 et 70). Fichiers : `Coquille.tsx`, `coquille.module.css`, `theme.css`, `navigation.ts` (icônes déjà présentes pour chaque entrée), `Icone.tsx`. Travail : (a) réduire la largeur par défaut, 0,5 h ; (b) replier en rail d'icônes avec info-bulles et pastilles conservées, 4 h ; (c) agrandir par poignée à la souris et au clavier, avec mémoire dans le navigateur, 5 h (le même mécanisme existe déjà dans `TableauInteractif.tsx` pour les colonnes : réutilisable). Risques : lisibilité au clavier et lecteur d'écran ; la zone de contenu a une largeur maximale de 1180 px (à revoir) ; la bascule d'état ne doit pas provoquer de « saut » au chargement (état lu après l'affichage). Aucun effet sur mobile (barre du bas). Dépendance : à faire **après** la restructuration du menu (3, 4, 10) pour ne pas refaire deux fois le même fichier.

**3. Regroupement du menu.** À faire. Voir §3 (variantes). Fichiers : `navigation.ts`, `Coquille.tsx`, `administration/page.tsx`, `suivi-imports/*`, `import/*`, `liens.ts`. Risques : anciennes adresses déjà redirigées (3 redirections de D-052) ; tests `vue-rh-import.test.tsx` et `ecrans-collaborateurs.test.tsx` ; compteur d'incohérences à conserver visible.

**4. Agenda en widget d'accueil.** En partie : la page `/agenda` (semaine, 67 lignes) et le service `agenda()` + `periodeAgenda()` existent, ainsi que les droits (le serveur ne renvoie aucun type d'absence pour autrui, « Absent(e) » seulement : bon pour un widget). À faire : composant widget sur l'accueil (`page.tsx`, qui a déjà 3 variantes : manager, RH, collaborateur), navigation semaine précédente / suivante, retrait des deux entrées de menu (`navigation.ts` lignes 36 et 50), de l'astuce et du titre mobile (`Coquille.tsx` lignes 35 et 53), de `NAVIGATION.agenda`. Le lien « voir dans l'agenda » de `AValiderClient.tsx` (ligne 128, `/agenda?semaine=...`) doit pointer vers l'accueil avec la semaine. Il n'existe **aucun export calendrier** (`.ics`) aujourd'hui : la future synchronisation Google Agenda est à documenter comme roadmap, pas à coder. Risques : l'accueil devient plus chargé (même problème de complexité que celui dénoncé) ; sur l'accueil du manager, le tableau de bord contient déjà un bloc « Absents de la semaine » (RG-GTA-114 et suivantes) : le widget fait doublon, d'où une décision de l'équipe (garder un seul des deux) ; tests : `ecrans-absences.test.tsx`, `ecrans-tableau-de-bord.test.tsx`, `absences-services.test.ts` (agenda). Dépendance : 3 (menu), 5 (Jules sur l'accueil).

**5. Jules.** En partie. Les conseils de la barre latérale sont rendus par `JulesSidebarTip` (`Coquille.tsx`, fonction `astucePour`, textes `ASTUCES` de `libelles.ts`). Aucun test ne les vérifie : retrait sans risque de régression. À faire : supprimer `JulesSidebarTip` de la barre, replacer les textes utiles dans les cartes, écrans vides (`JulesState` existe déjà), l'accueil (`JulesHero`) et les confirmations ; conserver la règle actuelle « pas de Jules sur une page pouvant contenir une Maladie » (charte §5.2). La barre latérale gagne de la hauteur (le bloc profil + déconnexion remonte). Roadmap « Poser une question à Jules » : aucun code, à inscrire dans le README et le rapport.

**6. Commentaire non refermable.** Défaut confirmé : dans `FormulairePose.tsx` (lignes 238 à 247), le bouton « Ajouter un commentaire » met `commentaireOuvert` à vrai et il n'existe aucun bouton pour le remettre à faux. Correction : bouton « Masquer le commentaire » (le texte déjà saisi est conservé, ou une confirmation est demandée s'il n'est pas vide : à trancher). Vérifier le même motif dans le formulaire de refus (`ecrans.ts` ligne 218). Risque faible ; ajouter un test d'écran.

**7. Message de refus.** À faire. Phrase côté demandeur : `messages.ts` ligne 63, « Elle risque d'être refusée. » Autres phrases proches : `ecrans.ts` ligne 199 et `messages.ts` lignes 83 et 84 (côté valideur, factuelles : à relire). Reformulation neutre proposée : « Ton solde prévisionnel est insuffisant pour cette demande. Tu peux réduire la période, choisir un autre type ou l'envoyer quand même : elle sera examinée. » Tests : textes vérifiés dans `absences-services.test.ts` / `ecrans-absences.test.tsx` à mettre à jour (à confirmer au moment de la correction).

**8 et 9. Valideur nommé (Prénom Nom + rôle) et RH référente nommée.** À faire, **avec un conflit à arbitrer**. Aujourd'hui `libelleValideur` (`services.ts` ligne 166) nomme le manager (prénom seulement) et, pour le RH, renvoie volontairement « le service RH » **sans nommer la personne** (décision QM-02, `docs/maquettes/absences.md`). La demande inverse cette décision. Le serveur connaît déjà la personne (RH désigné par service, `valideur.ts`, `estDesigne`) : technique simple, 5 h au total (adaptateurs, `services.ts` lignes 254, 348, 419, 570, titres de succès `ecrans.ts` ligne 173, `messages.ts` ligne 69, listes « Mes absences » et « Mes décisions », détail). Libellé du rôle : « Responsable RH », « Manager Commercial » nécessitent le service (donnée disponible) ; question ouverte : quel intitulé exact quand le RH_ADMIN n'a pas de rôle « Responsable » ? Points à faire valider par rgpd-securite et rh-metier : nommer le RH pour une absence **Maladie** ; la personne désignée à un instant donné peut changer (délégation, RG-GTA-80/81 : afficher le nom de la personne réellement affectée, y compris délégataire). Tests concernés : `absences-services.test.ts`, `absences-valideur.test.ts`, `ecrans-absences.test.tsx`.

**10. Délégations dans « Gestion des absences ».** À faire. Aujourd'hui : `/administration/delegation` (page + `DelegationClient.tsx`, 123 lignes), entrée de menu du groupe Administration visible seulement du RH_ADMIN désigné (`navigation.ts`, `extras.delegation`), astuce propre. Déplacement : nouvel onglet dans `OngletsAbsences.tsx`, route `/absences/delegation`, redirection de l'ancienne adresse, retrait de l'entrée et du lien dans `administration/page.tsx`. 5 h. Remarque : la demande liste « Poser un congé, Mes demandes, Solde, Délégations, Vue RH » ; aujourd'hui les onglets sont « Mes absences · À valider · Mes décisions » : s'il s'agit de réorganiser tous les onglets (et créer « Solde » séparé), compter **+4 h** et une maquette d'ux-ui. Le contrôle des droits (RH_ADMIN désigné, vue RH) reste sur le serveur (`services.ts` lignes 1022, 1045, 1074) : à ne pas déplacer. Dépendance : 3 (menu) ; nom de la rubrique « Gestion des absences » à faire valider (le menu s'appelle « Absences »).

**11. Le RH pose son congé depuis la vue Collaborateur.** En partie. Aujourd'hui `/absences/nouvelle` est accessible depuis toutes les vues (bouton « Poser un congé » dans `MesAbsencesClient.tsx` lignes 96 et 117, et sur l'accueil). Pour un RH_ADMIN en vue RH, il faut : masquer les boutons dans cette vue, **refuser côté serveur** la création en vue RH (règle de plafonnement des vues RG-GTA-95 à 99 : aucun « masquer un bouton » seul), message d'orientation « Passe en vue collaborateur pour poser ton congé ». 3 h. Il s'agit d'une règle de gestion nouvelle : à faire écrire par rh-metier (cas du manager en vue manager : peut-il poser ? aujourd'hui oui). Tests : cas RH dans `absences-services.test.ts` à adapter.

**12. Recherche partielle.** Fait : commit `c22697f` (« Recherche des listes sur le début des mots, sans casse ni accents ; retrait de la recherche par numéro de ligne (D-052) »), fonction `src/lib/recherche.ts` (testée : `tests/recherche.test.ts`). « mar » trouve Martin et Martinez ; « 1 » trouve les identifiants commençant par 1. Limite assumée (D-055) : rapport d'import et historique des rejets cherchent sur l'identifiant seulement (pas de données personnelles dans ces écrans).

**13. Avertissements corrigeables.** Fait : commits `7e3205b` et `04fd283` (RG-GTA-88 à 94 et 110 à 113, écrans C-31 à C-38, lien « Corriger » par avertissement dans `AnomaliesClient.tsx`, page `corriger/[anomalieId]`). Réservé au RH_ADMIN en vue RH. Reste à confirmer en recette (non vérifiable dans cette analyse).

**14. Bloc « dernier rapport ».** Fait : commit `b8f6517`.

**15. Aide au format.** En partie : `b8f6517` a livré la question « Tu te demandes comment avoir des données fiables ? » et un tableau (`libelles.ts` ligne 220 et suivantes). Écart : les en-têtes sont « Colonne | Obligatoire ? | Format | Exemple » ; la demande dit « Donnée | Format attendu | Exemple » (3 colonnes). Pour s'y conformer : renommer et fusionner « Obligatoire ? » dans « Format attendu ». 0,5 h, `libelles.ts` seulement, un test d'écran à ajuster.

**16. Fusion des historiques.** Fait : commit `2e4b250` (page unique « Suivi des imports » à onglets, anciennes adresses redirigées). Reste possible : fusion avec l'écran d'import lui-même (voir variantes du §3).

**17. « Moi » = profil.** Fait : commit `86ce9b6` (plus d'entrée « Moi » : le bloc nom + rôle mène à `/moi`). Il reste une page `/moi` (43 lignes). Variante facultative : un petit menu déroulant sur le bloc profil (Mon profil, Se déconnecter) qui supprimerait la page : 3 h, non prioritaire (la page sert aussi de repli sur téléphone).

**18. Recherche globale.** Fait : `BarreRecherche.tsx` sur l'accueil du RH_ADMIN et du manager, serveur qui calcule le périmètre, raccourci « / », mène à la fiche (Profil seulement, D-057).

**19. Tableaux.** Fait : commit `4b8765f` (colonnes redimensionnables, choix des colonnes affichées, filtre par colonne, mémoire dans le navigateur, 7 tableaux : liste des collaborateurs, 4 tableaux d'import, incohérences, rapport). Limites : sous 1024 px le tableau devient des cartes (pas de redimensionnement) ; les tableaux du tableau de bord manager sont des tableaux simples (petits) ; pas de réorganisation des colonnes par glisser-déposer ni de colonnes figées (non demandé explicitement, à confirmer avec l'équipe).

**20. Export Excel et CSV.** En partie. Voir §4.

**21. « Valeur en cause ».** En partie. D-052 point 7 a neutralisé la police (`valeurCode` : « inherit »), mais l'affichage reste incohérent entre trois écrans (`HistoriqueRejetsClient.tsx`, `ListeIncoherencesClient.tsx`, `AnomaliesClient.tsx` : ce dernier utilise une autre mise en forme ; valeurs vides, masquées, très longues). Travail : un composant unique « valeur » (police, retour à la ligne, « (vide) », « valeur masquée ») utilisé partout : 1,5 h, `pages.module.css` + 3 fichiers. Les valeurs sensibles masquées restent masquées (D-074). Si la demande vise le texte de l'en-tête « Valeur en cause » (présent seulement dans l'historique des rejets, `libelles.ts` ligne 467), il faut harmoniser le nom de colonne avec les autres écrans (« Valeur » dans le rapport).

**22. Slogan.** En partie : le slogan est dans `MARQUE.slogan` (`libelles.ts` ligne 16) et affiché sur la page de connexion seulement. Propositions d'intégration sur l'accueil (une à choisir) : (a) titre secondaire du bandeau Jules (`JulesHero`) ; (b) ligne discrète sous la salutation ; (c) pied de page de l'accueil (`PiedDePage`). 2 h pour une variante, la page d'accueil ayant déjà 3 formes (collaborateur / RH / manager). À arbitrer avec le principe « Jules jamais décoratif ».

## 3. Faisabilité des variantes de menu

### 3.1 Trois propositions pour Collaborateurs / Import / Suivi (demande 3)

État actuel (RH_ADMIN) : barre latérale = Accueil, Absences, Agenda, Collaborateurs, puis groupe « Administration » (Import, Suivi des imports avec compteur, Délégation) ; barre du bas = Accueil, Agenda, Congés, Collaborateurs, Admin (hub à 3 liens).

| Variante | Principe | Avantages | Inconvénients | Heures |
|---|---|---|---|---|
| **A. « Collaborateurs » à onglets** | Une seule entrée « Collaborateurs » (RH) avec 3 onglets : Liste · Importer · Suivi (incohérences, imports, rejets) | 1 entrée au lieu de 3, plus de groupe « Administration », barre du bas allégée (retire « Admin ») | Mélange consultation quotidienne et tâche rare ; le manager garde « Mon équipe » (liste seule) : deux menus différents pour une même rubrique ; compteur d'incohérences à remonter sur l'onglet | 8 |
| **B. Import et suivi en une page** | « Collaborateurs » (liste) + une seule entrée « Import et suivi » : page avec bouton d'import en haut et les 3 onglets de suivi dessous | Garde la liste propre ; supprime l'écran Import séparé et le hub Administration ; un seul endroit pour « mon dernier import et ses problèmes » | Le dépôt de fichier et le suivi sur la même page : page plus longue sur mobile ; le rapport d'import (écran détaillé) reste une page | 6 |
| **C. Import dans un tiroir** | « Collaborateurs » contient un bouton « Importer des collaborateurs » qui ouvre un panneau latéral ; le suivi devient un badge « N à traiter » en tête de liste, menant à un tiroir à onglets | Le moins de menus (une entrée seule) ; très proche de Gmail / Notion ; un seul parcours « j'ajoute puis je corrige » | Plus de développement et de risque (le tiroir doit conserver tous les états de l'import : refus, limites de taille, rapport) ; accessibilité d'un tiroir à vérifier ; tests d'import à réécrire en grande partie | 12 (hors rapport de correction qui reste une page) |

Recommandation technique : **B** est le meilleur rapport gain / risque (réutilise les composants existants tels quels, retire 1 entrée de menu et 1 hub, 6 h) ; A est un bon second choix si l'équipe veut un seul mot « Collaborateurs » ; C est séduisante mais coûteuse à trois semaines du gel. Dans tous les cas : le contrôle RH_ADMIN en vue RH reste dans chaque page serveur (la fusion de menu ne change aucun droit), et les adresses `/administration/...` actuelles doivent rediriger.

### 3.2 Barre latérale redimensionnable et repliable
Faisable, sans bibliothèque. Trois états : large (défaut 220 px, ajustable de 180 à 320 px), réduit (rail de 64 px : icônes + info-bulles + pastille), replié. La largeur est mémorisée **dans le navigateur** (comme les colonnes des tableaux, aucune donnée personnelle). Points d'attention : accessibilité clavier de la poignée (modèle déjà codé dans `TableauInteractif`), tablette (13 pouces et tablette : la barre actuelle apparaît dès 1024 px ; en dessous, barre du bas inchangée), le bloc « Moi » et le sélecteur de vue (`SelecteurVue`, variante latérale avec menu déroulant de 260 px minimum) à adapter au mode rail. 10 h.

### 3.3 Widget Agenda sur l'accueil
Faisable avec le code actuel : `agenda()` renvoie déjà des créneaux « Absent(e) » par personne et sans type pour autrui ; le widget n'a besoin que d'une version compacte (5 jours, ou « Aujourd'hui + 4 jours »), de flèches de semaine et d'un lien vers la fiche. Pour la synchronisation Google Agenda : un flux `.ics` personnel est techniquement plausible plus tard mais pose une question RGPD (adresse secrète partageable, contenu hors application) : **roadmap seulement**. 10,5 h au total, dont 1,5 h de retrait de l'entrée et de la page `/agenda` (laissée en redirection vers l'accueil).

### 3.4 Fusion en onglets ou en tiroirs
- **Onglets** : composant `Onglets` déjà utilisé (suivi des imports, absences) ; adresse par `?onglet=` : fiable, accessible, simple à tester. À privilégier.
- **Tiroirs / panneaux latéraux** : aucun composant existant (il existe des fenêtres modales de confirmation) ; à créer (focus, touche Échap, retour arrière du navigateur, mobile en plein écran) : 6 h pour le composant générique + risque d'accessibilité. À réserver à des actions courtes (fiche rapide, corriger un avertissement), pas aux pages d'import.
- Règle conservée : chaque page serveur revérifie le rôle et la vue ; une fusion d'écrans ne doit jamais déplacer un contrôle de droits vers le navigateur.

## 4. Export CSV à côté de l'Excel (demande 20)

État : le moteur (`moteur.ts`) fabrique un fichier **.xlsx** pour 6 tableaux (collaborateurs, absents de la semaine, jours d'absence du mois, avertissements du rapport, historique des rejets, historique des imports). La chaîne est : bouton (`BoutonExport.tsx`) → action serveur (`export/actions.ts`, droits, vue, périmètre, plafond de 5 000 lignes, 5 exports / 10 min, trace dans `journal_exports`) → `construireXlsx` → téléchargement. Les contrôles s'appliquent avant de choisir le format : **le CSV peut réutiliser tout le moteur et seule la dernière étape change**.

À faire :
1. `moteur.ts` : paramètre `format: "xlsx" | "csv"` dans `DemandeExport` ; l'étape 6 appelle un nouveau `construireCsv(feuille)` (nouveau fichier `src/lib/export/csv.ts`, fonction pure, à côté de `xlsx.ts`). Choix proposés : UTF-8 avec marque d'ordre (BOM) et séparateur `;` pour s'ouvrir correctement dans Excel français ; décimale avec virgule (à confirmer) ; dates AAAA-MM-JJ.
2. **Sécurité (RGPD §5.3)** : neutralisation des formules (texte commençant par `=`, `+`, `-`, `@`, tabulation) : la fonction `ressembleFormule` de `xlsx.ts` existe déjà, mais en CSV il n'y a pas d'attribut « apostrophe » : il faut **préfixer le texte d'une apostrophe** (comportement à tester). Mention de confidentialité : pas de feuille « Informations » en CSV, donc une ligne de commentaire ou un nom de fichier explicite (à décider avec rgpd-securite).
3. **Migration de base** : `journal_exports.format` est contraint à `'xlsx'` (`20261120000003_export_excel.sql`, ligne 19) ; une nouvelle migration doit autoriser `'csv'`. Le test `tests/export-sql.test.ts` valide cette migration.
4. `BoutonExport.tsx` : choix « Excel » / « CSV » dans la fenêtre de confirmation (aujourd'hui type MIME Excel fixe) ; la réponse de l'action serveur doit porter le format et le type de contenu ; nom de fichier `.csv`.
5. Couverture de la demande « tous les grands tableaux » : les 6 tableaux sont déjà branchés. Ne sont pas exportables aujourd'hui : l'historique des corrections et la liste des incohérences (réservée au RH_ADMIN, avec données personnelles). Les ajouter = nouveaux tableaux, donc nouvelles règles de droits : hors périmètre de ces 7 h.
6. Tests à ajouter : `tests/export-excel.test.ts` (neutralisation, BOM, séparateur, un cas par tableau), journal `format='csv'`.

Effort : **7 h** (moteur 2,5 h, bouton et action 2 h, migration et journal 1 h, tests 1,5 h). Risques : régression sur l'export Excel (tests existants à relancer), les droits ne changent pas (même source de lignes).

## 5. Dépendances entre demandes

```
Spécification : arbitrage 3 (variante) ──► 3 (menu) ──► 4 (widget Agenda, retire l'entrée Agenda)
                                              │            │
                                              ├──► 10 (Délégations : sort du groupe Administration)
                                              ├──► 2 (barre latérale : en dernier, une fois le nombre d'entrées connu)
                                              └──► 17 (variante menu profil) [option]
5 (Jules hors barre) ──► 2 (la barre n'a plus de bloc de conseil : mise en page plus simple)
5 ──► 22 (le slogan s'ajoute à l'accueil avec le nouvel usage de Jules)
4 ◄──► tableau de bord manager (bloc « absents de la semaine » = doublon à trancher)
8 + 9 (nommer le valideur et la RH) : même arbitrage rgpd / rh-metier (QM-02)
11 (poser un congé en vue collaborateur) ◄── règles de vue RG-GTA-95 à 99 ; liée à 10 (même rubrique « Gestion des absences »)
20 (CSV) : indépendante ; touche la migration `journal_exports`
1, 6, 7, 15, 21 : indépendantes, sans dépendance
```

Fichiers « points chauds » touchés par plusieurs demandes (à regrouper pour éviter les conflits et les doubles tests) : `navigation.ts`, `Coquille.tsx`, `coquille.module.css`, `libelles.ts` (fichier unique de textes, 800+ lignes), `OngletsAbsences.tsx`, `accueil page.tsx`.

## 6. Plan de découpage en lots ordonnés

| Lot | Contenu | Demandes | Heures | Prérequis (circuit) |
|---|---|---|---|---|
| **L0. Corrections rapides** | Phrase sur les vues, commentaire refermable, message de refus neutre, en-têtes du format, valeur en cause, slogan sur l'accueil | 1, 6, 7, 15, 21, 22 | 6,5 | Validation de la formulation (7, 22) ; aucun droit modifié |
| **L1. Export CSV** | Moteur, bouton, migration, tests | 20 | 7 | Décision séparateur / décimale ; avis rgpd-securite sur la mention de confidentialité |
| **L2. Jules hors menus** | Retrait des astuces latérales, réaffectation dans cartes et écrans vides | 5 | 3 | ux-ui : où vont les textes |
| **L3. Gestion des absences** | Délégations déplacées, RH en vue collaborateur, valideur et RH nommés | 10, 11, 8, 9 | 13 (+4 si réorganisation complète des onglets) | rh-metier (11, 8, 9), rgpd-securite (QM-02), ux-ui (nom de la rubrique) : **plusieurs étapes de spécification** |
| **L4. Menu** | Variante retenue (B conseillée) | 3 | 6 | Arbitrage de l'équipe, maquette ux-ui |
| **L5. Widget Agenda** | Widget d'accueil, retrait de l'entrée et de la page | 4 | 10,5 | L4 ; décision sur le doublon avec le tableau de bord manager |
| **L6. Barre latérale** | Réduire, replier, agrandir | 2 | 10 | L2, L4, L5 |
| Facultatif | Menu déroulant du profil | 17 | 3 | Non demandé comme tel |

**Total : 56 heures** (sans le facultatif ; 60 h avec la réorganisation complète des onglets), soit **environ 65 h avec une marge de 15 % pour les régressions** (quatre fichiers de test d'écran concernés : `vue-rh-import`, `ecrans-absences`, `ecrans-collaborateurs`, `ecrans-tableau-de-bord`). La recette de testeur-qa (3 rôles, URL publique, droits) et le déploiement sont en plus (environ 8 à 10 h).

### Ce qui est réaliste

Hypothèse : un seul développeur à environ 20 à 25 h productives par semaine, et la priorité de CLAUDE.md : socle GTA > un module complet > le second module. **Les 65 h de recadrage entrent en concurrence directe avec le module B (offres, Kanban, entretiens, onboarding, PDF), non encore codé et non chiffré ici.**

- **Avant le point de suivi du 15/12/2026** (environ 4 semaines, mais circuit de validation compris) : réaliste = **L0 + L1 + L2** (16,5 h) **+ L4 + L5** (16,5 h) si les arbitrages tombent **avant le 25/11**, soit environ 33 h. **Non réaliste avant le 15/12 : L3** (trois spécifications à repasser par rh-metier, rgpd-securite et ux-ui) et **L6** (le plus coûteux pour le moins de valeur métier). Le 15/12 demande « application en ligne, import et connexion » : ces lots sont un bonus, pas une condition.
- **Avant le gel du 10/01/2027** : tout est faisable en volume (65 h), **mais seulement en retirant du temps au second module**. Proposition : L3 en semaine 5 ou 6, L6 seulement si le module B est stable, sinon à abandonner en documentant (« barre latérale à largeur fixe »). Rappel : la dernière semaine (4 → 10/01) est réservée à la recette complète et au rapport ; toute modification de navigation doit être terminée avant le 5/01 pour être recettée sur l'URL publique.
- **Risque principal** : changer la navigation après la recette partielle déjà faite sur l'import, la liste et les absences oblige à **rejouer** les plans de recette (`docs/recette/`) : prévoir la re-recette des parcours dans les heures de testeur-qa.

## 7. Fonctionnalités déjà codées qui deviendraient inutiles si les écrans sont fusionnés

| Élément codé | Devient inutile si... | Remarque |
|---|---|---|
| Page `/administration` (hub de liens, 53 lignes) et entrée « Admin » de la barre du bas | variante A, B ou C du menu ; délégation déplacée | À supprimer ou rediriger ; la pastille du compteur passe sur la nouvelle entrée |
| Entrée « Import des collaborateurs » et « Suivi des imports » en menu séparé (`navigation.ts`) | variante A ou B | Les pages restent, ce sont les entrées qui disparaissent |
| 3 redirections d'anciennes adresses (`import/historique`, `incoherences`, `[...reste]`) | déjà anciennes ; à compléter par de nouvelles redirections | Garder pour les liens enregistrés |
| Page `/agenda` (67 lignes), entrées « Agenda » ×2, titre mobile, astuce, `NAVIGATION.agenda`, lien « voir dans l'agenda » de l'écran « À valider » | widget d'accueil retenu | La navigation de semaine doit être reprise dans le widget, sinon on perd la fonction |
| Page `/administration/delegation`, son entrée de menu, son astuce | délégations dans la gestion des absences | Le composant `DelegationClient.tsx` est réutilisé, pas jeté |
| Composant `JulesSidebarTip`, fonction `astucePour`, 5 textes `ASTUCES` (partiellement réaffectables) | demande 5 | Environ 40 lignes ; les textes servent aux cartes |
| Page `/moi` | variante « menu déroulant du profil » (facultative) | Ne pas supprimer sans repli mobile |
| Le bloc d'« Absents de la semaine » du tableau de bord manager | le widget Agenda couvre le même besoin sur l'accueil | Un des deux seulement : décision de l'équipe |
| Onglets propres du suivi des imports (3 onglets, 3 composants `Panneau*`) | seulement si C (tiroir) | Inutile dans A et B : conservés |
| Compteur d'incohérences dans la barre latérale + bandeau d'accueil du RH | si un badge unique en tête de liste les remplace | À arbitrer ; ne pas perdre l'alerte (exigence de recette E-02) |

## 8. Arbitrages nécessitant l'équipe (liés à cette analyse)

1. Variante de menu (A, B ou C) : **B recommandée**.
2. Widget Agenda : garder aussi « Absents de la semaine » du tableau de bord manager, ou en supprimer un des deux ?
3. Nommer la personne RH (8, 9) : lève la décision QM-02 ; cas de la Maladie ; intitulé exact du rôle (« Responsable RH »).
4. Poser un congé (11) : seulement en vue collaborateur pour le RH ; que fait le manager en vue manager ?
5. Nom de la rubrique « Gestion des absences » et réorganisation des onglets (Solde séparé ? + 4 h).
6. CSV : séparateur `;` + BOM, virgule décimale ; mention de confidentialité en CSV.
7. Barre latérale redimensionnable (10 h) : maintenir, ou se limiter à replier (4 h + 0,5 h pour la réduction) ?
8. Priorité entre ces 65 h et le module B / C (alerte planning, CLAUDE.md §9).
9. Slogan : variante d'intégration sur l'accueil (a, b ou c du point 22).

Questions de vérification restant à jouer en recette (non vérifiables ici) : fonctionnement réel de la correction des avertissements (13) sur l'URL publique ; recherche partielle sur les 98 collaborateurs en ligne (12).
