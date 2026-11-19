# Audit technique des demandes de recadrage du 19/11/2026

> Audit en lecture seule de la branche `claude/accueil-collaborateur` (qui contient tout `main`). Aucun code modifié, aucun commit. Auteur : developpeur, à la demande de l'orchestrateur. Source : `docs/product-owner/demandes-recadrage-2026-11-19.md` (points 4 à 9). Les décisions citées sont celles de `docs/decisions.md` (D-001 à D-078).
> Unité d'effort : heures de travail d'un agent IA développeur (code + tests + vérification), hors recette testeur-qa. Risque de régression : S = faible, M = moyen, L = élevé.

## 0. Constat principal

**Une partie importante des demandes est déjà corrigée** : le lot D-052 (18/11/2026) a déjà traité la recherche, le bloc « Dernier rapport », l'aide au format, la fusion des 3 écrans de suivi, l'onglet « Moi », les colonnes de tableaux, le slogan et la police de « Valeur en cause ». Plusieurs demandes reprennent donc des points faits. Les vrais chantiers restants : barre latérale réductible, menu (regroupement + retrait d'Agenda), widget Agenda d'accueil, Jules hors barre latérale, 4 corrections d'Absences, export CSV, recherche élargie à d'autres écrans, et la « correction » des avertissements (déjà là, voir 7.2).

## 1. Tableau de synthèse

| Point | Déjà corrigé ? | Effort (h) | Régression | Migration SQL |
|---|---|---|---|---|
| 4.1 Supprimer le texte « Une vue ne te donne jamais… » | Non | 0,5 | S | Non |
| 4.2 Barre latérale réductible / redimensionnable | Non | 4 à 6 | M | Non |
| 4.3 Réorganisation du menu (3 propositions) | Partiellement (Suivi fusionné) | 2 à 4 selon option | M | Non |
| 4.4 Pas d'onglet Agenda + widget accueil | Non | 4 à 6 | M | Non |
| 5.1 Conseils de Jules hors barre latérale | Non | 3 à 5 | M | Non |
| 5.2 « Poser une question à Jules » | Roadmap seulement | 0,25 (note) | S | Non |
| 6.1 Commentaire facultatif qui ne se referme pas | Non | 0,5 | S | Non |
| 6.2 Message « La RH risque de refuser » | Non (la phrase est « risque d'être refusée ») | 0,5 | S | Non |
| 6.3 Valideur « Prénom Nom + Rôle » | Non | 3 à 5 | M | Non |
| 6.4 « RH référente » nommée | Non | inclus en 6.3 (+1) | M | Non |
| 6.5 Délégations dans Gestion des absences | Non | 2 à 3 | M | Non |
| 6.6 Vue RH : congés depuis la vue Collaborateur | Non (à confirmer) | 1 à 2 | M (droits) | Non |
| 7.1 Recherche partielle | Oui, sauf écrans d'import | 0 à 1 | S | Non |
| 7.2 Avertissements corrigeables | Oui (écran « Corriger ») | 0 (arbitrage UX : 3 à 4) | S | Non |
| 7.3 Supprimer « Dernier rapport » | Oui | 0 | : | : |
| 7.4 Aide au format en tableau | Oui | 0 | : | : |
| 7.5 Fusion Historique imports / rejets / Incohérences | Oui (1 page à 3 onglets) | 0 (option tiroir : 6 à 8) | M | Non |
| 8.1 Onglet « Moi » fusionné | Partiellement | 1 à 2 | S | Non |
| 8.2 Recherche globale depuis l'accueil | Oui (RH et manager) | 0 | : | : |
| 8.3 Tableaux : colonnes masquer / afficher / redimensionner | Oui (partiel : portée) | 1 à 3 | S | Non |
| 8.4 Export Excel et CSV | Partiellement (Excel seul) | 4 à 6 | M | Non |
| 8.5 Typographie « Valeur en cause » | Oui (à vérifier visuellement) | 0,5 | S | Non |
| 9 Nouveau slogan | Oui dans le code, partiellement sur l'accueil | 1 à 3 | S | Non |

## 2. Audit point par point

### 4.1 Supprimer « Une vue ne te donne jamais plus de droits… »

1. **Déjà corrigé ?** Non. Preuve : `src/lib/libelles.ts:751` (`aide:` du sélecteur de vue, M-VUE-12), affiché par `src/components/coquille/SelecteurVue.tsx`. Verrouillé par un test : `tests/vue-rh-import.test.tsx:109` (`toContain("Une vue ne te donne jamais plus de droits…")`). Le texte est aussi dans la maquette `docs/maquettes/corrections-vues-export.md:607, 653, 963` (M-VUE-12).
2. **Approche.** Retirer l'affichage de la phrase (et la clé `aide`), garder une version courte en `aria-label` ou `title` si l'accessibilité l'exige.
3. **Fichiers.** `src/lib/libelles.ts`, `src/components/coquille/SelecteurVue.tsx`, `tests/vue-rh-import.test.tsx`.
4. **Effort.** 0,5 h ; régression S.
5. **Migration.** Non.
6. **Ordre.** Avec le lot « menu / barre latérale » (même zone).
7. **Tests.** Remplacer l'assertion du test existant par `not.toContain`.
8. **Droits.** Aucun impact : le texte est purement informatif, le contrôle de la vue reste côté serveur (RG-GTA-95, 98).
9. **Conflits.** M-VUE-12 est validé (D-062, maquette C-31 à C-44). La suppression doit être actée par l'équipe dans `decisions.md`. Risque de compréhension : ce texte rassure sur le fait que changer de vue n'élargit rien. À remplacer éventuellement par un libellé de pastille explicite (« Vue : RH »).

### 4.2 Barre latérale : réduire, agrandir, replier

1. **Déjà corrigé ?** Non. Preuve : largeur fixe `--jules-largeur-nav: 220px` (`src/app/theme.css:61`, 200 px sous 1280 px ligne 70), appliquée par `.laterale { position: sticky; width: var(--jules-largeur-nav); flex-shrink: 0 }` (`src/components/coquille/coquille.module.css:6`). Aucun état de repli dans `Coquille.tsx`. Sous 1024 px la barre latérale est remplacée par la barre du bas (`.barreBas`).
2. **Approche.** État `largeur` (replié 64 px, normal 220 px, large 300 px, ou glissière libre 180–320 px) géré dans `Coquille.tsx` (composant déjà client), exposé en variable CSS sur `.app`. Mode replié : icônes seules, libellés en `sr-only` et `title`, pastilles de compteur conservées. Mémorisation dans `localStorage` (comme `TableauInteractif`, D-060 QF-08, aucune donnée personnelle). Poignée accessible au clavier (flèches) comme celle des tableaux. Composant à créer : `BarreLaterale` factorisée.
3. **Fichiers.** `src/components/coquille/Coquille.tsx`, `coquille.module.css`, `src/app/theme.css`, `src/components/ui/Icone.tsx` (icônes de chaque entrée : déjà portées par `EntreeNav.icone`), `src/lib/libelles.ts`.
4. **Effort.** 4 à 6 h ; régression M (toute page passe par la coquille ; `.contenu` a un `max-width: 1180px` : vérifier le rendu 13 pouces).
5. **Migration.** Non (préférence navigateur). Une préférence en base par utilisateur serait un choix supplémentaire (non recommandé).
6. **Ordre.** Après la décision de menu (4.3) et la sortie de Jules de la barre (5.1), pour ne refaire le CSS qu'une fois.
7. **Tests.** Rendu replié/déplié (`renderToStaticMarkup`), libellés accessibles en mode replié, mémorisation et bornes de largeur (fonction pure). Aucun test existant sur la largeur (0 occurrence de `jules-largeur-nav` dans `tests/`).
8. **Droits.** Aucun.
9. **Conflits.** Aucun. Charte « jules. » (D-041) : vérifier avec ux-ui que le logo et la mascotte tiennent en 64 px.

### 4.3 Réorganisation du menu (Collaborateurs / Import / Suivi)

1. **Déjà corrigé ?** Partiellement. Les 3 écrans d'historique/incohérences sont déjà fusionnés en « Suivi des imports » (`src/app/(app)/administration/suivi-imports/page.tsx`, 3 onglets : Incohérences, Imports, Rejets ; D-052 point 4). Entrées actuelles (`src/components/coquille/navigation.ts`) :
   - **Barre latérale (≥ 1024 px), tous les rôles** : Accueil, « Absences et congés » (pastille « à valider » si MANAGER/RH), **Agenda**.
   - **MANAGER (vue manager)** : + « Équipe ». **RH_ADMIN (vue RH)** : + « Collaborateurs ».
   - **RH_ADMIN seulement, groupe « Administration »** : « Import des collaborateurs », « Suivi des imports » (compteur d'incohérences), « Délégation (absences) » (seulement si RH désigné).
   - **COLLABORATEUR** : Accueil, Absences et congés, Agenda (3 entrées).
   - **Barre du bas (< 1024 px)** : Accueil, **Agenda**, « Congés », Équipe/Collaborateurs (hors COLLABORATEUR), « Admin » (RH_ADMIN, page `/administration` qui liste Import, Suivi, Délégation).
   - **Bascule de vue** (`SelecteurVue`) : un MANAGER a 2 vues (manager, collaborateur), un RH_ADMIN en a 3 ; le menu suit la vue active (`roleNav`).
   - **« Moi »** : plus d'entrée de menu (D-052 point 5, `navigation.ts` dernière ligne), mais la page `/moi` existe encore et le bloc nom + rôle (bas de la barre, en-tête mobile) y mène.
2. **Approche.** Trois options à présenter (décision d'UX, détail dans la note ux-ui) :
   - **A. « Collaborateurs » unique avec onglets** : une entrée « Collaborateurs » (RH) contenant les onglets Liste · Import · Suivi (incohérences, imports, rejets). 1 entrée au lieu de 3. Demande de recomposer 3 pages en onglets du même écran (`/collaborateurs?onglet=`). Avantage : menu minimal ; inconvénient : l'import est un usage rare, noyé dans la liste, onglets sur 2 niveaux (Suivi a déjà 3 onglets).
   - **B. Deux entrées : « Collaborateurs » (liste) et « Imports »** (dépôt + suivi fusionnés en un seul écran avec le dépôt en haut et les onglets dessous). Avantage : sépare l'usage quotidien de l'usage occasionnel ; inconvénient : 1 écran d'import plus chargé.
   - **C. Bouton « Importer » dans la liste** : menu inchangé côté Collaborateurs ; « Importer des collaborateurs » devient une action de la page Collaborateurs (tiroir de dépôt), « Suivi » devient un onglet ou un panneau « Imports » de la même page. Menu RH : Accueil, Absences, Collaborateurs. Avantage : plus petit menu, moins de clics ; inconvénient : le tiroir doit supporter le rapport (page longue) donc les routes `/administration/import/rapports/[id]` restent des pages.
   - Côté technique : seule la fonction `entreesLaterales`/`entreesBas` et les routes changent ; garder des redirections des anciennes URL (`administration/[...reste]/page.tsx` existe déjà comme filet de sécurité).
3. **Fichiers.** `src/components/coquille/navigation.ts`, `Coquille.tsx` (`enTetePour`, `astucePour`), `src/lib/liens.ts`, `src/lib/libelles.ts` (`NAVIGATION`), `src/app/(app)/administration/*`, `src/app/(app)/collaborateurs/page.tsx`, `src/app/(app)/administration/page.tsx` (page « Admin » mobile).
4. **Effort.** Option A : 4 h ; B : 2 à 3 h ; C : 5 à 6 h. Régression M.
5. **Migration.** Non.
6. **Ordre.** Avant la barre latérale repliable (4.2) et avant Agenda (4.4).
7. **Tests.** Une liste de menu par rôle et par vue (fonction pure `entreesLaterales` : aujourd'hui non testée directement), redirections, titres d'en-tête mobile.
8. **Droits.** Ne pas élargir : l'entrée n'existe que pour RH_ADMIN en vue RH, et chaque page revérifie (`rhAdminOuRefus`). Aucun risque si les gardes serveur restent intactes.
9. **Conflits.** D-052 (4) a déjà fusionné le suivi ; D-051/D-062 (menu validé par vue). À réconcilier avec RG-GTA-98 (menu selon la vue).

### 4.4 Agenda : pas d'onglet, widget sur l'accueil

1. **Déjà corrigé ?** Non. Preuves : entrée Agenda dans `navigation.ts` (barre latérale et barre du bas), page complète `src/app/(app)/agenda/page.tsx` (A-09, vue semaine, 3 périmètres).
2. **Approche.** Réutiliser le calcul serveur existant `agenda()` / `periodeAgenda()` (`src/lib/absences/services.ts`) dans un composant « widget » de l'accueil (semaine courante, compact : prochains jours, absents du jour pour un manager). Retirer l'entrée de menu. Question : que devient la page `/agenda` (semaine complète) ? Trois choix : (a) la supprimer, donc perdre la navigation semaine par semaine ; (b) la garder comme page accessible depuis le widget (« Voir la semaine ») ; (c) en faire un tiroir. Recommandation d'implémentation : (b), pour ne pas détruire le périmètre manager (A-09). Le bouton « Ajouter à mon agenda » (.ics, D-048, D-078) est déjà sur l'accueil du collaborateur : à ne pas dupliquer.
   « Future synchronisation Google Agenda » : à noter dans `docs/roadmap.md` seulement. D-048 limite explicitement la version actuelle au fichier .ics sans connexion Google ; D-044 exclut l'agenda d'équipe synchronisé et les invités.
3. **Fichiers.** `navigation.ts`, `src/app/(app)/page.tsx` (accueil, 178 lignes), un nouveau composant widget, `src/app/(app)/agenda/page.tsx`, `src/lib/libelles.ts`, `Coquille.tsx` (`astucePour` et `enTetePour` citent `/agenda`).
4. **Effort.** 4 à 6 h ; régression M (accueil de 3 rôles + droits d'agenda).
5. **Migration.** Non.
6. **Ordre.** Après la décision de menu (4.3) ; avant le retrait des astuces de Jules (5.1) car `astucePour` cite `/agenda`.
7. **Tests.** Widget par rôle (collaborateur : ses absences ; manager : sa ligne ; RH : tous), aucun type d'absence d'autrui (PA-05), semaine vide.
8. **Droits.** Le widget doit appeler le **même service serveur** que la page (le périmètre vient de la session, jamais d'un paramètre). Risque réel : si un widget dupliquait la requête, il pourrait divulguer un motif. À cadrer par rgpd-securite (PA-05 : « Absent(e) » seulement).
9. **Conflits.** A-09 validée (D-051, maquette absences). Pas d'agenda d'équipe synchronisé (D-044). Le widget doit être validé comme modification de l'accueil (D-075, D-078 : accueil du collaborateur validé sans surcharge, périmètre « GTA uniquement »).

### 5.1 Conseils de Jules hors de la barre latérale

1. **Déjà corrigé ?** Non. Preuves : `JulesSidebarTip` (`src/components/jules/Jules.tsx:69`) est rendu par `Coquille.tsx` dans `.basLaterale` pour chaque page selon `astucePour(chemin, role)` ; textes dans `ASTUCES` (`src/lib/libelles.ts:651`) : `import`, `historiques`, `incoherences`, `accueil`, `absences`, `refus`, `delegation`, `moi`. Règles de masquage déjà en place (aucun Jules sur une page pouvant contenir une Maladie, détail d'incohérence : charte §5.2).
2. **Approche.** Supprimer le bloc de la barre latérale. Réutiliser `JulesState` (déjà dans 22 fichiers) pour : écrans vides (déjà le cas), accueil (carte conseil), cartes (`Carte` avec astuce optionnelle), confirmations d'actions (toasts avec Jules). Créer un composant `JulesAstuce` (carte compacte) et rattacher chaque texte d'`ASTUCES` à son écran. Les règles de masquage Maladie/sensible doivent être **déplacées avec le texte** : au lieu d'être calculées centralement par chemin, elles deviennent des choix locaux par page : risque de régression sur la charte (E-08).
3. **Fichiers.** `Coquille.tsx` (retrait de `astucePour`/`JulesSidebarTip`), `Jules.tsx`, `jules.module.css`, `libelles.ts` (`ASTUCES`), pages d'accueil, import, suivi, délégation, absences.
4. **Effort.** 3 à 5 h ; régression M (visibilité de Jules sur des pages sensibles).
5. **Migration.** Non.
6. **Ordre.** Avant 4.2 (libère le bas de la barre). Peut être fait en 2 temps : (i) retrait du bloc, (ii) réinsertion locale.
7. **Tests.** Aucun test actuel ne référence `JulesSidebarTip` ou `ASTUCES` dans `tests/` (0 occurrence) : ajouter un test « aucune astuce ne s'affiche sur les pages absences sensibles / détail d'incohérence ».
8. **Droits.** Aucun direct ; risque de divulgation par Jules sur des pages Maladie à garder à zéro.
9. **Conflits.** D-041/D-042 (plan de refonte « jules. », `docs/maquettes/plan-refonte-jules.md`, M-03 « JulesSidebarTip ») : la décision revient sur M-03 de la maquette validée. À consigner.

### 5.2 « Poser une question à Jules » (futur chatbot sans IA)

1. **Déjà corrigé ?** Non et sans objet : à noter seulement. `docs/roadmap.md` existe (à compléter par l'orchestrateur ou ux-ui, pas par developpeur).
2. à 8. Aucun développement. 9. **Conflit** : D-043 (l'équipe veut des fonctions d'IA visibles avant le 10/01/2027) : la mention « chatbot sans IA » est cohérente avec une FAQ à règles ; à clarifier pour ne pas induire le jury en erreur.

### 6.1 « Commentaire (facultatif) » : s'ouvre mais ne se referme pas

1. **Déjà corrigé ?** Non. Preuve : `src/app/(app)/absences/nouvelle/FormulairePose.tsx:240-248`. L'état `commentaireOuvert` (ligne 35) est un booléen mis à `true` par le bouton `▸ Ajouter un commentaire (facultatif)` (ligne 247) ; le bloc ouvert (lignes 241-245) n'a **aucun bouton de fermeture**, et `setCommentaireOuvert(false)` n'est appelé qu'à la ligne 73 (bascule vers Maladie). L'état est initialisé ouvert si un brouillon a déjà un commentaire (`Boolean(b?.commentaire)`). La demande mentionne « Commentaire (facultatif) » : c'est le libellé `ECRAN.commentaire` (`ecrans.ts:149`) du champ ouvert ; le bouton qui l'ouvre porte le libellé « Ajouter un commentaire (facultatif) ».
2. **Approche.** Ajouter un bouton « ▾ Masquer le commentaire » qui referme le bloc. Décision à poser : si du texte est saisi, le replier le conserve-t-il (recommandé : oui, ne rien perdre) ou l'efface-t-il ? Même défaut possible sur « Demi-journée » (`demiOuverte`, ligne 31) : à vérifier dans le même passage.
3. **Fichiers.** `FormulairePose.tsx`, `src/lib/absences/ecrans.ts`.
4. **Effort.** 0,5 h ; régression S.
5. **Migration.** Non.
6. **Ordre.** Indépendant, à faire en premier (gain rapide).
7. **Tests.** `ecrans-absences.test.tsx` : le rendu ouvert doit contenir le bouton de repli ; le contenu saisi est conservé. Aucun test ne cible ces libellés aujourd'hui (0 occurrence de « Commentaire (facultatif) » dans `tests/`).
8. **Droits.** Aucun. Le commentaire reste interdit pour la Maladie (ligne 71-73 et côté serveur).
9. **Conflits.** Aucun (maquette A-02).

### 6.2 Message « La RH risque de refuser »

1. **Déjà corrigé ?** Non. Preuve : la formulation exacte est `M.alerteSolde` (`src/lib/absences/messages.ts:63`) : « …est insuffisant pour cette demande (… j). **Elle risque d'être refusée.** Tu peux réduire la période… ». Affichée par `FormulairePose.tsx:265`. Il n'y a pas de phrase mentionnant « la RH » comme sujet qui refuse ; la demande cible cette alerte de solde (et le texte voisin `soldeInsuffisantValidation`, ligne 83, côté valideur, qui parle d'un refus avec le motif « Solde insuffisant » : formulation factuelle, à conserver).
2. **Approche.** Reformuler de façon neutre et factuelle, par exemple : « Ton solde prévisionnel (x j) est inférieur à la durée demandée (y j). Tu peux ajuster la période, choisir un autre type d'absence, ou envoyer la demande telle quelle : ton valideur décidera. » (libellé final à proposer par ux-ui ; aucun libellé inventé par developpeur).
3. **Fichiers.** `src/lib/absences/messages.ts`, tests `tests/absences-services.test.ts`, `tests/accueil-collaborateur.test.tsx` (références à `alerteSolde` ou au texte).
4. **Effort.** 0,5 h ; régression S.
5. **Migration.** Non.
6. **Ordre.** Avec 6.3/6.4 (mêmes textes).
7. **Tests.** Adapter les tests qui lisent la phrase (2 fichiers repérés).
8. **Droits.** Aucun ; la règle de blocage à la validation (RG-GTA, solde insuffisant) ne change pas.
9. **Conflits.** Message validé en lot (D-051, D-042 tutoiement, `docs/maquettes/messages-tutoiement.md`). À faire valider comme modification de libellé.

### 6.3 Personne qui valide : « Prénom Nom + Rôle »

1. **Déjà corrigé ?** Non. Preuve : `libelleValideur` (`src/lib/absences/services.ts:166`) ne renvoie un prénom (et un nom complet) **que pour un manager** (`via === "manager"`), sinon `null` : l'interface affiche alors « le service RH » (`ecrans.ts:155, 167, 175, 177, 293, 294, 296` ; `chezRh: "chez le service RH"`, ligne 95). Le prénom seul est transmis aux écrans (`valideurPrenom`, services.ts lignes 254, 348, 570). L'écran du valideur reçoit déjà `nomComplet` (lignes 419, 1186).
   **Données disponibles :** `Identite` = `{ id, nom, prenom, poste }` (`services.ts:56`) ; le poste (`intitule_poste`) est lu en base (`adaptateurs.ts:70`). Le **rôle applicatif** (`profil_acces`) est connu (`PersonneAbs.profil`). Il n'existe **pas** de libellé « Responsable RH » ou « Manager Commercial » : pour les exemples de l'équipe, c'est `intitule_poste` (ex. « Responsable RH ») qui porte le rôle métier, pas `profil_acces`. À confirmer sur les données fictives : le poste du RH désigné doit contenir « RH », sinon l'affichage serait faux.
2. **Approche.** Remplacer `libelleValideur` par un objet `{ prenom, nom, poste }` toujours renseigné, composé côté serveur uniquement, et un seul formateur d'affichage « Prénom Nom, Poste ». Toucher les ~12 chaînes de `ecrans.ts` qui disent « le service RH ».
3. **Fichiers.** `src/lib/absences/services.ts`, `src/lib/absences/ecrans.ts`, `messages.ts`, `FormulairePose.tsx`, `MesAbsencesClient.tsx`, `DetailClient.tsx`, `AValiderClient.tsx`, `src/components/absences/RappelsJules.tsx`, accueil.
4. **Effort.** 3 à 5 h ; régression M (beaucoup de chaînes et de tests ; la logique du valideur elle-même ne change pas).
5. **Migration.** Non (si le poste suffit). Si l'équipe veut un « titre de rôle » distinct du poste, il faudrait un champ ou une table : écarté.
6. **Ordre.** Après 6.2, avant 6.4 (même fonction).
7. **Tests.** `absences-services.test.ts` : valideur manager, désigné, repli, délégué (le délégataire est-il affiché à la place du désigné ?), Maladie. Plus de 6 occurrences de « service RH » dans 2 fichiers de tests à adapter.
8. **Droits.** **Point sensible.** QM-02 (`docs/maquettes/absences.md:1371`, repris par `docs/regles/accueil-collaborateur.md:77-81`, validé D-051 puis D-076) dit : pour le RH désigné, son délégataire ou le repli, le collaborateur voit « le service RH », **sans nom**. La demande de l'équipe **inverse cette règle**. Ce n'est pas un élargissement de droits sur les données de l'équipe, mais la divulgation du nom d'une personne RH au collaborateur : rgpd-securite doit confirmer (le nom et le poste d'une personne RH sont une donnée professionnelle, peu sensible ; cas Maladie : le nom du RH peut suggérer la nature du dossier, à arbitrer). Ne jamais révéler le délégataire d'un congé d'un tiers hors besoin.
9. **Conflits.** **QM-02, RG-GTA-72/73/80/81 (affichage), D-051, D-076** : nécessite une nouvelle décision.

### 6.4 « Envoyé à Marie Dupont (RH référente) »

1. **Déjà corrigé ?** Non (même cause qu'en 6.3 : `ecrans.ts:155, 175` écrivent « Envoyer au service RH » / « C'est envoyé au service RH ! »).
2. **Approche.** Le RH désigné par code service existe (`RH_DESIGNES`, `valideur.ts:26`, table figée D-051) : « RH référente » = `Valideur.designe` / `ids[0]`. Le formateur de 6.3 produit « Marie Dupont (RH référente) » pour `via` = designe/repli et « Thomas Martin, <poste> » pour un manager. Cas à trancher : repli (désigné indisponible) et délégation : « le nom de la personne réellement affectée » (demande), donc `ids[0]` réel.
3. à 9. Comme 6.3 (le « +1 h » est la gestion repli/délégation et le cas Maladie).

### 6.5 Délégations déplacées dans « Gestion des absences »

1. **Déjà corrigé ?** Non. Preuve : la délégation est une route d'administration `src/app/(app)/administration/delegation/` (page + `DelegationClient.tsx`), exposée par une entrée de menu RH (groupe Administration) conditionnée par `extras.delegation` (`navigation.ts`) et par une carte de la page `/administration`. Sa garde est RH_ADMIN en vue RH, et RH désigné.
   Les onglets d'absences sont `OngletsAbsences.tsx` : « Mes absences · À valider (n) · Mes décisions » (aucun onglet « Solde » ni « Poser » : le solde est dans « Mes absences », la pose est le bouton vers `/absences/nouvelle`).
2. **Approche.** Ajouter un onglet « Délégations » à `OngletsAbsences` (visible seulement pour le RH désigné en vue RH, calculé côté serveur comme `extras.delegation`), déplacer la page vers `/absences/delegations` avec redirection de l'ancienne URL, retirer l'entrée de menu et la carte Admin. La structure demandée (« Poser un congé / Mes demandes / Solde / Délégations ») correspond à : bouton « Poser » + « Mes absences » (qui contient déjà solde et demandes) + « Délégations » : pas de nouvel écran, fusion possible.
3. **Fichiers.** `OngletsAbsences.tsx`, `src/app/(app)/absences/*`, `administration/delegation/*`, `navigation.ts`, `administration/page.tsx`, `Coquille.tsx` (`astucePour`, `enTetePour`), `libelles.ts`, `lib/liens.ts`.
4. **Effort.** 2 à 3 h ; régression M (routes et gardes déplacées).
5. **Migration.** Non.
6. **Ordre.** Après 4.3 (menu) ; indépendant de 6.1 à 6.4.
7. **Tests.** Garde de la nouvelle route (COLLABORATEUR, MANAGER, RH non désigné, RH en vue manager refusés), redirection de l'ancienne adresse, onglets par rôle. Les tests existants citent « Délégation » dans 2 fichiers.
8. **Droits.** **Ne rien élargir** : la page doit appeler la même garde (`rhAdminOuRefus` + désigné, `suivi` D-053 vues). Piège : `OngletsAbsences` est montré à MANAGER et RH_ADMIN ; l'onglet Délégations ne doit pas apparaître (ni la route répondre) pour un manager. Contrôle serveur obligatoire (URL modifiée).
9. **Conflits.** A-13 (maquette absences), RG-GTA-80/81 (règles de délégation), RG-GTA-98 (vue). Les règles restent inchangées ; seul l'emplacement change.

### 6.6 Vue RH : un RH pose son congé depuis la vue Collaborateur

1. **Déjà corrigé ?** Non, à confirmer. Preuves : `peutValider` exclut seulement la vue collaborateur pour la **validation** (`services.ts:151`) ; je n'ai trouvé **aucun contrôle de vue sur la pose** (`src/app/(app)/absences/nouvelle/page.tsx` ne référence pas la vue ; `MesAbsencesClient.tsx:97, 118` affiche « Poser » quelle que soit la vue). Donc un RH en vue RH peut aujourd'hui poser un congé.
2. **Approche.** Dans la vue RH, masquer « Poser » et refuser la pose côté serveur (action d'envoi et brouillon) avec un message du type « Pour poser un congé, passe en vue Collaborateur » et un lien de bascule. Le « Mes absences » du RH en vue RH peut rester en lecture. À définir : un MANAGER en vue manager peut-il poser ? (la demande ne parle que du RH ; RG-GTA-98 vue manager).
3. **Fichiers.** `src/app/(app)/absences/actions.ts`, `nouvelle/page.tsx`, `MesAbsencesClient.tsx`, `services.ts` (création de demande), `libelles.ts`/`ecrans.ts`.
4. **Effort.** 1 à 2 h ; régression M (droits).
5. **Migration.** Non.
6. **Ordre.** Après 6.5.
7. **Tests.** RH vue RH : pose refusée (action appelée directement, pas seulement bouton masqué) ; RH vue collaborateur : OK ; MANAGER inchangé ; auto-validation toujours impossible (RG-GTA-74).
8. **Droits.** Ne retire que des droits. Attention à l'effet de bord : le valideur d'un RH qui pose en vue collaborateur reste son valideur normal (RG-GTA-72, désigné ≠ demandeur).
9. **Conflits.** **RG-GTA-98** (une vue limite le droit) : cohérent, mais la règle précise « RH ne pose pas en vue RH » est nouvelle : rh-metier doit l'écrire (RG-GTA-xx), et l'équipe la valider.

### 7.1 Recherche partielle (identifiant, nom, prénom, poste, email ; plus de numéro de ligne)

1. **Déjà corrigé ?** Oui pour la liste et l'accueil. Preuves : `src/lib/recherche.ts` (`correspondRecherche` : chaque mot doit commencer un mot d'un champ, sans accents ni casse, « 1 » trouve 1002 mais pas 2011 ; tests `tests/recherche.test.ts`) ; D-052 (1) retire la recherche par numéro de ligne ; `src/lib/tableau.ts` réutilise la même fonction pour les filtres de colonnes. **Exemple « mar » → Martin, Martinez : couvert** (début de mot ; **« mar » trouverait aussi « Hamar » ?** non : début de mot seulement, donc non). Les champs interrogés sont définis par écran (`src/lib/collaborateurs/liste.ts`).
   **Réserves.** (i) Les écrans d'import (rapport, rejets) cherchent sur l'identifiant **seulement** (D-055, pas de donnée personnelle) : `HistoriqueRejetsClient.tsx` ne passe que `[l.id]` à `correspondRecherche` ; (ii) la recherche par e-mail est limitée au RH_ADMIN (D-060, QF).
2. **Approche.** Rien à faire pour la liste. Si l'équipe veut aussi chercher par nom dans le rapport d'import : écart à D-055 (pas de données personnelles dans les écrans d'import/rejets) : refuser ou instruire par rgpd-securite.
3. à 8. Néant (si inchangé).
9. **Conflits.** D-055 si extension.

### 7.2 Avertissements du rapport d'import corrigeables par le RH

1. **Déjà corrigé ?** Oui (D-053 a, spécifié D-054 et suivants, recette `corrections-avertissements.test.ts`). Preuves : actions `src/app/(app)/administration/import/rapports/[id]/corriger/actions.ts` (`actionTraiterAvertissement`, garde `rhAdminOuRefus("import_correction")`), écran `corriger/[anomalieId]/page.tsx` + `FormulaireCorrection.tsx`, liens « Corriger » et « Confirmer sans modifier » dans `AnomaliesClient.tsx:56`, service `src/lib/import/corrections-service.ts` (pur et testé). Le tableau du rapport lui-même est en lecture seule ; la correction se fait sur une page dédiée.
2. **Approche possible (si l'équipe veut moins de clics).** Remplacer la page « Corriger » par un **panneau latéral** ouvert depuis la ligne du rapport (réutilisation du futur composant tiroir, voir §3). Gain : 1 changement de page en moins. Coût : 3 à 4 h, régression S-M ; la logique et les gardes serveur ne bougent pas.
3. à 9. Aucune migration. Aucun conflit (D-053, D-054, RG-GTA-88 à 92 inchangées).

### 7.3 Bloc « Dernier rapport »

Déjà supprimé (D-052 (2)). Preuve : recherche `dernier rapport` dans `src/` : aucune occurrence ; `ImportClient.tsx` ne contient que dépôt, format et confirmation. Rien à faire.

### 7.4 Aide au format : « Tu te demandes comment avoir des données fiables ? » + tableau

1. **Déjà corrigé ?** Oui, **mais le tableau n'a pas exactement les colonnes demandées**. Preuves : `ImportClient.tsx:150-163` (bloc `Repliable` avec question `IMPORT.formatQuestion`, `libelles.ts:223`) ; tableau `TableauInteractif` aux colonnes **« Colonne · Obligatoire ? · Format · Exemple »** (`libelles.ts:225`), suivi d'une liste de règles (`IMPORT.format`). L'équipe demande **« Donnée · Format attendu · Exemple »**.
2. **Approche.** Renommer les titres (« Donnée », « Format attendu », « Exemple ») et décider où va la colonne « Obligatoire ? » (la fusionner dans « Format attendu » : « Texte, obligatoire »). Remplacer aussi `TableauInteractif` (filtre/colonnes inutiles pour 25 lignes) par un tableau simple.
3. **Fichiers.** `src/lib/libelles.ts`, `ImportClient.tsx`.
4. **Effort.** 0,5 à 1 h ; régression S (le `Repliable` est-il replié par défaut ? l'équipe veut un tableau « clair » : à trancher : ouvert par défaut ?).
5. à 8. Néant ; 9. Aucun conflit (D-052 (3)).

### 7.5 Fusion Historique des imports / Historique des rejets / Incohérences

1. **Déjà corrigé ?** Oui. Preuve : `administration/suivi-imports/page.tsx` : une page, 3 onglets (`?onglet=imports|rejets|incoherences`), panneaux `PanneauImports`, `PanneauRejets`, `PanneauIncoherences`. Les anciennes URL (`administration/incoherences/page.tsx`, `incoherences/historique/page.tsx`, `import/historique/page.tsx`, de 7 lignes chacune) ne sont que des redirections. Restent des **pages de détail** : `incoherences/[id]` (décision sur une ligne, 230 lignes : données sensibles masquées), `import/rapports/[id]` (rapport complet, 223 lignes).
2. **Approche possible.** Aller plus loin = transformer ces 2 pages de détail en **tiroirs** : effort 6 à 8 h, régression M-L (formulaires de décision avec valeurs sensibles masquées/E-08, accessibilité du focus, retour au rapport). Non recommandé avant le gel sans gain clair.
3. à 9. Aucune migration ; pas de conflit (D-052 (4), D-040/D-072).

### 8.1 Onglet « Moi » fusionné avec le profil

1. **Déjà corrigé ?** Partiellement. Preuves : plus d'entrée « Moi » dans `navigation.ts` (commentaire D-052) ; le bloc nom + rôle (`Coquille.tsx`, `s.profil` en barre latérale, `s.profilEnTete` en mobile) mène à `/moi`, qui existe encore comme **page** (43 lignes : identité, déconnexion). Le bouton « Se déconnecter » est déjà dans la barre latérale (`Coquille.tsx`, `seDeconnecter`). Il reste donc un seul accès (le bloc), mais une page `/moi` pour un contenu minimal.
2. **Approche.** Option : remplacer la page par un **menu déroulant/tiroir** sur le bloc profil (identité, déconnexion), supprimer la route `/moi`. À faire avec la barre latérale repliable (le bloc doit rester utilisable replié).
3. **Fichiers.** `Coquille.tsx`, `src/app/(app)/moi/page.tsx`, `libelles.ts` (`MOI`, `NAVIGATION.moi`), `enTetePour`/`astucePour`.
4. **Effort.** 1 à 2 h ; régression S. 5. Non. 7. Test du menu profil. 8. Aucun. 9. D-052 (5) : respecté.

### 8.2 Recherche globale depuis l'accueil

Déjà faite. Preuves : `src/app/(app)/page.tsx:11-14, 69-75, 127, 138, 163` (`BarreRecherche`, `peutRechercher(moi, vue)` : seulement RH et manager, jamais COLLABORATEUR, vue active relue côté serveur) ; `src/app/(app)/collaborateurs/BarreRecherche.tsx` ; D-056/D-057/D-058 : la recherche mène uniquement au Profil (pas de rubrique « Dossier » ni « Poste »). **Conflit potentiel :** la demande évoque « profil / dossier / poste » : D-057 les a déjà réduits à la fiche (poste dedans, D-059). Rien à faire.

### 8.3 Tableaux : masquer, afficher, redimensionner, personnaliser

1. **Déjà corrigé ?** Oui (D-052 (8)). Preuves : `src/components/ui/TableauInteractif.tsx` (347 lignes) : colonnes redimensionnables (souris, tactile, clavier : `LARGEUR_MIN 64`, `LARGEUR_MAX 640`), panneau « Colonnes » (afficher/masquer, au moins une obligatoire), filtre par colonne, tri, pagination 25, « Rétablir l'affichage », préférence mémorisée dans le navigateur si `cleStockage` est fourni, colonnes en cartes sous 1024 px (pas de redimensionnement mobile).
2. **Approche.** Rien d'obligatoire. Points possibles : vérifier que **tous** les grands tableaux passent par ce composant (rapport d'import, absences à valider, tableau de bord manager) ; réordonner les colonnes (glisser-déposer) n'existe pas (extension « comme Notion »), non demandée explicitement ; mémorisation (`cleStockage`) à généraliser. Estimé 1 à 3 h pour l'harmonisation.
3. Régression S. Migration non. Tests : `tableau-interactif.test.ts` existe. Droits : aucun (préférences locales, jamais de donnée personnelle, D-060 QF-08). Conflit : aucun.

### 8.4 Export Excel et CSV

1. **Déjà corrigé ?** Partiellement : **Excel seulement**. Preuves : `src/components/ui/BoutonExport.tsx` (« Exporter en Excel »), `src/lib/export/moteur.ts` + `xlsx.ts` (6 tableaux : collaborateurs, absents-semaine, jours-absence-mois, import-avertissements, import-historique-rejets, import-historique), action serveur `src/app/(app)/export/actions.ts` (`actionExporter`). Aucun export CSV (aucune occurrence « csv » dans `src/lib/export/*.ts` hors un commentaire de test).
2. **Approche.** Ajouter un paramètre `format: "xlsx" | "csv"` à `DemandeClient` et un `construireCsv` dans `src/lib/export/` à côté de `construireXlsx` (même préparation des lignes, mêmes colonnes autorisées, même journal) : un seul moteur, deux sérialiseurs. Interface : un bouton « Exporter » avec choix du format (menu ou 2 boutons). Points d'attention : **protection contre l'injection de formules** (cellules commençant par `= + - @`), UTF-8 avec BOM et séparateur `;` pour Excel France, mention de confidentialité (`MENTION`, le fichier xlsx la porte en en-tête : dans un CSV elle serait une ligne parasite : à arbitrer), même fenêtre d'avertissement (M-EXP-10 à 14), même limite 5 000 lignes et même limite de débit (5 par 10 minutes). Les tableaux **sans export** aujourd'hui (absences à valider, mes décisions, délégations…) : l'équipe dit « tous les grands tableaux » : lister ceux concernés (arbitrage) ; ajouter un tableau exige un nouvel identifiant `TableauId`, une préparation serveur et une liste blanche de colonnes (RG-GTA-104 à 109).
3. **Fichiers.** `export/actions.ts`, `lib/export/moteur.ts`, nouveau `lib/export/csv.ts`, `BoutonExport.tsx`, `lib/libelles.ts` (`EXPORT`), `tests/export-excel.test.ts` (+ nouveau test CSV). Migration SQL **non** pour le format ; le **journal d'export** (`tests/export-sql.test.ts`) enregistre peut-être le format : vérifier si une colonne manque (alors migration à écrire par developpeur après validation, non écrite ici).
4. **Effort.** 4 à 6 h pour le CSV sur les 6 tableaux existants ; +1 à 2 h par nouveau tableau exportable. Régression M.
5. **Tests.** Échappement (virgule, guillemet, saut de ligne, accents), injection de formule, mêmes lignes/colonnes que le xlsx, droits identiques, refus en vue non RH.
6. **Droits.** Aucun élargissement : même source serveur, même périmètre, même journal. Le CSV étant plus facile à rediffuser (texte brut sans protection), l'avertissement de confidentialité doit rester obligatoire.
7. **Conflits.** RG-GTA-104 à 109 (« Exporter en Excel », 6 tableaux, validés D-062/D-067) : le CSV est une extension, à faire valider par rgpd-securite (D-067 : « export Excel toujours calculé par le serveur »).

### 8.5 Typographie de la colonne « Valeur en cause » (historique des rejets)

1. **Déjà corrigé ?** Oui dans le code (D-052 (7) « police lisible »). Preuve : dans `HistoriqueRejetsClient.tsx:75`, la cellule « Valeur » est `<span className={s.valeurCode}>{l.valeurs}</span>` ; `.valeurCode { font-family: inherit; font-size: inherit; overflow-wrap: anywhere; }` (`src/components/pages/pages.module.css:34`). Il n'existe plus de police monospace dans les CSS du dépôt (aucune occurrence de `monospace`).
   **Pourquoi ça pouvait être incohérent :** les autres cellules du tableau héritent de la police du tableau, alors que celle-ci était à l'origine en police à chasse fixe ; le style `inherit` règle le cas. **Reste possible** : (a) la colonne affiche `valeurs` en texte brut contenant des « avant → après » ou des valeurs masquées/vides `(vide)` de styles différents ; (b) le même `valeurCode` est utilisé dans 5 endroits (`ListeIncoherencesClient.tsx:105`, `AnomaliesClient.tsx:198`, `incoherences/[id]/page.tsx:133`, `ValeursSensibles.tsx:18`, `HistoriqueImportsClient.tsx:56`) : l'incohérence peut venir du **contraste avec la colonne voisine** (raison en texte normal, valeur sans retour à la ligne). L'équipe doit dire sur quel écran et quelle ligne ; sans capture, je ne peux pas confirmer un défaut résiduel. Je n'ai pas lancé l'application (audit en lecture seule).
2. **Approche.** Si défaut confirmé : harmoniser le style de la cellule (taille, graisse, `(vide)` en style « légende ») ; 0,5 h, régression S ; tests : aucun (CSS).
3. Droits : néant ; les valeurs sensibles restent masquées (D-074).

### 9. Nouveau slogan : « Trouve-toi un Jules. L'assistant RH sur qui compter. »

1. **Déjà corrigé ?** Oui dans le code, partiellement dans le produit. Preuve : `MARQUE.slogan` (`src/lib/libelles.ts:16`) = exactement le nouveau slogan (D-052 (9)) ; il n'apparaît que dans `src/app/connexion/page.tsx:23, 31` (page de connexion). Il n'est **ni sur l'accueil ni dans la barre latérale** (le logo « jules. » y est seul). L'équipe demande des **propositions d'intégration sur la page d'accueil**.
2. **Approche (propositions, validation ux-ui).** (a) bandeau d'accueil en tête (sous le « Bonjour ») ; (b) pied de carte « Jules » dans l'accueil ; (c) sous le logo de la barre latérale (nécessite de la place : interagit avec 4.2 replié) ; (d) uniquement connexion + écran vide. Découper en deux lignes (« Trouve-toi un Jules. » en titre, « L'assistant RH sur qui compter. » en sous-titre) : `MARQUE.slogan` est une seule chaîne, la scinder en deux clés.
3. **Fichiers.** `libelles.ts`, `app/(app)/page.tsx` (+ composants d'accueil), éventuellement `coquille.module.css`, `docs/charte-graphique.md` (hors périmètre developpeur).
4. **Effort.** 1 à 3 h ; régression S.
5. Migration non. 7. Test de rendu de l'accueil (`accueil-collaborateur.test.tsx` existe). 8. Aucun. 9. D-052 (9) dit que ce slogan « remplace la charte §1 » : acté. D-075/D-078 : l'accueil du collaborateur est validé « sans surcharge » : un slogan en plus est à valider.

## 3. Impacts techniques globaux

### 3.1 Dette technique observée

- **Navigation en dur à 3 endroits** : `navigation.ts` (entrées), `Coquille.tsx` (`astucePour`, `enTetePour` listent des chemins à la main) et `administration/page.tsx` (cartes Admin de la barre du bas). Tout changement de menu doit être répété à ces 3 endroits ; à centraliser dans un tableau de configuration unique (chemin, libellé, titre mobile, rôles, astuce).
- **Chaînes de libellés dispersées** : `src/lib/libelles.ts` (950 lignes) et `src/lib/absences/{ecrans,messages}.ts` ; le terme « service RH » apparaît dans ~14 chaînes d'`ecrans.ts`.
- **Deux mécanismes de tableaux** : `TableauInteractif` (colonnes, filtres, export) et des tableaux simples/cartes dans les écrans d'absences et du tableau de bord ; l'export n'est branché que sur 6 tableaux.
- **Gardes de vue** répétées (`peutValider`, `voitLaMaladie`, `rhAdminActif`) : la règle « RH ne pose pas en vue RH » (6.6) devrait s'ajouter au même endroit, pas dans l'interface.
- **Tests de rendu** par `renderToStaticMarkup` : ils vérifient du texte, donc cassent à chaque reformulation (mais protègent les libellés validés).

### 3.2 Composants à factoriser

| Composant | État actuel | Proposition | Utilisé par |
|---|---|---|---|
| **Tableau personnalisable commun** | `TableauInteractif` existe déjà (colonnes, tri, filtres, largeurs, pagination, export via `exporter`) | L'adopter partout, ajouter le sélecteur de format d'export (CSV/Excel), généraliser `cleStockage` | rapport d'import, rejets, imports, liste collaborateurs, absences à valider, tableau de bord |
| **Panneau latéral / tiroir** | N'existe pas (`FenetreConfirmation` = modale, `Repliable` = accordéon dans `interactifs.tsx`) | Créer `Tiroir` (focus piégé, Échap, `aria-modal`, plein écran sur mobile) | correction d'avertissement (7.2), widget Agenda « voir la semaine », détail d'incohérence (option 7.5), menu profil (8.1) |
| **Barre latérale réductible** | Écrite directement dans `Coquille.tsx` | Extraire `BarreLaterale` (états replié/normal/large, mémorisation navigateur, poignée clavier) | coquille |
| **Formateur de valideur** | `libelleValideur` (prénom seul) | `formaterValideur` unique côté serveur | 6.3, 6.4 |
| **Carte conseil de Jules** | `JulesSidebarTip` (barre latérale seulement) | `JulesAstuce` (carte) | accueil, écrans vides, confirmations |

### 3.3 Effet d'un changement de menu sur les tests existants (mesure)

Dépôt : 677 cas de test (`it(`/`test(`) répartis dans 33 fichiers de `tests/`.
- Tests qui référencent directement les libellés de menu (`NAVIGATION`, `entreesLaterales`, `entreesBas`) : **1 fichier** (`tests/vue-rh-import.test.tsx`, 5 occurrences).
- Recherche des libellés « Absences et congés », « Suivi des imports », « Import des collaborateurs », « Agenda », `JulesSidebarTip`, `/moi` dans `tests/` : **0 occurrence**.
- Références aux libellés « Délégation » : 2 fichiers (2 occurrences) ; « Équipe » : 1 fichier ; adresses `/absences/nouvelle` : 2 fichiers ; `urlSuivi` / `URL_SUIVI` / adresses d'administration : 1 fichier ; « service RH » : 2 fichiers (6 occurrences) ; « Exporter en Excel » : 1 fichier ; `TableauInteractif` : 1 fichier (5 occurrences).
- **Conclusion : un changement de menu casse peu de tests (1 fichier, ~5 assertions) ; en revanche la navigation n'est quasiment pas testée** (aucun test de la liste d'entrées par rôle et par vue). Il faut **ajouter** des tests de menu avant de le modifier, c'est le vrai risque (régression silencieuse sur les droits visibles).
- Les changements de texte d'Absences (6.2 à 6.4) touchent 2 fichiers de tests (`absences-services.test.ts`, `accueil-collaborateur.test.tsx`).

### 3.4 Plan en lots de développement (par valeur / risque)

Estimations de tests et de fichiers touchés approximatives, à affiner après arbitrage.

| Lot | Contenu | Points | Effort | Fichiers touchés | Tests (adaptés / ajoutés) | Régression |
|---|---|---|---|---|---|---|
| **L-A. Corrections rapides** | Commentaire repliable ; message neutre sur le solde ; suppression du texte « Une vue ne te donne… » ; titres du tableau d'aide au format | 6.1, 6.2, 4.1, 7.4 | 2 à 3 h | ~8 | 3 adaptés / 4 ajoutés | S |
| **L-B. Valideur nommé** | « Prénom Nom, poste » + « RH référente » | 6.3, 6.4 | 4 à 6 h | ~10 | ~8 adaptés / ~8 ajoutés | M (+ décision rgpd QM-02) |
| **L-C. Absences : délégations et vue RH** | Onglet Délégations ; pose interdite en vue RH | 6.5, 6.6 | 3 à 5 h | ~10 | ~4 adaptés / ~10 ajoutés (gardes) | M (droits) |
| **L-D. Menu et Agenda** | Nouveau menu (option A/B/C), retrait d'Agenda, widget d'accueil, retrait `/moi` | 4.3, 4.4, 8.1 | 8 à 12 h | ~14 | ~3 adaptés / ~12 ajoutés (menu par rôle/vue) | M-L |
| **L-E. Coquille : barre latérale et Jules** | Barre réductible ; Jules sort de la barre (cartes, accueil, confirmations) ; slogan sur l'accueil | 4.2, 5.1, 9 | 8 à 14 h | ~12 | ~2 adaptés / ~8 ajoutés | M |
| **L-F. Export CSV** | CSV sur les 6 tableaux ; choix du format ; harmonisation des tableaux | 8.4, 8.3 | 5 à 9 h | ~8 | ~2 adaptés / ~12 ajoutés | M |
| **L-G. Tiroirs (facultatif)** | Correction d'avertissement et détail en tiroir | 7.2, 7.5 | 8 à 12 h | ~8 | ~6 adaptés / ~8 ajoutés | M-L |

Ordre conseillé : **L-A → L-B → L-C → L-D → L-E → L-F → (L-G)**. Raison : les corrections rapides ont la meilleure valeur par heure ; le menu (L-D) doit précéder la barre latérale (L-E, une seule refonte du CSS) ; le CSV est indépendant et peut être avancé si la démo en a besoin. Total estimé : **35 à 55 h** pour L-A à L-F (hors L-G), recette testeur-qa non comprise.

### 3.5 Risques avant le gel du 10/01/2027

1. **Concurrence avec le module B (offres, Kanban, onboarding + PDF) et le module C** (S4 à S7 du calendrier de CLAUDE.md §9) : ce lot de ~40 à 55 h entre en concurrence directe ; priorité imposée par CLAUDE.md : GTA > un module complet > le second. Recommandation : borner ce recadrage à L-A à L-D avant le 15/12 et reporter L-E/L-F/L-G si le module B glisse.
2. **Régression sur les droits visibles** : menu, widget Agenda, délégations et pose en vue RH touchent aux vues. Chaque lot exige la recette « URL modifiée et appel direct » (CLAUDE.md §8) sur les 3 rôles, en ligne.
3. **Tests de navigation quasi absents** (voir 3.3) : écrire les tests de menu avant L-D.
4. **Déploiement** : tout lot tourne sur Vercel ; aucune migration SQL attendue sur L-A à L-G (sauf éventuelle colonne de journal d'export), donc pas de risque base.
5. **Jury et soutenance du 13/01** : un menu stable depuis plusieurs jours vaut mieux qu'une refonte tardive ; geler le menu au plus tard le 05/01.
6. **Décisions à rouvrir** : M-VUE-12, M-03 (Jules dans la barre), QM-02 : trois décisions validées sont inversées ; chaque inversion doit être consignée dans `decisions.md`.

## 4. Questions techniques à arbitrer par l'équipe

1. **Menu** : option A (onglets sous « Collaborateurs »), B (Collaborateurs + Imports) ou C (bouton « Importer » dans la liste) ?
2. **Agenda** : supprimer la page semaine complète ou la garder derrière le widget (recommandé : la garder) ?
3. **Valideur** : accepter d'inverser QM-02 (nom de la RH visible), y compris pour une Maladie ? Rôle affiché = intitulé de poste (aucune migration) ou nouveau champ « titre de rôle » (migration) ?
4. **RH en vue RH** : interdire la pose de congé (recommandé) ; le MANAGER en vue manager est-il concerné ?
5. **Export** : quels tableaux supplémentaires ? Le CSV garde-t-il la mention de confidentialité ? Séparateur `;` (Excel France) ou `,` ?
6. **Jules** : où réinsérer les conseils (cartes, accueil, confirmations) et que fait-on des pages sensibles (rien) ?
7. **Barre latérale** : 3 largeurs fixes, glissière libre, ou repli seulement ?
8. **Périmètre avant gel** : jusqu'où (L-A à L-D, ou L-A à L-F) ?
9. **Typographie « Valeur en cause »** : sur quelle capture le défaut est-il encore visible ?
