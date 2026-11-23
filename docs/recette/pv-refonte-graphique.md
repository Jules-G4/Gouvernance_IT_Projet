# PV de recette locale : refonte graphique (D-099, D-102) et corrections ANO-RA-01 à 04

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, **HEAD `fb3651d`** (version finale : touches de couleur `07dae54`, « Où tu en es » `79d908c`, calendrier de `/absences` `ca4b972` et `fb3651d`, ANO-RA-01 à 04). **Pas d'URL publique** : le critère « testé en ligne » n'est pas atteint.
- **Méthode** : lint, tests et build sur le dépôt ; copie de HEAD hors dépôt (proxy retiré, actions serveur remplacées par des bouchons, **vrais composants et vraies feuilles de style**, pages d'exemple `/demo/<écran>` aux données fictives), Chromium/Playwright à 390, 768 et 1280 px. Contrastes **mesurés par mes soins** : couleur calculée du texte et de son fond, calculée dans le navigateur (alpha composé), puis formule WCAG 2.1 ; je n'ai pas repris les valeurs du script du développeur. Droits et serveur : appels directs aux services (base en mémoire, CSV fictif). **Limite** : pas de base ni de session réelle ; la page `/absences` complète (redirections de vue) et l'enchaînement réel vers `/absences/nouvelle` sont vérifiés par les services et par lecture du code, pas par un clic de bout en bout.
- Les attendus viennent de `docs/maquettes/refonte-graphique.md` (R1 à R9), du retour d'Elsa (calendrier, sections repliées) et des règles RG-GTA validées, jamais du rendu.

## Verdict : **Recette OK en local** (conditionnelle à la passe en ligne ci-dessous) : 0 bloquante, 0 majeure, 4 mineures

Cas joués : environ 260 contrôles (6 écrans × 3 largeurs × texte, cibles, noms, débordement ; 9 mesures de la barre latérale ; 14 arrêts de tabulation du Kanban ; calendrier clavier et souris ; 7 rôles × vues pour les soldes de la fiche ; 7 rôle × vue du calendrier ; 6 calculs serveur de dates). Échecs : 4 écarts mineurs (voir plus bas). L'équipe déclare seule la fonctionnalité terminée.

## 1. Lint, tests, build
- `lint` : 0 erreur. `test` : **106 fichiers, 1716 tests verts** (1694 à `85d107b`). `build` : OK (aucun avertissement de police).
- **Non-régression** : aucun fichier de test supprimé (4 ajoutés depuis `09cba35`). **3 attendus de texte changés, justifiés** : (1) `ecrans-collaborateurs` « Équipe · 3 collaborateurs actifs » devient `<h1>Équipe</h1>` + pastille « 3 collaborateurs actifs » (titre et compteur séparés, spécifié) ; (2) `passe-graphique-css` « la flèche de tri a la taille xs » devient « la flèche de tri est une icône, sans taille de caractère » (R9) ; (3) `tiroir-jules-ecrans` « Jules cherche... » devient « Je cherche… » (ANO-RA-04, demandé). Aucun n'affaiblit un contrôle : chacun est remplacé par un contrôle équivalent ou plus strict.
- **Aucune migration** (dernière : `20261124000001`, antérieure), **aucun droit modifié** : `src/proxy.ts`, `src/lib/session`, `src/lib/assistant`, les services de contrôle d'accès et `supabase/` inchangés depuis `09cba35`. Fichiers de `src/lib` touchés : `libelles.ts`, `libelles-jules.ts`, `absences/ecrans.ts` (libellés) et `absences/prefill.ts` (nouveau, valeurs de départ du formulaire).
- Polices (point 5) : `layout.tsx` ne fixe plus de graisses ; le build produit `@font-face` en **polices variables** (Bricolage Grotesque 200-800, Figtree 300-900). Rendu : H1 700, H2 700, boutons 600, pastilles 600, chiffres 800 mesurés dans le navigateur ; aucune graisse manquante.

## 2. Résultat par critère R1 à R9
| # | Résultat | Mesures |
|---|---|---|
| **R1** contrastes | **OK** | Texte, **tous** les textes visibles des 6 écrans à 390/768/1280 px : 0 sous 4,5:1 (minimum **4,89:1**, phrase d'intro de Jules ; hors cette phrase, ≥ 5,39:1). **Composants** : icônes ≥ **5,39:1** (seuil 3). Champs : bordure inchangée. **En-tête de tableau** : fond `#E4E8F5`, texte `#27305C` = **10,32:1** (étiquette 13 px 600). **Bandeau d'en-tête de page** : fond `#E4E8F5`, titre 12,27:1, lien de retour indigo 6,54:1. **Avatars** (initiales, `aria-hidden`, donc mesurés à part) : texte 9,25:1 sur jaune `#F6C453`, 8,41:1 sur bleu pâle `#E3EEF8` ; l'information (nom) n'en dépend pas. **Badges** (Actif, Validée, Refusée, En attente, Brouillon, compteurs) : 6,25 à 12,75:1. **Calendrier** : borne blanc sur indigo 8,0:1 ; jour inclus trait bas indigo / fond doux ≥ 6,5:1 ; **validée** 6,89:1 (trait vert), **en attente** 6,66:1 (trait ambre), **brouillon** 6,25:1 (cadre pointillé) ; week-end 6,86:1. **Kanban** : dépôt = cadre plein indigo 2 px sur fond doux (≥ 6:1). **Observation (non retenue en anomalie)** : la **bordure de carte** `#E4DBCF` ne fait que **1,28:1** sur le fond crème, carte blanche 1,07:1 ; la spécification la déclare décorative (l'information n'en dépend pas) : conforme, mais la carte se détache surtout par l'ombre. |
| **R2** jetons | **OK** | Recherche dans `src/**/*.css` hors `theme.css` : **0** couleur en dur (`#`, `rgb`, `hsl`), 0 `font-size`/`border-radius` en dur. Test `refonte-graphique-css` vert. |
| **R3** cibles tactiles | **OK avec 2 écarts mineurs** | À 390 et 768 px (tactile) : 0 cible < 44 px sauf **ANO-RG-01**. À 1280 px **tactile** : liens de nom de tableau 44 px, pagination 44 px. À 1280 px **souris** : boutons de la barre d'outils et pagination 44 px, lignes 48 px, en-tête 40 px ; jour du calendrier 77,7 × 64 px (**avant correction : 42,6 px**, désormais conforme) ; mais **ANO-RG-02**. |
| **R4** débordement | **OK** | `scrollWidth − clientWidth` = **0** sur accueil, liste, fiche, Kanban, absences et coquille, à 390, 768 et 1280 px (18 mesures). Le Kanban défile dans son cadre (colonnes de 280 px). |
| **R5** cohérence | **OK** | Mêmes valeurs sur les écrans : bouton 44 px, rayon 10, 600 ; carte rayon 14, bordure 1 px `#E4DBCF`, padding **24** (1280) / **16** (390) ; H1 30 px (1280) / 24 px (390), 700 ; titre de carte **17 px 700** (Identité, Contrat, Soldes, Rémunération…) ; H2 de section 20 px 700 avec barre indigo ; en-tête de page commun sur liste, fiche, Kanban, absences (l'accueil garde son bandeau de Jules, exception prévue) ; état vide discret du Kanban (44 px) et pastille sur les autres. « Où tu en es » et « À faire » partagent la classe `titreGroupe` (même typographie, vérifié dans le code et par test). Écart léger : la carte du Kanban a un rayon 10 (carte compacte) au lieu de 14. |
| **R6** pas de couleur seule | **OK (par le DOM, pas par capture grisée)** | Pastilles : icône **et** mot ; solde bas : icône d'alerte + « solde négatif » ; calendrier : mot sous le numéro (« validée », « attente », « brouillon », « férié », « non compté »), férié barré, brouillon en pointillé, trait bas pour validée/attente. Capture en niveaux de gris non refaite : à voir à l'œil. |
| **R7** clavier | **OK** | **Kanban** : ordre logique (retour, modifier, ajouter, puis nom et « Déplacer … » de chaque carte), anneau de focus 2 px indigo (décalage 2) sur les 14 premiers arrêts ; « Déplacer » s'ouvre à Entrée, Tab entre dans « Passer en … », Échap ferme et rend le focus au bouton. **Calendrier** : focus 2 px ; flèches (jour ±1, semaine ±7), Entrée choisit début puis fin, le lien « Poser un congé du … au … » apparaît ; un seul jour tabulable. **Sections repliables** : Entrée et Espace basculent. Limite : le glisser-déposer à la souris n'est pas rejoué. |
| **R8** non-régression | **OK** | 1716 tests ; soldes, 9-box et libellés du CDC inchangés (voir §3) ; aucun test supprimé. |
| **R9** icônes | **OK avec 1 écart mineur** | 0 `◄ ▸ ⚠ ▲ ▼` dans `src/**/*.tsx|css`. Toutes les icônes (jusqu'à 38 par écran) sont des `svg` : nom accessible présent ou `aria-hidden` ; **0 bouton d'icône sans nom** (œil « Afficher la date de naissance », « Déplacer Léa Martin », « Mois précédent », tri, poignées). Voir **ANO-RG-04**. |

## 3. Droits : soldes en chiffres de la fiche (fiche de 1004, CP 13,4 / RTT 2,0)
Appel direct à `lireFiche` puis rendu de `FicheClient` (données du CSV fictif) :
| Qui | Résultat |
|---|---|
| RH_ADMIN 1091 | fiche lue, **soldes 13,4 / 2** en deux chiffres, œil salaire et naissance présents (inchangé) |
| Manager de la ligne 1002 | soldes visibles, **ni salaire, ni e-mail, ni œil** (inchangé) |
| Manager N+2 1094 | soldes visibles, ni salaire ni œil |
| **Manager hors ligne 1043** | **refus** : aucune donnée, aucun solde |
| COLLABORATEUR 1004 (sa fiche) | soldes visibles (comme avant la refonte) |
| COLLABORATEUR 1010 (fiche d'un collègue) et 1004 sur 1002 | **refus** |
Aucun élargissement : `lireFiche` et `fiche.ts` sont inchangés ; seule la présentation (chiffres au lieu d'une phrase) change.

## 4. Corrections ANO-RA-01 à 04
- **ANO-RA-01 : corrigée, vérifiée.** Clic réel (5 points par ligne, `elementFromPoint`) sur les 3 lignes de la liste des vues, RH : **15/15 points sur la bonne ligne** à 1280×700, 1280×480 et 1024×700, barre **ouverte** (256 / 220 px) et **réduite 72 px**. Dernière ligne à y = 337 (réduite) et 491 (ouverte à 1024×700), toujours dans l'écran de 480 / 700 px. Barre **fermée** : la barre est absente (0 px) et la bascule « Ouvrir le menu » est présente, la liste est accessible après réouverture (conforme au principe des 3 états). Preuves : `refonte-retest-barre-reduite-1280x700.png`, `refonte-retest-barre-reduite-1280x480.png`.
- **ANO-RA-02, 03, 04 : corrigées**, vérifiées par les tests (`accueil-v2` : une seule mention de « Tout est à jour » et du message de panne, jamais de faux « à jour » ; `tiroir-jules-ecrans` : « Je cherche… ») et par lecture du code. **Non rejoué en navigateur** (pas de tâches réelles).

## 5. Page « Mes absences » (calendrier devant, sections repliées)
- **Ordre** : soldes, **Mon calendrier**, À venir et en cours, Brouillons, Historique. **Brouillons et Historique repliés par défaut** : `aria-expanded="false"`, corps `hidden` et hauteur **0** (le correctif `.pile[hidden]` fonctionne), nombre toujours visible dans le titre.
- **Préférence mémorisée** : « Afficher » sur l'historique écrit `jules.absences.historique = ouvert` (un mot, aucune donnée d'absence) ; **après rechargement** historique ouvert, brouillons toujours repliés.
- **Données de la seule personne** : le composant ne reçoit que les absences déjà lues pour la personne connectée (aucun service, aucune action serveur, aucun paramètre d'adresse : test et lecture). Contrôle serveur de `mesAbsences` : 1004 voit sa demande ; **1010 voit 0** ; manager 1002 : 0 ; RH 1091 en vue collaborateur voit **uniquement la sienne**, pas celle de 1004. La page redirige hors vue collaborateur (`/absences/a-valider`), et `preparerPose` répond **refus** pour un manager ou un RH en vue manager ou RH et **ok** en vue collaborateur (RH ou manager inclus).
- **Aucun type d'absence** dans le calendrier : texte du bloc sans « Maladie », « CP », « RTT », « Congés payés » (le type reste dans les cartes, comme avant). Absence refusée ou annulée : aucun jour marqué. Jours marqués : **désactivés** (non sélectionnables), nommés « absence validée », « en attente », « brouillon ».
- **Clic sur une plage** : 04/01 puis 08/01/2027 donne `/absences/nouvelle?debut=2027-01-04&fin=2027-01-08` ; 15/01 puis 18/01 (à cheval sur un week-end) donne `…debut=2027-01-15&fin=2027-01-18`. **Dates préremplies seulement** : `datesPrereremplies` rejette `2026-13-01`, `abc`, `2026-02-30`, fin avant début, `<script>`, dates hors bornes (rien n'est prérempli) ; le brouillon prime.
- **Recalcul par le serveur** (`envoyerDemande`, 1004, date du jour 15/12/2026) : plage 22→30/12/2026 avec une durée falsifiée à 99 dans la saisie : durée serveur **6 jours ouvrés** (attendu RG-GTA : 22, 23, 24, 28, 29, 30 ; 25/12 férié, 26-27 week-end) ; 18→21/12 (ven→lun) : **2** ; 25/12/2026, 01/01/2027 et 26-27/12 seuls : refus « aucun jour ouvré ».
- Calendrier à 390 px : cellule 47 × 64 px, 0 débordement. Preuves : `refonte-retest-absences-calendrier-1280.png`, `refonte-retest-absences-390.png`.

## 6. Écarts annoncés par le développeur
- **Pagination** : « Précédent / Suivant » mesurés **44 px** de haut : **acceptable**.
- **Recherche** : la barre de recherche n'est pas dans les composants clients rejoués (aucun champ dans ma page d'exemple) : **non jugé**, à voir à l'œil (voir plus bas).
- **Cartes du Kanban de 120 px** (96 px visés) : mesurées 256 × 120 px ; le nom (44 px) et le bouton « Déplacer » 44 px imposent cette hauteur : **acceptable**.
- **Cellules du calendrier de 64 px** : 64 px de haut, sans débordement ; **acceptable** (allonge le calendrier de 6 lignes, sans effet sur les droits).

## Anomalies (4 mineures ; à reporter dans `anomalies.md` par l'équipe)
### ANO-RG-01 : liens d'ancrage « Solde · À venir · Brouillons · Historique » trop petits
- **Version** : local `fb3651d` · **Rôle** : COLLABORATEUR (page Absences) · **Attendu** : cible ≥ 44 px (R3) · **Obtenu** : 36 à 65 × **17 px** à 390, 768 et 1280 px. Ligne de liens séparés par « · », existant avant la refonte. **Gravité** : Mineure. **Statut** : Ouverte
### ANO-RG-02 : à la souris (≥ 1024 px), petites cibles dans les tableaux et les en-têtes
- **Obtenu** : boutons de tri **24 px** de haut, liens de nom **24 px**, poignées de colonne 24 × 40 px, « Retour à la liste » et « Retour aux offres » 24 px ; la règle R3 tolère **36 px**, pas 24. Au tactile, tout passe à 44 px. **Gravité** : Mineure (WCAG 2.2, seuil 24 px, atteint). **Statut** : Ouverte
### ANO-RG-03 : fiche : carte « Manager » étirée à la hauteur de sa voisine
- **Obtenu** : à 1280 px, la carte « Manager » (un seul lien) fait environ 300 px de haut avec un grand vide, car la grille étire les cartes. Aucune règle écrite : ergonomie. **Gravité** : Mineure. **Statut** : Ouverte
### ANO-RG-04 : caractères typographiques encore présents en dehors des 5 écrans
- **Obtenu** : fil d'Ariane « › » (rapport d'import, incohérences) et libellé inutilisé « ‹ Précédent / Suivant › » dans `libelles.ts` (liste des incohérences) ; R9 vise les 5 écrans refondus, donc hors périmètre strict. **Gravité** : Mineure. **Statut** : Ouverte

## Corrections (20/11/2026, développeur ; à re-tester par testeur-qa)
| N° | Correction | Preuve |
|---|---|---|
| ANO-RG-01 | Liens d'ancrage de « Mes absences » : une rangée de liens de 44 px de haut, sans séparateur « · » | `tests/corrections-pv-refonte-graphique.test.tsx` |
| ANO-RG-02 | À la souris : bouton de tri, lien autonome (nom, « Retour à la liste », « Retour aux offres ») à 36 px au moins (avant : 24 px) ; poignée de colonne de 36 px de large (au tactile, 44 px comme avant). Les 2 tests d'origine ont été resserrés (24 → 36 px), jamais assouplis | idem + `passe-graphique-css` |
| ANO-RG-03 | Fiche : les cartes gardent chacune leur hauteur (la carte « Manager » n'est plus étirée) | idem |
| ANO-RG-04 | Fil d'Ariane : liste dont les séparateurs sont des icônes ; libellé « ‹ Précédent / Suivant › » inutilisé supprimé. Reste volontairement « Fichier › Enregistrer sous › CSV UTF-8 » : consigne à recopier dans Excel, pas un séparateur d'écran | idem |

Statut des 4 : **Corrigée, à re-tester**.

## Compte rendu
- Anomalies ouvertes : Bloquantes **0** · Majeures **0** · Mineures **4**. Droits : aucun modifié, refus serveur contrôlés (fiche, calendrier, préparation de la demande). **Recette OK en local** ; « testé en ligne » reste à faire, donc la fonctionnalité n'est pas « terminée » au sens du CLAUDE.md §8. L'équipe déclare seule la fonctionnalité terminée.

## Reste à voir à l'œil, en ligne
1. Rendu réel de la **barre de recherche** de l'accueil et de la liste (écart « recherche » non jugé), et de la **barre de Jules en bordure fine**.
2. **Parcours complet** `/absences` en vue collaborateur → clic sur une plage → formulaire aux dates préremplies → durée affichée → envoi, puis retour : sur l'URL publique, avec les 3 comptes de démo et RH en vue collaborateur.
3. **Capture en niveaux de gris** (R6) des statuts, du calendrier et du solde bas ; lisibilité de la bordure de carte (1,28:1) sur un vrai écran 13 pouces et une tablette.
4. **Glisser-déposer** du Kanban à la souris et au doigt ; menu « Déplacer » en bord d'écran.
5. Polices variables chargées sur l'URL publique (aucun clignotement, graisse 600 bien rendue) ; PDF inchangés.
6. « Mes tâches » et accueil avec les vraies données (ANO-RA-02 et 03 non rejoués en navigateur) ; lecteur d'écran sur le calendrier et les sections repliables.
7. **Persistance** de la préférence des sections repliées sur un autre appareil (elle est locale à l'appareil, par conception).
