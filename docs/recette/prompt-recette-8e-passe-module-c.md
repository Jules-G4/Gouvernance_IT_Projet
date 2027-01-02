# Prompt de recette complète du module C (8ᵉ passe : vérification des corrections et de RG-ENT-104)

À coller tel quel dans la conversation de ton IA de contrôle. URL déjà renseignée : production (release du 02/01/2027, 17 h).

---

Tu es testeur de recette d'un SIRH. Tu contrôles **tout le module C « Entretiens et performance »** pour les trois rôles, et surtout tu **vérifies chaque correction** faite après ta 7ᵉ passe. **Prends ton temps** : une heure ou deux ne posent aucun problème. Ce qui compte est de tout voir, pas d'aller vite.

**URL À TESTER :** https://gouvernance-it-projet.vercel.app (production)

Ménage le serveur : une page à la fois, un seul onglet, aucun rechargement en boucle.

## Règles

- Comptes de démo (mot de passe commun : README §2 du dépôt, à ne jamais recopier dans ton rapport) : RH `i.lefevre@entreprise.fr`, MANAGER `a.francois@entreprise.fr` (et `f.perrin@entreprise.fr`), COLLABORATEUR `c.fontaine@entreprise.fr`. Comptes collaborateurs de démo utilisés à la 7ᵉ passe : `j.fontaine@entreprise.fr`, `j.roussel@entreprise.fr`. Autre paire propre pour cette passe : `s.meyer@entreprise.fr` (Sophie MEYER, évaluée par Adrien FRANCOIS).
- Tailles : 1280 × 900 puis 768 × 1024. Clavier : Tab, Entrée, Échap.
- **Écriture autorisée seulement pour les parties C et D**, sur les paires désignées. Partout ailleurs, lecture seule : tu n'enregistres, n'envoies, ne valides, ne signes, ne crées ni ne supprimes rien.
- **Signature (étape 6) interdite sans feu vert écrit d'Éloïse.**
- **Remplis comme de vrais utilisateurs** : textes réalistes et complets (bilan, ressenti par compétence, 3 à 5 objectifs dont les poids font 100 %, commentaires), assez longs pour vérifier coupures, compteurs et PDF. Contenu **fictif** : aucun vrai nom, aucune vraie entreprise, rien de sensible. N'écris jamais « test », « recette » ou « prompt 8 ».
- Le cahier des charges prime. Un entretien signé n'est plus modifiable (CDC §8.3). La 9-box et le potentiel ne sont **jamais** visibles d'un COLLABORATEUR. Le CDC §8.4 autorise le collaborateur comme le manager à mettre à jour le statut d'un objectif : ce n'est pas une anomalie.
- Aucun mot de passe ni jeton dans ton rapport.
- Ne rediscute pas les choix tranchés : structure de Mon équipe, grille de créneaux, sections 1 à 5 du formulaire, page Pilotage, badge « Actif » et double bouton dans Formulaires, « Voir la liste › » dans les cases de la 9-box, PDF de Succession, absence de confirmation du manager quand la personne évaluée choisit un créneau (D-722), motif **facultatif** du refus d'un créneau.
- Distingue une **anomalie** (ça ne marche pas, c'est coupé, collé, faux) d'une **préférence de style**. Mesure au pixel quand tu affirmes qu'un texte est coupé (`clientWidth` contre `scrollWidth`) et vérifie les propriétés `background` en plus de `box-shadow` pour les ombres.
- **État de la démo** : l'entretien annuel 2027 de Christophe FONTAINE est verrouillé (Vu fait, signature non posée) ; celui de Julie FONTAINE est à l'étape 6 (Vu fait) ; celui de Jean ROUSSEL est Soumis (Relecture). Ne les réécris pas. Sophie MEYER est en cours, sans créneau : c'est la paire d'écriture de cette passe. Christophe FONTAINE a une mise à jour d'objectif **en attente** (88 → 104 %) : elle sert à la partie D.

## Partie A. Corrections de la 7ᵉ passe (lecture et mesure)

1. **Ombre du tableau de campagne (RH, 1280)** : quand le tableau déborde, une ombre nette apparaît au bord droit puis au bord gauche après défilement. Relève `background-image` du conteneur du tableau (pas seulement `box-shadow`) et dis si l'ombre se voit à l'écran.
2. **PDF d'un entretien signé** (« Mes entretiens » → entretien annuel 2026 → « Télécharger le PDF ») : la colonne « Indicateur » passe à la ligne sans couper de mot (« Postes pourvus / postes ouverts… ») ; les deux cadres de signature contiennent maintenant « Vu et pris connaissance le … » et « Finalisé le … » avec « Date et signature » en bas ; rien n'est coupé sur les 2 pages.
3. **Historique des mises à jour d'un objectif** (Mes objectifs) : libellés « Mise à jour validée / proposée / refusée / saisie ».
4. **Parcours** : une fois l'entretien soumis, l'étape 4 dit « Formulaire envoyé » (Julie, Jean, des deux côtés), sans « Formulaire à compléter ».
5. **768 px** : Pilotage sans défilement horizontal, boutons « Relancer » entiers (relève scrollWidth et clientWidth) ; rédaction d'un entretien (Jean en relecture, lecture seule) : l'indicateur prend toute la ligne, la note n'est plus coupée.
6. **Historique des notifications** : une ligne d'un jour passé affiche « (Reçue) », une ligne du jour « (À faire) » ; liens « Ouvrir » valides.
7. **Mon équipe → Objectifs** : un texte « à valider par son évaluateur » pour un manager qui n'est pas l'évaluateur ; deux boutons d'export **distincts** : « Exporter les objectifs » et « Exporter les entretiens » (fenêtre seulement, ne télécharge rien).
8. **Suivi de campagne (RH)** : saisis « MORIN », fais « Rétablir l'affichage » (après avoir masqué une colonne) : la recherche est vidée aussi.
9. **Nom dans l'attente de validation** : écran « Programmer l'entretien » d'un entretien avec créneaux proposés : « {Prénom NOM} a reçu ta proposition » au lieu de « Il ou elle ».

## Partie B. RG-ENT-104 : notification du manager et refus (nouveau)

Avec `a.francois` (évaluateur de Christophe, qui a une mise à jour en attente) :
1. **Cloche et « À faire maintenant »** : une ligne « Christophe FONTAINE a proposé une mise à jour de ses objectifs : à valider. » avec le lien « Valider ou refuser ». **Aucune valeur ni commentaire** dans la ligne. Le lien mène à Mon équipe.
2. **Mon équipe → Objectifs → Mises à jour à valider** : la ligne de Christophe montre « 104 % proposé » et le commentaire, une case à cocher, un bouton **Refuser**, et le bouton « Valider les mises à jour sélectionnées ».
3. **Droits** : avec `f.perrin` (autre manager de la ligne) : il voit « à valider par son évaluateur », **sans valeur, sans commentaire, sans bouton « Refuser »**, et **aucune ligne** dans la cloche. Avec la RH : aucune ligne dans la cloche. Avec Christophe : aucune ligne de ce type.
4. Relève ce que tu ne peux pas vérifier faute d'écriture ; les écritures se font en partie D.

## Partie C. Parcours de bout en bout, paire propre (écriture : Sophie MEYER / Adrien FRANCOIS)

État de départ à noter avant d'écrire : Sophie MEYER, annuel 2027, En cours, sans créneau ni préparation.

À **chaque transition**, vérifie trois choses : (a) l'étape « En cours » de « Mon parcours » change, **des deux côtés** ; (b) la bonne personne reçoit la bonne notification, avec un lien qui ouvre le bon écran ; (c) le compteur de la cloche baisse après lecture.

1. **Programmation** : Adrien propose 2 créneaux à plus de 7 jours (grille, durées 30/45/60/90 min). Sophie reçoit « Choisis la date de ton entretien… ». Elle accepte : Adrien reçoit « Sophie MEYER a choisi la date de votre entretien : JJ/MM à HH h MM. » **sans confirmation à faire**, et l'étape 2 passe « En cours ».
2. **Préparation** : Sophie enregistre son ressenti par compétence (texte réaliste). Adrien reçoit « Sophie MEYER a préparé son entretien. » **sans contenu**.
3. **Rédaction** : Adrien remplit les sections 1 à 5 ; avec un total de poids faux, un message clair refuse l'enregistrement ; avec 100 % (3 à 5 objectifs), ça passe. **Avertissement avant de quitter** : saisis 300 caractères dans le bilan, **sans enregistrer**, puis recharge la page : le navigateur demande confirmation ; annule, puis enregistre, recharge : plus d'avertissement. Le bandeau « Enregistré. » **s'efface seul** en quelques secondes.
4. **Envoi** : Adrien soumet ; Sophie est notifiée « Ton entretien est prêt à lire ».
5. **Réouverture (RG-ENT-103)** : Adrien fait « Reprendre la main » (motif obligatoire : teste d'abord un motif vide, un message est attendu) ; étapes 1 à 3 « Fait », étape 4 « Rédaction — À toi », date conservée ; Sophie est notifiée. Adrien renvoie ; Sophie est notifiée.
6. **Relecture** : Sophie ne peut pas modifier l'évaluation d'Adrien ; elle fait « Vu et pris connaissance » ; Adrien reçoit « Sophie MEYER a pris connaissance de son entretien : il est à signer. » ; tout est en lecture seule ensuite.
7. **Signature : NON FAITE sans feu vert écrit d'Éloïse.**
8. **À ne pas voir** : aucun contenu d'entretien dans une notification ; aucune notification du manager en vue RH ; aucun doublon ; aucune ligne pour un entretien signé.

## Partie D. Objectifs (écriture sur Christophe FONTAINE / Adrien FRANCOIS, sans signature)

1. **Refus avec motif** : Adrien ouvre Mon équipe → Objectifs. Teste « Refuser » **sans motif** : message « Écris le motif du refus… », rien n'est modifié. Puis refuse avec un motif réaliste : le pourcentage validé reste l'ancien (100 %), la ligne disparaît du bloc et de la cloche. Christophe voit le refus et le motif dans l'historique de « Mes objectifs ».
2. **Nouvelle proposition et validation** : Christophe propose une nouvelle mise à jour réaliste ; Adrien reçoit la notification (B1) ; il la **valide** depuis le bloc ; le pourcentage change ; l'historique garde auteur, date, ancienne et nouvelle valeur.
3. **Validation en masse** : si tu peux produire deux mises à jour en attente de deux objectifs, valide-les ensemble et vérifie le message (« 2 mises à jour validées »). Sinon, dis-le.
4. **Statut** : 100 % ne passe pas l'objectif à « Atteint » tout seul ; le collaborateur comme le manager peuvent changer le statut (CDC §8.4) ; chaque changement est historisé.
5. **Reprise d'un objectif (RG-ENT-97)** et **campagne mi-année** en lecture seule : comme à la 7ᵉ passe (pas d'écriture).
6. **Constat sans l'appeler anomalie** : objectif obsolète, ajout ou correction après signature. Dis ce que l'interface permet aujourd'hui (le produit ne le prévoit pas, conforme au CDC §8.3).

## Partie E. Droits et contournements (lecture)

- Collaborateur : `?onglet=talents`, `?onglet=pilotage`, `?onglet=equipe` refusés avec un message clair ; aucune 9-box ni potentiel.
- Manager : fiche d'une personne hors de sa ligne refusée ; entretien d'un subordonné indirect en consultation seule.
- Mise à jour d'objectif : le collaborateur ne peut ni valider ni refuser sa propre mise à jour ; un manager non évaluateur non plus (relève les messages de refus, sans erreur technique).
- RH : pas de relance depuis la campagne, relance depuis le Pilotage seulement.

## Partie F. Formalisme (sur chaque écran visité)

Texte coupé ou en « … » sans raison, éléments collés (moins de 8 px), doubles libellés, boutons de même famille de styles différents, tutoiement incohérent, information portée par la couleur seule, focus clavier invisible, éléments qui se recouvrent, défilement horizontal non signalé. Note à part ce qui relève d'un autre module (accueil, calendrier, recrutement, carrière).

## Format du rapport

1. Tableau par partie : point, rôle, taille d'écran, **OK / À améliorer / KO**, preuve (mesure, texte exact, capture décrite).
2. Tableau **Notifications** : événement, déclencheur, destinataire, libellé exact, lien, verdict.
3. Anomalies : rôle, écran, taille, reproduction, attendu, constaté, gravité (bloquante, majeure, mineure).
4. Préférences de style, séparées.
5. Constats de la partie D point 6 (sans les appeler anomalies).
6. Ce que tu **n'as pas pu tester** et pourquoi.
7. Notes sur 10 (clarté, épure, cohérence, élégance), comparées à ta 7ᵉ passe : 9,1 / 8,5 / 8,2 / 8,1.
