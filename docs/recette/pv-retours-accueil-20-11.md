# PV de recette locale ciblée : les 4 retours d'Elsa PAYAN du 20/11/2026 (commits 90d1d3a à 09cba35)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, commit `09cba35` (extrait par `git archive`, car `HEAD` a avancé pendant la campagne jusqu'à `a42c12f`, refonte graphique, hors périmètre). **Pas d'URL publique** : le critère « testé en ligne » n'est pas atteint.
- **Méthode** : lint, tests et build sur l'extrait ; copie hors dépôt de l'extrait (proxy retiré, actions serveur remplacées par des bouchons à délai, vraie coquille, vrai accueil, vraie barre de recherche, vrai tiroir, vraie page assistant, progression recopiée à l'identique), Chromium/Playwright à 1280×700, 1280×480, 1024×700, 768×1024, 390×844 ; service réel de suivi de campagne sur PGlite. Données fictives. Les attendus viennent du texte des 4 retours. **Limite** : aucune base ni session réelle, donc les tâches affichées sont fictives (3 lignes) et le vrai changement de vue (`actionChangerVue`) est remplacé par un bouchon qui pose un cookie.

## Verdict : **Recette KO** (local) : 1 anomalie majeure, 3 mineures, 0 bloquante

Cas joués : environ 190 (60 contextes « Mes tâches », 32 ouvertures du sélecteur de vue, 7 contextes de barre de recherche, 12 mesures de bulles, 9 tests de suivi, 3 comparaisons DOM avant/après, tests du dépôt). Échecs : 5 cas de la même cause (ANO-RA-01) et 3 écarts de libellé.

## 1. Lint, tests, build
- `lint` : 0 erreur. `test` : **102 fichiers, 1663 tests verts** (100 fichiers et 1636 tests avant les retours). `build` : OK.
- **Non-régression** : aucun fichier de test supprimé, 3 fichiers ajoutés. Seules 2 assertions retirées dans le périmètre : « Tout est à jour » dans le bandeau (remplacée par `not.toContain` + 3 tests sur le bloc « Mes tâches ») et « Masquer / Agrandir le menu » (remplacée par des contrôles plus stricts : un seul bouton de repli, vrai `<button>`, `aria-label` par état). Ce n'est **pas** un affaiblissement.
- **Aucun droit modifié** : 15 fichiers de `src/` changés, tous de présentation, sauf `src/lib/entretiens/campagnes.ts` (lecture de repli, sans changement de contrôle). Rien dans `src/lib/assistant`, la session, le proxy ni les contrôles d'accès.
- **CT-AST-16 à 19 et 26** : 6 fichiers de tests concernés (102 tests) verts ; `src/lib/assistant` inchangé. **Non rejoués en navigateur** (pas de jeton réel dans la copie).

## 2. Barre de recherche des collaborateurs (point 1)
| Contrôle | Résultat |
|---|---|
| Comparaison au repos avec la version d'avant `90d1d3a` (même page, RH, manager, collaborateur) | **OK** : HTML identique (hors identifiants générés) ; placeholder « Une personne ou une page : nom, poste, Absences, Imports… » (collaborateur : « Une page : Absences, Offres… »), `aria-label` « Rechercher », mêmes dimensions (640×48), même texte d'aide et pastille « / » |
| Aucune bulle d'invite ni étiquette visible au repos | **OK** : 0 bulle, 0 `label` visible |
| Raccourcis « / » et Ctrl+K sur l'accueil | **OK** : curseur dans la barre (RH, manager) ; collaborateur : « / » seulement (Ctrl+K non proposé, conforme à `raccourci-recherche`) ; dans le champ, « / » s'écrit |
| Seule la bulle « Je cherche… » en attente | **OK** : petite bulle avec tête de Jules (24 px), `role="status"`, contraste **7,57:1** ; collaborateur : aucune recherche de personne, donc aucune bulle |
Preuve : `docs/recette/preuves/retours-accueil-retest-recherche-attente.png`.

## 3. Bulles de Jules (point 2) : accueil, tiroir, assistant
Contraste mesuré (couleur calculée du texte sur le fond de la bulle, seuil 4,5:1) :
- bulle d'accueil : 7,57:1 ; phrase d'introduction en gras : **4,89:1** (marge faible, mais conforme) ;
- état du jour (bulle de « Mes tâches ») : 7,57:1 ; tiroir (attente, réponse) : 7,57:1 ; lien dans une réponse : **6,37:1** ; page assistant (attente, réponse) : 7,57:1 ; aucun débordement horizontal à 390 et 1280 px.
- **Écart de libellé** : le tiroir dit « Jules cherche... » (troisième personne, trois points) alors que la recherche et l'assistant disent « Je cherche… » : voir ANO-RA-04.

## 4. « Mes tâches » : état du jour et « Où tu en es » (point 3)
60 contextes : 6 (RH en vues RH, manager, collaborateur ; manager en vues manager et collaborateur ; collaborateur) × 5 états de la carte (3 lignes, à jour, panne, panne + informations seules, carte absente) × 390 et 1280 px.
- « Où tu en es » : **1 fois** par écran, **dans** le bloc « Mes tâches », sous l'état du jour et avant « À faire » : **OK** dans les 60 cas (carte absente : affiché seul, hors bloc, comme avant).
- État du jour : une seule bulle, dans « Mes tâches » ; plus rien dans le bandeau : **OK**.
- **Jamais « Tout est à jour » en cas de panne** (panne seule, panne + informations seules) : **OK** dans les 24 cas ; carte absente : rien d'affirmé.
- Écarts : état « à jour » = « Tout est à jour » dit **2 fois** (ANO-RA-02) ; panne = 2 messages dans le bloc (ANO-RA-03).
Preuve : `docs/recette/preuves/retours-accueil-retest-taches-manager-1280.png`.

## 5. Liens de suivi des campagnes (point 4)
| Rôle / vue | Page de suivi (service réel, PGlite) | Onglet « Campagnes » (« Voir le suivi ») |
|---|---|---|
| RH_ADMIN en vue RH | **OK** (sans potentiel ni 9-box) | présent |
| Manager de la ligne (1046), N+2 (1094), hors ligne (1043) | refus neutre | absent |
| Collaborateur (1047) | refus neutre | absent |
| RH en vue Manager ou Collaborateur | refus neutre | absent |
- **Repli sans la migration `20261124000001`** : colonnes `annulee_le`, `motif_annulation`, `complement_annulation` supprimées de la base de test ; le suivi s'ouvre quand même (lignes présentes, `annulation: null`) et les refus restent identiques : **OK**.
- **Adresses internes** : test `liens-internes` vert (toutes les adresses du code existent ; « Voir le suivi » pointe vers `/entretiens/campagnes/<id>`).
- **Constat à confirmer par l'équipe** : « Voir le suivi » n'existe que dans Entretiens > Campagnes (RH). Depuis l'accueil, le seul lien vers les campagnes est « Lancer une campagne » (visite guidée) et « Voir les entretiens » (progression) ; aucune tâche ne mène directement au suivi. À valider : est-ce bien l'attendu d'Elsa ? Non testé en navigateur sur une vraie campagne.

## 6. Barre latérale (point 5)
- **« Masquer le menu » / « Agrandir le menu » supprimés** : absents du DOM (3 rôles, 3 états, 768 et 390 px) : **OK**.
- **Accès clavier et lecteur d'écran à la bascule** : **OK** : premier arrêt de tabulation, Entrée et Espace, `aria-label` selon l'état (« Réduire le menu (icônes seules) », « Fermer le menu », « Ouvrir le menu »), `aria-expanded`, focus conservé ; poignée `role="separator"` avec flèches ; sous 1024 px la bascule n'existe pas (barre du bas).
- **Liste des vues**, mesurée par clic réel (point central et deux coins de chaque ligne) :
  - barre **ouverte** (256 px) à 1280×700, 1280×480, 1024×700 : **OK**, y compris après changement de vue (RH : 3 vues ; manager : 2 ; collaborateur : aucun sélecteur) ;
  - feuille sous 1024 px (768 et 390) : **OK**, défilement propre, rien sous la barre du bas ;
  - barre **réduite** (72 px) à 1280×700, 1280×480, 1024×700, RH et manager : **ÉCHEC** : voir ANO-RA-01.
Preuves : `retours-accueil-retest-menu-ouvert-1280x700.png` (OK) et `retours-accueil-retest-menu-reduit-masque-1280x700.png` (échec).

## Anomalies (voir aussi `docs/recette/anomalies.md` : à reporter par l'équipe, ce PV est le seul fichier écrit)
### ANO-RA-01 : en barre réduite, la liste des vues passe sous le contenu de la page
- **Version testée** : local `09cba35` · **Rôle** : RH_ADMIN et MANAGER, barre à 72 px (≥ 1024 px)
- **Étapes** : 1. à 1280×700, réduire la barre (bouton ou poignée). 2. Cliquer sur la pastille de vue. 3. Cliquer sur « Vue manager » ou « Vue collaborateur ».
- **Attendu** : liste entière visible et cliquable (retour d'Elsa, point 5 ; règle CSS `.compact .laterale .menuVue`).
- **Obtenu** : la liste (fixe, z-index 45) est dessinée **sous** la barre de recherche, le bandeau et la bulle de l'accueil ; seule la 1re ligne (déjà active) reçoit le clic, les autres sont interceptées par le `h1` ou la bulle. Cause probable : la barre latérale (`position: sticky`, z-index auto) forme un contexte d'empilement plus bas que le contenu.
- **Gravité** : **Majeure** (action impossible à la souris dans cet état ; par la définition stricte ce serait « Mineure » ; retenu Majeure car le retour n°5 est précisément « liste jamais coupée »). Contournement : rouvrir la barre à 256 px.
- **Statut** : Ouverte

### ANO-RA-02 : « Tout est à jour » est dit deux fois dans « Mes tâches »
- **Étapes** : accueil sans aucune tâche, source saine (6 contextes). **Attendu** : une seule mention (retour d'Elsa, point 3). **Obtenu** : bulle « Tout est à jour » puis paragraphe « Tout est à jour. Rien ne t'attend aujourd'hui. » **Gravité** : Mineure. **Statut** : Ouverte

### ANO-RA-03 : en panne, deux messages d'erreur se répètent dans « Mes tâches »
- **Étapes** : source en panne (seule, ou avec des informations seules). **Obtenu** : bulle « Je n'arrive pas à tout lire pour l'instant… » + bloc « Ce bloc n'a pas pu être chargé. Recharge la page. » (panne seule) ou « Je n'arrive pas à tout lire pour l'instant. Réessaie dans un instant. » (panne partielle). **Attendu** : un message. Aucun faux « à jour » : seule la répétition est en cause. **Gravité** : Mineure. **Statut** : Ouverte

### ANO-RA-04 : libellé d'attente du tiroir différent de celui des autres bulles
- **Obtenu** : « Jules cherche... » (`libelles-jules.ts`, M-JUL-13) contre « Je cherche… » (recherche, assistant). **Attendu** : bulles cohérentes, Jules parle à la première personne. **Gravité** : Mineure. **Statut** : Ouverte

## Corrections (développeur, 20/11/2026) : à re-tester par testeur-qa
| Anomalie | Correction | Test ajouté |
|---|---|---|
| ANO-RA-01 | `.laterale` reçoit son propre `z-index: 32` (≥ 1024 px) : la barre sticky forme un contexte d'empilement, la liste des vues flottante (z-index 45 dans ce contexte) passe désormais au-dessus du contenu ; elle reste sous les fenêtres (50). Liste bornée à la hauteur de l'écran avec défilement (1280×480). | `tests/anomalies-accueil-20-11-css.test.ts` (4 cas). **À revérifier à l'œil** à 1280×700, 1280×480, 1024×700, barre ouverte, réduite, fermée. |
| ANO-RA-02 | Quand la bulle de Jules dit « Tout est à jour », le paragraphe du bloc n'est plus affiché ; sans bulle il reste. | `tests/accueil-v2.test.tsx` (ANO-RA-02) |
| ANO-RA-03 | Quand la bulle dit la panne, le bloc d'erreur n'est plus répété (panne seule ou informations seules) ; la panne partielle avec des actions garde son avertissement. | `tests/accueil-v2.test.tsx` (ANO-RA-03, 2 cas) |
| ANO-RA-04 | « Jules cherche... » devient « Je cherche… » (`libelles-jules.ts`, M-JUL-13). | `tests/tiroir-jules-ecrans.test.tsx` |

Statut : corrigées, en attente de re-test. L'équipe déclare seule la fonctionnalité terminée.

## Compte rendu
- Anomalies ouvertes : Bloquantes 0 · Majeures 1 · Mineures 3. Droits : inchangés et refus serveur vérifiés (suivi de campagne). **Recette KO** tant qu'ANO-RA-01 n'est pas corrigée puis re-testée ; l'équipe déclare seule la fonctionnalité terminée.

## Reste à voir à l'œil, en ligne
1. Barre réduite et changement de vue réel (`actionChangerVue`) sur l'URL publique, après correction d'ANO-RA-01.
2. « Mes tâches » avec les vraies données (jusqu'à 5 lignes par groupe, « Par thème »), pour chacun des 3 comptes de démo et RH en vues manager et collaborateur.
3. Page de suivi d'une vraie campagne depuis Entretiens > Campagnes ; comportement de la base en ligne selon que la migration `20261124000001` est rejouée ou non (le code attend l'erreur `42703`, `PGRST204` ou `PGRST205` ; seule `42703` a été simulée).
4. Lisibilité des bulles sur un vrai écran 13 pouces et une vraie tablette ; Cmd+K sur Mac ; lecteur d'écran (NVDA ou VoiceOver) sur la bascule, la bulle « Je cherche… » et l'état du jour.
5. CT-AST-16 à 19 et 26 avec un jeton de session réel (tests verts, navigateur non rejoué).
6. Question à l'équipe : lien direct de l'accueil ou des tâches vers le suivi d'une campagne (voir §5).
