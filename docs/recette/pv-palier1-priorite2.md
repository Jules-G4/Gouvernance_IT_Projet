# PV de recette locale : Palier 1 et priorité 2 (D-090)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, branche courante, commits `b810c73` à `7b90ffe` (HEAD). **Aucune URL publique, aucune base Supabase** (injoignables) : tout ce qui touche le serveur est vérifié par les tests PGlite et la lecture du code, pas sur la vraie base.
- **Méthode** : (1) `npm run lint`, `npm test`, `npm run build` ; (2) lecture des diffs et du code de chaque fonction ; (3) copie hors dépôt du HEAD (`git archive`), proxy retiré, actions serveur remplacées par des bouchons, pages d'exemple qui montent les **vrais composants** et la **vraie feuille de style** (même méthode que `scripts/passe-graphique-palier1.js`), Chromium/Playwright à 390, 768 et 1280 px (tactile émulé sous 1024 px), 3 rôles ; (4) contrôle de non-régression par `git diff`. Données fictives uniquement. Le script de cette passe est dans le bloc-notes de la session (non versionné).

## Verdict

**Recette locale OK, sous réserve du contrôle à l'œil en ligne.** 0 anomalie Bloquante, 0 Majeure, 4 Mineures. Ce n'est **pas** un « Recette OK » complet au sens de la définition de « terminé » (test sur l'URL publique non fait) ; c'est l'équipe qui déclare les fonctions terminées.

## Chiffres

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | **1121 / 1121** réussis (71 fichiers), 1075 → 1121 depuis `eebd5ed` |
| `npm run build` | OK |
| Rendu Chromium : 3 largeurs × 3 rôles × 5 pages | 45 mesures, **0 débordement horizontal**, 0 cible tactile sous 44 px dans la zone principale à 390 et 768 px |
| Interactions Chromium (clavier, filtre, campagnes, dialogue, copie) | **44 / 44** OK |
| Contournements d'appel direct (tests PGlite, voir §3) | tous refusés comme attendu |

## Résultat par fonction

| Fonction | Résultat | Preuve |
|---|---|---|
| « Offres ouvertes » (vue Collaborateur seulement) | **OK**. Menu, barre du bas, `h1` et recherche de pages disent « Offres ouvertes » pour le collaborateur ; RH : « Recrutement » ; manager : « Offres d'emploi » (aucun changement). Le libellé suit la vue (`roleNav`, `vueCollaborateur`), donc un RH en vue Collaborateur le voit aussi | tests `pages-recherche`, `ecrans-recrutement`, `menu-imports` ; `palier2-offres-collab-390.png`, `-1280.png` |
| Raccourci « / » et Ctrl+K | **OK** dans Chromium pour RH, manager, collaborateur : « / » place le curseur dans la recherche sur l'accueil ; depuis `/recrutement`, renvoi à l'accueil avec curseur (RH, manager) ; inactif dans un champ, une zone de texte, un champ modifiable et un dialogue ouvert ; « / » tapé dans un champ reste un caractère ; collaborateur : « / » seul, **Ctrl+K sans effet**, aucun écouteur global hors accueil ; Ctrl+/, Alt+K, Alt+/, Maj+K : `preventDefault` jamais appelé | `palier2-cloture-rh-1280.png` (dialogue) |
| Barre du bas du RH à 5 entrées, accès à Imports | **OK**. RH : Accueil, Absences, Recrutement, Entretiens, Collaborateurs (5, aucune troncature) ; manager 5, collaborateur 4. « Imports » reste dans le menu bureau (1280 px) et le bouton existe dans `ListeClient` (test `ecrans-collaborateurs`). Le droit d'accès à `/imports` n'est pas touché | `palier2-accueil-rh-390.png`, `-1280.png` |
| Carte « Tout est à jour » | **OK avec réserves** (ANO-P2-01, -02). Montée seulement si `moi.role === "RH_ADMIN" && recherche.rh` (vue RH) ; absente si la moindre source est `null`, en erreur ou non nulle (imports, rapport de rejets, demandes, entretiens, objectifs, nouvelles candidatures) ; `catch` renvoie `null`. Test « lecture impossible » OK | tests `accueil-a-jour`, `ecrans-accueil-par-vue` ; `palier2-accueil-rh-390.png` |
| Vocabulaire des entretiens | **OK**. « Mes entretiens » partout, tutoiement (« Ton entretien est prêt à lire »), plus de « Mon entretien » ni « Votre » dans `src` côté entretiens. 9 assertions de tests reformulées, aucune supprimée | recherche dans `src`, diffs de tests |
| Étape 0 : `h1` Entretiens, liens 44 px, onglets à 390 px | **OK**. `h1` « Entretiens » sur toutes les pages rendues ; titres d'offres à 44 px de haut au tactile (24 px à la souris, conforme WCAG 2.5.8) ; onglets défilants avec ombre, « Talents » coupé à 390 px pour le RH (5 onglets) | `palier2-entretiens-rh-390.png`, `palier1-mineures.test.ts` |
| Filtre « Chercher une personne » | **OK**. Début de mot sur nom, prénom, service, sans accent ; « signé », « annuel », « 9-box » : 0 ligne et « Aucun résultat » ; le champ n'apparaît qu'avec au moins 2 lignes et pas dans « Mes entretiens » ; filtre navigateur sur des lignes déjà autorisées, aucun élargissement | tests `entretiens-recherche` ; Chromium |
| Carte Talent de la fiche | **OK**. Statut global, campagne en cours, dernier entretien ; texte rendu sans « potentiel », « 9-box » ni « note » ; calcul serveur après `peutVoirFiche` ; `null` pour sa propre fiche, un collaborateur, un manager hors ligne, un RH hors vue RH, un identifiant invalide ; 1002 et 1094 (N+2) voient 1004 (D-006) | tests `entretiens-carte-talent` ; `palier2-fiche-rh-390.png`, `-768.png` |
| Liste nominative de clôture d'offre | **OK avec réserve** (ANO-P2-03). Prénom, nom, étape seulement ; 20 lignes puis « … et N autres » ; seul 1091 (RH, vue RH) l'obtient ; 1002, 1094, 1004 et un RH hors vue RH reçoivent `null` ; dialogue d'intégration : le candidat intégré est exclu de la liste | tests `recrutement-liste-cloture` ; `palier2-cloture-rh-1280.png` |
| Campagnes préremplies | **OK**. Les 3 modèles remplissent nom, type, dates, périmètre (annuel 15/01 → 31/03/2027, mi-année 01/06 → 15/07, professionnel 01/09 → 31/10) ; mention « ne sont pas des obligations légales », rien n'est créé avant « Créer la campagne » ; transmis seulement à l'onglet Campagnes ; le serveur revalide : 1094, 1048 et RH hors vue RH refusés même avec un modèle valide | tests `entretiens-modeles-campagne` ; `palier2-campagnes-rh-1280.png` |
| Modèles de refus à copier | **OK**. 2 modèles (direct, après entretien), prénom, nom et poste seulement ; texte copié vérifié dans le presse-papiers : sans motif interne, sans commentaire, sans e-mail ; « Copié » + « Relis avant d'envoyer » ; repli si la copie échoue ; aucun envoi ; fiche ouverte seulement par 1091 et 1002 (1094, 1004, RH hors vue RH : refus neutre) | tests `recrutement-modeles-refus` ; `palier2-refus-talent-rh-1280.png` |

## 3. Contournements (appels directs d'actions serveur)

Joués par les tests PGlite du dépôt (je ne les ai pas réécrits) et confirmés par lecture du code : chaque action relit profil, statut actif et vue en base avant la clé de service.

| Action | 1091 RH vue RH | 1002 | 1094 | 1004 | RH vue manager / collaborateur |
|---|---|---|---|---|---|
| `actionCandidaturesAClore` (`candidaturesAClorePour`) | liste | `null` | `null` | `null` | `null` |
| Carte Talent (`carteTalent`) | oui | oui sur sa ligne | oui (N+2) | aucune | aucune sans ligne |
| Création de campagne depuis un modèle | accepté | refusé (1094 testé) | refusé | refusé (1048) | refusé |
| Fiche de candidat refusé (modèles) | oui | oui (rattaché) | refus neutre | refus neutre | refus neutre |

Aucune règle, aucun droit ni aucune migration modifiés (`git diff b810c73^..HEAD` vide sur `supabase/`, `docs/regles/`, `docs/rgpd/`, `acces.ts`, `contexte.ts`, `regles.ts`).

## 4. Non-régression

- Aucun fichier de test supprimé ; le nombre de `it(` n'a baissé dans aucun fichier (4 fichiers en hausse).
- Depuis `eebd5ed` : 3 fichiers de tests modifiés, uniquement pour ajouter la nouvelle action `actionCandidaturesAClore` aux bouchons et la colonne `service` ; rien d'affaibli. Depuis `b810c73` : 7 fichiers, 12 lignes retirées, toutes des **reformulations de libellés** (« Mon entretien » → « Mes entretiens », « Votre » → « Ton », « Recrutement » → « Offres… » pour le collaborateur) avec l'assertion équivalente ajoutée.

## Anomalies (aucune Bloquante ni Majeure)

| N° | Gravité | Constat | Correction proposée |
|---|---|---|---|
| ANO-P2-01 | Mineure | `page.tsx` passe `r.aValider ?? 0` à `AccueilAJour` : si la lecture des demandes à valider ne renvoie pas « ok » (valeur `null`), elle devient 0 et peut produire un faux « Tout est à jour ». Cas très peu probable (déjà filtré en amont), mais contraire à « jamais un faux à jour » | Passer `r ? r.aValider : null` |
| ANO-P2-02 | Mineure | La carte « Tout est à jour » peut apparaître au-dessus de la carte « Entretiens de recrutement », qui est toujours montrée au RH et peut annoncer des entretiens dans les 7 jours : message contradictoire à l'œil (non rejoué avec des données réelles) | Soit préciser « Rien ne t'attend à traiter », soit masquer la carte s'il existe un entretien à venir ; à trancher par le PO |
| ANO-P2-03 | Mineure | Annulation d'offre : si `actionCandidaturesAClore` échoue ou renvoie `null`, `OffresClient` met `[]` et affiche « C'est définitif » sans liste ni mention d'erreur (l'ancien message avec le nombre a été retiré) : le RH annule sans savoir combien de candidatures seront refusées | Afficher « Liste indisponible, réessaie » si le résultat n'est pas un tableau |
| ANO-P2-04 | Mineure | Carte Talent : « Dernier entretien » affiche l'entretien **en cours** le plus récent (« Campagne ouverte le… ») même s'il existe un entretien signé plus ancien ; libellé ambigu pour le RH | Renommer en « Entretien le plus récent » ou afficher aussi le dernier signé |

## Reste à contrôler à l'œil en ligne (équipe)

1. Les 10 captures ci-dessous sont des pages d'exemple : rejouer sur l'URL publique avec 1091, 1002, 1094, 1004 la liste de clôture réelle, la carte Talent sur de vraies fiches, les 3 modèles de campagne et le bouton « Copier » (presse-papiers selon le navigateur et HTTPS).
2. Onglets des Entretiens du RH à 390 px (« Talents » et « Mes entretiens » à faire défiler) sur un vrai téléphone.
3. Raccourcis « / » et Ctrl+K sur Safari/Mac (Cmd+K) et clavier AZERTY.
4. « Tout est à jour » avec les données pré-chargées (ANO-P2-02) ; rejouer sur la base Supabase les contournements du §3 (RLS réelle, point déjà ouvert dans `pv-module-b-local.md`).
5. Sans connexion à l'URL publique, non vérifié ici : redéploiement, persistance, comptes de démo.

## Captures (`docs/recette/preuves/`, pages d'exemple, données fictives)

`palier2-offres-collab-390.png`, `palier2-offres-collab-1280.png`, `palier2-accueil-rh-390.png`, `palier2-accueil-rh-1280.png`, `palier2-entretiens-rh-390.png`, `palier2-fiche-rh-390.png` (carte Talent, modèles de refus, liste de 23 lignes), `palier2-fiche-rh-768.png`, `palier2-cloture-rh-1280.png`, `palier2-campagnes-rh-1280.png`, `palier2-refus-talent-rh-1280.png`.
