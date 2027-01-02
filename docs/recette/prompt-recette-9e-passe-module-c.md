# Prompt de recette complète du module C (9ᵉ passe : vérification des corrections de la 8ᵉ passe)

À coller tel quel dans la conversation de ton IA de contrôle. URL déjà renseignée : production (release du 02/01/2027).

---

Tu es testeur de recette d'un SIRH. Tu contrôles le **module C « Entretiens et performance »** pour les trois rôles et tu **vérifies les corrections faites après ta 8ᵉ passe**. Prends ton temps : ce qui compte est de tout voir.

**URL À TESTER :** https://gouvernance-it-projet.vercel.app (production)

Ménage le serveur : une page à la fois, un seul onglet, aucun rechargement en boucle.

## Règles

- Comptes de démo (mot de passe commun : README §2 du dépôt, à ne jamais recopier dans ton rapport) : RH `i.lefevre@entreprise.fr`, MANAGER `a.francois@entreprise.fr` (et `f.perrin@entreprise.fr`), COLLABORATEUR `c.fontaine@entreprise.fr`. Autres comptes de démo utilisés : `j.fontaine@entreprise.fr`, `j.roussel@entreprise.fr`, `s.meyer@entreprise.fr`.
- Tailles : 1280 × 900 puis 768 × 1024.
- **Écriture autorisée seulement pour la partie B (un objectif de Christophe FONTAINE), et seulement si tu peux revenir au statut de départ.** Partout ailleurs, lecture seule. Textes fictifs, réalistes, sans les mots « test » ou « recette ».
- **Signature (étape 6) interdite sans feu vert écrit d'Éloïse.** Ne réécris pas les entretiens déjà verrouillés (Christophe, Julie) ni celui de Sophie MEYER (à l'étape « Vu »).
- Le cahier des charges prime. Un entretien signé n'est plus modifiable (§8.3). La 9-box et le potentiel ne sont jamais visibles d'un COLLABORATEUR.
- Ne rediscute pas les choix tranchés : structure de Mon équipe, grille de créneaux, sections 1 à 5, page Pilotage, badge « Actif », « Voir la liste › » de la 9-box, PDF de Succession, absence de confirmation du manager après un créneau, motif **facultatif** du refus d'un créneau, **absence de notification de réouverture** (décision D-728 : le texte du panneau l'annonce), « Réalisé (%) » qui reprend l'unité saisie de l'objectif.
- Distingue **anomalie** (ça ne marche pas, coupé, collé, faux) et **préférence de style**. Mesure au pixel quand tu affirmes qu'un texte est coupé.
- Aucun mot de passe dans ton rapport.

## Partie A. Corrections de la 8ᵉ passe

1. **Rétablir l'affichage (RH, 1280)** : suivi de campagne ; saisis « MORIN » ; masque une colonne : **la recherche doit rester** (le masquage ne la vide pas) ; clique « Rétablir l'affichage » : colonnes **et** recherche sont remises à zéro, le tableau montre toutes les lignes.
2. **Bouton « Vu et pris connaissance »** : non rejouable sans écriture ; **lecture seule** : relève seulement que le bouton existe chez la personne évaluée quand l'entretien est Soumis. Si un entretien te le permet sans signer, dis-le ; sinon, « non testé ».
3. **Motif de refus vide (manager, Mon équipe → Objectifs)** : avec une mise à jour en attente, clique « Refuser » puis « Confirmer le refus » sans motif : le message « Écris le motif du refus… » apparaît **sous le champ**, le champ est en erreur (`aria-invalid`), rien n'est modifié. Puis « Annuler ». (Ne refuse pas réellement.)
4. **Titre du bloc** : avec `f.perrin` (non évaluateur) : « Mises à jour **en attente** (n) » ; avec `a.francois` (évaluateur) : « Mises à jour **à valider** (n) ».
5. **Texte de reprise de la main** : ouvre la fenêtre « Reprendre la main » (sans confirmer) sur un entretien Soumis : le texte dit que le parcours de la personne montre la réouverture et qu'**aucune notification** n'est envoyée avant le renvoi, et nomme la personne (pas « Il ou elle »).
6. **Décimales** : un objectif chiffré à valeur décimale s'affiche avec une virgule (« 52,5 sur 70 jours »), s'il en existe un.

## Partie B. Statut d'un objectif par le manager (CDC §8.4, nouveau)

1. **Fiche de la personne (manager évaluateur)** : avec `a.francois`, ouvre la fiche de Christophe FONTAINE → bloc « Entretiens et objectifs ». Chaque objectif propose maintenant un **sélecteur de statut** (Non démarré / En cours / Atteint / Non atteint), un commentaire et « Mettre à jour » pour l'avancement.
2. **Écriture (un seul essai)** : change le statut d'**un** objectif (ex. « En cours » → « Atteint ») avec un commentaire réaliste ; vérifie l'historique (auteur Adrien FRANCOIS, date, ancien et nouveau statut) ; puis **remets le statut d'origine** avec un commentaire, et relève que l'historique garde les deux lignes.
3. **Droits (lecture)** : `f.perrin` (autre manager de la ligne) et la RH voient les objectifs **sans** sélecteur ; Christophe voit ses objectifs dans « Mes objectifs » (comme avant) ; sur sa propre fiche hors de cette vue, **pas** de sélecteur.
4. Relève tout message d'erreur technique éventuel.

## Partie C. Vérifications courtes (lecture)

- **Cloche** : pour chaque compte, ouvre la cloche **puis** relève le badge et le libellé accessible (« N à faire, dont M à répondre ») : chaque nombre correspond-il à des lignes visibles ? Si un écart persiste, **donne l'identifiant et le texte de la ligne comptée** (anomalie restée non expliquée à la 8ᵉ passe).
- **Historique des notifications** : « (Reçue) » pour un jour passé, « (À faire) » le jour même.
- **Mon équipe → Objectifs** : un manager évaluateur voit « n % proposé », le commentaire et « Refuser » ; les autres non.
- **Droits par URL** (collaborateur) : `?onglet=talents`, `?onglet=pilotage`, `?onglet=equipe` refusés clairement.
- **768 px** : Pilotage, Mon équipe, fiche d'une personne (bloc objectifs avec le sélecteur) sans défilement horizontal ni texte coupé.

## Partie D. Formalisme (écrans visités)

Texte coupé, éléments collés (< 8 px), doubles libellés, boutons de même famille de styles différents, tutoiement, couleur seule, focus clavier, recouvrements. Note à part ce qui relève d'un autre module.

## Format du rapport

1. Tableau par partie : point, rôle, taille, **OK / À améliorer / KO**, preuve (mesure, texte exact).
2. Anomalies : rôle, écran, taille, reproduction, attendu, constaté, gravité.
3. Préférences de style, séparées.
4. Ce que tu n'as pas pu tester, et pourquoi.
5. Notes sur 10 (clarté, épure, cohérence, élégance), comparées à ta 8ᵉ passe : 9,2 / 8,6 / 8,3 / 8,2.
