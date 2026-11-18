# Maquette — Corriger un avertissement d'import, changer de vue, exporter en Excel

> **Auteur** : agent ux-ui — **Création** : 18/11/2026.
> **Statut** : **Proposée** (étape 3 du circuit, CLAUDE.md §7). **Rien n'est codé** avant la validation de l'équipe (étape 4), à consigner dans `docs/decisions.md`.
> **Décisions prises en compte** : D-006, D-015, D-017, D-024, D-026 (pas de nom dans le rapport, valeurs sensibles masquées), D-027, D-031 et D-036 (pas sa propre fiche), D-033, D-035 (téléphone), D-038 (masquage avec « Afficher »), D-042 (tutoiement, accès refusé), D-052 (page « Suivi des imports » à onglets, tableaux), D-053, D-054 (droits), D-059 (règles validées, dont QRA-01 à 03, QRV-01 à 04, QRE-01 à 04), D-060 (maquette de la recherche validée).
> **Sources** : `docs/regles/rectifications-d053.md` (RG-GTA-88 à 99 et 104 à 109, S-RX-01 à 06) ; `docs/rgpd/rectifications-d053.md` (§2, §3, §5, §7) ; `docs/rgpd/matrice-droits.md` partie 10 (COR, VUE, EXP) ; `docs/charte-graphique.md` ; `docs/maquettes/recherche-collaborateurs.md` (R-13, **R-17 export**, **R-18 pastille de vue**, §14 libellés) ; `docs/maquettes/import-csv.md` (§4 rapport, §6.9 fenêtres, §7 rejets) ; `docs/maquettes/messages-tutoiement.md`.
> **Numérotation des écrans** : **C-31 à C-44**. Attention : `plan-refonte-jules.md` et `absences.md` utilisent déjà « C-01 à C-23 » pour des **composants** ; les numéros d'écrans de ce lot commencent donc à 31 pour ne pas se confondre avec eux.
> **Ce document complète, sans le dupliquer** : R-17 (fenêtre d'export, messages, nom du fichier : **non redessinés ici**, seulement étendus aux 6 tableaux et aux états manquants) et R-18 (pastille de vue : **conservée sur ordinateur**, la bascule est précisée ; sur téléphone, l'emplacement change, voir QC-05).
> **Données** : celles du fichier fictif. Comptes de démonstration : 1091 et 1093 (RH_ADMIN), 1002 et 1094 (MANAGER), 1004 (COLLABORATEUR). Exemples de correction sur la **copie de test** de RG-GTA-88 (naissance de 1077 : `2005-03-25`) ; le fichier conforme seul ne produit **aucun** avertissement corrigeable (« 0 à corriger »).

---

## 0. Écrans de ce lot (résumé réutilisable dans L1)

| N° | Écran | Qui le voit | Ce qu'on y fait | Règles |
|---|---|---|---|---|
| **C-31** | Rapport d'import : colonne « Suite à donner » (ordinateur) | RH_ADMIN en Vue RH | Repérer les avertissements « À corriger », « Information », « Corrigé » ; filtrer par état ; cliquer sur « Corriger » | RG-GTA-88, 92, 94 |
| **C-32** | Rapport d'import : cartes (390 px) | RH_ADMIN | Idem, en cartes | D-035 |
| **C-33** | Formulaire « Corriger un avertissement » (ordinateur) : 5 variantes de champs, recontrôle, résultats | RH_ADMIN | Voir la valeur actuelle, saisir la nouvelle, enregistrer | RG-GTA-89, 90, 91 |
| **C-34** | Formulaire « Corriger un avertissement » (390 px) | RH_ADMIN | Idem | D-035 |
| **C-35** | Fenêtre « Confirmer sans modifier » | RH_ADMIN | Dire « la valeur est juste » | QRA-03 (D-059) |
| **C-36** | Fenêtre de confirmation : le statut actif / inactif va changer | RH_ADMIN | Confirmer ou annuler | RG-GTA-90 pt 7 |
| **C-37** | Refus et cas particuliers : propre fiche, déjà corrigé, fiche modifiée, rapport trop ancien | RH_ADMIN | Comprendre et savoir quoi faire | RG-GTA-88, 91, 94 ; CT-COR |
| **C-38** | Trace dans « Suivi des imports › Rejets » | RH_ADMIN | Relire qui a corrigé quoi (valeurs sensibles masquées) | RG-GTA-91 ; COR-02 |
| **C-39** | Sélecteur de vue (ordinateur) | MANAGER, RH_ADMIN | Passer de « Vue RH » à « Vue manager » ou « Vue collaborateur » | RG-GTA-95, 97 ; VUE-01 |
| **C-40** | Sélecteur de vue (téléphone et tablette : au-dessus de la barre du bas) | MANAGER, RH_ADMIN | Idem | D-035 ; QJ-04 |
| **C-41** | Après le changement : arrivée dans la vue, « Tes droits ont changé », formulaire non enregistré, « aucun collaborateur dans ton équipe » | MANAGER, RH_ADMIN | Comprendre où l'on est et pourquoi | RG-GTA-95, 97, 99 |
| **C-42** | Bouton « Exporter en Excel » sur les 6 tableaux | RH_ADMIN, MANAGER (jamais le COLLABORATEUR) | Lancer l'export | RG-GTA-104 |
| **C-43** | Fenêtre d'avertissement de confidentialité (variantes par tableau) | RH_ADMIN, MANAGER | Lire, puis exporter ou annuler | RG-GTA-105 à 108 |
| **C-44** | États de l'export : en préparation, prêt, trop de lignes, aucune ligne, trop d'exports, erreur | RH_ADMIN, MANAGER | Comprendre et réagir | RG-GTA-104, 105 ; QD-21 |

**Trois idées à retenir pour L1** :
1. **On corrige la fiche, jamais le rapport** : le rapport reste la photographie de l'import ; l'avertissement est simplement marqué « Corrigé le … par … ». Et seuls **5 avertissements** sur une vingtaine ont un bouton « Corriger » ; les autres disent « Information ».
2. **Une vue ne donne jamais plus de droits** : elle limite ce que l'on voit et ce que l'on peut faire. La vue active est écrite en toutes lettres dans l'en-tête, jamais seulement en couleur.
3. **Un fichier Excel sort de l'application** : on prévient la personne à chaque export, on n'exporte que ce qu'elle voit, jamais le salaire ni la date de naissance, et chaque export est tracé.

---

## 1. Principes de conception

| Principe | Application | Source |
|---|---|---|
| Un seul bouton principal par écran ou par fenêtre | Formulaire de correction : « Enregistrer la correction » ; fenêtres : le bouton qui confirme ; « Annuler » et « Confirmer sans modifier » sont secondaires | Charte §4 |
| Dire ce qui se passe, pourquoi, quoi faire | Tous les refus du §6 suivent ce modèle ; aucun « erreur de validation », « 403 », « null » | CDC §11 ; consigne ux-ui |
| La correction se fait **dans la page** du Suivi des imports | Comme le détail d'une incohérence (import-csv §6.4) : écran avec « ◄ Retour au rapport », pas de fenêtre superposée pour le formulaire lui-même | D-052 pt 4 |
| Valeurs sensibles masquées partout | Date de naissance : « •••• » + « Afficher », **y compris dans le champ de saisie** ; salaire : jamais affiché dans ce lot ; jamais dans l'adresse | D-038 ; rgpd §2.4 |
| Pas de nom ni de prénom dans le rapport et la trace | Identifiant seulement ; le **formulaire** (page de travail du RH_ADMIN) affiche « NOM Prénom (identifiant) » comme les fenêtres des incohérences (import-csv §6.9) | D-026 |
| Information jamais portée par la seule couleur | États : texte + icône (« [!] À corriger », « [OK] Corrigé », « [i] Information ») ; vue active : icône + mot + liseré | CDC §11 |
| **Rien n'est masqué par un bouton absent seulement** | L'interface ne propose que ce qui est permis, mais le serveur contrôle rôle, statut actif et vue à chaque demande | CDC §5.1 ; PV-01 |
| Aucune action sans la vue RH | En Vue manager ou Vue collaborateur, le rapport d'import, la correction et l'export RH n'existent pas : adresse tapée = « Oups, cette page n'est pas pour toi. » | VUE-03 ; RG-GTA-98 |
| Tutoiement | Tous les textes (D-042) | D-042 |
| Ordinateur ≥ 1024 px ; en dessous (tablette verticale et téléphone) : cartes, barre du bas, aucun défilement horizontal de la page | Chaque écran est décrit en deux formats | D-035 |
| Jules | Aucun grand Jules sur les écrans de ce lot, sauf l'état vide « aucun collaborateur dans ton équipe » (petit Jules) | Charte §5.2 |

Légende des maquettes : `[ Bouton ]`, `[____]` champ, `▸` lien, `[v ...]` liste déroulante, `( )` choix exclusif, `[x]` case cochée, `[!]` attention, `[OK]` succès, `[X]` erreur, `[i]` information, `[?]` incohérence.

---

## 2. Parcours par rôle

### 2.1 RH_ADMIN (ex. 1091, Isabelle LEFEVRE)

| Étape | Ce qu'elle voit | Ce qu'elle fait |
|---|---|---|
| **A1. Rapport** | Après un import, le rapport (« 62 avertissements ») ; filtre « État » : « À corriger (1) », « Information (61) » | Ouvre « Détail des anomalies », filtre « État : À corriger » |
| **A2. Corriger** | La ligne 78 (1077) : « Âge à l'embauche inférieur à 16 ans » avec **[ Corriger ]** ; les 61 autres : « Information » | Clique sur « Corriger » |
| **A3. Formulaire** | Seules la date de naissance (masquée) et la date d'embauche sont modifiables ; le reste de la fiche est en lecture seule | Clique sur « Afficher » pour lire la date actuelle, saisit `25/03/1997` |
| **A4. Recontrôle** | Si la valeur est refusée : message clair, **rien n'est enregistré**. Si le statut doit changer : fenêtre de confirmation. Sinon : enregistrement | Corrige ou confirme |
| **A5. Résultat** | « C'est corrigé » ; au retour, la ligne affiche « Corrigé le 30/11/2026 par 1091 » ; le résumé : « 62 avertissements, dont 1 corrigé, 0 à corriger » | Retourne au rapport |
| **A6. Trace** | « Suivi des imports › Rejets » : « Avertissement corrigé … valeur masquée → valeur masquée » | Relit |
| **A7. Variante : valeur juste** | « Confirmer sans modifier » (ex. apprentie de 15 ans) : « Vérifié le … par … » | Confirme avec un commentaire facultatif |
| **A8. Variante : sa propre fiche** | Pas de bouton ; « Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN. » | Prévient une collègue |
| **B. Bascule** | « Vue RH » à la connexion ; pastille dans l'en-tête ; si elle a une équipe, 3 vues | Change de vue en un clic ; en « Vue collaborateur », ni recherche, ni liste, ni rapport, ni export |
| **C. Export** | Bouton « Exporter en Excel » sur 6 tableaux en Vue RH | Lit l'avertissement de confidentialité, exporte |

### 2.2 MANAGER (ex. 1002 ; 1094 pour la ligne la plus longue)

| Étape | Ce qu'il voit | Ce qu'il fait |
|---|---|---|
| **A. Correction** | **Rien** : pas de rapport, pas d'entrée « Administration ». Une adresse tapée à la main donne « Oups, cette page n'est pas pour toi. » | — |
| **B1. Bascule** | « Vue manager » à la connexion ; pastille ; **2 vues** (manager, collaborateur) | Clique sur la pastille, choisit « Vue collaborateur » |
| **B2. En Vue collaborateur** | Voit **exactement** ce que verrait un COLLABORATEUR : sa fiche, ses absences ; plus de « Demandes à valider », plus de recherche, plus d'export | Pose un congé, consulte son solde |
| **B3. Formulaire non enregistré** | Avant de quitter : « Changer de vue sans enregistrer ? » | Reste ou change |
| **B4. Équipe vide** | « Aucun collaborateur dans ton équipe pour le moment. » (ex. 1096 quand 1099 devient inactif) ; la Vue manager reste proposée | Passe en Vue collaborateur ou attend |
| **C. Export** | « Exporter en Excel » sur la liste « Équipe », « Qui est absent cette semaine ? », « Jours d'absence du mois » ; colonnes courantes seulement, sans e-mail, « Absent(e) » pour tout type | Lit l'avertissement, exporte |

### 2.3 COLLABORATEUR (ex. 1004)

| Étape | Ce qu'il voit | Ce qu'il fait |
|---|---|---|
| **Correction** | Rien. Adresse tapée à la main : « Oups, cette page n'est pas pour toi. » | — |
| **Bascule** | **Aucun sélecteur, aucune pastille** (une seule vue : rien à choisir). Pas de ligne grisée, pas de lien | — |
| **Export** | **Aucun bouton « Exporter en Excel »**, pas même grisé. Appel direct : refusé | — |

### 2.4 Schéma d'ensemble

```
Rapport d'import (Vue RH)                        En-tête (si au moins 2 vues)
   │ État : À corriger                             [ ● Vue RH ▾ ] ──► Vue RH / Vue manager* / Vue collaborateur
   ▼                                               * seulement si le RH_ADMIN a une équipe active
[ Corriger ] ──► C-33 Formulaire
                    │ Enregistrer
                    ▼ recontrôle par le serveur (mêmes règles que l'import)
        ┌───────────┼──────────────┬──────────────────┐
        ▼           ▼              ▼                  ▼
     refusé     le statut      accepté :          accepté mais
   (C-33/C-37)  change ?     « Corrigé »      l'avertissement reste
  rien modifié  (C-36)       ou nouvel            « À corriger »
                confirmer    avertissement
Tableau exportable (RH, MANAGER)
   │ [ Exporter en Excel ] ──► C-43 avertissement ──► [ Exporter ] ──► C-44 en préparation ──► fichier + « C'est prêt »
```

---

## 3. Partie A — Corriger un avertissement (RH_ADMIN, Vue RH)

### 3.1 C-31 — Rapport d'import : état et action de chaque avertissement (ordinateur)

**Emplacement** : bloc « 3. Détail des anomalies » du rapport (import-csv §4.2). On **ajoute** :
- une **8e colonne « Suite à donner »** (la colonne « Niveau » reste telle quelle) ;
- un **sous-filtre « État »** à côté de « Raison » ;
- une ligne de résumé « dont N corrigés, V vérifiés, M à corriger » dans la carte « Avertissements » (le rapport lui-même n'est jamais réécrit : ses chiffres d'origine restent).

```
│ 2. CHIFFRES CLÉS                                                                             │
│ ┌───────────────────┐                                                                        │
│ │ [!] Avertissements│   62 avertissements sur 49 lignes (importées)                          │
│ │        62         │   Aujourd'hui : 1 à corriger · 0 corrigé · 0 vérifié · 61 information  │
│ │ ▸ Voir les        │                                                                        │
│ │   avertissements  │                                                                        │
│ └───────────────────┘                                                                        │
│                                                                                              │
│ 3. DÉTAIL DES ANOMALIES                                                                      │
│ Afficher : [ Tout ] [ Rejets ] [ Incohérences ] [ Avertissements ]                           │
│ Raison : [v Toutes les raisons ]   État : [v Tous les états ]   Identifiant : [____]         │
│            État : Tous · À corriger (1) · Corrigé (0) · Vérifié (0) · Information (61)       │
│                                                          [ Exporter en Excel ]  (voir C-42)  │
│ ┌─────┬──────┬────────────┬──────────┬────────────────┬───────────┬──────────┬──────────────┐
│ │Ligne│Ident.│ Colonne    │ Valeur   │ Raison         │ Niveau    │ Ce qui a │ Suite à      │
│ │     │      │            │ fichier  │                │           │ été fait │ donner       │
│ ├─────┼──────┼────────────┼──────────┼────────────────┼───────────┼──────────┼──────────────┤
│ │ 78  │▸1077 │ Date de    │ ••••     │ Âge à          │ [!] Avert.│ Importé. │ [!] À        │
│ │     │      │ naissance  │[Afficher]│ l'embauche     │           │ Dates à  │ corriger     │
│ │     │      │ (date_     │          │ inférieur à    │           │ vérifier.│ [ Corriger ] │
│ │     │      │ naissance) │          │ 16 ans.        │           │          │              │
│ ├─────┼──────┼────────────┼──────────┼────────────────┼───────────┼──────────┼──────────────┤
│ │ 97  │▸1096 │ Soldes CP  │ CP 0.0 j;│ Freelance :    │ [!] Avert.│ Importé ;│ [i]          │
│ │     │      │ et RTT     │ RTT 0.5 j│ soldes du      │           │ « Non    │ Information  │
│ │     │      │            │          │ fichier        │           │ applic. »│ (rien à      │
│ │     │      │            │          │ ignorés.       │           │          │ corriger)    │
│ └─────┴──────┴────────────┴──────────┴────────────────┴───────────┴──────────┴──────────────┘
```

**Les 8 états possibles de la colonne « Suite à donner »** (texte + icône, jamais la couleur seule) :

| État | Rendu dans la cellule | Quand | Règle |
|---|---|---|---|
| À corriger | `[!] À corriger` + bouton secondaire **« Corriger »** | Avertissement parmi les 5 corrigeables, fiche existante, rapport conservé, avertissement encore vrai | RG-GTA-88 |
| Information | `[i] Information` + « Rien à corriger » (**pas de bouton**) | Tous les autres avertissements (aucun manager, manager inactif, soldes ignorés, solde négatif…) | RG-GTA-88 pt 2 |
| Corrigé | `[OK] Corrigé le 30/11/2026 par 1091` + lien « ▸ Voir la trace » | Correction enregistrée qui a fait disparaître l'avertissement | RG-GTA-92 |
| Vérifié | `[OK] Vérifié le 30/11/2026 par 1091` + « ▸ Voir la trace » | « Confirmer sans modifier » (QRA-03) | D-059 |
| Issu d'une correction | Badge `[i] Issu d'une correction` en plus de l'état « À corriger » | Nouvel avertissement apparu à cause d'une correction | RG-GTA-90 pt 6 |
| Ta propre fiche | `[i] Ta propre fiche : demande à un autre RH_ADMIN.` (**pas de bouton**) | L'avertissement concerne la fiche de la personne connectée | RG-GTA-91 pt 2 |
| Plus concerné | `[i] Cet avertissement ne concerne plus la fiche actuelle.` (pas de bouton) | La fiche a changé depuis (autre correction, réimport) | RG-GTA-88 pt 4 |
| Pas encore de fiche / non importée | Ligne **en incohérence** : « Pas encore de fiche : traite d'abord la ligne. ▸ Traiter » ; ligne **rejetée** : « Ligne non importée : corrige ton fichier, puis réimporte-le. » | Aucune fiche à corriger | RG-GTA-94 |

Autre cas : rapport conservé depuis plus de 6 mois (D-033) : « Ce rapport est trop ancien pour être corrigé ici. Corrige ton fichier source, puis réimporte-le. » (pas de bouton ; voir QC-11).

**Règles d'affichage** :
- Le bouton « Corriger » a un **libellé accessible complet** : « Corriger l'avertissement de la ligne 78, identifiant 1077, date de naissance ».
- L'identifiant du résumé et du tableau ouvre la **fiche** (R-15), sauf ligne rejetée.
- Le filtre « État » se combine avec « Niveau » et « Raison » ; **liste vide après filtre** : « Aucun avertissement ne correspond à ce filtre. ▸ Afficher toutes les anomalies ».
- Tous les avertissements corrigés (« 0 à corriger ») : le résumé le dit en toutes lettres ; la bannière d'accueil liée aux **rejets** n'est pas concernée (RG-GTA-92).
- Les valeurs fautives restent affichées **telles qu'à l'import** (RG-GTA-92 pt 4), la date de naissance restant masquée avec « Afficher ».
- Une ligne « Corrigé » **reste** dans le tableau (le rapport n'est jamais réécrit).
- Après un retour du formulaire, la page revient **à la même ligne** (même page de tableau, même filtres), la ligne mise à jour reçoit le focus et une confirmation est annoncée aux lecteurs d'écran.

### 3.2 C-32 — Même écran, en cartes (390 px et tablette verticale)

```
┌────────────────────────────────┐
│ ‹ Import   Rapport d'import    │
├────────────────────────────────┤
│ [!] 62 avertissements          │
│ 1 à corriger · 0 corrigé       │
│ 0 vérifié · 61 information     │
│                                │
│ ▾ 3. Anomalies                 │
│ Afficher [v Avertissements  ]  │
│ État     [v À corriger (1)  ]  │
│ [ Exporter en Excel ]          │
│                                │
│ ┌────────────────────────────┐ │
│ │ [!] AVERTISSEMENT          │ │
│ │ Ligne 78 · Identifiant     │ │
│ │ ▸ 1077                     │ │
│ │ Colonne : Date de          │ │
│ │ naissance                  │ │
│ │ Valeur : •••• [ Afficher ] │ │
│ │ Raison : âge à l'embauche  │ │
│ │ inférieur à 16 ans.        │ │
│ │ Suite : [!] À corriger     │ │
│ │ ┌────────────────────────┐ │ │
│ │ │       Corriger         │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [!] AVERTISSEMENT          │ │
│ │ Ligne 97 · ▸ 1096          │ │
│ │ Raison : freelance, soldes │ │
│ │ du fichier ignorés.        │ │
│ │ Suite : [i] Information    │ │
│ │ (rien à corriger)          │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [!] AVERTISSEMENT          │ │
│ │ Ligne 55 · ▸ 1054          │ │
│ │ Suite : [OK] Corrigé le    │ │
│ │ 30/11/2026 par 1091        │ │
│ │ ▸ Voir la trace            │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ Accueil Agenda Équipe  Admin   │
└────────────────────────────────┘
```

- Le bouton « Corriger » est **pleine largeur dans la carte**, ≥ 48 px de haut. L'état est en tête de la dernière ligne de la carte, en toutes lettres.
- Les cartes **« Information »** n'ont pas de bouton et sont visuellement plus sobres (pas de bordure terracotta).
- « Afficher 25 de plus » reste la pagination (D-027 Q-UX-07).

### 3.3 C-33 — Formulaire « Corriger un avertissement » (ordinateur)

**Adresse** : une adresse technique non prévisible, sans identifiant de personne ni valeur. **Titre d'onglet** : « Corriger un avertissement — jules. » (jamais le nom).

#### 3.3.1 Structure commune (exemple : 1077, âge à l'embauche)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Administration › Import des collaborateurs › Rapport d'import › Corriger un avertissement    │
│ ◄ Retour au rapport                                                                          │
│                                                                                              │
│ Corriger un avertissement                                                                    │
│ ┌─ Ce que dit l'avertissement ─────────────────────────────────────────────────────────────┐ │
│ │ [!] Âge à l'embauche inférieur à 16 ans                                                  │ │
│ │ Collaborateur : DURAND Camille (1077)  ▸ Voir la fiche                                   │ │
│ │ Import du 30/11/2026 à 10:15 · ligne 78 · colonnes en cause : date de naissance,         │ │
│ │ date d'embauche                                                                          │ │
│ │ Ce que l'import a fait : la personne a été importée telle quelle. Rien n'a été bloqué.   │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ ┌─ Ce que tu peux modifier ────────────────────────────────────────────────────────────────┐ │
│ │ Seules les colonnes en cause peuvent être modifiées. Le reste de la fiche ne change pas. │ │
│ │                                                                                          │ │
│ │ Date de naissance                                                                        │ │
│ │ Valeur actuelle : ••••••••  [ Afficher ]                                                 │ │
│ │ Nouvelle valeur  [ JJ/MM/AAAA ] [calendrier]   Laisse vide pour garder la valeur actuelle│ │
│ │                                                                                          │ │
│ │ Date d'embauche                                                                          │ │
│ │ Valeur actuelle : 01/09/2021                                                             │ │
│ │ Nouvelle valeur  [ 01/09/2021 ] [calendrier]                                             │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ ┌─ Pour t'aider (lecture seule) ───────────────────────────────────────────────────────────┐ │
│ │ Type de contrat : CDI · Service : MKT · Manager : 1076                                   │ │
│ │ Le type de contrat ne peut pas être changé ici. Pour le changer, corrige ton fichier,    │ │
│ │ puis réimporte-le.     ▸ Voir toute la fiche                                             │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ Commentaire (facultatif)                                                                     │
│ [__________________________________________________________________] 0 / 255                │
│ N'indique aucune information personnelle (santé, situation familiale…).                      │
│                                                                                              │
│ Tu as vérifié et la valeur est juste ?  ▸ Confirmer sans modifier                            │
│                                                                                              │
│                              [ Annuler ]   [ Enregistrer la correction ]                     │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Règles du formulaire** :
- **Seules les colonnes en cause** sont des champs (RG-GTA-89 pt 1). Le bloc « Pour t'aider » est **en lecture seule** et n'affiche **ni salaire, ni date de naissance, ni e-mail** (hypothèse de minimisation, voir QC-04) ; le lien « Voir toute la fiche » mène à R-15.
- **Date de naissance masquée par défaut** : la valeur actuelle est « •••• » + « Afficher » ; le champ « Nouvelle valeur » démarre **vide** (on ne le préremplit pas : cela révélerait la valeur). Ce qui est tapé est lisible pendant la saisie ; en quittant la page, plus rien n'est mémorisé ni affiché. « Masquer » remet les points.
- Les champs de date acceptent la **saisie au clavier JJ/MM/AAAA** et un **sélecteur de date** (calendrier). Une date qui n'existe pas (31/02) est refusée à la saisie (message M-COR-13).
- Chaque champ a son **libellé visible** ; le texte d'aide est rattaché au champ (lecteurs d'écran).
- **« Enregistrer la correction »** fait le recontrôle complet (§3.4). **Désactivé** seulement tant qu'aucun champ n'est modifié : le texte sous le bouton dit alors « Modifie une valeur pour enregistrer. » (pas de bouton grisé sans explication).
- **Confirmer sans modifier** est un **lien discret** (bouton discret terracotta) sous le commentaire : il n'est **pas** à côté du bouton principal pour ne pas être cliqué par réflexe (C-35).
- **« Annuler »** : si une valeur a été saisie, demande « Quitter sans enregistrer ? » (voir C-41 pour le même schéma). Sinon retour immédiat.
- **Motif de correction** : voir QC-02. **Pour une correction de manager uniquement** (hypothèse reprise de la décision D-054, QD-03), un champ « Motif de la correction * » (liste : « Erreur de saisie dans le fichier », « Régularisation demandée par la direction », « Autre ») s'ajoute **avant** le commentaire.
- **Concurrence** : si la fiche a changé depuis l'ouverture du formulaire (autre correction, réimport), l'enregistrement est refusé (M-COR-18) ; la valeur actuelle relue par le serveur est affichée à jour après « Actualiser ».

#### 3.3.2 Les 5 variantes (champs différents selon l'avertissement)

| Avertissement (RG-GTA-88) | Champs modifiables | Obligatoire | Aide sous le champ | Exemple de l'import |
|---|---|---|---|---|
| **Âge à l'embauche inférieur à 16 ans** | Date de naissance (masquée) · Date d'embauche | Au moins une des deux doit changer | « L'âge à l'embauche se calcule avec les deux dates. » | 1077 |
| **CDD ou Stage sans date de fin** | Date de fin de contrat | **Oui** | « Saisis la date de fin prévue au contrat. Elle doit être après la date d'embauche (01/05/2025). » | 1054 (copie) |
| **CDI, Alternance ou Freelance avec une date de fin** | Choix : ( ) Supprimer la date de fin · ( ) Remplacer par [date] | Un choix | « La date de fin actuelle est le 31/12/2030. » | 1091 (copie ; propre fiche : voir C-37) |
| **Manager = soi-même** | Manager (liste avec saisie) | **Oui** (ou « Sans manager ») | « La liste ne propose que des managers ou RH_ADMIN actifs, hors de son équipe. » | 1004 (copie) |
| **Boucle hiérarchique** | Manager (liste avec saisie) | **Oui** (ou « Sans manager ») | Idem + « Les personnes de son équipe ne sont pas proposées : elles créeraient une boucle. » | 1094 (copie) |

**Variante « Manager »** (ordinateur) :

```
│ ┌─ Ce que dit l'avertissement ─────────────────────────────────────────────────────────────┐ │
│ │ [!] Manager = soi-même : la personne a été importée sans manager                         │ │
│ │ Collaborateur : FONTAINE Christophe (1004) · ligne 5                                      │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│ ┌─ Ce que tu peux modifier ────────────────────────────────────────────────────────────────┐ │
│ │ Manager                                                                                  │ │
│ │ Valeur actuelle : 1004 (elle-même)                                                       │ │
│ │ Nouveau manager *  [v Tape un nom ou un identifiant                         ]            │ │
│ │                      Sans manager                                                        │ │
│ │                      ROUX Julie (1002) · Responsable RH                                  │ │
│ │                      LEFEVRE Isabelle (1091) · RH_ADMIN                                  │ │
│ │ La liste ne propose que des managers ou RH_ADMIN actifs, hors de son équipe.             │ │
│ │ Motif de la correction *  [v Choisis un motif ]                                          │ │
│ │ [i] Les demandes d'absence « En attente » de cette personne seront à valider par son     │ │
│ │     nouveau manager.                                                                     │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

- La liste est une **liste avec saisie** (début de mot, comme la recherche) ; elle ne contient jamais la personne elle-même, ni les personnes de sa ligne, ni d'inactif (RG-GTA-89 pt 3).
- Pour 1094 (boucle) la liste est très courte : **« Sans manager »** et quelques RH_ADMIN ; l'aide le dit (« C'est normal : presque toute l'entreprise dépend de cette personne »).
- La note « [i] Les demandes… » ne s'affiche que s'il y a des demandes en attente.

**Variante « CDD sans date de fin »** : un seul champ « Date de fin de contrat * » ; texte d'aide ci-dessus ; au clavier, le sélecteur de date est borné à partir du lendemain de la date d'embauche, sans empêcher la saisie (le serveur reste juge).

**Variante « CDI avec date de fin »** :

```
│ Date de fin de contrat (actuelle : 31/12/2030)                                               │
│ ( • ) Supprimer la date de fin                                                               │
│ (   ) Remplacer par une autre date   [ JJ/MM/AAAA ] [calendrier]                             │
```

#### 3.3.3 États du formulaire

| État | Rendu |
|---|---|
| Chargement | « Je charge la fiche… » (trame grise) |
| Saisie en cours | Bouton principal actif dès qu'une valeur diffère de la valeur actuelle |
| **Recontrôle en cours** | Bouton « Je vérifie… » + roue, formulaire non modifiable ; annoncé aux lecteurs d'écran |
| **Refus (rien n'est enregistré)** | Encadré rouge en haut, titre « La correction n'a pas été enregistrée. », puis la **liste des problèmes**, chacun avec un lien vers son champ ; le champ en cause a une bordure rouge **et** son message sous le champ (couleur + texte + icône [X]) ; **les valeurs saisies sont conservées** (sauf date de naissance, qui reste masquée) ; focus sur l'encadré |
| **Succès : l'avertissement est corrigé** | Encadré vert : « [OK] C'est corrigé. L'avertissement est marqué « Corrigé le 30/11/2026 par 1091 ». » + boutons **« Retour au rapport »** (principal) et « Voir la fiche » |
| **Succès : valeur enregistrée, avertissement toujours là** | Encadré attention : « [!] La nouvelle valeur est enregistrée, mais l'avertissement reste : l'âge à l'embauche est encore inférieur à 16 ans. » + « Corriger à nouveau » · « Confirmer sans modifier » · « Retour au rapport » |
| **Succès : nouvel avertissement** | Encadré info : « [i] La correction est enregistrée. Elle fait apparaître un nouvel avertissement : manager inactif (contrat échu le 28/10/2024). Il est ajouté au rapport avec la mention « Issu d'une correction ». » + « Retour au rapport » |
| Erreur technique | « [X] La correction n'a pas pu être enregistrée (connexion interrompue). Rien n'a été modifié. Vérifie ta connexion, puis réessaie. [ Réessayer ] » |
| Session expirée | M-CNX-07 |

> **Refus** : les 3 premiers encadrés de succès ne s'affichent qu'**après** un enregistrement réel (tout ou rien, RG-GTA-90 pt 8).

### 3.4 Recontrôle : ce qui est vérifié et comment on le dit

Le serveur reconstitue la fiche « telle qu'elle serait » et applique **les mêmes contrôles que l'import** (RG-GTA-90). Une personne **déjà importée n'est jamais rejetée ni supprimée** : la correction est simplement refusée.

| Cas | Résultat pour la personne | Message |
|---|---|---|
| Valeur identique à l'actuelle | Refusée | M-COR-12 |
| CDD ou Stage : date de fin vide | Refusée | M-COR-14 |
| Date de fin avant la date d'embauche | Refusée | M-COR-15 |
| Date qui n'existe pas ou mal écrite | Refusée | M-COR-13 |
| Manager devenu indisponible (inactif, introuvable) | Refusée | M-COR-16 |
| Manager qui créerait une boucle | Refusée | M-COR-17 |
| Zéro RH_ADMIN actif après correction | Refusée | M-COR-19 |
| Autre refus de l'import (valeur interdite, trop longue) | Refusée | Message de l'import, au tutoiement (même texte que dans le rapport) |
| Statut actif ↔ inactif change | **Fenêtre de confirmation** avant d'enregistrer | C-36 |
| OK, avertissement disparu | Enregistrée, « Corrigé » | M-COR-24 |
| OK, **même avertissement** | Enregistrée, reste « À corriger » | M-COR-25 |
| OK, **nouvel avertissement** | Enregistrée, nouvelle ligne « Issu d'une correction » | M-COR-26 |

**Exemple d'encadré de refus** (corrige la date de fin de 1054 avec `30/04/2025`) :

```
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [X] La correction n'a pas été enregistrée.                                               │ │
│ │ ▸ Date de fin de contrat : la date de fin (30/04/2025) est avant la date d'embauche      │ │
│ │   (01/05/2025). Choisis une date après le 01/05/2025.                                    │ │
│ │ La fiche n'a pas été modifiée.                                                           │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│ Date de fin de contrat *                                                                     │
│ [ 30/04/2025 ]  [calendrier]                                                                 │
│ [X] Cette date est avant la date d'embauche (01/05/2025).                                    │
```

### 3.5 C-34 — Formulaire (390 px)

```
┌────────────────────────────────┐
│ ‹ Rapport     Corriger         │
├────────────────────────────────┤
│ [!] Âge à l'embauche inférieur │
│ à 16 ans                       │
│ DURAND Camille · 1077          │
│ Ligne 78 · import du           │
│ 30/11/2026                     │
│ ▸ Voir la fiche                │
│                                │
│ Seules les colonnes en cause   │
│ peuvent être modifiées.        │
│                                │
│ Date de naissance              │
│ Actuelle : ••••  [ Afficher ]  │
│ Nouvelle valeur                │
│ ┌────────────────────────────┐ │
│ │ JJ/MM/AAAA                 │ │
│ └────────────────────────────┘ │
│ Laisse vide pour la garder.    │
│                                │
│ Date d'embauche                │
│ Actuelle : 01/09/2021          │
│ Nouvelle valeur                │
│ ┌────────────────────────────┐ │
│ │ 01/09/2021                 │ │
│ └────────────────────────────┘ │
│                                │
│ ▸ Pour t'aider (lecture seule) │
│                                │
│ Commentaire (facultatif)       │
│ ┌────────────────────────────┐ │
│ │                            │ │
│ └────────────────────────────┘ │
│ 0 / 255                        │
│ N'indique aucune information   │
│ personnelle (santé, situation  │
│ familiale…).                   │
│                                │
│ ▸ Confirmer sans modifier      │
│                                │
│ ┌────────────────────────────┐ │
│ │ Enregistrer la correction  │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Annuler                    │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ Accueil Agenda Équipe  Admin   │
└────────────────────────────────┘
```

- Champs de 48 px de haut ; sélecteur de date **natif du téléphone** ; « Afficher » de 44 px de large ; bouton principal **collé en bas** de l'écran au-dessus de la barre du bas, visible sans défilement une fois les champs remplis.
- Le bloc « Pour t'aider » est replié par défaut sur téléphone.
- L'encadré de refus s'affiche **en haut**, avec défilement automatique, puis chaque message sous son champ.
- Les fenêtres (C-35, C-36) s'ouvrent **en plein écran** avec boutons empilés (bouton qui confirme en premier, « Annuler » en dessous).

### 3.6 C-35 — Fenêtre « Confirmer sans modifier » (QRA-03, D-059)

```
┌───────────────────────────────────────────────────────────────┐
│ Confirmer que cette valeur est juste ?                    [×] │
├───────────────────────────────────────────────────────────────┤
│ Avertissement : âge à l'embauche inférieur à 16 ans           │
│ Collaborateur : 1077 (ligne 78)                               │
│                                                               │
│ • La fiche ne sera pas modifiée.                              │
│ • L'avertissement passera à « Vérifié le 30/11/2026 par       │
│   1091 ». Une trace sera écrite dans l'historique.            │
│ • Si le fichier est réimporté, l'avertissement réapparaîtra   │
│   « À corriger ».                                             │
│                                                               │
│ Commentaire (facultatif)                                      │
│ [_________________________________________________] 0 / 255   │
│ N'indique aucune information personnelle (santé, situation    │
│ familiale…).                                                  │
│                                                               │
│                  [ Annuler ]   [ Confirmer sans modifier ]    │
└───────────────────────────────────────────────────────────────┘
```

- Focus sur **« Annuler »**. Échap ferme. Même fenêtre en plein écran sur téléphone.
- Interdit sur sa propre fiche (comme la correction). **Disponibilité selon l'avertissement** : voir QC-01 (hypothèse de la maquette : proposé pour les 3 avertissements de dates, **pas** pour « Manager = soi-même » ni « Boucle », qui sont des erreurs de structure).
- Après confirmation : retour au rapport, état « Vérifié le … par … ».

### 3.7 C-36 — Fenêtre de confirmation : le statut actif / inactif va changer (RG-GTA-90 pt 7)

S'ouvre **après** le recontrôle réussi et **avant** l'enregistrement : rien n'est modifié tant que la personne n'a pas confirmé. Le focus est sur « Annuler ».

**Variante « devient inactif »** (1054, nouvelle date de fin `31/10/2026`) :

```
┌───────────────────────────────────────────────────────────────┐
│ Cette correction change le statut de 1054                 [×] │
├───────────────────────────────────────────────────────────────┤
│ [!] Cette correction rendra 1054 inactif (contrat échu le     │
│     31/10/2026) et désactivera son compte.                    │
│                                                               │
│ • 1054 ne pourra plus se connecter. Il verra : « Ton compte   │
│   est inactif. Contacte le service RH. »                      │
│ • Il n'apparaîtra plus que dans la liste des inactifs.        │
│ • Ses 2 demandes d'absence « En attente » passeront à         │
│   « Annulée ».                                                │
│ • Pour revenir en arrière, il faudra corriger à nouveau.      │
│                                                               │
│                  [ Annuler ]   [ Confirmer la correction ]    │
└───────────────────────────────────────────────────────────────┘
```

**Variante « redevient actif »** (personne inactive dont on supprime une date de fin échue) : « [!] Cette correction rendra 1054 actif : son compte sera réactivé et il pourra se connecter. » ; puis « Il réapparaîtra dans la liste des actifs. »

- La ligne sur les demandes « En attente » n'apparaît que s'il y en a (nombre exact). Si la correction change aussi le valideur, la fenêtre ne le répète pas : le résultat le mentionne (§3.3.3).
- Les mots « statut », « actif », « inactif », « compte » sont ceux du reste de l'application ; aucun « désactivation du jeton ».
- Après confirmation, l'écran de résultat de C-33 s'affiche ; si le contrôle de l'ordre (autre correction entre-temps) échoue : M-COR-18.

### 3.8 C-37 — Refus et cas particuliers

**a) Sa propre fiche (aucun bouton)** — dans C-31 :

```
│ │ 92  │▸1091 │ Date de fin de     │ 31/12/2030 │ Date de fin renseignée │ [!] Avert.│ Importé. │ [i] Ta propre fiche : │
│ │     │      │ contrat            │            │ pour un CDI.           │           │          │ demande à un autre    │
│ │     │      │                    │            │                        │           │          │ RH_ADMIN.             │
```

Si **aucun autre RH_ADMIN actif** n'existe : « Aucun autre RH_ADMIN actif ne peut traiter cette fiche. Corrige la valeur dans ton fichier source, puis réimporte-le. » (M-COR-05). Un appel direct reçoit le même texte que M-COR-04.

**b) Déjà corrigé par quelqu'un d'autre** (1091 et 1093 ont ouvert le même formulaire ; 1093 a enregistré en premier), après clic sur « Enregistrer » de 1091 :

```
│ [X] Cet avertissement a déjà été corrigé par 1093 le 30/11/2026 à 10:42.                     │
│     Ta correction n'a pas été enregistrée.                    [ Retour au rapport ]          │
```

**c) Fiche modifiée depuis l'ouverture** (réimport ou autre correction) :

```
│ [X] Cette fiche a été modifiée depuis que tu as ouvert cette page.                           │
│     Ta correction n'a pas été enregistrée. Actualise la page pour voir les valeurs à jour.   │
│                                                                    [ Actualiser la page ]    │
```

**d) Avertissement qui ne concerne plus la fiche** : ligne de C-31 « Cet avertissement ne concerne plus la fiche actuelle. » ; si le formulaire est ouvert à ce moment, même message à la place du formulaire, avec « Retour au rapport ».

**e) Rapport trop ancien** : voir C-31 (M-COR-09).

**f) Page ouverte sans le droit** : un MANAGER ou un COLLABORATEUR, ou un RH_ADMIN en Vue manager ou collaborateur, qui ouvre l'adresse du formulaire reçoit **« Oups, cette page n'est pas pour toi. »** (M-ACC-01 à 04). Une action refusée côté serveur (appel direct) déclenche le message court M-ACC-05.

**g) Colonne non modifiable** (appel anormal seulement) : « Champ non modifiable. Rien n'a été enregistré. » (jamais atteint par l'écran).

### 3.9 C-38 — Trace dans « Suivi des imports › Rejets » (RG-GTA-91 ; D-052 pt 4)

**Emplacement** : onglet « Rejets » de la page « Suivi des imports » (import-csv §7.1), lecture seule. On **ajoute** deux valeurs au filtre « Type » : **« Avertissement corrigé »** et **« Avertissement vérifié »** (voir QC-01).

```
│ Type : [v Tous ]  (… / Avertissement corrigé / Avertissement vérifié)                        │
│ ┌────────────┬──────────────┬─────┬───────┬──────────────┬──────────────┬────────────┬──────────────┐
│ │ Décision le│ Import       │Ligne│Ident. │ Colonne      │ Valeur en    │ Raison     │ Type · Auteur│
│ │            │              │     │       │              │ cause        │            │ et motif     │
│ ├────────────┼──────────────┼─────┼───────┼──────────────┼──────────────┼────────────┼──────────────┤
│ │ 30/11/2026 │ 30/11/2026   │ 78  │▸1077  │ Date de      │ valeur masquée│ Âge à     │ [OK] Avertis-│
│ │ 10:40      │ 10:15        │     │       │ naissance    │ (date de     │ l'embauche │ sement       │
│ │ (exemple)  │ collaborateurs│    │       │              │ naissance)   │ inférieur  │ corrigé      │
│ │            │ …csv         │     │       │              │ → valeur     │ à 16 ans.  │ Isabelle     │
│ │            │              │     │       │              │ masquée      │            │ LEFEVRE      │
│ │            │              │     │       │              │              │            │ (1091)       │
│ ├────────────┼──────────────┼─────┼───────┼──────────────┼──────────────┼────────────┼──────────────┤
│ │ 30/11/2026 │ 30/11/2026   │ 5   │▸1004  │ Manager      │ 1004 → 1002  │ Manager =  │ [OK] Avertis-│
│ │ 10:52      │ 10:15        │     │       │ (id_manager) │              │ soi-même.  │ sement       │
│ │ (exemple)  │              │     │       │              │              │            │ corrigé      │
│ │            │              │     │       │              │              │            │ Sébastien    │
│ │            │              │     │       │              │              │            │ DURAND (1093)│
│ │            │              │     │       │              │              │            │ Motif : Erreur│
│ │            │              │     │       │              │              │            │ de saisie    │
│ └────────────┴──────────────┴─────┴───────┴──────────────┴──────────────┴────────────┴──────────────┘
```

- **Pas de nom ni de prénom** de la personne concernée ; l'**auteur** (RH_ADMIN) est nommé comme dans le reste de l'historique.
- **Date de naissance et salaire** : toujours « valeur masquée » (avant **et** après) ; les valeurs réelles vont dans le journal des modifications sensibles, jamais ici.
- Manager, dates de fin, date d'embauche : valeurs en clair (« ancienne → nouvelle »).
- **Jamais de bouton** de modification, de suppression ou d'annulation (COR-03, S-RX-03 : on corrige à nouveau, chaque correction est tracée).
- Le **commentaire** est affiché comme du texte, jamais interprété ; « Commentaire : — » si vide.
- **Téléphone** : même carte que import-csv §7.2, avec en tête « [OK] AVERTISSEMENT CORRIGÉ », date, « Identifiant ▸ 1077 · ligne 78 », « Colonne : Date de naissance », « Valeur : valeur masquée → valeur masquée », « Par : Isabelle LEFEVRE (1091) ».
- Cette trace est aussi la cible de « ▸ Voir la trace » du rapport (filtrée sur la ligne).

---

## 4. Partie B — Changer de vue (MANAGER, RH_ADMIN)

> **R-18 reste valable** pour la pastille (« Vue RH », « Vue manager », « Vue collaborateur » ; icône + mot + liseré ; absente pour un COLLABORATEUR). Ce chapitre précise **la bascule** et les cas annexes.

### 4.1 Les vues proposées (RG-GTA-95)

| Profil | Vues dans le sélecteur (ordre fixe) | Vue à la connexion |
|---|---|---|
| COLLABORATEUR | **Aucun sélecteur** (une seule vue) | Vue collaborateur |
| MANAGER | Vue manager · Vue collaborateur | Vue manager |
| RH_ADMIN sans équipe active (ex. 1091) | Vue RH · Vue collaborateur | Vue RH |
| RH_ADMIN avec au moins une personne active dans sa ligne (copie de test) | Vue RH · **Vue manager** · Vue collaborateur | Vue RH |

Une vue **non autorisée n'apparaît pas** (pas de ligne grisée). **Rien n'est mémorisé** d'une session à l'autre : on repart de la vue la plus haute (D-042).

### 4.2 C-39 — Sélecteur de vue (ordinateur ≥ 1024 px)

```
En-tête, au repos :
│ jules.         [ ▣ Vue RH ▾ ]                 [ Isabelle LEFEVRE · RH_ADMIN ▾ ]              │
│ ═══════════════ liseré de la vue (terracotta) ═══════════════════════════════════════════════ │

Pastille cliquée : le menu s'ouvre sous la pastille
│ ┌──────────────────────────────────────────────────────────┐
│ │ Changer de vue                                           │
│ │ ✔ Vue RH                (vue actuelle)                   │
│ │   Toute l'entreprise : import, absences à valider.       │
│ │   Vue manager                                            │
│ │   Ton équipe : demandes à valider, absences.             │
│ │   Vue collaborateur                                      │
│ │   Seulement tes propres informations.                    │
│ │ ──────────────────────────────────────────────────────── │
│ │ Une vue ne te donne jamais plus de droits : elle limite  │
│ │ ce que tu vois et ce que tu peux faire.                  │
│ └──────────────────────────────────────────────────────────┘
```

- **Un seul clic** sur une ligne change la vue (pas de bouton « Valider », RG-GTA-97 pt 2). La vue actuelle est **cochée et écrite** « (vue actuelle) » ; sa ligne n'est pas cliquable.
- Chaque vue a **une phrase d'explication** (ce que l'on y voit) : une personne qui ne connaît pas le mot « vue » comprend l'effet.
- **Signes distinctifs** : Vue RH = icône « bâtiment » + liseré terracotta ; Vue manager = icône « équipe » + liseré brun ; Vue collaborateur = icône « personne » + liseré gris-brun `#6B5A50`. **Le mot est toujours écrit.**
- Clavier : `Tab` sur la pastille, `Entrée` ou `Espace` ouvre ; `↓ ↑` parcourent ; `Entrée` choisit ; `Échap` ferme et rend le focus à la pastille. Rôles annoncés : « Menu, Changer de vue, 3 choix ».
- **Au changement** : la page est **rechargée complètement** et ouvre **l'accueil de la nouvelle vue** (voir QC-06), aucune donnée de la vue précédente ne reste affichée ni en mémoire (CT-VUE-08). Le focus va au titre de la page ; le lecteur d'écran annonce « Tu es passé(e) en Vue manager. » (M-VUE-06), et une notification discrète s'affiche 5 s.
- **En Vue collaborateur** : la pastille et le liseré **restent** ; l'accueil ajoute l'aide « Tu es en Vue collaborateur : tu vois seulement ta fiche. » (M-VUE-11).
- **Tablette horizontale** (≥ 1024 px) : disposition ordinateur ; en dessous : C-40.

### 4.3 C-40 — Sélecteur de vue (téléphone et tablette verticale)

**Changement par rapport à R-18 §10.2** (QC-05) : le sélecteur est placé **juste au-dessus de la barre du bas**, dans la zone du pouce, **sans ajouter de 5e entrée** (la charte limite la barre à 4 entrées). L'en-tête garde le logo et l'avatar, sans pastille (un seul rappel de vue, pas deux).

```
Au repos (MANAGER, Vue manager) :
┌────────────────────────────────┐
│ (JR) jules.                    │
│ ════ liseré de la vue ═════════ │
│ …contenu de la page…           │
│ Projet M2 SIRH 2026-2027 ·     │
│ données fictives               │
├────────────────────────────────┤
│ ▣ Vue manager        Changer ▴ │  ← bande de 44 px de haut, appuyable sur toute sa largeur
├────────────────────────────────┤
│ Accueil Agenda Équipe   Moi    │
└────────────────────────────────┘

Après un appui : feuille qui monte du bas, plein écran
┌────────────────────────────────┐
│ Changer de vue            [×]  │
├────────────────────────────────┤
│ ┌────────────────────────────┐ │
│ │ ✔ Vue manager              │ │
│ │ Ton équipe : demandes à    │ │
│ │ valider, absences.         │ │
│ │ (vue actuelle)             │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Vue collaborateur          │ │
│ │ Seulement tes propres      │ │
│ │ informations.              │ │
│ └────────────────────────────┘ │
│ Une vue ne te donne jamais     │
│ plus de droits : elle limite   │
│ ce que tu vois et ce que tu    │
│ peux faire.                    │
└────────────────────────────────┘
```

- Choix de 56 px de haut, **un appui = changement** ; fermeture par « × », par le geste « retour » ou en appuyant hors de la feuille.
- La bande n'existe **que si la personne a au moins 2 vues** ; un COLLABORATEUR ne voit rien. La bande se masque quand le clavier est ouvert, comme la barre du bas.
- Pour le RH_ADMIN, l'entrée « Admin » et l'avatar (« Ma fiche ») ne changent pas.
- **Aucun** défilement horizontal ; boutons ≥ 44 px ; le libellé « Vue RH » reste entier à 320 px.

### 4.4 C-41 — Après le changement et cas particuliers

**a) Formulaire non enregistré avant de quitter** (RG-GTA-97 pt 5). La fenêtre s'ouvre **avant** que la vue change, pour tout formulaire modifié : poser un congé, motif de refus, correction d'avertissement, commentaire…

```
┌───────────────────────────────────────────────────────────────┐
│ Changer de vue sans enregistrer ?                         [×] │
├───────────────────────────────────────────────────────────────┤
│ Tu as des modifications non enregistrées dans « Poser un      │
│ congé ». Si tu changes de vue, elles seront perdues.          │
│ Un brouillon déjà enregistré, lui, est conservé.              │
│                                                               │
│            [ Rester ici ]   [ Changer de vue sans enregistrer ]│
└───────────────────────────────────────────────────────────────┘
```

- Focus sur « **Rester ici** ». Le nom du formulaire est repris dans le texte. Le point « brouillon conservé » ne s'affiche que pour une demande d'absence qui a un brouillon enregistré (RG-GTA-65).
- Sur téléphone : plein écran, boutons empilés, « Rester ici » en premier.
- Même fenêtre si la personne **ferme l'onglet** ou recharge (message natif du navigateur, non personnalisable) : non maquettable, signalé au développeur.

**b) Après le changement : accueil de la nouvelle vue**

```
Vue manager (ordinateur) :
│ [ ▣ Vue manager ▾ ]                                                                          │
│ Notification (5 s) : « Tu es passé(e) en Vue manager. »                                      │
│ Salut Julie !   (Jules)                                                                      │
│ Chercher un collaborateur [ …… ]                                                             │
│ Demandes à valider (2) …                                                                     │
```

Les alertes visibles dès la connexion (CDC §11) sont **celles de la vue** : demandes en attente en Vue manager ; formulaire à signer et solde en Vue collaborateur ; bannières d'import en Vue RH.

**c) « Tes droits ont changé » (RG-GTA-99 pt 2)** — profil modifié par un réimport pendant la session (ex. 1002 devient COLLABORATEUR) : au prochain clic, la personne arrive en Vue collaborateur avec un encadré **qui ne se ferme pas tout seul** :

```
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [!] Tes droits ont changé. Tu es passé(e) en Vue collaborateur.                          │ │
│ │     Si tu penses que c'est une erreur, contacte le service RH.          [ J'ai compris ] │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

- « J'ai compris » ferme l'encadré **sans rien mémoriser** : il ne revient pas au prochain affichage de la même session, ni à la connexion suivante.
- Sur téléphone : encadré pleine largeur sous l'en-tête, bouton « J'ai compris » de 48 px.
- Aucun contenu de l'ancienne vue n'est affiché ; un formulaire ouvert est **perdu sans fenêtre** (la vue n'existe plus) : l'encadré dit « Tes modifications n'ont pas été enregistrées. » si un formulaire était en cours (M-VUE-03b).
- **Autre onglet resté sur l'ancienne vue** : « Ta vue a changé. Recharge la page. » (M-VUE-02) avec bouton « Recharger » ; aucune action n'est exécutée.

**d) La Vue manager d'un RH_ADMIN disparaît** (RG-GTA-99 pt 3) : plus personne d'actif dans sa ligne, au prochain affichage : « La Vue manager n'est plus disponible : plus personne d'actif dans ton équipe. Tu es passé(e) en Vue RH. » (M-VUE-04, texte **proposé**, la règle ne donne pas de message).

**e) Compte devenu inactif** : déconnexion avec M-CNX-06 : « Ta session a été fermée car ton compte n'est plus actif. Contacte le service RH. »

**f) Cas « Aucun collaborateur dans ton équipe »** (MANAGER en Vue manager dont la ligne n'a plus personne d'actif ; RG-GTA-95 pt 3). La Vue manager **reste proposée**.

```
Accueil en Vue manager, équipe vide (ordinateur) :
│ [ ▣ Vue manager ▾ ]                                                                          │
│ Salut Jean ! (petit Jules)                                                                   │
│ Chercher un collaborateur  [ Nom, prénom, poste ou identifiant        ]                      │
│                                                                                              │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ Aucun collaborateur dans ton équipe pour le moment.                                      │ │
│ │ Dès qu'une personne active te sera rattachée, tu verras ici ses demandes d'absence et    │ │
│ │ qui est absent.                                                                          │ │
│ │ ▸ Passer en Vue collaborateur                                                            │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │

Liste « Équipe » : une seule ligne, la sienne, avec ○ Toi.
« Qui est absent cette semaine ? », « Jours d'absence du mois » : « Aucune absence à afficher : ton équipe est vide. »
Bouton « Exporter en Excel » : inactif, avec le texte « Aucune ligne à exporter. » (voir C-44)
```

- Sur téléphone : même carte pleine largeur, le lien « Passer en Vue collaborateur » devient un bouton secondaire de 48 px qui ouvre la feuille de C-40 (pas d'impasse).
- Si la personne cherche dans la barre de recherche : seule sa propre fiche peut sortir (RG-GTA-102).

---

## 5. Partie C — Export Excel (RH_ADMIN en Vue RH, MANAGER en Vue manager)

> **R-17 reste valable** pour la fenêtre générale, le toast, les messages et le nom du fichier. Ce chapitre l'étend aux **6 tableaux** et aux états manquants.

### 5.1 C-42 — Où se trouve le bouton « Exporter en Excel »

Un **seul composant** sur tous les tableaux : bouton **secondaire** (fond blanc, bordure, icône « télécharger »), libellé **« Exporter en Excel »**, placé **en haut à droite du tableau**, à la hauteur de son titre ou de sa barre de filtres. Il n'est **jamais** le bouton principal d'un écran.

| # | Tableau | Où | RH_ADMIN (Vue RH) | MANAGER (Vue manager) | COLLABORATEUR | Nom du fichier (RG-GTA-108) |
|---|---|---|---|---|---|---|
| 1 | **Liste des collaborateurs** | En-tête de la liste (R-13), à côté de « Importer un fichier CSV » | oui | oui (liste « Équipe ») | **aucun bouton** | `sirh_collaborateurs_2026-12-15_14h30.xlsx` |
| 2 | **Qui est absent cette semaine ?** | En-tête de la carte du tableau de bord / de l'agenda d'équipe (écran hôte à maquetter, QC-08) | oui | oui | aucun bouton | `sirh_absents-semaine_2026-12-14_09h05.xlsx` |
| 3 | **Jours d'absence par collaborateur sur le mois** | En-tête de la carte correspondante (idem) | oui | oui | aucun bouton | `sirh_jours-absence-mois_2026-12-15_14h30.xlsx` |
| 4 | **Avertissements du rapport d'import** | Bloc « 3. Détail des anomalies », à droite des filtres (C-31) | oui | aucun bouton | aucun bouton | `sirh_import-avertissements_2026-12-15_14h30.xlsx` |
| 5 | **Historique des rejets, incohérences, corrections** | Onglet « Rejets » du Suivi des imports, à droite du filtre « Type » | oui | aucun bouton | aucun bouton | `sirh_import-historique-rejets_2026-12-15_14h30.xlsx` |
| 6 | **Historique des imports** | Onglet « Imports » du Suivi des imports | oui | aucun bouton | aucun bouton | `sirh_import-historique_2026-12-15_14h30.xlsx` |

**Aucun autre tableau n'a ce bouton** : ni les demandes d'absence, ni le journal des absences, ni les candidats, ni les entretiens (RG-GTA-104 pt 2). « Aucun bouton » signifie **bouton absent**, pas grisé (CDC §5.1).

**Règles communes** :
- Le bouton exporte **ce qui est affiché** : filtres, recherche, tri, colonnes choisies, **toutes les pages** (RG-GTA-105). Le texte de la fenêtre le rappelle.
- **Liste vide** (aucune ligne après filtre) : le bouton est **actif visuellement mais désactivé** (`aria-disabled`), et le texte « Aucune ligne à exporter. » est **écrit juste dessous ou à côté** (jamais seulement dans une infobulle).
- **Chargement de la liste en cours** : bouton désactivé, texte « Je charge la liste… » déjà affiché.
- **Téléphone** : le bouton devient **pleine largeur**, placé **sous la liste ou la carte**, avant la pagination (R-14) ; hauteur 48 px ; libellé inchangé.
- Aucun autre mot : pas « Download », « XLS », « Télécharger le tableau ».

**Ordinateur — exemple, tableau 4 (rapport)** :

```
│ Raison : [v Toutes ]   État : [v À corriger (1) ]   Identifiant : [____]   [ Exporter en Excel ] │
```

**Ordinateur — exemple, tableau 1 en Vue manager** :

```
│ Équipe · 14 collaborateurs actifs                              [ Exporter en Excel ]         │
```

**Ordinateur — liste vide (état désactivé)** :

```
│ Aucun collaborateur ne correspond à ces filtres.  [ Retirer les filtres ]                    │
│ [ Exporter en Excel ]   Aucune ligne à exporter.                                             │
```

### 5.2 C-43 — Fenêtre d'avertissement de confidentialité

**Elle s'ouvre à chaque clic** sur « Exporter en Excel » (pas de « ne plus me le montrer »). Corps de la fenêtre de R-17 conservé, **avec les ajouts suivants** (en gras).

**Variante tableau 1 — liste des collaborateurs (RH_ADMIN, 12 lignes)** :

```
┌───────────────────────────────────────────────────────────────┐
│ Exporter la liste des collaborateurs                      [×] │
├───────────────────────────────────────────────────────────────┤
│ Tu vas exporter 12 lignes, toutes pages comprises.            │
│ Colonnes : Identifiant, Nom, Prénom, Poste, Service, Type de  │
│ contrat.   ▸ Voir les 6 colonnes                              │
│ Filtres appliqués : Service : IT · Statut : Actifs.           │
│ (Le texte tapé dans une recherche n'est pas écrit dans le     │
│ fichier.)                                                     │
│                                                               │
│ [!] Ce fichier contient des données personnelles. Ne le       │
│     transmets pas par e-mail et supprime-le dès que tu n'en   │
│     as plus besoin.                                           │
│                                                               │
│ Le salaire et la date de naissance ne sont jamais exportés.   │
│                                                               │
│ Nom du fichier : sirh_collaborateurs_2026-12-15_14h30.xlsx    │
│ Il contient 2 feuilles : le tableau et « Informations ».      │
│                                                               │
│                           [ Annuler ]   [ Exporter ]          │
└───────────────────────────────────────────────────────────────┘
```

**Phrase de contenu propre à chaque tableau** (ligne qui remplace « Le salaire et la date de naissance… » ou s'y ajoute) :

| Tableau | Ligne spécifique | Pourquoi |
|---|---|---|
| Liste des collaborateurs (RH) | « Le salaire et la date de naissance ne sont jamais exportés. » | RG-GTA-106 pt 2 |
| Liste des collaborateurs (manager) | Idem **+** « Ta liste ne contient que les colonnes courantes. » | Pas d'e-mail, de catégorie, de taux (RG-GTA-106) |
| Qui est absent cette semaine ? ; Jours d'absence du mois | « Le type d'absence n'est jamais exporté : seule la mention « Absent(e) » apparaît. » | Maladie = donnée de santé (RG-GTA-106 pt 2) |
| Avertissements du rapport ; Historique des rejets ; Historique des imports | « Les salaires et les dates de naissance sont remplacés par « valeur masquée ». Le fichier ne contient ni nom ni prénom. » | D-026 QR-02 |

**Autres règles** :
- **Focus sur « Annuler »** ; `Échap` ferme ; `Entrée` sur « Exporter » seulement quand il a le focus. Fenêtre accessible (rôle « boîte de dialogue », titre lu en premier, focus piégé).
- L'encadré de confidentialité est **de style « Attention »** (icône + texte), **jamais en rouge** (ce n'est pas une erreur).
- **Pas de case « J'ai compris »** ni de saisie obligatoire : le texte est lu avant de cliquer ; une case de plus créerait de l'habitude sans protéger (QC-10).
- **Nom du fichier** : montré **avant** l'export pour qu'on sache ce qui sera téléchargé ; date et heure de Paris ; **jamais** de nom, d'identifiant, de filtre ni de texte de recherche (RG-GTA-108).
- **Feuille « Informations »** (non maquettable, signalée au développeur) : titre du tableau, date et heure, vue (« Vue RH » ou « Vue manager »), nombre de lignes, « Document confidentiel — données personnelles. Ne pas diffuser. » ; **ni auteur, ni texte de recherche**.
- **Téléphone** : fenêtre **plein écran** ; en-tête « Exporter la liste » avec « × » ; textes identiques ; boutons empilés : « Exporter » (principal), puis « Annuler ». Le nom du fichier est sur 2 lignes si besoin, sans coupure au milieu d'un mot.

```
┌────────────────────────────────┐
│ Exporter la liste          [×] │
├────────────────────────────────┤
│ Tu vas exporter 12 lignes,     │
│ toutes pages comprises.        │
│ Colonnes : Identifiant, Nom,   │
│ Prénom, Poste, Service, Type   │
│ de contrat.                    │
│ Filtres : Service IT · Actifs. │
│                                │
│ [!] Ce fichier contient des    │
│ données personnelles. Ne le    │
│ transmets pas par e-mail et    │
│ supprime-le dès que tu n'en as │
│ plus besoin.                   │
│                                │
│ Le salaire et la date de       │
│ naissance ne sont jamais       │
│ exportés.                      │
│                                │
│ Fichier :                      │
│ sirh_collaborateurs_2026-12-   │
│ 15_14h30.xlsx                  │
│ ┌────────────────────────────┐ │
│ │ Exporter                   │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Annuler                    │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

### 5.3 C-44 — États de l'export

Tous les états s'affichent **dans la fenêtre** (ou, pour « prêt », dans une notification) ; aucun n'utilise un code technique ni le mot « serveur ».

| État | Ordinateur | Téléphone | Message |
|---|---|---|---|
| **En préparation** (après « Exporter ») | Bouton « Je prépare ton fichier… » + roue, boutons inactifs, fenêtre non fermable par erreur ; annoncé aux lecteurs d'écran ; au-delà de 5 s : « Ça prend plus de temps que prévu… » ; au-delà de 15 s : état « Erreur » | Idem plein écran | M-EXP-08, 09 |
| **Prêt** | La fenêtre se ferme ; notification qui **reste 8 s** : « C'est prêt : le fichier est téléchargé. » avec le nom du fichier ; le navigateur affiche aussi la ligne du téléchargement ; le focus revient sur le bouton « Exporter en Excel » | Notification : « C'est prêt : le fichier est dans tes téléchargements. » | M-EXP-07 |
| **Trop de lignes** (plus de 5 000) | Fenêtre en **état bloqué** dès l'ouverture si le total est connu : le texte remplace le contenu, **seul bouton « Fermer »** ; si le dépassement n'est connu qu'au clic, même texte dans la fenêtre | Idem plein écran | M-EXP-01 |
| **Aucune ligne** | Bouton désactivé **et** texte visible « Aucune ligne à exporter. » ; si le serveur le refuse quand même (liste vidée entre-temps) : même texte dans une notification d'erreur | Idem | M-EXP-02 |
| **Limite d'exports** (5 par tranche de 10 minutes) | Dans la fenêtre, à la place du contenu : encadré info, bouton « Fermer ». Le bouton « Exporter en Excel » de la page **reste actif** | Idem | M-EXP-03 |
| **Colonne non disponible** (appel anormal) | Encadré d'erreur, bouton « Fermer » ; rien n'est exporté | Idem | M-EXP-04 |
| **Droits insuffisants** (appel direct, vue changée) | Notification d'erreur qui ne se ferme pas seule | Idem | M-ACC-05 ; M-VUE-02 |
| **Erreur de connexion ou du serveur** | Encadré d'erreur avec **« Réessayer »** (même fenêtre) ; rien n'a été téléchargé | Idem | M-EXP-06 |
| **Session expirée** | Retour à la connexion | Idem | M-CNX-07 |

**Exemple — trop de lignes (ordinateur)** :

```
┌───────────────────────────────────────────────────────────────┐
│ Impossible d'exporter                                     [×] │
├───────────────────────────────────────────────────────────────┤
│ [X] Trop de lignes : affine ta recherche ou tes filtres.      │
│     Un fichier ne peut pas contenir plus de 5 000 lignes ;    │
│     ton tableau en contient 5 312. Ajoute par exemple un      │
│     filtre de service, puis recommence.                       │
│                                                               │
│                                           [ Fermer ]          │
└───────────────────────────────────────────────────────────────┘
```

**Exemple — trop d'exports** : « [i] Trop d'exports pour le moment. Réessaie dans quelques minutes. Tu peux faire 5 exports toutes les 10 minutes. » (limite de QD-21 acceptée par D-054).

**Cas de la même personne qui exporte deux fois la même minute** : même nom de fichier ; le navigateur ajoute son suffixe ; ce n'est pas une erreur.

---

## 6. Catalogue des messages (tutoiement, numérotés)

Chaque message dit **ce qui se passe, pourquoi et quoi faire**. Codes **M-COR**, **M-VUE**, **M-EXP** : ils ne s'affichent pas. Les codes M-CNX et M-ACC viennent de `messages-tutoiement.md` (inchangés). Les textes entre guillemets venant d'une règle validée sont repris tels quels ; les phrases ajoutées pour expliquer ou guider sont signalées par « + ».

### 6.1 Correction d'avertissement (M-COR)

| Code | Situation | Message | Où |
|---|---|---|---|
| M-COR-01 | État | « À corriger » (icône `[!]`) | Rapport |
| M-COR-02 | État | « Information » + « Rien à corriger. » | Rapport |
| M-COR-03 | État | « Corrigé le 30/11/2026 par 1091 » + « ▸ Voir la trace » | Rapport |
| M-COR-03b | État (QRA-03) | « Vérifié le 30/11/2026 par 1091 » + « ▸ Voir la trace » | Rapport |
| M-COR-03c | État | « Issu d'une correction » | Rapport |
| M-COR-04 | Propre fiche | « Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN. » | Rapport ; refus de l'appel direct |
| M-COR-05 | Seul RH_ADMIN actif concerné | « Aucun autre RH_ADMIN actif ne peut traiter cette fiche. » + « Corrige la valeur dans ton fichier source, puis réimporte-le. » | Rapport |
| M-COR-06 | Avertissement périmé | « Cet avertissement ne concerne plus la fiche actuelle. » | Rapport, formulaire |
| M-COR-07 | Ligne en incohérence | « Pas encore de fiche : traite d'abord la ligne. » (+ lien « Traiter ») | Rapport |
| M-COR-08 | Ligne rejetée | « Ligne non importée : corrige ton fichier, puis réimporte-le. » | Rapport |
| M-COR-09 | Rapport trop ancien (QC-11) | « Ce rapport est trop ancien pour être corrigé ici. Corrige ton fichier source, puis réimporte-le. » | Rapport |
| M-COR-10 | Titre du refus | « La correction n'a pas été enregistrée. » + « La fiche n'a pas été modifiée. » | Formulaire |
| M-COR-11 | Motif manquant (manager) | « Choisis un motif de correction. » | Formulaire |
| M-COR-12 | Aucune modification | « Aucune modification : la valeur saisie est la même que la valeur actuelle. Change-la, ou utilise « Confirmer sans modifier » si tu as vérifié qu'elle est juste. » (+) | Formulaire |
| M-COR-13 | Date invalide | « Cette date n'existe pas ou n'est pas écrite au format JJ/MM/AAAA. Choisis-la dans le calendrier. » (+) | Champ date |
| M-COR-14 | CDD ou Stage sans fin | « Une date de fin est obligatoire pour un CDD. Saisis la date de fin prévue au contrat. » (« pour un stage » pour un Stage) (+) | Champ date de fin |
| M-COR-15 | Fin avant embauche | « La date de fin de contrat (30/04/2025) est avant la date d'embauche (01/05/2025). Choisis une date après le 01/05/2025. » (+) | Champ date de fin |
| M-COR-16 | Manager indisponible | « Ce manager n'est plus disponible (inactif ou introuvable). Choisis un autre manager ou « Sans manager ». » (+) | Champ manager |
| M-COR-17 | Boucle | « Ce manager fait partie de l'équipe de cette personne : cela créerait une boucle. Choisis un autre manager ou « Sans manager ». » (+) | Champ manager |
| M-COR-18 | Fiche modifiée depuis | « Cette fiche a été modifiée depuis que tu as ouvert cette page. Ta correction n'a pas été enregistrée. Actualise la page pour voir les valeurs à jour. » (+ sur la formulation de rgpd) | Formulaire |
| M-COR-19 | Dernier RH_ADMIN | « Cette correction rendrait inactif le dernier RH_ADMIN actif : il doit toujours en rester au moins un. Rien n'a été modifié. » (+) | Formulaire |
| M-COR-20 | Déjà corrigé | « Cet avertissement a déjà été corrigé par 1093 le 30/11/2026 à 10:42. Ta correction n'a pas été enregistrée. » | Formulaire |
| M-COR-21 | Champ interdit (appel anormal) | « Champ non modifiable. Rien n'a été enregistré. » | Refus du serveur |
| M-COR-22 | CDI : choix incomplet | « Choisis « Supprimer la date de fin » ou saisis la nouvelle date. » (+) | Formulaire |
| M-COR-23 | Confirmation de statut | Voir C-36 : « Cette correction rendra 1054 inactif (contrat échu le 31/10/2026) et désactivera son compte. » / « Cette correction rendra 1054 actif : son compte sera réactivé. » | Fenêtre |
| M-COR-24 | Succès : corrigé | « C'est corrigé. L'avertissement est marqué « Corrigé le 30/11/2026 par 1091 ». » (+) | Formulaire |
| M-COR-25 | Succès : subsiste | « La nouvelle valeur est enregistrée, mais l'avertissement reste : l'âge à l'embauche est encore inférieur à 16 ans. » (+) | Formulaire |
| M-COR-26 | Succès : nouvel avertissement | « La correction est enregistrée. Elle fait apparaître un nouvel avertissement : … Il est ajouté au rapport avec la mention « Issu d'une correction ». » (+) | Formulaire |
| M-COR-27 | Succès : vérification | « C'est noté. L'avertissement est marqué « Vérifié le 30/11/2026 par 1091 ». La fiche n'a pas été modifiée. » (+) | Rapport |
| M-COR-28 | Erreur technique | « La correction n'a pas pu être enregistrée (connexion interrompue). Rien n'a été modifié. Vérifie ta connexion, puis réessaie. » (+) | Formulaire |
| M-COR-29 | Rappel commentaire | « N'indique aucune information personnelle (santé, situation familiale…). » | Formulaire, C-35 |
| M-COR-30 | Résumé du rapport | « Aujourd'hui : 1 à corriger · 0 corrigé · 0 vérifié · 61 information » | Rapport |
| M-COR-31 | Liste vide après filtre | « Aucun avertissement ne correspond à ce filtre. ▸ Afficher toutes les anomalies » | Rapport |
| M-COR-32 | Accès sans droit (page) | M-ACC-01 à 04 : « Oups, cette page n'est pas pour toi. » | Tous les autres profils et vues |
| M-COR-33 | Action sans droit (appel direct) | M-ACC-05 : « Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH. » | Refus du serveur |

### 6.2 Vues (M-VUE)

| Code | Situation | Message | Où |
|---|---|---|---|
| M-VUE-01 | Vue demandée non autorisée | « Cette vue n'est pas disponible pour toi. » | Notification |
| M-VUE-02 | Vue périmée (autre onglet, rôle changé) | « Ta vue a changé. Recharge la page. » + bouton « Recharger » | Encadré ; aucune action exécutée |
| M-VUE-03 | Droits modifiés pendant la session | « Tes droits ont changé. Tu es passé(e) en Vue collaborateur. » (nom de la vue réelle) + « Si tu penses que c'est une erreur, contacte le service RH. » (+) + « J'ai compris » | Accueil de la nouvelle vue |
| M-VUE-03b | Formulaire perdu à cause du changement de droits | « Tes modifications n'ont pas été enregistrées. » (ajouté à M-VUE-03 si un formulaire était en cours) (+) | Idem |
| M-VUE-04 | Vue manager d'un RH_ADMIN disparue | « La Vue manager n'est plus disponible : plus personne d'actif dans ton équipe. Tu es passé(e) en Vue RH. » (+, texte à valider) | Accueil |
| M-VUE-05 | MANAGER sans équipe | « Aucun collaborateur dans ton équipe pour le moment. » + « Dès qu'une personne active te sera rattachée, tu verras ici ses demandes d'absence et qui est absent. » (+) | Accueil, liste |
| M-VUE-06 | Changement réussi | « Tu es passé(e) en Vue manager. » (Vue RH / Vue collaborateur) | Notification, annonce vocale |
| M-VUE-07 | Formulaire non enregistré | Titre : « Changer de vue sans enregistrer ? » ; texte : « Tu as des modifications non enregistrées dans « … ». Si tu changes de vue, elles seront perdues. » ; « Un brouillon déjà enregistré, lui, est conservé. » (si brouillon) ; boutons : « Rester ici », « Changer de vue sans enregistrer » | Fenêtre |
| M-VUE-08 | Adresse d'une autre vue tapée à la main | « Oups, cette page n'est pas pour toi. » (M-ACC-01 à 04) | Page |
| M-VUE-09 | Action RH tentée en Vue collaborateur ou manager | M-ACC-05 | Notification |
| M-VUE-10 | Compte devenu inactif | M-CNX-06 : « Ta session a été fermée car ton compte n'est plus actif. Contacte le service RH. » | Connexion |
| M-VUE-11 | Aide en Vue collaborateur | « Tu es en Vue collaborateur : tu vois seulement ta fiche. » | Accueil |
| M-VUE-12 | Aide du sélecteur | « Une vue ne te donne jamais plus de droits : elle limite ce que tu vois et ce que tu peux faire. » (remplace « Ta vue change ce que tu vois, jamais tes droits. » de R-18, voir QC-05) | Sélecteur |
| M-VUE-13 | Explications des vues | « Vue RH : toute l'entreprise, import, absences à valider. » · « Vue manager : ton équipe, demandes à valider, absences. » · « Vue collaborateur : seulement tes propres informations. » | Sélecteur |

### 6.3 Export (M-EXP)

| Code | Situation | Message | Où |
|---|---|---|---|
| M-EXP-01 | Plus de 5 000 lignes | « Trop de lignes : affine ta recherche ou tes filtres. » + « Un fichier ne peut pas contenir plus de 5 000 lignes ; ton tableau en contient 5 312. Ajoute par exemple un filtre de service, puis recommence. » (+) | Fenêtre bloquée |
| M-EXP-02 | Aucune ligne | « Aucune ligne à exporter. » | À côté du bouton |
| M-EXP-03 | Trop d'exports | « Trop d'exports pour le moment. Réessaie dans quelques minutes. » + « Tu peux faire 5 exports toutes les 10 minutes. » (+) | Fenêtre |
| M-EXP-04 | Colonne interdite ou inconnue | « Colonne non disponible. Rien n'a été exporté. Recharge la page, puis réessaie. » (+) | Fenêtre |
| M-EXP-05 | Droits | M-ACC-05 | Notification |
| M-EXP-06 | Erreur technique | « L'export n'a pas pu aboutir (connexion interrompue). Rien n'a été téléchargé. Vérifie ta connexion, puis réessaie. » (+) | Fenêtre |
| M-EXP-07 | Prêt | « C'est prêt : le fichier est téléchargé. » (téléphone : « … est dans tes téléchargements. ») | Notification |
| M-EXP-08 | En préparation | « Je prépare ton fichier… » | Bouton |
| M-EXP-09 | Préparation longue | « Ça prend plus de temps que prévu… » | Fenêtre |
| M-EXP-10 | Avertissement de confidentialité | « Ce fichier contient des données personnelles. Ne le transmets pas par e-mail et supprime-le dès que tu n'en as plus besoin. » | Fenêtre (tous les tableaux) |
| M-EXP-11 | Colonnes jamais exportées | « Le salaire et la date de naissance ne sont jamais exportés. » | Fenêtre (listes) |
| M-EXP-12 | Absences | « Le type d'absence n'est jamais exporté : seule la mention « Absent(e) » apparaît. » (+) | Fenêtre (tableaux 2 et 3) |
| M-EXP-13 | Tableaux d'import | « Les salaires et les dates de naissance sont remplacés par « valeur masquée ». Le fichier ne contient ni nom ni prénom. » (+) | Fenêtre (tableaux 4 à 6) |
| M-EXP-14 | Colonnes du manager | « Ta liste ne contient que les colonnes courantes. » (+) | Fenêtre (manager) |
| M-EXP-15 | Vue ou droits changés | M-VUE-02 | Notification |
| M-EXP-16 | Session expirée | M-CNX-07 | Connexion |

---

## 7. Libellés et vocabulaire (complète la section 14 de `recherche-collaborateurs.md`)

| Élément | Libellé retenu | À éviter |
|---|---|---|
| Action | « Corriger » ; « Corriger un avertissement » | « Modifier », « Résoudre », « Fix » |
| États | « À corriger » ; « Information » ; « Corrigé le JJ/MM/AAAA par 10xx » ; « Vérifié le JJ/MM/AAAA par 10xx » ; « Issu d'une correction » | « Résolu », « Ignoré », « OK » |
| Colonne ajoutée au rapport | « Suite à donner » | « Action », « Statut » (déjà pris par actif / inactif) |
| Filtre | « État » : Tous les états · À corriger · Corrigé · Vérifié · Information | — |
| Valeur juste | « Confirmer sans modifier » ; « Vérifié » | « Ignorer », « Passer outre » |
| Formulaire | « Valeur actuelle » ; « Nouvelle valeur » ; « Pour t'aider (lecture seule) » ; « Commentaire (facultatif) » ; « Motif de la correction » ; « Enregistrer la correction » ; « Retour au rapport » | « Ancienne valeur », « Submit », « Sauvegarder » |
| Confirmation de statut | « Cette correction change le statut de 1054 » ; « Confirmer la correction » | « Désactivation », « Compte bloqué » |
| Trace | Types « Avertissement corrigé » et « Avertissement vérifié » | « Modification », « Log » |
| Vues | « Vue RH » ; « Vue manager » ; « Vue collaborateur » ; « Changer de vue » ; « (vue actuelle) » | « Mode », « Profil », « Rôle actif » |
| Fenêtre de bascule | « Changer de vue sans enregistrer ? » ; « Rester ici » ; « Changer de vue sans enregistrer » | « Quitter », « Perdre » |
| Droits changés | « Tes droits ont changé. Tu es passé(e) en Vue … » ; « J'ai compris » | « Session modifiée », « Rôle mis à jour » |
| Export | « Exporter en Excel » ; fenêtre « Exporter la liste … » ; « Exporter » ; « Annuler » ; « Fermer » ; feuille « Informations » | « Télécharger en XLS », « Extraire », « Dump » |
| Contenu exporté | « lignes » ; « colonnes » ; « toutes pages comprises » ; « Filtres appliqués » | « enregistrements », « champs » |
| Nom de fichier | `sirh_<tableau>_AAAA-MM-JJ_HHhMM.xlsx` (voir C-42) | Nom de personne, identifiant, filtre |
| Personne | « collaborateur » ; « Toi » (badge) | « utilisateur », « salarié » |

---

## 8. Accessibilité (récapitulatif)

- **Contrastes AA** de la charte : texte sur fonds de statut (≥ 6,6:1) ; poudré + terracotta foncé pour la pastille ; `#9A8A80` interdit pour une information.
- **Information jamais portée par la couleur seule** : états de l'avertissement (icône + mot), vue active (icône + mot + liseré), refus (icône [X] + texte + bordure), « Attention » de l'export (icône + texte).
- **Clavier** : tableau du rapport, bouton « Corriger », champs de date (saisie JJ/MM/AAAA possible sans souris), liste de managers avec saisie, pastille de vue (menu à flèches), fenêtres (focus piégé, focus initial sur « Annuler » ou « Rester ici », `Échap` ferme).
- **Lecteurs d'écran** : libellé complet du bouton « Corriger » ; encadré de refus annoncé en alerte ; changement de vue annoncé (« Tu es passé(e) en Vue manager. ») ; état « Corrigé » annoncé au retour ; préparation de l'export annoncée ; chaque champ a un libellé ; l'aide est rattachée au champ.
- **Retour de focus** : après chaque fenêtre ou formulaire, le focus revient sur l'élément qui l'a ouvert (bouton « Corriger », pastille, bouton « Exporter en Excel »).
- **Tactile** : cibles ≥ 44 px ; boutons des fenêtres de 48 px ; aucune action qui dépende du survol ; pas de glisser-déposer.
- **Mouvement** : animations ≤ 200 ms, désactivées si la personne le demande ; la roue de chargement devient un texte fixe.
- **Responsive** : ordinateur ≥ 1024 px (13 pouces inclus, 1280 px) ; en dessous (tablette verticale, téléphone 390 px) : cartes, fenêtres en plein écran, aucun défilement horizontal de la page.

---

## 9. Questions pour l'équipe (avec recommandation)

| N° | Question | Options | Recommandation ux-ui |
|---|---|---|---|
| **QC-01** | **« Confirmer sans modifier »** (QRA-03, validée « A » par D-059) n'a pas de règle numérotée dans `docs/regles/rectifications-d053.md`. Trois points à trancher par rh-metier : (a) sur **quels** avertissements est-il proposé ? (b) la propre fiche est-elle exclue ? (c) comment est-il compté (« dont N corrigés ») ? | (a) A. Les 3 avertissements de dates seulement ; B. Les 5 ; (b) A. exclue comme la correction ; B. permise ; (c) A. compteur séparé « vérifiés » ; B. compté comme corrigé | (a) **A** : « Manager = soi-même » et « Boucle » sont des erreurs de structure, pas des valeurs « justes » ; (b) **A** (séparation des tâches, D-031) ; (c) **A** (ne pas faire croire que la donnée a été changée). La maquette suit ces choix. |
| **QC-02** | **Motif de correction** : rgpd-securite (QD-03, accepté par D-054) demande un motif en liste pour salaire, profil, e-mail **et manager** ; rh-metier (RG-GTA-91) ne prévoit qu'un commentaire facultatif. Les colonnes corrigeables étant des dates et le manager, **seul le manager** est concerné | A. Motif obligatoire (liste courte) pour la correction du **manager** seulement ; B. Aucun motif ; C. Motif pour toutes les corrections | **A** : un changement de manager modifie les droits et les valideurs. Liste : « Erreur de saisie dans le fichier », « Régularisation demandée par la direction », « Autre ». La maquette suit A. Le motif ira dans la trace. |
| **QC-03** | Après un enregistrement réussi, que fait l'écran ? | A. Reste sur le formulaire avec l'encadré de résultat puis « Retour au rapport » ; B. Retour automatique au rapport avec une notification | **A** : la personne lit le résultat (surtout « l'avertissement reste » et « nouvel avertissement »). La maquette suit A. |
| **QC-04** | **Contexte affiché** dans le formulaire : RG-GTA-89 dit « les autres informations s'affichent en lecture seule » | A. Seulement ce qui aide (type de contrat, service, manager, dates utiles) + lien vers la fiche ; B. Toute la fiche, y compris salaire et e-mail | **A** : minimisation (rgpd) ; le salaire n'est pas utile à ces 5 corrections. |
| **QC-05** | **Sélecteur de vue sur téléphone** : R-18 le plaçait dans l'en-tête ; la charte limite la barre du bas à 4 entrées | A. **Bande de 44 px au-dessus de la barre du bas** (pastille retirée de l'en-tête) ; B. 5e entrée « Vue » dans la barre ; C. Pastille dans l'en-tête (R-18) | **A** : zone du pouce, un seul rappel permanent de la vue, pas de 5e entrée. Cela **modifie R-18 §10.2** et la phrase d'aide (M-VUE-12) : « Ta vue change ce que tu vois, jamais tes droits » devenait inexact depuis que la vue **plafonne** les droits (QRV-01, option B). |
| **QC-06** | **Où arrive-t-on après un changement de vue ?** (la page actuelle peut ne pas exister dans la nouvelle vue) | A. Toujours à l'accueil de la nouvelle vue ; B. Sur la même page si elle existe | **A** : prévisible, sans message « Oups » après un clic volontaire. |
| **QC-07** | **Message quand la Vue manager d'un RH_ADMIN disparaît** (RG-GTA-99 pt 3 ne donne pas de texte) | Texte proposé M-VUE-04 | À valider (texte seulement, aucune règle ajoutée). |
| **QC-08** | **Écran hôte des tableaux 2 et 3** (« Qui est absent cette semaine ? », « Jours d'absence du mois ») : le tableau de bord manager n'est pas encore maquetté (règles RG-GTA-110 et suivantes à venir) | A. Bouton à l'emplacement générique décrit en C-42 ; B. Attendre la maquette du tableau de bord | **A** : la maquette du tableau de bord reprendra ce composant tel quel. |
| **QC-09** | **Tableau 4 « Avertissements du rapport »** : l'écran « Détail des anomalies » mélange rejets, incohérences et avertissements ; le tableau exporté s'appelle « avertissements » mais a une colonne « Niveau » | A. L'export reprend **ce qui est affiché** (filtres inclus ; par défaut « Tout ») ; B. Toujours seulement les avertissements | **A** (« ce que je vois est ce que j'exporte », RG-GTA-105) ; le nom du fichier ne change pas. À confirmer par rh-metier. |
| **QC-10** | **Case « J'ai compris »** dans la fenêtre de confidentialité | A. Aucune case (texte lu avant « Exporter ») ; B. Case obligatoire | **A** : une case cochée par réflexe n'ajoute pas de protection. |
| **QC-11** | **Rapport conservé plus de 6 mois** (D-033) : rgpd-securite (QD-04, accepté par D-054) refuse la correction au-delà ; `rectifications-d053.md` de rh-metier ne le dit pas | Texte M-COR-09 (réimport) | rh-metier doit **ajouter la règle** (RG-GTA-88). Aucun effet en novembre 2026 (aucun rapport n'a 6 mois). |
| **QC-12** | **Lecture du journal des exports et des changements de vue** (RG-GTA-109 : lisible des RH_ADMIN) : aucun écran n'est maquetté ici | A. Lot suivant (« Administration › Journaux ») ; B. Hors périmètre du projet | **A** si le temps le permet ; sinon à signaler dans le rapport final comme limite. |
| **QC-13** | Pour **1094** (boucle), la liste de managers ne propose presque personne | Texte d'aide « C'est normal : presque toute l'entreprise dépend de cette personne » | À valider. |

---

## 10. Points d'attention pour le développeur

1. **Aucun contrôle par masquage seul** : le bouton « Corriger », la pastille, les boutons d'export et le sélecteur sont des aides. Le serveur relit **rôle réel, statut actif et vue active à chaque demande** (RG-GTA-98, 99 ; PV-01) ; sans vue RH active, correction, import et export RH sont refusés.
2. **Formulaire de correction** : la requête ne contient que l'identifiant de l'avertissement, les nouvelles valeurs des colonnes en cause et le motif ; **fiche, auteur, date, ancienne valeur** sont calculés par le serveur ; la valeur actuelle est **relue en base** (jamais envoyée par le navigateur) pour le contrôle d'actualité (M-COR-18).
3. **Tout ou rien** : fiche, marque « Corrigé » ou « Vérifié » et traces sont écrites en une seule opération ; deux corrections simultanées : une seule réussit (M-COR-20).
4. **Statut et effets** : recalcul comme à l'import (statut, compte, valideur des demandes en attente) ; la fenêtre C-36 s'appuie sur ce recalcul **avant** écriture.
5. **Valeurs sensibles** : date de naissance masquée à l'écran, **absente** des journaux techniques et du rapport ; dans la trace de C-38 : « valeur masquée → valeur masquée » ; jamais de nom dans le rapport ni la trace.
6. **Rapport jamais réécrit** : l'état est calculé à la consultation à partir de la trace ; les compteurs d'origine ne changent pas.
7. **Vue** : conservée **côté serveur** (jamais dans l'adresse, un champ ou le stockage du navigateur) ; changement par `POST` avec contrôle de l'origine ; pages sans cache ; **aucune donnée de la vue précédente** ne reste après un changement de vue ou une déconnexion (CT-VUE-08). Une requête sans vue = Vue collaborateur (RG-GTA-98).
8. **Fenêtre « formulaire non enregistré »** : doit connaître l'état « modifié » de **tous** les formulaires (congé, refus, correction, commentaires).
9. **Export** : recalculé par le serveur avec la requête de l'écran ; colonnes comparées à la liste autorisée (refus de **tout** l'export sinon) ; 5 000 lignes ; 5 exports par 10 minutes ; fichier **jamais conservé** ; trace écrite **avant** l'envoi ; cellules de texte protégées contre les formules (apostrophe) ; soldes et taux écrits comme nombres ; dates comme vraies dates ; feuille « Informations » ; propriétés du document sans nom de personne.
10. **Chaînes** : reprendre les textes du §6 tels quels ; les textes venant des données (commentaires, motifs) s'affichent comme du texte.
11. **Tests de jeu** : préparer la copie de test (naissance de 1077 en `2005-03-25` ; date de fin de 1054 vidée ; 1004 manager de lui-même ; 1091 avec une date de fin de CDI ; une copie où 1004 a pour manager 1091 pour la Vue manager d'un RH_ADMIN ; un tableau de 5 001 lignes). Le fichier conforme seul n'a aucun avertissement corrigeable.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : correction d'un avertissement (C-31 à C-38), changement de vue (C-39 à C-41), export Excel des 6 tableaux (C-42 à C-44) ; parcours par rôle, catalogue de messages M-COR, M-VUE, M-EXP ; questions QC-01 à QC-13. Statut « Proposée ». | agent ux-ui |
