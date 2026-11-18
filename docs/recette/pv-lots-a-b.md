# PV de recette locale — Lots A et B (18/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, HEAD `deb52dd` (Lot B 11) · **Environnement** : local, **sans Supabase ni URL publique** (donc **ce PV ne permet pas de déclarer « terminé »**, condition 3 de la définition de « terminé »).
- **Périmètre** : D-076 à D-081 ; menu M3, texte sous les vues, commentaire repliable, message de solde neutre, aide au format, Jules hors barre latérale, slogan, widget Agenda fusionné ; valideur nommé hors Maladie, délégation en 4e onglet, pose de congé en vue Collaborateur.
- **Méthode** : (1) `npm run lint` (tsc), `npm test`, `npm run build` ; (2) lecture du code ; (3) scénarios exécutés sur les services réels avec la base en mémoire des tests et les 3 profils 1091 / 1002 / 1004 dans chaque vue (script jetable, hors dépôt), rendu serveur du widget Agenda, de « Mes absences » et du détail ; (4) `next start` sans base : toute adresse renvoie vers `/connexion`, y compris un appel d'action serveur en POST ; captures de `/connexion` à 390 px et à 1280 px.
- **Limite** : aucun écran connecté ne peut être rendu sans base. **Les rendus à 390 px et au bureau des écrans connectés sont vérifiés par la lecture du code et des feuilles de style (seuil 1024 px), pas visuellement.** Preuves : `preuves/lots-a-b-connexion-390.png` (aucun débordement horizontal, largeur 390) et `preuves/lots-a-b-connexion-bureau-1280.png`.

## 1. Verdict : **Recette locale OK avec réserves** (pas « Recette OK » : rien n'a été joué en ligne)

- `lint` OK · `test` **674/674** (30 fichiers) · `build` OK.
- Droits côté serveur : **aucun contournement n'a réussi** (section 4). Aucune anomalie **Bloquante**.
- **2 anomalies Majeures** (règle RG-GTA-72 point 8 non respectée sur l'affichage du valideur) et **6 Mineures**. À corriger avant la recette en ligne.

## 2. Parcours testés par rôle et par format

Légende : OK = conforme ; ANO = anomalie du § 3 ; — = sans objet pour ce rôle. « Bureau » ≥ 1024 px ; « 390 » = barre du bas (< 1024 px). Colonnes rôle = vérifié par service réel ; colonnes format = vérifié par code.

| Parcours | RH_ADMIN 1091 (vue RH / manager / collab.) | MANAGER 1002 (vue manager / collab.) | COLLAB. 1004 | Bureau | 390 px |
|---|---|---|---|---|---|
| Menu | Accueil, Absences et congés, Collaborateurs, Imports (pastille) en vue RH ; ni Imports ni Collaborateurs hors vue RH | Accueil, Absences et congés, Équipe | Accueil, Absences et congés | OK, barre latérale, pas de groupe « Administration » | OK, barre du bas (Accueil, Congés, Collab./Équipe, Imports) ; Moi via l'en-tête |
| Anciennes adresses `/administration/*`, `/agenda`, `/administration/delegation` | OK → onglet Imports / accueil / onglet Délégation | idem | idem | OK | OK |
| Onglets Imports (Importer, À traiter, Historique) et anciens noms | OK en vue RH seulement | « Accès refusé » | « Accès refusé » | OK | OK |
| Onglets Absences (Mes absences, À valider, Mes décisions, Délégation) | 4 onglets si désigné ET vue RH | 3 onglets | pas d'onglets | OK | OK |
| Widget Agenda (accueil) | RH : entreprise ; vue manager : sa ligne ; vue collab. : « Mes absences » | ligne ; vue collab. : soi seul | soi seul | OK bandeau 5 jours | OK liste « À venir » (ANO L-05) |
| Widget : aucun type, aucun valideur, `.ics` | OK (Maladie de 1004 = « Absent(e) ») | OK | OK (son propre type absent aussi) | OK | OK |
| Nom du valideur | ANO L-02 (détail d'un autre) | jamais montré (pas demandeur) | OK « chez Adrien FRANCOIS (manager) » ; Maladie = « chez le service RH » | OK | OK |
| Pose de congé | refusée en vue RH et manager (préparer, brouillon, envoyer) ; OK en vue collab. | idem | OK | OK | OK |
| Orientation « passe en Vue collaborateur » | ANO L-03 | ANO L-03 | — | | |
| Délégation (écran, création, révocation) | OK pour 1091 en vue RH ; refus en vue manager/collab. et pour 1015 | refus | refus | OK | OK |
| Commentaire repliable, message de solde, aide au format, slogan, plus de texte sous les vues | OK (lecture du code ; ANO L-06) | OK | OK | OK | OK |
| Valider / décider | 1091 vue manager ou collab. : refus ; Maladie par 1002 ou 1091 en vue manager : refus | OK pour sa ligne | refus | OK | OK |

## 3. Anomalies priorisées (8 sur 10 permises)

Numérotation locale L-xx ; à reporter dans `anomalies.md` par l'équipe ou testeur-qa à la prochaine campagne.

| N° | Gravité | Constat (attendu / obtenu) | Correction proposée |
|---|---|---|---|
| L-01 | **Majeure** | RG-GTA-72 pt 8 : en **repli** (désigné inactif, plusieurs RH possibles) ou sans valideur, le demandeur lit « le service RH ». Obtenu (cas 1004 sans manager, service RH, 1091 inactif) : « Maxime VINCENT (RH référent·e) » (premier id du repli) dans la pose, l'envoi et « Mes absences ». | Dans `libelleValideur` (`src/lib/absences/services.ts`), ne renvoyer un nom que si `v.via` vaut `manager` ou `designe`. |
| L-02 | **Majeure** | RG-GTA-72 pt 8-9 et RG-GTA-85 : le nom du valideur est visible du seul demandeur. Obtenu : 1091 (vue RH) ouvrant le détail de la demande de 1004 lit « chez Adrien FRANCOIS (manager) » (`detailDemande` → `enrichirMesLignes`, affichage `DetailClient` ligne 52). | Quand `lecteur === "rh"`, mettre `chez` à null et masquer la ligne (ou afficher « chez le valideur » sans nom). |
| L-03 | Mineure | RG-GTA-65 pt 6 : en vue RH ou manager, la ligne « Pour poser ton propre congé, passe en Vue collaborateur. » doit figurer **sur l'accueil** avec un lien de bascule. Obtenu : absente de l'accueil (RH et manager) ; sur « Mes absences » le texte existe **sans lien**. | Afficher le texte et `BoutonVueCollaborateur` sur l'accueil et sur « Mes absences » quand `peutPoser` est faux. |
| L-04 | Mineure | Le message de confirmation après décision sur une incohérence est mémorisé dans un cookie de chemin `/administration` (`incoherences/[id]/actions.ts`, `memoriserMessage`) alors que la liste est lue sur `/imports` : le cookie n'y est pas envoyé, le message n'apparaît donc jamais (à confirmer en ligne). | Mettre `path: "/imports"` (et garder `/administration` si une redirection passe encore par là). |
| L-05 | Mineure | Widget Agenda à 390 px : la liste « À venir » ne suit pas la navigation par semaine (en semaine passée : « Rien à venir » sous un en-tête d'une autre semaine) ; liens « .ics » et de semaine en 13-14 px, cibles tactiles probablement < 44 px. | Sur mobile, lister les événements de la semaine affichée ; donner aux liens une hauteur minimale de 44 px. |
| L-06 | Mineure | RG-GTA-72 pt 8 : « Ton solde ne bouge pas tant qu'Adrien FRANCOIS **(manager)** n'a pas validé. » Obtenu (`ECRAN.ceSoldeNeBougePas`) : sans le rôle. | Passer `nomComplet` à ce message, ou corriger la règle. |
| L-07 | Mineure | La page vide « Aucune demande à valider » renvoie vers `/agenda` (ancienne adresse, redirigée par un détour). | Pointer vers `/` (`AValiderClient.tsx` ligne 100). |
| L-08 | Mineure | `.ics` : `.replace(/;/g, "\;")` n'échappe rien (`"\;"` vaut `";"` en JavaScript) ; `DTSTAMP` reprend la date de début. | Utiliser `"\\;"` ; utiliser l'heure de génération. |

Sans anomalie mais à noter : aucun test ne couvre le périmètre du widget Agenda, la coquille mobile ni l'accueil par rôle (seul le `.ics` est testé). Le fichier `docs/regles/gta.md` annonce des critères que les tests d'écran ne vérifient pas (pose refusée en vue RH, widget).

## 4. Contournements

| Tentative | Résultat |
|---|---|
| Non connecté : `/`, `/imports`, anciennes adresses, `/absences/nouvelle`, `/collaborateurs/1001`, `/export`, appel POST d'une action serveur | 307 vers `/connexion`, aucune donnée (`next start` sans base) |
| MANAGER ou COLLABORATEUR sur `/imports?onglet=importer`, `a-traiter`, `historique`, sur les rapports et corrections | « Accès refusé » (`rhAdminOuRefus` sur chaque onglet) + trace limitée à 10/min |
| Actions serveur Imports (`lancerImport`, correction, révélation, décision d'incohérence), export RH, par un non-RH ou un RH hors vue RH | refus relu en base à chaque appel (code) ; l'écran n'est qu'un reflet |
| Vue forgée : `vue = "admin"`, absente ou inconnue, envoi d'un congé | refus (traitée comme la moins privilégiée) |
| RH en vue RH ou manager : préparer, brouillon, envoyer un CP | refus (6 cas sur 6) ; vue collaborateur : OK |
| 1002 ou 1091 en vue manager prenant en compte une Maladie ; 1091 en vue collab. validant un CP ; 1004 décidant | refus |
| Délégation : écran et création par 1091 vue manager/collab., 1015, 1002, 1004 ; révocation par 1002 | refus ; seul 1091 (désigné, vue RH) réussit |
| Détail d'une demande par 1002 (valideur), 1094 (hors valideur), 1091 en vue manager | refus neutre |
| Identifiant d'un autre dans l'envoi, `semaine` modifiée, périmètre inventé | refus ou repli sur la valeur par défaut (code) |

## 5. Reste à jouer en ligne

1. Scénario 5.5 complet sur l'URL publique avec les 3 comptes du README, **dans les deux formats** (13 pouces et 390 px) : rendu réel des menus bureau et barre du bas, widget Agenda, onglets.
2. Bascule de vue réelle (sélecteur latéral et bande mobile) puis pose de congé par 1091 et 1002 depuis la vue Collaborateur ; `.ics` ouvert dans un agenda.
3. Message de décision d'incohérence (L-04) et aides au format (3 colonnes) sur l'import réel.
4. Nom du valideur en base réelle : Maladie, repli, délégation en cours, manager inactif (D-032) ; RLS Supabase (appel direct à l'API avec la session d'un COLLABORATEUR).
5. Persistance après rechargement et redéploiement ; PDF ; re-test de L-01 à L-08 après correction.

Verdict final : **Recette locale OK avec réserves** ; la fonctionnalité n'est pas « terminée » (ni en ligne, ni validée par l'équipe).
