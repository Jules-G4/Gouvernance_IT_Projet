# Audit UX global du SIRH « Jules » — avant tout nouveau code

> Rédigé par le Product Owner le 18/11/2026. Source : le code de `src/app/**/page.tsx`, `src/components/coquille/`, `src/components/jules/`, les maquettes validées (`docs/maquettes/`), `docs/produit/demandes-equipe.md` et les décisions D-041 à D-075.
> **Rien n'est décidé ici : je propose, l'équipe tranche** (liste des arbitrages en partie 11). Aucun code n'est modifié.
> Les décomptes de clics sont des **estimations de parcours** (un clic = un clic ou un appui, saisie au clavier non comptée) ; elles seront vérifiées par testeur-qa sur l'URL publique.

---

## 0. L'essentiel en 10 lignes

| Mesure | Avant (feuille de route actuelle) | Après (recommandé) | Écart |
|---|---|---|---|
| Écrans à adresse propre (pages plein écran), socle déjà codé | 20 | 13 | **−35 %** |
| Écrans à adresse propre, modules B et C à venir | 14 | 9 | **−36 %** |
| **Total des écrans à adresse propre (déjà codés + prévus)** | **34** | **22** | **−35 %** |
| Même total si l'équipe écarte les 3 fusions marquées ◇ | 34 | 25 | −26 % (reste dans la cible −20/−30 %) |
| Entrées du menu latéral, RH_ADMIN (module B et C compris) | 8 à 9 | 6 | −25 à −33 % |
| Clics des 5 parcours clés (poser un congé, valider, chercher, corriger un avertissement, exporter) | 20 | 14 | **−30 %** |
| Bulles de Jules dans la barre latérale | sur toutes les pages | 0 | retrait total |

**Attention à la lecture** : une fusion « page → panneau latéral » supprime une adresse et un aller-retour, mais le panneau reste une surface à construire et à tester. Le gain est surtout un gain de **clics et de repères** pour l'utilisateur, pas une division par deux du travail de développement.

---

## 1. Inventaire réel de l'application aujourd'hui

### 1.1 Les 23 fichiers `page.tsx`

| # | Adresse | Écran | Rôles | Nature |
|---|---|---|---|---|
| 1 | `/connexion` | Connexion | Tous | Écran |
| 2 | `/` | Accueil (3 variantes : collaborateur, manager, RH_ADMIN ; tableau de bord manager TB-01) | Tous | Écran |
| 3 | `/absences` | Mes absences (soldes, demandes, historique) A-03 | Tous | Écran |
| 4 | `/absences/nouvelle` | Poser un congé A-02 | Tous | Écran |
| 5 | `/absences/demande/[id]` | Détail d'une de mes demandes A-04 | Tous | Écran |
| 6 | `/absences/a-valider` | Demandes à valider A-07 | MANAGER, RH_ADMIN | Écran |
| 7 | `/absences/mes-decisions` | Mes décisions A-11 | MANAGER, RH_ADMIN | Écran |
| 8 | `/agenda` | Agenda de la semaine A-09 | Tous (contenu selon rôle) | Écran |
| 9 | `/collaborateurs` | Liste (tableau / cartes) R-13, R-14 | MANAGER, RH_ADMIN | Écran |
| 10 | `/collaborateurs/[id]` | Fiche collaborateur R-15, R-16 | Selon périmètre | Écran |
| 11 | `/moi` | Moi : identité + déconnexion | Tous | Écran |
| 12 | `/administration` | Hub « Admin » (3 liens) | RH_ADMIN | Écran (surtout mobile) |
| 13 | `/administration/import` | Import : dépôt du fichier E-03 à E-05 | RH_ADMIN | Écran |
| 14 | `/administration/import/rapports/[id]` | Rapport d'import E-06, C-31 | RH_ADMIN | Écran |
| 15 | `/administration/import/rapports/[id]/corriger/[anomalieId]` | Corriger un avertissement C-33 | RH_ADMIN | Écran |
| 16 | `/administration/suivi-imports` | Suivi des imports : **3 onglets** (À traiter, Historique des imports, Historique des rejets) E-07, E-10, E-11 | RH_ADMIN | 1 page, **3 vues** |
| 17 | `/administration/incoherences/[id]` | Détail d'une ligne en incohérence E-08 | RH_ADMIN | Écran |
| 18 | `/administration/delegation` | Délégation (absences) A-13 | RH_ADMIN désigné | Écran |
| 19 | `/administration/incoherences` | Redirige vers l'onglet « À traiter » | — | Technique |
| 20 | `/administration/incoherences/historique` | Redirige vers l'onglet « Rejets » | — | Technique |
| 21 | `/administration/import/historique` | Redirige vers l'onglet « Imports » | — | Technique |
| 22 | `/administration/[...reste]` | Attrape-tout (accès refusé / introuvable) | — | Technique |
| 23 | `/dev/composants` | Catalogue de composants | Équipe | Technique (développement) |

**Décompte** : 23 fichiers − 5 techniques (lignes 19 à 23) = **18 pages d'écran**. En comptant les 3 onglets du suivi comme 3 vues : **20 vues** (c'est la base du tableau de la partie 0). S'y ajoutent les pages transversales (introuvable, erreur, chargement, accès refusé) et des fenêtres (confirmation d'import, valider ou rejeter une ligne, refuser une demande, sélecteur de vue).

### 1.2 Navigation actuelle (`navigation.ts`, `Coquille.tsx`)

| Rôle | Barre latérale (ordinateur) | Barre du bas (téléphone, < 1024 px) |
|---|---|---|
| COLLABORATEUR | Accueil · Absences et congés · Agenda (**3**) | Accueil · Agenda · Congés (**3**) |
| MANAGER | Accueil · Absences et congés · Agenda · Équipe (**4**) | Accueil · Agenda · Congés · Équipe (**4**) |
| RH_ADMIN | Accueil · Absences et congés · Agenda · Collaborateurs · groupe « Administration » : Import des collaborateurs · Suivi des imports (pastille) · (Délégation si désigné) (**6 à 7**) | Accueil · Agenda · Congés · Collaborateurs · Admin (pastille) (**5**) ; « Admin » ouvre le hub qui renvoie vers 2 ou 3 liens |

Autres éléments de la coque :
- **Bloc nom + rôle** en bas de la barre latérale, qui mène à `/moi` ; bouton « Se déconnecter » dupliqué dans `/moi` (2 endroits, 1 seule fonction).
- **Sélecteur de vue** (si au moins 2 vues) en haut de la barre latérale et au-dessus de la barre du bas (C-39, C-40).
- **Bulle de Jules dans la barre latérale** (`JulesSidebarTip`) : affichée sur presque toutes les pages, avec une fonction `astucePour()` de 12 règles pour décider laquelle (et où la masquer, pour les pages sensibles : Maladie, détail d'incohérence).
- **Avatar de Jules** de 48 px dans l'en-tête mobile (à côté du logo « jules. »).
- Sur mobile, l'en-tête affiche « Retour » + titre pour les pages profondes (`enTetePour()`).
- Entrée « Agenda » présente dans **les deux** barres alors que la demande de l'équipe (B-4) est de ne plus en avoir.

### 1.3 Jules aujourd'hui (`src/components/jules/Jules.tsx` : 5 composants)

| Composant | Rôle | Où il est utilisé aujourd'hui |
|---|---|---|
| `JulesAvatar` | Pastille de visage | En-tête mobile ; formulaire de pose de congé ; toast de démonstration |
| `JulesHero` | Grand bandeau de bienvenue | Accueil (collaborateur, manager) |
| `JulesState` | État vide, chargement, succès, erreur | Accueil, accès refusé, introuvable, erreur, chargement, import, listes vides des 3 historiques, liste des incohérences, formulaire de congé, « À valider » |
| `JulesTipCard` | Carte de suggestion | Catalogue seulement (pas encore en usage réel) |
| `JulesSidebarTip` | **Conseil dans la barre latérale** | Coque (toutes les pages sauf exceptions) → **à retirer (demande A)** |

26 usages de composants Jules hors catalogue de développement.

### 1.4 Écrans prévus par les maquettes validées mais pas encore codés

| Famille | Contenu | Écrans à adresse propre | Fenêtres / panneaux | Remarque |
|---|---|---|---|---|
| **RB-01 à RB-18** (module B, `module-b-recrutement.md`) | Offres, Kanban, fiche candidat, entretiens, onboarding, création du collaborateur, statistiques, PDF | **8** : RB-02 liste des offres, RB-03 offres ouvertes (lecture seule), RB-04 formulaire d'offre, RB-05/06 Kanban (une page, deux dispositions), RB-12 calendrier des entretiens, RB-14 fiche d'onboarding, RB-15 « Créer le collaborateur », RB-16 statistiques | **6** : RB-07 menu Déplacer, RB-08 refus, RB-09 saisir un candidat, RB-10 fiche candidat (panneau), RB-11 planifier un entretien, RB-13 « Intégré » | RB-01 (alertes) vit sur l'accueil ; RB-17 est un PDF ; RB-18 regroupe des états |
| **C-xx** (module C) | **Aucune maquette validée à ce jour** (les « C-01 à C-20 » et « C-31 à C-44 » existants sont des composants et des corrections, pas le module C ; seul R-04 « Entretien annuel » existe dans la charte) | **6 estimés par le PO** : campagnes, formulaire d'entretien, signature, objectifs, historique, 9-box | à définir | Estimation à confirmer avec rh-metier ; le CDC §8 sert de référence |
| **TB-01 à TB-13** (tableau de bord manager) | Blocs de l'accueil manager (alertes, demandes, effectif, absents, jours d'absence, solde moyen, export, états) | 0 de plus : c'est l'accueil | Blocs | Composant déjà présent dans le code ; recette à confirmer |
| **A-01 à A-16** (absences) | Presque tous codés (pages 3 à 8, 18) ; **A-16 bouton « Ajouter à mon agenda » (.ics) pas encore codé** (D-048) ; A-10, A-12, A-14 (blocs dans la fiche, prise en compte Maladie, annulation avec motif) : à confirmer par la recette | 0 | Boutons, fenêtres | |
| **R-xx** | R-11 à R-19 (recherche, liste, fiche) codés ; R-01 à R-10 = écrans de la charte (connexion, accueil, rappels, entretien annuel, recrutement, import, collaborateurs, congé mobile, accès refusé, états) | 0 | — | |

### 1.5 Les parcours

| Famille | Parcours | Nombre |
|---|---|---|
| **Socle déjà codé** | Se connecter · Voir mon accueil · Poser un congé · Suivre mes demandes et mes soldes · Valider ou refuser une demande · Relire mes décisions · Voir l'agenda · Chercher un collaborateur · Ouvrir une fiche · Importer un CSV · Lire le rapport · Traiter une incohérence (valider/rejeter) · Corriger un avertissement · Consulter les historiques · Exporter un tableau · Déléguer les validations · Changer de vue · Me déconnecter | **18** |
| **Module B à venir** | Créer et publier une offre · Suivre le Kanban · Saisir un candidat · Planifier un entretien · Voir le calendrier · Marquer « Intégré » · Suivre l'onboarding + PDF · Créer le collaborateur · Lire les statistiques | **9** |
| **Module C à venir (estimation)** | Lancer une campagne · Remplir l'entretien · Signer · Suivre les objectifs · Voir l'historique · Lire la 9-box | **6** |
| **Total** | | **33** |

---

## 2. Audit : redondances, clics inutiles, fusions

### 2.1 Les constats

| # | Constat | Gravité | Piste |
|---|---|---|---|
| a | **Quatre endroits pour l'import** : menu « Import », menu « Suivi des imports » (3 onglets), rapport, hub « Admin » sur mobile. Un RH cherche « où est mon dernier import ? » sans savoir lequel ouvrir. | Haute | Regrouper (partie 4) |
| b | **Hub « Admin » (mobile)** : une page qui ne contient que 2 ou 3 liens = un clic de plus à chaque fois. | Haute | Supprimer ; menu direct |
| c | **« Agenda » dans le menu** (2 barres) alors que c'est une consultation de la semaine, pas un travail. | Haute | Widget d'accueil (partie 5) |
| d | **« Moi »** : une page entière pour un nom, un identifiant, un rôle et un bouton de déconnexion, et le bouton de déconnexion existe déjà dans la barre latérale. | Moyenne | Menu du profil (popover) |
| e | **Corriger un avertissement = page dédiée** : on quitte le rapport, on y revient (2 chargements). | Haute | Panneau latéral |
| f | **Détail d'une de mes demandes** : une page pour lire 6 lignes. | Moyenne | Panneau latéral |
| g | **« Mes décisions »** : 3ᵉ onglet qui est l'historique de « À valider ». | Moyenne | Filtre « À traiter / Traitées » ◇ |
| h | **Délégation** rangée dans l'administration alors qu'elle concerne les absences (demande B-10). | Moyenne | Onglet de « Absences » |
| i | **Bulle de Jules dans la barre latérale** : occupe de la place sur chaque page, 12 règles de masquage à maintenir (erreur de confidentialité possible). | Haute | Retrait (partie 6) |
| j | **Bouton « Se déconnecter » en deux endroits.** | Basse | Un seul, dans le menu du profil |
| k | **Bloc « dernier rapport »** redondant avec l'historique (demande B-14). | Basse | Supprimer |
| l | **Module B prévu avec 8 pages dont « offres » et « offres ouvertes »** (même liste, deux filtres) et un formulaire d'offre en page. | Haute | Fusionner avant de coder |
| m | **Statistiques et calendrier des entretiens** en pages séparées alors que ce sont des vues du même module. | Moyenne | Onglets du module Recrutement |
| n | **Module C : 6 écrans estimés** alors que objectifs et historique relèvent d'une fiche collaborateur. | Moyenne | Onglet de la fiche |
| o | **Export** : avertissement de confidentialité à chaque export (clic de confirmation), puis format. | Moyenne | Menu « Exporter ▾ » |

### 2.2 Fusions proposées et calcul avant / après

| Écran actuel ou prévu | Devient | Écran supprimé (adresse) | Surface créée | Risque |
|---|---|---|---|---|
| `/agenda` | Widget Agenda de l'accueil + panneau « Semaine » | −1 | Panneau | Le calendrier des entretiens exigé par le CDC §7.4 doit rester atteignable : voir partie 5 |
| `/moi` ◇ | Menu du profil (popover bureau, feuille du bas mobile) | −1 | Menu | Se déconnecter doit rester à 2 clics sur mobile (rgpd §14) |
| `/administration` (hub) | Supprimé (menu direct) | −1 | — | Aucun |
| `/absences/mes-decisions` ◇ | Segment « Traitées » dans « À valider » | −1 | — | Les décisions de Maladie restent réservées au RH désigné |
| `/absences/demande/[id]` | Panneau latéral (page sur mobile) | −1 | Panneau | Lien partageable à conserver |
| `/administration/import/rapports/[id]/corriger/[anomalieId]` | Panneau latéral depuis le rapport | −1 | Panneau | Données sensibles masquées (D-074) |
| `/administration/import` + 3 vues du suivi | **Une page « Imports »** à 3 onglets : Importer · À traiter (n) · Historique (imports et rejets en une liste filtrable, demande B-16) | −1 (4 vues → 3) | — | Voir M3 (partie 4) |
| `/administration/delegation` | Onglet de « Absences » (visible du RH désigné) | 0 (reste 1 vue) | — | Sort du groupe Administration |
| `/administration/incoherences/[id]` | **Conservé** (données sensibles, page sans Jules, droit propre) | 0 | — | — |
| Module B : RB-02 + RB-03 ◇ | Une seule liste d'offres, filtre « Ouvertes » pour la lecture seule | −1 | — | QMB-01 à retrancher |
| Module B : RB-04 | Panneau « Nouvelle offre » | −1 | Panneau | Formulaire long : plein écran sur mobile |
| Module B : RB-12 et RB-16 | Onglets « Entretiens » et « Statistiques » dans la page Recrutement (comptés chacun comme une vue, donc 0 de gain de décompte, mais un seul menu et une seule entrée) | 0 | — | CDC §7.4 : calendrier visible |
| Module B : RB-15 | Étape finale de la fiche d'onboarding (panneau) | −1 | Panneau | Confirmation encadrée (D-071) conservée |
| Module C : objectifs + historique + signature | Onglet « Entretiens » de la fiche collaborateur ; signature = dernière étape du formulaire | −2 | — | À confirmer avec rh-metier |

> **Calcul** — Socle codé : 20 vues − 7 (agenda, moi, hub, décisions, détail de demande, corriger, 4→3 du suivi) = **13**.
> Module B : 8 pages − 3 (offres ouvertes fusionnée dans la liste, formulaire d'offre en panneau, création du collaborateur en panneau) = **5** (Offres, Entretiens, Statistiques, Kanban, Onboarding).
> Module C : 6 estimés − 2 (signature dans le formulaire ; objectifs et historique dans la fiche) = **4**.
> **Total : 34 → 22 (−35 %).** Si les fusions ◇ (moi, décisions, offres ouvertes) sont écartées : 25 (−26 %).

### 2.3 Parcours clés : clics avant / après

| Parcours (depuis l'accueil, ordinateur) | Avant | Détail avant | Après | Détail après |
|---|---|---|---|---|
| **Poser un congé** | 5 | Poser un congé · type · début · fin · Envoyer | **3** | Clic sur le jour dans le widget Agenda (dates préremplies) · type · Envoyer |
| **Valider une demande** (manager) | 3 | Bannière « voir les demandes » · ouvrir la demande · Valider | **2** | Carte « À valider » de l'accueil, décision dans le panneau : ouvrir · Valider |
| **Chercher un collaborateur** | 2 | Barre de recherche (saisie) · clic sur le résultat | **2** (1 avec raccourci clavier « / » puis Entrée) | Déjà proche de l'optimum (D-056) |
| **Corriger un avertissement d'import** | 6 (7 sur mobile) | Suivi des imports · onglet Historique · rapport · Corriger · saisir + Enregistrer · retour au rapport | **4** (5 sur mobile) | Carte « À traiter » de l'accueil · Corriger (panneau) · saisir · Enregistrer ; le rapport reste ouvert derrière |
| **Exporter un tableau** | 4 | Ouvrir le tableau · Exporter · confirmer l'avertissement · télécharger | **3** | Ouvrir · « Exporter ▾ » (Excel / CSV) · confirmer (le téléchargement part seul) |
| **Total des 5** | **20** | | **14** | **−30 %** |

> À noter : **l'export en deux formats ajoute un choix** (demande B-20). On le compense en retirant l'étape « télécharger ». L'avertissement de confidentialité (C-43) est une garantie RGPD : on ne le supprime pas, on le regroupe avec le choix du format si rgpd-securite l'accepte.

---

## 3. Écran par écran : justification de chaque écran conservé (cible, 22 écrans)

Règle du PO : un écran n'existe que s'il est nécessaire, non fusionnable, et que les alternatives ont été regardées.

| # | Écran conservé | Pourquoi nécessaire | Pourquoi non fusionnable | Alternatives étudiées |
|---|---|---|---|---|
| 1 | Connexion | Point d'entrée, obligatoire (CDC §5.1) | Public, sans session | Aucune |
| 2 | Accueil (3 variantes selon le rôle) | Centre de la journée : alertes, widget Agenda, cartes À valider / À traiter | C'est la page d'atterrissage | Aucune ; on y fait remonter les autres écrans |
| 3 | Absences (Mes absences · À valider · Délégation) | Cœur du socle (6 pts de démo) | 3 onglets d'une même page ; les trois publics et droits diffèrent | Un seul tableau : mélangerait demandes personnelles et validations |
| 4 | Poser un congé | Parcours n° 1, mobile d'abord | Sur mobile il faut un écran entier (clavier, dates) | Tiroir sur ordinateur ; page sur mobile |
| 5 | Liste des collaborateurs | Recherche, tri, filtre, export | Tableau large | Cartes sur mobile (R-14) ; pas de fusion avec la fiche |
| 6 | Fiche collaborateur | Profil, absences, onglets (entretiens futurs) | Contenu long, adresse partageable, droits fins | Panneau latéral écarté : trop de données sensibles pour un panneau |
| 7 | Imports › Importer | Dépôt du CSV, étapes E-03 à E-05 | Seul écran à zone de dépôt | Bouton dans la liste (M5) écarté : parcours long |
| 8 | Imports › À traiter | File des incohérences (bannière non fermable, D-040) | Liste de travail du RH | Carte sur l'accueil en complément, pas en remplacement |
| 9 | Imports › Historique | Traçabilité des imports et rejets (RG, RGPD) | Écran de contrôle, lecture seule | Fusion des 2 historiques déjà proposée (B-16) |
| 10 | Rapport d'import | Résultat chiffré + avertissements à traiter | Tableau long, adresse partageable | Onglet : écarté, le rapport est lié à UN import précis |
| 11 | Détail d'une incohérence | Données sensibles, décision valider / rejeter | Pas de Jules, droit propre | Panneau : écarté (confidentialité) |
| 12 à 16 | Module B : Recrutement/Offres, Entretiens, Statistiques (3 onglets), Kanban, Fiche d'onboarding | CDC §7 | Kanban = grand espace de travail ; onboarding = imprimable | Fiche candidat reste un panneau (RB-10) |
| 17 à 20 | Module C : Campagnes, Formulaire d'entretien (+ signature), 9-box, + onglet de fiche | CDC §8 | À confirmer avec rh-metier | Onglet de la fiche pour objectifs / historique |
| 21 | Délégation | Rôle de remplaçant du RH désigné | Sert à 1 personne : onglet masqué pour les autres | Menu profil : écarté |
| 22 | Accès refusé, introuvable, erreur (états) | Obligation de sécurité (pas de fuite d'information) | Transverse | — |

Écrans **supprimés** (justification) : agenda (le widget donne l'information en 0 clic), moi (les 2 infos tiennent dans le menu du profil), hub admin (menu direct), mes décisions (c'est un filtre), détail de demande, corriger un avertissement (panneaux : on garde le contexte).

---

## 4. Trois propositions de menu pour « Collaborateurs / Import des collaborateurs / Suivi des imports »

Constat : trois entrées pour deux logiques, **annuaire** (qui travaille chez nous ?) et **alimentation des données** (le fichier est-il correct ?). La suspicion de l'équipe est fondée : Import et Suivi sont deux moitiés d'un même travail.

| | M1 — Statu quo renommé | M2 — Tout sous « Collaborateurs » (onglets) | **M3 — Collaborateurs + Imports (2 entrées)** | M4 — Administration en tiroir | M5 — Import en bouton d'action |
|---|---|---|---|---|---|
| **Menu RH_ADMIN** | Collaborateurs · Import · Suivi des imports (3) | Collaborateurs (1) ; onglets : Annuaire · Importer · À traiter · Historique | Collaborateurs · **Imports** (2) ; Imports = Importer · À traiter (n) · Historique | Collaborateurs · « Administration ▾ » qui déroule Imports, Délégation (1 + sous-menu) | Collaborateurs (1) ; bouton « Importer un fichier » en haut de la liste ; badge « À traiter » |
| **Ordinateur** | Inchangé | Page très chargée pour le RH ; le manager voit seulement l'annuaire | Deux entrées lisibles, groupe « Administration » supprimé | Menu plus court, mais un clic caché en plus | Le plus court en apparence |
| **Mobile (barre du bas, 5 places max)** | Hub « Admin » (clic de plus) | Onglets défilants dans un écran étroit | Imports sous « Plus » (feuille du bas), pastille sur « Plus » | « Plus » ouvre le tiroir Administration | Bouton flottant sur la liste |
| **Avantages** | Zéro travail | 1 seule entrée | Chaque entrée = une intention claire ; `À traiter` visible ; le manager ne voit jamais la partie « Imports » | Menu métier épuré ; administration regroupée et évolutive (futurs modules) | Moderne (comme « Nouveau » de Gmail) |
| **Inconvénients** | 3 entrées, hub inutile, redondance | Mélange le quotidien et l'administration, droits plus difficiles à contrôler (RGPD), onglets cachés selon le rôle | Une entrée de plus que M2 | Le jury peut ne pas voir l'import (caché) ; clic de plus | L'import est un parcours en 4 étapes, pas une action : écran de rapport sans « maison » ; risque pour le §4.2 du CDC à la soutenance |

**Recommandation : M3**, avec l'accueil du RH qui porte une **carte « À traiter (n) »** (un clic vers l'onglet). C'est le meilleur compromis entre simplicité, droits clairs et visibilité pour le jury. M4 est une bonne alternative si l'équipe veut un menu encore plus court, à condition d'afficher l'import sur l'accueil.

**Menu cible complet (recommandé)**

| Rôle | Barre latérale | Barre du bas mobile |
|---|---|---|
| COLLABORATEUR | Accueil · Absences et congés · (Entretiens, module C) | Accueil · Congés · Plus |
| MANAGER | Accueil · Absences et congés · Équipe · Recrutement · (Entretiens) | Accueil · Congés · Équipe · Recrutement · Plus |
| RH_ADMIN | Accueil · Absences et congés · Collaborateurs · Recrutement · **Imports** (6 avec Entretiens) | Accueil · Congés · Collaborateurs · Recrutement · Plus (Imports, profil, déconnexion, changer de vue) |

« Entretiens » (module C) : la forme du menu est à décider avec la maquette du module C (voir arbitrage 12).

---

## 5. Widget Agenda sur l'accueil, sans entrée de menu

Principe : l'agenda n'est pas un lieu de travail, c'est un **coup d'œil**. Il s'affiche sur l'accueil de chacun (« mon » agenda ; équipe pour le manager, entreprise pour le RH selon les droits actuels de A-09). Le calendrier complet s'ouvre dans un **panneau « Semaine / Mois »** depuis le widget, ce qui garde le calendrier des entretiens exigé par le CDC §7.4 (≤ 2 clics) et le scénario de démonstration du CDC (« un entretien au calendrier »).

| | **Variante A — Bandeau de la semaine** | **Variante B — « À venir » (liste)** |
|---|---|---|
| Aspect | 7 pastilles (lun-dim), chaque jour montre des points de couleur : absence, entretien, férié ; le jour est cliquable | 5 prochains événements en liste, avec date relative (« demain 9 h ») ; lien « Voir la semaine » |
| Ordinateur | Pleine largeur sous le message de bienvenue | Colonne de droite |
| Mobile | Bandeau défilant, petit | **Idéal** : liste verticale |
| Action rapide | Clic sur un jour libre = « Poser un congé » avec les dates remplies | Bouton « + » = poser un congé |
| Atout | Lisible d'un coup d'œil, inspiré de Google Agenda | Très lisible sur téléphone, comme les rappels |
| Limite | Dense sur 390 px | Moins de vue d'ensemble |

**Recommandation** : A sur ordinateur, B sur téléphone (mêmes données, deux dispositions : l'écran s'adapte déjà ainsi dans le reste du produit).

**Où va Google Agenda (futur)** — sans changer le menu :
1. Aujourd'hui (D-048, niveau 1) : sur chaque événement, un bouton « Ajouter à mon agenda » qui télécharge un fichier `.ics` (congé validé, entretien planifié), titre « Absent(e) » pour toute absence (D-044) ; il vit dans la ligne de l'événement du panneau, pas sur le widget lui-même.
2. Plus tard (niveau 2, hors périmètre pour l'instant) : une ligne « Connecter Google Agenda » dans le **menu du profil** (préférences), jamais dans le widget. Aucun développement avant arbitrage.

**Règles RGPD à garder** : le widget d'un manager ne montre jamais le type d'une absence (Maladie comprise) ; un collaborateur ne voit que les siennes ; aucun nom d'équipe sans droit.

---

## 6. Jules : où placer ses conseils

Principe de l'équipe : Jules aide, accompagne, explique, rappelle, confirme. Il n'est **jamais** dans la barre latérale, les menus ou les zones de travail.

| Emplacement | Ce que Jules y fait | Statut aujourd'hui | Action |
|---|---|---|---|
| **Barre latérale** | — | Astuce sur toutes les pages (12 règles) | **Retirer** `JulesSidebarTip` et `astucePour()` ; libère aussi la barre sur écran 13 pouces |
| **Accueil** (carte du jour) | Un seul conseil utile par jour (« 3 demandes à valider », « 1 incohérence à traiter ») | `JulesHero` | Garder, une seule carte, fermable |
| **Cartes interactives** | Suggestion contextuelle (`JulesTipCard`, M-04) | Non utilisée | À employer : « Tu peux corriger cet avertissement ici » dans le rapport |
| **Écrans vides** | Dire ce qui manque et quoi faire (`JulesState`) | Déjà en place (3 historiques, incohérences, À valider) | Conserver |
| **Confirmations** | Toast avec avatar après envoi, validation, import | En démonstration | Généraliser (poser un congé, valider, importer) |
| **Onboarding** (première connexion) | 3 cartes de visite guidée, une fois | Absent | À spécifier (voir slogan, partie 8) |
| **Pages sensibles** (Maladie, détail d'incohérence, PDF) | Aucun Jules | Géré par règles dans la coque | Plus de règle à maintenir : sans conseil latéral le risque disparaît |
| **En-tête mobile** | Avatar à côté du logo | Présent | Arbitrage : le garder comme logo ou le retirer (arbitrage 7) |

**Roadmap (note, rien à développer)** : « **Poser une question à Jules** » = assistant RH conversationnel **sans IA générative**, par questions fréquentes et règles de gestion connues (soldes, jours fériés, procédure d'import). À inscrire au README et dans la section « Pour aller plus loin » du rapport. Lien d'entrée prévu : champ de l'accueil ou menu du profil, jamais le menu principal. Aucun développement avant le gel du 10/01/2027.

---

## 7. Barre latérale redimensionnable ou repliable

| | **V1 — Trois états par bouton** | **V2 — Poignée à glisser** |
|---|---|---|
| Principe | Un bouton « Réduire » (chevron) en haut de la barre : **large (240 px)** → **compacte (72 px, icônes + infobulles)** → **masquée** | Une poignée sur le bord, étirable de 200 à 360 px ; double-clic = replier |
| Accessibilité | Simple au clavier et lecteur d'écran | Difficile au clavier ; demande une alternative |
| Mémorisation | Dans le navigateur (confort personnel, pas de donnée RH) | Idem |
| Mobile | Sans objet (barre du bas) | Sans objet |
| Risque | Aucun | Largeur incohérente entre les démonstrations ; plus de code et de tests |
| Inspiration | Gmail, Notion, Linear | Notion, Slack |

**Recommandation : V1.** Mémoriser le choix par personne dans le navigateur (jamais dans la base).

---

## 8. Slogan « Trouve-toi un Jules. L'assistant RH sur qui compter. »

### 8.1 Connexion

| Option | Description | Atout | Limite |
|---|---|---|---|
| **S1 — Titre d'accueil** | Sur ordinateur : Jules à gauche, le slogan en grand sur 2 lignes (« Trouve-toi un Jules. » en titre, « L'assistant RH sur qui compter. » en sous-titre), formulaire à droite. Sur mobile : slogan sous le logo, au-dessus du formulaire | Première impression forte ; mémorisation du slogan | Prend de la place sur mobile (le sous-titre peut passer en 1 ligne) |
| **S2 — Pied discret** | Slogan en petit sous le formulaire | Sobre ; aucune gêne | Perdu ; peu utile pour la soutenance |
| **S3 — En deux temps** | « Trouve-toi un Jules. » d'abord, puis « L'assistant RH sur qui compter. » apparaît (animation courte, supprimée si « réduire les animations ») | Effet « marque » | Plus de code ; risque d'accessibilité si l'animation n'est pas coupable |

### 8.2 Accueil une fois connecté

| Option | Description | Atout | Limite |
|---|---|---|---|
| **S4 — Bandeau permanent** | Le slogan fait partie du bandeau de bienvenue à chaque visite | Très visible | Répétitif ; prend la place de l'information utile |
| **S5 — Première connexion + signature** | Carte de bienvenue **à la première connexion** (fermable, avec les 3 conseils d'onboarding de Jules) ; ensuite, **signature discrète en pied d'accueil** | Marque présente sans gêne ; l'onboarding sert le slogan | Deux éléments à maintenir |
| **S6 — Hors écran** | Seulement dans l'onglet du navigateur, les PDF et les e-mails | Invisible, sans risque | Aucun effet pour la soutenance |

**Recommandation** : **S1 sur la connexion** et **S5 sur l'accueil connecté** ; slogan aussi dans les PDF (hors RB-17 « document officiel », sans Jules) comme mention de pied de page, **à arbitrer**.

---

## 9. Inspirations : ce qu'on retient (sans copier)

| Produit | Pourquoi il est facile à adopter | Ce qu'on retient | Ce qu'on ne copie pas |
|---|---|---|---|
| **Gmail** | Un menu court ; actions au survol ; panneau de lecture | Menu latéral réductible ; compteurs sur les entrées ; action directe sur la ligne (Valider) | Les libellés et l'étiquetage à profusion |
| **Google Agenda** | Semaine d'un coup d'œil ; clic sur un jour = créer | Widget Agenda ; clic sur un jour = poser un congé | Calendrier plein écran en menu principal |
| **Canva** | Création guidée, modèles | Parcours guidés pour les formulaires longs (offre, campagne) | Gabarits décoratifs |
| **Notion** | Tableaux personnalisables ; pages imbriquées | Colonnes à masquer et redimensionner (demande B-19) ; onglets dans une page | Structure libre : trop ouverte pour un SIRH |
| **Slack** | Tiroir de détail sans quitter la liste ; pastilles | Panneau latéral pour un détail ; pastille de non-lu sur « Imports » | Fil de discussion |
| **LinkedIn** | Profil lisible d'abord, détails ensuite | Fiche collaborateur : l'essentiel d'abord, onglets ensuite ; fiche candidat | Les sollicitations commerciales |
| **Linear** | Rapidité, palette de commandes, raccourcis clavier | Raccourci « / » pour chercher ; liste dense, états clairs | Vocabulaire technique |

---

## 10. Notation /50 (grille du PO)

Critères dans l'ordre : **C** clics, **S** simplicité, **V** valeur utilisateur, **CDC**, **RGPD**, **M** mobile, **J** cohérence avec Jules, **P** cohérence avec le reste du produit, **Mo** modernité, **So** impact soutenance. Chaque note est sur 5.

### 10.1 Menu (import, suivi, collaborateurs)

| Proposition | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M1 Statu quo renommé | 2 | 2 | 3 | 5 | 5 | 3 | 3 | 4 | 2 | 3 | **32** |
| M2 Tout sous « Collaborateurs » | 4 | 3 | 3 | 4 | 3 | 3 | 3 | 3 | 4 | 3 | **33** |
| **M3 Collaborateurs + Imports** | 4 | 5 | 4 | 5 | 5 | 4 | 4 | 5 | 4 | 5 | **45** |
| M4 Administration en tiroir | 3 | 3 | 3 | 5 | 5 | 4 | 3 | 3 | 4 | 3 | **36** |
| M5 Import en bouton d'action | 4 | 4 | 3 | 3 | 4 | 3 | 4 | 3 | 5 | 3 | **36** |

### 10.2 Scénarios de fusion d'écrans

| Scénario | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Statu quo (34 écrans prévus) | 2 | 2 | 3 | 5 | 5 | 3 | 3 | 3 | 2 | 3 | **31** |
| Prudent (25 écrans, −26 %, sans les fusions ◇) | 3 | 4 | 4 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | **41** |
| **Recommandé (22 écrans, −35 %)** | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 5 | 5 | 5 | **46** |

### 10.3 Agenda

| Proposition | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A Bandeau de la semaine | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 | **43** |
| **B « À venir » (liste)** | 4 | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | **44** |
| C Page « Agenda » en menu (statu quo) | 2 | 3 | 4 | 5 | 5 | 4 | 3 | 3 | 2 | 3 | **34** |

A sur ordinateur, B sur mobile : les deux se complètent, on les recommande ensemble.

### 10.4 Barre latérale

| Proposition | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fixe (statu quo) | 3 | 4 | 2 | 5 | 5 | 3 | 4 | 5 | 2 | 2 | **35** |
| **V1 trois états par bouton** | 3 | 5 | 4 | 5 | 5 | 3 | 4 | 5 | 4 | 3 | **41** |
| V2 poignée à glisser | 3 | 3 | 4 | 5 | 5 | 2 | 4 | 4 | 5 | 3 | **38** |

### 10.5 Jules

| Proposition | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Conseils dans la barre latérale (statu quo) | 2 | 2 | 3 | 5 | 4 | 3 | 2 | 3 | 2 | 3 | **29** |
| Bulles flottantes partout | 1 | 1 | 2 | 5 | 3 | 2 | 2 | 2 | 3 | 3 | **24** |
| **Cartes, écrans vides, accueil, confirmations** | 4 | 5 | 4 | 5 | 5 | 4 | 5 | 5 | 5 | 5 | **47** |

### 10.6 Slogan

| Proposition | C | S | V | CDC | RGPD | M | J | P | Mo | So | **Total /50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **S1 Connexion : titre d'accueil** | 5 | 4 | 3 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | **47** |
| S2 Connexion : pied discret | 5 | 5 | 2 | 5 | 5 | 5 | 3 | 4 | 3 | 3 | **40** |
| S3 Connexion : en deux temps | 5 | 3 | 3 | 5 | 5 | 4 | 5 | 4 | 4 | 4 | **42** |
| S4 Accueil : bandeau permanent | 4 | 3 | 2 | 5 | 5 | 4 | 4 | 3 | 3 | 4 | **37** |
| **S5 Accueil : 1ʳᵉ connexion + signature** | 5 | 5 | 4 | 5 | 5 | 5 | 5 | 5 | 4 | 5 | **48** |
| S6 Hors écran seulement | 5 | 5 | 2 | 5 | 5 | 5 | 3 | 4 | 2 | 2 | **38** |

---

## 11. Arbitrages pour l'équipe

À trancher avant tout code (la décision sera consignée dans `docs/decisions.md` par l'orchestrateur).

| # | Question | Recommandation du PO | Impact si refus |
|---|---|---|---|
| 1 | Valider la cible « −35 % d'écrans » (34 → 22) ou la cible prudente (25 écrans, −26 %) ? | Recommandé | Prudent : on conserve moi, mes décisions et offres ouvertes |
| 2 | Menu : M3 (Collaborateurs + Imports) ? | **M3** | M4 en second choix |
| 3 | Supprimer le hub « Admin » et la page « Moi » (menu du profil) ? | Oui | Mobile : 1 clic de plus |
| 4 | Agenda : widget d'accueil sans entrée de menu, bandeau sur ordinateur et liste sur mobile ? | Oui | L'écran Agenda reste, avec son entrée |
| 5 | Le calendrier des entretiens (CDC §7.4) est atteint par le panneau du widget et l'onglet « Entretiens » de Recrutement : accepté ? | Oui | À défaut, une page « Calendrier » dans Recrutement |
| 6 | Retirer la bulle de Jules de la barre latérale et supprimer ses 12 règles de masquage ? | Oui | Conserve une zone à risque de confidentialité |
| 7 | Garder l'avatar de Jules dans l'en-tête mobile (logo) ou le retirer ? | Garder, comme élément de marque non interactif | — |
| 8 | Barre latérale : V1 trois états, mémorisée dans le navigateur ? | V1 | V2 seulement si l'équipe y tient |
| 9 | Slogan : S1 sur la connexion et S5 sur l'accueil ? Mention dans les PDF (hors document officiel du jour J) ? | S1 + S5 ; PDF à décider | — |
| 10 | Fusion de l'historique des imports et des rejets en une seule liste filtrable (demande B-16) : acceptée ? **Rgpd-securite doit confirmer** que les rejets (valeur en cause masquée, D-074) peuvent cohabiter avec les imports | Oui, sous réserve de rgpd | On garde 2 sous-onglets |
| 11 | Avertissement de confidentialité à l'export : une fois par séance, rappelé dans le fichier ? **Rgpd-securite décide** (C-43) | Oui si rgpd d'accord | On garde la confirmation à chaque export (+1 clic) |
| 12 | Module C : menu « Entretiens » à part ou onglet de la fiche collaborateur ? Maquette à demander à ux-ui après validation de ce document | Onglet de la fiche + carte d'accueil | Une entrée de menu de plus (7 pour le RH) |
| 13 | Commentaire « facultatif » refermable, message RH formulé de façon neutre, nom + rôle de la personne qui valide : corrections de rédaction et d'affichage (demandes B-6 à B-9) | À faire dans le lot de ux-ui et du développeur après validation | — |
| 14 | Calendrier de livraison : ce recadrage ne doit pas retarder le **point de suivi du 15/12/2026** (application en ligne, import et connexion) ni l'envoi du **10/01/2027** (gel). Faut-il geler la partie « fusion des écrans du socle » à la semaine S5 ? | Appliquer les fusions du socle **avant** le module B, qui sera construit directement dans la forme fusionnée | Reprise de travail après le module B |

---

*Prochaine étape suggérée dans le circuit : après vos arbitrages, rh-metier (règles du module C et du widget), rgpd-securite (historique unique, export, panneaux), puis ux-ui (maquettes des panneaux, du menu cible, du widget et du slogan). Validation humaine avant tout développement.*
