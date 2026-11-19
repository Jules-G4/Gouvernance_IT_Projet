# PV de recette visuelle — passe graphique (D-087)

## Re-test des 8 corrections (19/11/2026, commits `d7f802a` à `e9f299e`, HEAD `730bbe3`)

- **Méthode** : mêmes scripts (`docs/recette/scripts/passe-graphique-audit.js`, `-focus2.js`), mêmes pages d'exemple hors dépôt (vrais composants, copie du HEAD, données fictives, mode développement), 17 écrans × 390 / 768 / 1280 px, tactile émulé sous 1024 px, plus mesures ciblées. Hors ligne : à rejouer sur l'URL publique.
- **Contrôles** : `npm run lint` OK ; `npm test` OK (62 fichiers, 1 056 tests, soit +19 : le nouveau `tests/passe-graphique-css.test.ts`) ; `npm run build` OK.
- **Non-régression** : depuis `2453401`, `src/lib/`, `supabase/`, actions serveur et proxy : 0 ligne modifiée ; `tests/` : un seul fichier **ajouté**, aucun supprimé ni affaibli ; le diff `fa0b234..HEAD` ne touche que du CSS, des `className` et des composants de présentation (textes de libellé inchangés). Parcours, droits et libellés fonctionnels : inchangés.
- **Mesures globales** : 0 texte sous le seuil de contraste (51 rendus) ; 0 px de débordement horizontal ; focus visible partout sauf les segments de date natifs du panneau d'entretien (déjà présents avant correction, voir réserve) ; 0 arrêt de Tab sur l'en-tête masqué.

| Anomalie | Résultat du re-test | Constat |
|---|---|---|
| ANO-PG-01 (Majeure) | **Corrigée** | à 390 et 768 px, `thead` en `display: none` : 0 bouton focalisable (7 arrêts invisibles avant) ; à 1280 px, 14 boutons de tri toujours présents |
| ANO-PG-02 (Majeure) | **Corrigée (réserve)** | à 390 px : « Pose ta question à Jules » 172×44, nom en carte 168×44 (19 à 21 px avant) ; à 1280 px 24 px de haut. Réserve 1 : « Traiter » (rapport d'import) et « Retour » reçoivent bien la classe `lien-autonome` dans le code, mais ma page d'exemple affiche un lien « Traiter » maison de 49×19 px : le vrai écran est à rejouer en ligne. Réserve 2 : le lien dans la bannière « Information » de la galerie reste à 24 px au tactile (conforme WCAG 2.5.8, pas 44 px) |
| ANO-PG-03 (Mineure) | **Corrigée** | poignées 24×40 px à 1280 px (14 avant) |
| ANO-PG-04 (Mineure) | **Partielle** | Hero collaborateur 139 px (167 avant), manager 163 px (195 avant), RH sans action 112 px ; à 390 px 189 / 204 px (empilé). Le critère V10 (≤ 112 px) n'est toujours tenu qu'**sans boutons** : décision d'équipe à prendre (amender V10 en « 112 px sans actions ») |
| ANO-PG-05 (Mineure) | **Corrigée** | panneau candidat : champ de fichier natif masqué, bouton « Joindre un PDF (2 Mo au plus) » 44 px, plus de texte anglais ; `Definitions` sans retrait parasite (marge 0) ; case d'onboarding passée sur `Choix` (lu dans `OnboardingClient.tsx`, écran d'onboarding non rendu en démo) |
| ANO-PG-06 (Mineure) | **Corrigée** | « Voir les demandes » : brun `rgb(51, 38, 31)` (était `#7A4A00`) |
| ANO-PG-07 (Mineure) | **Corrigée** | colonne figée : blanc au repos, `#F3EEEA` au survol (suit la ligne) ; règle de la ligne inactive lue dans le CSS (aucune ligne inactive dans la démo) |
| ANO-PG-08 (Mineure) | **Corrigée** | 0 occurrence de `texte-3` dans `src/` ; `.fleche` sur `--jules-t-xs` ; `flex-shrink` passé dans `theme.css` (`svg`), plus de `style` dans `Icone.tsx` |

**Ajouts demandés** : **V6 test en niveaux de gris : OK** (`filter: grayscale(1)` sur liste et galerie ; chaque statut reste distinct par un mot et une icône : Validée coche, En attente triangle, Refusée croix, Inactif cercle ; alertes distinguées par icône et titre). **Échap du panneau d'entretien : OK** (page d'exemple avec fermeture réelle : Échap ferme, focus rendu au bouton d'origine, 0 sortie du panneau en 40 Tab). **Réserve nouvelle, non comptée comme anomalie** : dans ce panneau, les champs de date natifs (3 arrêts) n'affichent pas de contour de focus mesurable (`:focus-visible` faux) ; constaté à l'identique avant correction, à contrôler visuellement dans un vrai navigateur sur l'URL publique.

**Verdict du re-test : « Passe graphique OK sous réserve »** : 0 anomalie bloquante, 0 majeure ouverte, 1 mineure ouverte (ANO-PG-04, partielle), 2 réserves à rejouer en ligne. Total : 8 anomalies (limite de 10 respectée). C'est **l'équipe** qui déclare la passe terminée, après le passage sur l'URL publique et sa décision sur V10.

**Captures du re-test (6, `docs/recette/preuves/passe-graphique-retest-*.png`)** : `retest-hero-collab-1280` (Hero), `retest-accueil-manager-1280` (bannière), `retest-candidat-390`, `retest-candidat-1280`, `retest-gris-liste-1280`, `retest-gris-galerie-1280`.

*La suite du document est le PV initial du premier passage ; les statuts « Ouverte » ci-dessous sont ceux d'**avant** correction (voir tableau ci-dessus).*

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : branche courante, commits `c696834` à `fa0b234` (HEAD), **sans Supabase ni URL publique** (donc pas de test « en ligne » : à rejouer sur l'URL publique avant « terminé »).
- **Référence** : `docs/maquettes/design-system.md` (critères V1 à V12, §5).
- **Méthode** : (1) `npm run lint`, `npm test`, `npm run build` sur le dépôt ; (2) calcul WCAG des couples du thème (script `contrastes.js`, lit `src/app/theme.css`) **et** mesure réelle des couleurs calculées par le navigateur sur 17 écrans × 3 largeurs (≈ 51 rendus, tout texte visible) ; (3) copie hors dépôt du commit HEAD (`git archive`), proxy retiré, actions serveur remplacées par des bouchons, avec une route d'exemple `/demo-qa` qui monte les **vrais composants** et la **vraie feuille de style** avec des données fictives ; Playwright/chromium, `deviceScaleFactor` 1, 390 / 768 / 1280 px, tactile émulé (`pointer: coarse`) à 390 et 768 ; Tab au clavier sur 13 écrans ; (4) comparaison des signatures de style (hauteur, rayon, police, couleurs) par composant et par module ; (5) lecture du diff `2453401..HEAD`. Les scripts d'audit sont dans le bloc-notes de la session (copie dans `docs/recette/scripts/` refusée par l'environnement : à faire par l'équipe si elle veut les conserver).
- **Limites** : captures en mode développement (la pastille ronde « N » en bas à gauche est l'indicateur de Next.js, absente en production) ; pas de session réelle, donc l'accueil RH/collaborateur est recomposé avec les mêmes composants (hors widget Agenda et rappels d'entretien, qui lisent la base) ; capture en niveaux de gris (V6) non produite.

## 1. Verdict

**Passe graphique : KO (réserves légères)** — 2 anomalies **majeures** (accessibilité tactile et clavier, V8/V11), 0 bloquante, 6 mineures. Le thème, les composants et la cohérence entre les 4 modules sont conformes au design system ; les deux défauts majeurs se corrigent en quelques lignes de CSS. Même après correction, c'est **l'équipe** qui déclare la passe terminée, après un passage sur l'URL publique.

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK |
| `npm test` | OK : 61 fichiers, 1 037 tests passés |
| `npm run build` | OK |
| Contrastes (thème + mesure DOM) | 0 échec sur du texte réel ; 1 couple interdit documenté, non utilisé en texte (§2) |
| Débordement horizontal (scrollWidth) | 0 px sur 17 écrans × 3 largeurs |
| Focus clavier visible | OK sur 13 écrans (≈ 300 arrêts de Tab), sauf boutons masqués (ANO-PG-01) |
| Piège de focus / Échap / retour au déclencheur | OK (modale, confirmation d'import, panneau candidat) |
| Cibles tactiles ≥ 44 px | KO sur des liens autonomes et les boutons de tri masqués (ANO-PG-01, 02) |
| Tests et libellés | `tests/` et `src/lib/` **inchangés** depuis `2453401` (aucun test supprimé ni affaibli) |

## 2. Tableau des contrastes (ratio WCAG 2.1, valeurs lues dans `theme.css`)

Seuils : 4,5:1 texte ; 3:1 bordures de champs, icônes, focus. « Design system » = valeur annoncée dans `design-system.md` §2.1 : **toutes les valeurs recalculées concordent**.

| Usage | Type | Premier plan / fond | Ratio | Seuil | Design system | Verdict |
|---|---|---|---|---|---|---|
| Texte principal brun | texte | brun #33261F / blanc #FFFFFF | 14,61 | 4.5 | 14,6/13,6/12,7/11,3 | OK |
| Texte principal brun | texte | brun #33261F / papier #FBF6F2 | 13,61 | 4.5 | 14,6/13,6/12,7/11,3 | OK |
| Texte principal brun | texte | brun #33261F / surface-2 #F3EEEA | 12,68 | 4.5 | 14,6/13,6/12,7/11,3 | OK |
| Texte principal brun | texte | brun #33261F / poudre #F6DDD3 | 11,27 | 4.5 | 14,6/13,6/12,7/11,3 | OK |
| Texte principal brun | texte | brun #33261F / peche #FFD9C2 | 11,10 | 4.5 | 14,6/13,6/12,7/11,3 | OK |
| Texte secondaire (légende, aide, placeholder, en-tête, onglet repos) | texte | texte-2 #6B5A50 / blanc #FFFFFF | 6,56 | 4.5 | 6,6/6,1/5,7/5,1 | OK |
| Texte secondaire (légende, aide, placeholder, en-tête, onglet repos) | texte | texte-2 #6B5A50 / papier #FBF6F2 | 6,11 | 4.5 | 6,6/6,1/5,7/5,1 | OK |
| Texte secondaire (légende, aide, placeholder, en-tête, onglet repos) | texte | texte-2 #6B5A50 / surface-2 #F3EEEA | 5,69 | 4.5 | 6,6/6,1/5,7/5,1 | OK |
| Texte secondaire (légende, aide, placeholder, en-tête, onglet repos) | texte | texte-2 #6B5A50 / poudre #F6DDD3 | 5,06 | 4.5 | 6,6/6,1/5,7/5,1 | OK |
| Texte secondaire (légende, aide, placeholder, en-tête, onglet repos) | texte | texte-2 #6B5A50 / inactif-fond #ECEAE8 | 5,46 | 4.5 | 6,6/6,1/5,7/5,1 | OK |
| Lien / bouton discret / surtitre terracotta | texte | terracotta #B5472A / blanc #FFFFFF | 5,39 | 4.5 | 5,4/5,0/4,7/4,15 (interdit sur poudre) | OK |
| Lien / bouton discret / surtitre terracotta | texte | terracotta #B5472A / papier #FBF6F2 | 5,02 | 4.5 | 5,4/5,0/4,7/4,15 (interdit sur poudre) | OK |
| Lien / bouton discret / surtitre terracotta | texte | terracotta #B5472A / surface-2 #F3EEEA | 4,67 | 4.5 | 5,4/5,0/4,7/4,15 (interdit sur poudre) | OK |
| Lien / bouton discret / surtitre terracotta | texte | terracotta #B5472A / poudre #F6DDD3 | 4,15 | 4.5 | 5,4/5,0/4,7/4,15 (interdit sur poudre) | **ÉCHEC** |
| Texte terracotta-foncé (nav active, hero, avatar, badge poudre) | texte | terracotta-fonce #7A2A14 / blanc #FFFFFF | 9,68 | 4.5 | 7,5 sur poudre | OK |
| Texte terracotta-foncé (nav active, hero, avatar, badge poudre) | texte | terracotta-fonce #7A2A14 / poudre #F6DDD3 | 7,47 | 4.5 | 7,5 sur poudre | OK |
| Texte terracotta-foncé (nav active, hero, avatar, badge poudre) | texte | terracotta-fonce #7A2A14 / peche #FFD9C2 | 7,36 | 4.5 | 7,5 sur poudre | OK |
| Bouton primaire repos | texte | blanc #FFFFFF / terracotta #B5472A | 5,39 | 4.5 | 5,4 | OK |
| Bouton primaire survol | texte | blanc #FFFFFF / terracotta-survol #9C3B20 | 6,86 | 4.5 | 6,9 | OK |
| Bouton primaire pressé | texte | blanc #FFFFFF / terracotta-fonce #7A2A14 | 9,68 | 4.5 | 9,7 | OK |
| Bouton danger repos | texte | blanc #FFFFFF / danger #8A1F12 | 9,19 | 4.5 | 9,2 | OK |
| Bouton danger survol | texte | blanc #FFFFFF / danger-survol #6E170C | 11,73 | 4.5 | 11,7 | OK |
| Bouton secondaire repos | texte | brun #33261F / blanc #FFFFFF | 14,61 | 4.5 | 14,6 | OK |
| Bouton secondaire survol | texte | brun #33261F / surface-2 #F3EEEA | 12,68 | 4.5 | 12,7 | OK |
| Bouton secondaire pressé | texte | brun #33261F / poudre #F6DDD3 | 11,27 | 4.5 | 11,3 | OK |
| Bouton discret survol | texte | terracotta-survol #9C3B20 / blanc #FFFFFF | 6,86 | 4.5 | — | OK |
| Bouton discret survol sur papier | texte | terracotta-survol #9C3B20 / papier #FBF6F2 | 6,39 | 4.5 | — | OK |
| Bouton / champ désactivé | texte | texte-2 #6B5A50 / surface-2 #F3EEEA | 5,69 | 4.5 | 5,7 | OK |
| Puce active / chip brun | texte | blanc #FFFFFF / brun #33261F | 14,61 | 4.5 | 14,6 | OK |
| Bulle écho | texte | blanc #FFFFFF / terracotta #B5472A | 5,39 | 4.5 | 5,4 | OK |
| Carte brune | texte | blanc #FFFFFF / brun #33261F | 14,61 | 4.5 | 14,6 | OK |
| Badge / alerte / compteur succes | texte | succes-texte #145C38 / succes-fond #DDF3E6 | 6,89 | 4.5 | 6,9 | OK |
| Badge / alerte / compteur attention | texte | attention-texte #7A4A00 / attention-fond #FFF0D6 | 6,66 | 4.5 | 6,7 | OK |
| Badge / alerte / compteur erreur | texte | erreur-texte #8A1F12 / erreur-fond #FBE4E0 | 7,56 | 4.5 | 7,6 | OK |
| Badge / alerte / compteur info | texte | info-texte #3D3359 / info-fond #ECE8F2 | 9,58 | 4.5 | 9,6 | OK |
| Badge / alerte / compteur information | texte | information-texte #1B4668 / information-fond #E3EEF8 | 8,41 | 4.5 | 8,4 | OK |
| Badge / alerte / compteur inactif | texte | inactif-texte #5C534D / inactif-fond #ECEAE8 | 6,25 | 4.5 | 6,3 | OK |
| Badge neutre | texte | brun #33261F / surface-2 #F3EEEA | 12,68 | 4.5 | 12,7 | OK |
| Badge poudre | texte | terracotta-fonce #7A2A14 / poudre #F6DDD3 | 7,47 | 4.5 | — | OK |
| Message d'erreur / astérisque / « En retard » | texte | erreur-texte #8A1F12 / blanc #FFFFFF | 9,19 | 4.5 | — | OK |
| Message d'erreur sur papier | texte | erreur-texte #8A1F12 / papier #FBF6F2 | 8,56 | 4.5 | — | OK |
| Ligne inactive (texte-2 sur surface-2) | texte | texte-2 #6B5A50 / surface-2 #F3EEEA | 5,69 | 4.5 | 5,7 | OK |
| Ligne inactive survol | texte | texte-2 #6B5A50 / inactif-fond #ECEAE8 | 5,46 | 4.5 | — | OK |
| Pastille compteur nav (blanc sur terracotta) | texte | blanc #FFFFFF / terracotta #B5472A | 5,39 | 4.5 | 5,4 | OK |
| Connexion : panneau terracotta (blanc) | texte | blanc #FFFFFF / terracotta #B5472A | 5,39 | 4.5 | 5,4 | OK |
| Connexion : point du logo poudre sur terracotta (décoratif) | texte | poudre #F6DDD3 / terracotta #B5472A | 4,15 | 4.5 | — | sous le seuil (décoratif) |
| Jour de calendrier désactivé / week-end (texte-3) | texte | texte-3 #6B5A50 / blanc #FFFFFF | 6,56 | 4.5 | — | OK |
| Jour inclus (texte-2 sur poudre) | texte | texte-2 #6B5A50 / poudre #F6DDD3 | 5,06 | 4.5 | 5,1 | OK |
| Texte décoratif texte-deco (ne doit porter aucune information) | texte | texte-deco #9A8A80 / blanc #FFFFFF | 3,32 | 4.5 | 3,3 (décoratif) | sous le seuil (décoratif) |
| texte-deco sur papier | texte | texte-deco #9A8A80 / papier #FBF6F2 | 3,10 | 4.5 | — | **ÉCHEC** |
| Lien terracotta sur bannière information (lien hérite : couleur de bannière) | texte | information-texte #1B4668 / information-fond #E3EEF8 | 8,41 | 4.5 | 8,4 | OK |
| Bordure de champ / case / bouton secondaire / bouton icône / puce / zone de dépôt | non-texte | bordure-champ #8C7C72 / blanc #FFFFFF | 4,01 | 3 | 4,0/3,7/3,5 | OK |
| Bordure de champ / case / bouton secondaire / bouton icône / puce / zone de dépôt | non-texte | bordure-champ #8C7C72 / papier #FBF6F2 | 3,73 | 3 | 4,0/3,7/3,5 | OK |
| Bordure de champ / case / bouton secondaire / bouton icône / puce / zone de dépôt | non-texte | bordure-champ #8C7C72 / surface-2 #F3EEEA | 3,48 | 3 | 4,0/3,7/3,5 | OK |
| Bordure de champ / case / bouton secondaire / bouton icône / puce / zone de dépôt | non-texte | bordure-champ #8C7C72 / poudre #F6DDD3 | 3,09 | 3 | 4,0/3,7/3,5 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / blanc #FFFFFF | 5,39 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / papier #FBF6F2 | 5,02 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / surface-2 #F3EEEA | 4,67 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / poudre #F6DDD3 | 4,15 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / inactif-fond #ECEAE8 | 4,49 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus 2 px terracotta | non-texte | terracotta #B5472A / information-fond #E3EEF8 | 4,58 | 3 | 5,4/5,0/4,7/4,15 | OK |
| Contour de focus blanc sur fond brun | non-texte | blanc #FFFFFF / brun #33261F | 14,61 | 3 | 14,6 | OK |
| Contour de focus blanc sur panneau terracotta | non-texte | blanc #FFFFFF / terracotta #B5472A | 5,39 | 3 | 5,4 | OK |
| Bordure de champ en erreur | non-texte | erreur-texte #8A1F12 / blanc #FFFFFF | 9,19 | 3 | — | OK |
| Bordure de champ au survol (brun) | non-texte | brun #33261F / blanc #FFFFFF | 14,61 | 3 | — | OK |
| Case cochée accent terracotta | non-texte | terracotta #B5472A / blanc #FFFFFF | 5,39 | 3 | — | OK |
| Icône d'état vide / flèche de tri (texte-2) | non-texte | texte-2 #6B5A50 / blanc #FFFFFF | 6,56 | 3 | — | OK |
| Icône de dépôt terracotta sur surface-2 | non-texte | terracotta #B5472A / surface-2 #F3EEEA | 4,67 | 3 | 4,7 | OK |
| Bordure décorative de carte/tableau (bordure-douce) : non exigée | non-texte | bordure-douce #ECE4DF / blanc #FFFFFF | 1,26 | 3 | décoratif | sous le seuil (décoratif) |
| Séparateur d'onglets (bordure) : décoratif | non-texte | bordure #E2D7D0 / blanc #FFFFFF | 1,41 | 3 | décoratif | sous le seuil (décoratif) |
| Barre d'onglet actif terracotta (3 px) sur blanc | non-texte | terracotta #B5472A / papier #FBF6F2 | 5,02 | 3 | — | OK |
| Bordure de toast succès | non-texte | succes-texte #145C38 / blanc #FFFFFF | 8,02 | 3 | décoratif | OK |
| Bordure de toast info | non-texte | information-texte #1B4668 / blanc #FFFFFF | 9,89 | 3 | décoratif | OK |
| Poignée de colonne (bordure) : décoratif | non-texte | bordure #E2D7D0 / blanc #FFFFFF | 1,41 | 3 | décoratif | sous le seuil (décoratif) |

**Couples sous le seuil** (liste demandée) :

1. `terracotta` sur `poudre` : **4,15:1** (< 4,5 texte). Interdit pour du texte par le design system. Mesure DOM : non utilisé en texte (le texte du Hero passe en `terracotta-fonce` 7,47:1 via `.heroTexte p`) ; reste valable comme contour de focus (≥ 3) et bordure du jour borne du calendrier. Aucune correction, mais à surveiller (tout nouveau lien terracotta posé sur une carte « poudre » échouerait).
2. `texte-deco` sur `papier` : **3,10:1** et sur `blanc` 3,32:1 : décoratif seulement ; **0 usage** dans `src/` hors thème (OK).
3. `poudre` sur `terracotta` (point du logo de la connexion) : 4,15:1 : décoratif, le mot « jules » porte le sens.
4. Bordures décoratives `bordure` (1,41:1), `bordure-douce` (1,26:1) : séparateurs de cartes, tableaux, onglets, poignées ; non exigées (l'information n'est pas portée par elles). Les champs, cases, boutons secondaires, puces et zones de dépôt utilisent `bordure-champ` : 4,01 (blanc), 3,73 (papier), 3,48 (surface-2), 3,09 (poudre) : tous ≥ 3.
5. Mesure réelle du navigateur : **0 texte** sous 4,5:1 (3:1 pour le grand texte) sur les 51 rendus, y compris badges Inactif et Information, bannières, onglets, en-têtes de tableau, ligne inactive, survol, désactivé.

## 3. Résultats V1 à V12

| # | Critère | Résultat | Preuve |
|---|---|---|---|
| V1 | Aucune couleur / rayon / taille en px hors thème | **OK** | 0 hexadécimal ou `rgba` hors `theme.css` ; 0 `border-radius` en px ; 0 `font-size` en px (seul `.fleche` : `0.75em`) ; plus aucun `outline: none` hors la règle `:focus` du thème (remplacée par `:focus-visible`) |
| V2 | Aucun `style={{…}}` de mise en forme | **OK avec réserve** | 5 occurrences, toutes dynamiques : taille d'avatar (`base.tsx`, `Jules.tsx`), largeur de colonne (`TableauInteractif`), largeur des barres de statistiques (`statistiques/page.tsx`), `flexShrink` d'une icône (`Icone.tsx`, ANO-PG-08) |
| V3 | Un seul style de bouton primaire / secondaire / danger | **OK** | primaire 44 px · rayon 10 · 15 px/700 · `#B5472A`/blanc identique sur connexion, GTA, Kanban, entretien, assistant, modale ; secondaire 44 px · rayon 10 · bordure `#8C7C72` (14 px en compact, 15 px sinon) ; danger 44 px · rayon 10 · `#8A1F12` (modale) |
| V4 | Champs : bordure ≥ 3:1, libellé au-dessus, focus 2 px, erreur avec icône | **OK** | tous les champs mesurés : 48 px · rayon 10 · 16 px · bordure 1 px `#8C7C72` ; zone de texte 120 px ; erreur : bordure `#8A1F12` + croix + message ; focus 2 px terracotta, décalage 2 px. Exception : `<input type="file">` natif (ANO-PG-05) |
| V5 | Tableaux : lignes 48 px, mêmes en-têtes ; cartes empilées à 390 px | **OK** | ligne 48 px, en-tête 40 px, 13 px/600 `texte-2` à 1280 sur liste, tableau interactif, import, tableau de bord, galerie (59 px quand une cellule passe à la ligne, 65 px avec une liste déroulante dans la 9-box) ; cartes avec libellés à 390 et 768 px |
| V6 | Statuts : un mot ou une icône avec chaque couleur ; libellés du CDC | **OK sur captures, test gris non fait** | galerie : Validée, En attente, Refusée, Information, Inactif (icône cercle), Brouillon, Proposé par Jules ; ligne inactive : fond `surface-2`, texte `texte-2` 5,69:1 + badge « Inactif » |
| V7 | Contrastes de §2.1 | **OK** | §2 |
| V8 | Clavier : ordre, focus jamais perdu, modale piégée, Échap | **KO partiel** | Focus 2 px terracotta (ou blanc sur fond sombre) sur boutons, champs, liens, onglets, poignées, cases ; modale, confirmation d'import et panneau candidat : focus initial dans la boîte, 0 sortie en 25 Tab + 6 Maj+Tab, Échap ferme, focus rendu au bouton d'origine. Panneau entretien : piège OK, Échap non vérifiable (fermeture factice de ma page d'exemple). **Défaut** : ANO-PG-01 |
| V9 | Une famille d'onglets, une coque de modale/panneau, une alerte | **OK** | onglets soulignés 44 px (actif 700 + barre 3 px) identiques dans le panneau candidat et la galerie ; `FenetreConfirmation` et `PanneauLateral` partagent `.fenetre` ; `Banniere`/`BanniereFermable` partagent `.banniere` ; plus de classe d'onglet, de panneau ou de bannière dans les CSS de module |
| V10 | Jules absent des tableaux, formulaires, Kanban, entretiens, 9-box ; Hero ≤ 112 px | **Partiel** | Jules absent de ces écrans (captures) ; Hero : `min-height` 112 mais **167 px** (collaborateur avec boutons) et **195 px** (manager) à 1280 (ANO-PG-04) |
| V11 | Pas de scroll horizontal à 390 px ; cibles ≥ 44 px ; 13 pouces et tablette | **KO partiel** | Débordement 0 px partout à 390, 768, 1280. Cibles : voir ANO-PG-01 à 03. Boutons, champs, onglets, puces, jours du calendrier, cases : ≥ 44 px au tactile (compact 36 px seulement à la souris dans un tableau, conforme) |
| V12 | Aucune régression fonctionnelle | **OK (hors ligne)** | `git diff 2453401..HEAD` : 0 ligne dans `tests/` et `src/lib/` (règles, droits, libellés centralisés) ; aucun fichier d'actions serveur, de proxy ni de SQL modifié ; 1 037 tests verts. Changements de texte limités à la mise en forme : intitulés de champ rendus visibles (« Ajouter une note », « Filtrer par statut », « Manager qui suit les candidatures », champs en lecture seule), états vides sans Jules. Parcours et 9-box invisible au COLLABORATEUR : à **rejouer sur l'URL publique** (non testable sans base) |

### Cohérence entre les 4 modules

Signatures de style identiques mesurées sur GTA, Recrutement, Entretiens et Assistant : bouton primaire, bouton secondaire, champ, badge (24 px · pilule · 13 px/700), en-tête et cellule de tableau, onglets, bannières (rayon 14, padding 16×20). Restes de styles maison, sans écart visuel majeur : `.bascule`, `.pastilleVue`/`.choixVue`, `.profil` (coquille), `.effacer` (recherche), `.boutonAfficher` (fiche), `.carteNom` (Kanban), `.tache input` (onboarding, case 24 px hors `Choix`), `.defilant td:last-child { background: blanc }` (le fond ne suit pas le survol de ligne, lu dans le code, non constaté en capture). Détail : ANO-PG-05 à 08.

## 4. Anomalies (les plus graves d'abord)

### ANO-PG-01 — Boutons de tri d'en-tête invisibles mais focalisables sous 1024 px
- **Gravité** : Majeure (V8, V11, WCAG 2.4.7) · **Statut** : Ouverte
- **Obtenu** : à 390 et 768 px l'en-tête du tableau est écrêté à 1×1 px (cartes empilées) mais ses boutons « Trier par … » gardent le focus : 7 arrêts de Tab invisibles par cycle (liste des collaborateurs, tableau interactif, format d'import), à 3 reprises dans la liste.
- **Correction** : sous 1024 px, `.tableau thead` en `display: none` (ou `visibility: hidden`) pour les boutons de tri et les poignées, ou proposer un tri mobile visible (`ui.module.css`, bloc `@media (max-width: 1023px)`).

### ANO-PG-02 — Liens autonomes de 19 à 21 px de haut (ni 44 px, ni 24 px WCAG 2.2)
- **Gravité** : Majeure (V11) · **Statut** : Ouverte
- **Obtenu** : « Pose ta question à Jules » (accueil des 3 rôles, 172×19), « Traiter » (bannière RH, 49×19), « ‹ Retour aux offres » (133×19), « Ouvrir le CV » (194×19), nom du collaborateur en carte mobile (168×21), aux trois largeurs ; à 390 px le critère WCAG 2.2 AA minimal de 24 px n'est pas tenu.
- **Correction** : style commun des liens autonomes `display: inline-flex; align-items: center; min-height: var(--jules-cible-tactile)` (au tactile) dans `theme.css`.

### ANO-PG-03 — Poignées de largeur de colonne de 14×40 px à la souris
- **Gravité** : Mineure (WCAG 2.5.8) · **Statut** : Ouverte
- **Obtenu** : à 1280 px, chaque poignée fait 14 px de large (< 24), collée au bouton de tri ; l'alternative clavier existe (nom accessible « Largeur de la colonne … »).
- **Correction** : `.poignee { width: 24px }` (le trait visuel reste à 2 px).

### ANO-PG-04 — Hero de 167 à 195 px de haut (critère V10 : ≤ 112 px)
- **Gravité** : Mineure · **Statut** : Ouverte
- **Obtenu** : `min-height: 112px` seulement ; avec texte et boutons, le Hero fait 167 px (collaborateur) et 195 px (manager, surtitre + bouton) à 1280 px.
- **Correction** : réduire le padding vertical et l'image (`.heroTexte`, `.heroJules`) ou amender le critère V10 (« 112 px sans actions »).

### ANO-PG-05 — Éléments natifs hors composants dans le panneau candidat
- **Gravité** : Mineure · **Statut** : Ouverte
- **Obtenu** : `<input type="file">` natif (« Choose File / No file chosen » en anglais, sans bordure du design system) ; e-mail, téléphone, source en `<dl>` avec le retrait par défaut du navigateur au lieu du composant `Definitions` ; case d'onboarding `.tache input` hors `Choix`.
- **Correction** : utiliser `Definitions`, `Choix` et un bouton « Choisir un fichier » stylé (`<label>` + `Bouton`) dans `PanneauCandidat.tsx` et `OnboardingClient.tsx`.

### ANO-PG-06 — Bouton secondaire dans une bannière : texte de la couleur de la bannière
- **Gravité** : Mineure · **Statut** : Ouverte
- **Obtenu** : `.banniere a { color: inherit }` l'emporte sur `.secondaire` : « Voir les demandes » (accueil manager) est en brun-jaune `#7A4A00` au lieu de brun `#33261F` (contraste OK, 8,1:1, mais rendu de bouton différent d'ailleurs).
- **Correction** : `.banniere a:not([class*="bouton"]) { color: inherit }` dans `ui.module.css`.

### ANO-PG-07 — Fond de la dernière colonne collante (`.defilant td:last-child`) figé en blanc
- **Gravité** : Mineure (relevé dans le code, non constaté en capture) · **Statut** : Ouverte
- **Correction** : `background: inherit` à la place de `var(--jules-blanc)` dans `entretiens.module.css`, pour suivre le survol et les lignes inactives.

### ANO-PG-08 — Ménage de tokens et de styles en ligne
- **Gravité** : Mineure · **Statut** : Ouverte
- **Obtenu** : alias `--jules-texte-3` encore référencé 9 fois (coquille, pages, absences) alors que le design system le déclare fusionné ; `.fleche { font-size: 0.75em }` ; `style={{ flexShrink: 0 }}` dans `Icone.tsx`.
- **Correction** : remplacer `texte-3` par `texte-2`, `font-size: var(--jules-t-xs)`, passer `flexShrink` en CSS.

## 5. Captures (30, `docs/recette/preuves/passe-graphique-*.png`)

Pages d'exemple à vrais composants, données fictives, mode développement. Convention : `<écran>-<largeur>.png`.

- Connexion : `connexion-390`, `connexion-768`, `connexion-1280`
- Accueil : `accueil-collab-390`, `accueil-collab-1280`, `accueil-manager-390`, `accueil-manager-1280`, `accueil-rh-1280`
- Liste des collaborateurs : `liste-collaborateurs-390`, `liste-collaborateurs-1280`, `liste-inactif-1280` (ligne inactive visible, badge Inactif)
- Tableau interactif (panneau de filtres ouvert) : `tableau-interactif-390`, `tableau-interactif-1280`
- Formulaire de pose de congé (calendrier, aperçu) : `conge-pose-390`, `conge-pose-1280`
- Kanban : `kanban-390`, `kanban-1280` ; panneau candidat : `panneau-candidat-390`, `panneau-candidat-1280`
- Entretien (panneau) : `entretien-390`, `entretien-1280` ; 9-box : `ninebox-390`, `ninebox-1280`
- Assistant : `assistant-1280`
- Import (aide, tableau du format) : `import-aide-tableau-390`, `import-aide-tableau-1280`
- Modale de refus : `modale-390`, `modale-1280`
- Galerie (boutons, champs, badges dont Inactif et Information, alertes, onglets, tableau, états vides, cartes, toast) : `galerie-390`, `galerie-1280`

Non capturés faute de place (mesurés seulement) : accueil RH à 390 px, 768 px de tous les écrans sauf la connexion, confirmation d'import, états vides isolés (présents dans la galerie).

## 6. Suite

1. Développeur : corriger ANO-PG-01 et 02 (majeures), puis les mineures dans le même passage ; **ne pas** toucher aux règles.
2. testeur-qa : re-tester les deux majeures (script `audit.js`, mêmes écrans), puis rejouer V12 et le scénario 5.5 **sur l'URL publique**.
3. Équipe : décider de la correction ou de l'amendement de V10 (Hero), puis valider la passe dans `docs/decisions.md`.
