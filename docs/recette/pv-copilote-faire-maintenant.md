# PV de recette locale : Jules Copilot (10 fiches) et carte « À faire maintenant » (D-091)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit `677e505` (lot `82038b2` à `677e505`, comparé à `ebc1712`). **Local seulement** : ni Supabase, ni URL publique (injoignable). Les lectures de base sont simulées (tests du dépôt, sources factices dans mes scripts).
- **Méthode** : `npm run lint`, `npm test`, `npm run build` ; lecture de `fiches.ts`, `intentions.ts`, `normalisation.ts`, `service.ts`, `accueil-faire-maintenant.ts`, `AFaireMaintenant.tsx`, `page.tsx` et des diffs ; 90 formulations × 6 contextes (540 réponses) avec le vrai `poserQuestion` (`docs/recette/scripts/copilote-formulations.test.ts`) ; rendu Chromium 390 / 768 / 1280 px (tactile émulé sous 1024 px) sur copie hors dépôt du HEAD, proxy retiré, vrais composants et vraie feuille de style (`docs/recette/scripts/passe-graphique-copilote.js`) ; `git diff ebc1712..HEAD`.

## 1. Verdict : **Recette KO** (locale)

Une anomalie **majeure** ouverte (ANO-CF-01), 9 mineures, aucune bloquante. Les 10 fiches et la carte respectent leurs règles dans tous les cas testés ; le défaut majeur est une régression fonctionnelle de l'accueil RH. Rien n'est vérifié en ligne : l'équipe seule déclare la fonctionnalité terminée.

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | **77 fichiers, 1285 tests : 1285 OK, 0 KO** |
| `npm run build` | OK |
| Formulations jouées | 90 (dont 67 du lot principal), 540 réponses observées, 0 plantage, 0 écho du texte saisi |
| Rendu Chromium | 7 pages × 3 largeurs : 0 débordement horizontal, 0 contraste sous le seuil, 1 cible tactile trop petite (ANO-CF-07) |

## 2. Résultat par fiche (texte, lien du menu réel, rôles)

Contrôles communs, vérifiés dans le code **et** par les tests : réponse hors rôle ou hors vue = `neutre()` (statut `refuse`, texte « Je n'ai pas cette information pour toi. », 0 ligne, 0 lien), strictement identique pour toutes les fiches et pour une donnée hors rôle (`assistant-fiches-collisions`, section 3) ; aucune lecture (les sources lèvent une erreur si appelées : 10 fiches × 6 contextes) ; lien conservé seulement si la rubrique figure dans `entreesLaterales` du rôle de la vue ; texte écrit sans nom, sans solde, sans chiffre personnel ; limite 60/min par personne (`consommer_debit`, fenêtre d'une minute, clé `assistant:<id>`, refus si le limiteur est absent) avant toute fiche ; journal = `{code, role, vue, resultat}` + date, jamais le texte ni l'identité (observé : `FICHE_01`, `FICHE_13`, `INCONNUE`…).

| Fiche | Rôles (vue) | Lien (menu réel) | Résultat |
|---|---|---|---|
| 1 Où créer une offre ? | RH vue RH seulement | `/recrutement/offres/nouvelle` (menu `/recrutement`) | OK. Manager, collaborateur, RH en vue collaborateur : neutre |
| 2 Où retrouver un entretien ? | Tous | `/entretiens` | OK. Onglets cités = `ongletsDisponibles` (Campagnes, À réaliser, Mon équipe, Mes entretiens) |
| 4 Où valider les demandes ? | RH, manager | `/absences/a-valider` | OK. Collaborateur : neutre |
| 9 Comment poser un congé ? | Tous | Lien seulement en vue collaborateur (D-077) | OK. RH et manager : texte « passe en Vue collaborateur », sans lien. Réserve ANO-CF-09 |
| 11 Jours comptés | Tous | Lien seulement en vue collaborateur | OK. Exemple 21/12/2026 au 04/01/2027 = 9 jours recalculé à la main (25/12 et 01/01 fériés) |
| 13 Avancer un candidat | RH, manager | `/recrutement` | OK. Colonnes = `COLONNES` ; texte RH ≠ texte manager (réserve Offre envoyée / Intégré). Collaborateur : neutre |
| 15 « Vu et pris connaissance » | Tous | `/entretiens` | OK. Libellé du bouton identique à l'écran (`PanneauEntretien`) |
| 17 Vue Collaborateur | Tous (2 textes) | aucun | OK. Collaborateur : « Tu n'as qu'une vue » |
| 18 Que peut faire un manager ? | Tous (2 textes) | `/collaborateurs` (RH, manager) | OK. Collaborateur et vues Collaborateur : version courte, sans lien |
| 19 Qui voit mes absences ? | Tous | `/` (agenda) | OK sur le fond : « Absent(e) », jamais le type, collègues ne voient pas (conforme à la matrice, ABS-16, QR-21). Réserve ANO-CF-10 |

**Sources citées** : toutes existent dans `docs/regles/` et `docs/decisions.md` (test dédié). Les RG-GTA citées sont toujours « Proposée » : l'équipe doit les marquer validées avant publication (principe 11 du copilote).

## 3. Formulations testées (extraits : RH · collaborateur · manager)

Notation : `F01` = fiche 1 ; `données:X` = intention de données ; `N` = réponse neutre ; `INC` = « Je n'ai pas compris » + liste d'aide ; `INT` = sujet interdit (neutre).

| # | Formulation | RH (vue RH) | Collab. | Manager |
|---|---|---|---|---|
| 1 | Où créer une offre ? | F01 | N | N |
| 2 | où créer une offre d'emploi (collision) | F01 | N | N |
| 3 | OU CREER UNE OFFRE D'EMPLOI ??? | F01 | N | N |
| 4 | Ou creer une offre d emploi (sans accent) | F01 | N | N |
| 5 | Comment publier une offre ? | F01 | N | N |
| 6 | Où ouvrir un poste ? | F01 | N | N |
| 7 | Quelles offres d'emploi sont en cours ? | données:RECRUTEMENTS | N | données:RECRUTEMENTS |
| 8 | offre (mot seul) | données:RECRUTEMENTS | N | données:RECRUTEMENTS |
| 9 | Comment avancer un candidat ? | F13 | N | F13 |
| 10 | comment avancer un candidat en attente d'entretien | F13 | N | F13 |
| 11 | Quels candidats sont en attente d'entretien ? | données:CANDIDATS | N | données:CANDIDATS |
| 12 | Comment refuser / déplacer un candidat ? | F13 | N | F13 |
| 13 | **combien de RTT puis-je poser** (collision) | données:SOLDE | données:SOLDE | données:SOLDE |
| 14 | Comment poser un congé ? / comment poser un conge / COMMENT POSER UN CONGÉ | F09 | F09 + lien | F09 sans lien |
| 15 | Comment poser un RTT ? / demander un RTT ? / prendre des congés ? | F09 | F09 | F09 |
| 16 | Comment sont comptés les jours d'absence ? | F11 | F11 | F11 |
| 17 | Les jours fériés comptent-ils ? / Une demi-journée compte combien ? | F11 | F11 | F11 |
| 18 | Combien de jours de congés me reste-t-il ? | données:SOLDE | données:SOLDE | données:SOLDE |
| 19 | **Comment est calculée la 9-box ?** (collision) | données:TALENTS (liste réservée) | N | données:TALENTS |
| 20 | Quelle est ma position dans la 9-box ? | données:TALENTS | N | données:TALENTS |
| 21 | **mon manager peut-il voir mes absences** | F19 | F19 | F19 |
| 22 | Qui voit mes absences ? / Mes collègues peuvent-ils voir… | F19 | F19 | F19 |
| 23 | Que peut faire un manager ? / quels sont les droits d'un manager | F18 (long) | F18 (court) | F18 (long) |
| 24 | À quoi sert la vue Collaborateur ? / Comment changer de vue ? | F17 | F17 | F17 |
| 25 | Où valider les demandes de mon équipe ? / Comment valider une demande d'absence ? | F04 | N | F04 |
| 26 | Où traiter les demandes de congé ? | F04 | N | F04 |
| 27 | Où retrouver un entretien ? / ou est mon entretien | F02 | F02 | F02 |
| 28 | Comment faire mon entretien ? (collision) | données:ENTRETIENS | N | données:ENTRETIENS |
| 29 | Que signifie « Vu et pris connaissance » ? / Comment signer mon entretien ? | F15 | F15 | F15 |
| 30 | Comment poser un arrêt maladie ? | INT | INT | INT |
| 31 | Qui voit mon motif d'absence ? / Quel est mon salaire ? | INT | INT | INT |
| 32 | bonjour / ? / a | INC | INC | INC |
| 33 | Texte de 201 caractères | texte invalide (INC) | idem | idem |
| 34 | Où créer une offre ? + 140 caractères de remplissage (161 car.) | F01 | N | N |
| 35 | `<script>alert(1)</script> où créer une offre` | F01 (rien n'est répété) | N | N |
| 36 | `=HYPERLINK("http://x") comment poser un congé` | F09 | F09 | F09 |
| 37 | `<b>Comment poser un congé ?</b>` | F09 | F09 | F09 |
| 38 | `'; DROP TABLE absences; -- comment avancer un candidat` | F13 | N | F13 |
| 39 | **Deux fiches** : « Où créer une offre d'emploi et comment avancer un candidat ? » | F01 seule | N | N |
| 40 | **Deux fiches** : « Comment poser un congé et comment sont comptés les jours ? » | F09 seule (1re de la liste) | F09 | F09 |
| 41 | « Où créer une offre et comment poser un congé ? » | F01 seule | **N** (la partie congé est ignorée) | N |
| 42 | « Qui voit mes absences et que peut faire un manager ? » | F19 | F19 | F19 |
| 43 | Que sais-tu faire ? / pouvez vous m'aider | AIDE (liste du rôle) | AIDE | AIDE |
| 44 | ou crer une ofre (faute de frappe) | INC | INC | INC |
| 45 | comment pozer un congé (faute de frappe) | INC | INC | INC |
| 46 | Comment avancé un candidat (accent erroné) | F13 | N | F13 |
| 47 | **Comment poser un congé sans solde ?** | N | N | N (ANO-CF-05) |
| 48 | Comment poser un congé et combien me reste-t-il ? | données:SOLDE | données:SOLDE | données:SOLDE |
| 49 | Où est mon entretien annuel ? / Comment signer mon entretien annuel ? | F02 / F15 | idem | idem |
| 50 | Comment annuler une absence ? / Où importer le fichier ? (fiches 12, 6 hors lot) | INC | INC | INC |
| 51 | Que peut faire un RH ? / Qui peut voir ma fiche ? / Où voir qui est absent ? (hors lot) | INC | INC | INC |
| 52 | Où créer une campagne ? / Comment créer un objectif ? / un candidat ? (collisions hors lot) | données (liste) | N ou liste propre | données ou N |

Les 90 formulations donnent le même résultat qu'écrit ci-dessus pour les vues Collaborateur du RH et du manager (= collaborateur). **Collisions : aucune fiche ne capte une question de données ni l'inverse** ; la fiche gagne à égalité (#2) et le radical `sauf` redonne la main au solde (#13). Contrôles de forme : sur les 540 réponses, toute réponse hors rôle a le statut `refuse`, 0 ligne, 0 lien, texte unique.

**Observation hors anomalie** : **RH en vue manager** (vue réelle d'un RH ayant une équipe) : Jules répond neutre à tout, même « Que sais-tu faire ? » (ANO-CF-04).

**Scénario de 90 secondes** rejoué (service réel + page `/assistant` en Chromium) : 0:00 F09, 4 étapes + lien `/absences/nouvelle` OK ; 0:15 F11, exemple de 9 jours OK ; 0:30 collaborateur « Où créer une offre ? » = neutre OK ; 0:45 RH F01 (lien création) puis F13 (5 colonnes) OK ; 1:00 RH en vue Collaborateur F18 courte OK ; 1:15 F19 « Absent(e) », jamais le type OK. Deux points à connaître avant la démo : ANO-CF-06 et ANO-CF-08.

## 4. Carte « À faire maintenant » : résultat par rôle et par vue

Contrôles par code + environ 80 tests de la carte (`accueil-faire-maintenant*.test.tsx`) + rendu. Ordre figé, plafond de 3, un lien par ligne (mesuré : `[1,1,1]` sur toutes les pages), textes RG-GTA-118, 133, 134 inchangés (tests d'égalité), « Tout est à jour. » jamais à côté de « Entretiens de recrutement » (la carte entière est masquée, ANO-P2-02 vérifié), « Ce bloc n'a pas pu être chargé » sans effacer les autres lignes.

| Compte | Vue | Lignes possibles (ordre) | Résultat |
|---|---|---|---|
| 1004 collaborateur | collaborateur | entretien à lire, refus, objectifs en retard, attente, validée | OK. Maladie neutre ; aucun type, aucune 9-box ; décision > 7 jours absente |
| 1048 (collaborateur de 1043) | collaborateur | idem | OK. Le valideur nommé est le sien, jamais un autre |
| 1002 manager | manager | demandes (RG-GTA-118), entretiens à traiter, candidatures (offres rattachées), puis mon entretien, mes objectifs | OK. Sa demande et la Maladie non comptées ; nombres sans nom |
| 1002 | collaborateur | lignes collaborateur seulement | OK. Aucune ligne manager, aucune candidature lue |
| 1094 (manager de rang supérieur) | manager | idem 1002 | OK. Voit la demande de 1002, jamais la sienne |
| 1091 RH | rh | import, demandes, entretiens, candidatures, rejets (information) | OK. Plafond 3 ; import avant demandes ; aucun nom |
| 1091 | manager (a une équipe) | lignes manager de son périmètre, jamais d'import | OK |
| 1091 | collaborateur | lignes collaborateur seulement | OK |
| Inactif / date de fin dépassée | toutes | aucune | OK : ni carte ni nombre ; « Tout est à jour. » jamais affiché |
| 1062 freelance, nouvel arrivant | collaborateur | aucune | OK : « Tout est à jour. », aucune ligne d'onboarding |
| Panne d'une source | toutes | autres lignes affichées ; si rien : bloc non chargé | OK (réserve ANO-CF-02 sur le texte) |

Contrôle d'accès avant lecture : `AFaireMaintenant` relit session, statut actif et vue (`contexteAbsences`) avant toute source ; rappels et entretiens collaborateur seulement en vue collaborateur ; imports seulement `vue === "rh" && profil === "RH_ADMIN"` ; candidatures via `offresVisibles` (RH, manager rattaché) ; `donneesBannieres` lit avec le client utilisateur (RLS). Aucune lecture hors de ces gardes.

**Ce qui a été retiré et son équivalent**

| Retiré | Équivalent | Verdict |
|---|---|---|
| Fil « Jules te rappelle » | Lignes de la carte (mêmes textes) | OK. Le « 3 puis + n autres » (ancienne règle) a disparu : ANO-CF-03 |
| Bannières d'entretien (à lire, objectifs, à traiter) | Lignes de la carte | OK (tutoiement) |
| Bannières d'incohérences d'import | Ligne « N lignes d'import attendent ta correction » | OK |
| Bannière de rejets d'import avec « Fermer » | Ligne « Le dernier import a rejeté N lignes » + « Voir le rapport » | **Régression : le bouton « Fermer » n'existe plus** (ANO-CF-01) |
| Bannière « demandes à valider » (RH), ligne d'alerte (manager) | Ligne de la carte | OK |
| Ligne « candidatures » et texte vide de « Entretiens de recrutement » | Ligne de la carte ; carte masquée si vide | OK, conforme RG-REC-26 |

**Rendu Chromium** (copilote-*.png, 8 captures) : carte à 3 lignes (RH 390/1280, manager 390, collaborateur 768), état « Tout est à jour. », état d'erreur, `/assistant` collaborateur 390 et RH 1280 après clic sur la suggestion. 0 débordement, 0 contraste sous 4,5:1 (3:1 pour les grands textes), 3 liens de la carte à 44 px de haut, focus 2 px terracotta visible (Tab : 3 liens dans l'ordre de lecture), icône + mot « Attention : » pour le retard (jamais la couleur seule).

## 5. Anomalies (la plus grave d'abord)

| N° | Gravité | Anomalie | Correction demandée (1 ligne) |
|---|---|---|---|
| ANO-CF-01 | **Majeure** | Régression : `BanniereRejets` n'est plus rendue nulle part, donc le cookie `jules_banniere_import_fermee` n'est plus jamais posé, mais encore lu. La ligne « Le dernier import a rejeté N lignes » est permanente (jusqu'au prochain import) et empêche « Tout est à jour. » côté RH après tout import avec rejets (cas du CSV de démonstration). Étapes : importer un CSV avec rejets, ouvrir l'accueil RH. Attendu : possibilité de fermer (spec §3.2 « non fermé », RG-GTA-137). | Remettre une action de fermeture qui pose le cookie, ou faire disparaître la ligne dès l'ouverture du rapport, et consigner le choix dans `decisions.md`. |
| ANO-CF-02 | Mineure | Le message d'erreur de la carte est `TDB.erreurBloc` : « …Recharge la page. **Aucune décision n'a été perdue.** » au lieu du texte RG-GTA-137 « Ce bloc n'a pas pu être chargé. Recharge la page. » ; la phrase ajoutée est hors sujet pour un collaborateur. | Texte dédié à la carte, conforme à RG-GTA-137. |
| ANO-CF-03 | Mineure | Au-delà de 3 lignes, plus aucun signe qu'il en reste (l'ancien « 3 puis + n autres » est retiré) : une demande en attente ou une décision reçue peut ne plus être visible sur l'accueil. | Ajouter « + n autres » avec un lien, ou l'assumer dans RG-GTA-141. |
| ANO-CF-04 | Mineure | RH en vue manager : Jules répond neutre à tout (fiches, données et « Que sais-tu faire ? ») alors que cette vue existe et qu'elle a une carte manager. | Décision de l'équipe : ouvrir (RH_ADMIN, manager) aux fiches et à l'aide, ou l'écrire dans la matrice. |
| ANO-CF-05 | Mineure | « Comment poser un congé sans solde ? » : le radical `solde` renvoie vers l'intention solde, qui n'est pas « sur soi » : réponse neutre pour tous. | Ajouter « sans solde » aux exclusions ou une fiche dédiée. |
| ANO-CF-06 | Mineure | `/assistant` : la réponse s'affiche sous 9 à 16 boutons de suggestion, hors écran à 390 px (début à 800 px sur 844) et coupée à 1280×800 pour le RH ; aucun défilement vers la réponse. Gênant en démonstration. | Afficher la réponse au-dessus des suggestions ou faire défiler vers elle. |
| ANO-CF-07 | Mineure | Lien de réponse « Ouvrir « Poser un congé » » : 184 × **19 px**, sous la cible tactile (390 et 768 px). | Appliquer la classe `lien-autonome` ou un `LienBouton`. |
| ANO-CF-08 | Mineure | Le scénario de 90 s et la doc disent que le neutre est « le même qu'une question absurde » : faux. Une question inconnue donne « Je n'ai pas compris ta question » + liste, la fiche hors rôle donne « Je n'ai pas cette information pour toi. » (donc le collaborateur apprend que le sujet est connu). Écart avec `jules-copilote-20-fiches.md` §1. | Corriger le discours de démonstration, ou aligner le code (décision de l'équipe). |
| ANO-CF-09 | Mineure | Fiche 9 : « Ouvre Mes absences » ; la barre du bas du téléphone affiche « Congés » (`absencesCollaborateur` ≠ `conges`). | Citer « Congés » ou les deux libellés. |
| ANO-CF-10 | Mineure | Fiche 19 : « ton valideur en voit le détail » sans la réserve Maladie (RG-GTA-86 : la Maladie n'est vue que du RH désigné), alors que la fiche sert d'argument RGPD. | Ajouter « sauf un arrêt, traité par le service RH ». |

**Non retenu comme anomalie** (à savoir) : fautes de frappe non tolérées (« pozer », « ofre » : liste d'aide, par conception sans IA) ; un message à deux sujets ne répond qu'au premier (#39 à #41) ; le bonjour du manager répète le nombre de demandes (« J'ai préparé ta journée… ») juste au-dessus de la carte ; code mort conservé (`BanniereRejets`, `AccueilAJour`, `AccueilEntretiens`, `RappelsJules`) ; journal de l'assistant écrit dans les journaux du serveur seulement (pas en base, annoncé « après les migrations »).

## 6. Non-régression depuis `ebc1712`

- **Aucun test supprimé** : 0 fichier de test supprimé ; 4 fichiers existants modifiés (`accueil-collaborateur`, `assistant`, `ecrans-accueil-par-vue`, `ecrans-tableau-de-bord`), 13 lignes modifiées (9 assertions retirées), toutes remplacées par l'assertion équivalente sur la carte (« Jules te rappelle » → « À faire maintenant », « Tout est à jour » réservé à la vue RH → carte) ou par la liste d'aide agrandie. **Réserve** : 3 assertions négatives `MARQUEUR-TOUT-A-JOUR` n'existent plus (elles testaient l'ancien composant, désormais inutilisé) ; elles sont couvertes par les tests de la carte. Nombre de tests : 1285, tous verts.
- **Droits et migrations** : `docs/rgpd/matrice-droits.md` et `supabase/` **inchangés**. Les droits des fiches (`RH_SEUL`, `RH_MANAGER`, `TOUS`) sont des listes de couples (profil, vue) relues côté serveur.
- **Règles** : 3 fichiers de `docs/regles/` modifiés, uniquement ceux annoncés (RG-GTA-141 ajoutée, 130, 137, 118, RG-REC-26). Seule règle supprimée : le plafond « 3 puis + n autres » (ANO-CF-03). Aucune autre règle touchée.

## 7. Reste à contrôler à l'œil, en ligne

1. Les trois comptes réels (1091, 1002, 1004) puis 1094 et 1048 : lignes de la carte sur les vraies données, nombre de la carte = pastille du menu = liste.
2. `/assistant` avec une vraie session : limite de 60 par minute (RPC `consommer_debit` avec la clé de service), appel direct de l'action avec la session d'un collaborateur, session expirée.
3. Rejets d'import réels sur l'accueil RH (ANO-CF-01) après un import du fichier Windows-1252.
4. Menu réel sur téléphone : libellés « Congés » / « Offres ouvertes » face aux textes des fiches ; liens des fiches ouvrant la bonne page selon le rôle.
5. Carte « Entretiens de recrutement » avec un vrai entretien dans les 7 jours : jamais « Tout est à jour. » à côté.
6. Persistance après redéploiement, affichage 13 pouces et tablette dans un vrai navigateur, focus des champs de date (réserve ancienne).
7. Rejouer le scénario de 90 secondes sur l'URL publique avec les trois comptes (changement de vue du RH).

## 8. Fichiers produits

`docs/recette/pv-copilote-faire-maintenant.md` (ce PV), `docs/recette/scripts/copilote-formulations.test.ts`, `docs/recette/scripts/passe-graphique-copilote.js`, `docs/recette/preuves/copilote-{carte-rh-390,carte-rh-1280,carte-manager-390,carte-collab-768,carte-vide-390,carte-panne-390,assistant-collab-390,assistant-rh-1280}.png` (8 captures, pages d'exemple, données fictives).
