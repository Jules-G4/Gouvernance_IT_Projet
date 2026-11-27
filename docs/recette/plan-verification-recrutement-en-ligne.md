# Vérification à l'écran : module recrutement (version en ligne)

> **À faire après** avoir appliqué les migrations sur Supabase (vérifié par `supabase/controle-migrations.sql` : verdict « OK »).
> **Comptes de démonstration** : RH `i.lefevre@entreprise.fr`, manager `a.francois@entreprise.fr`, collaborateur `s.meyer@entreprise.fr`. Le mot de passe est donné séparément, il n'est pas écrit dans ce dépôt.
> **Adresse à tester** : l'aperçu de la branche de la PR #15 avant fusion, puis l'adresse publique après fusion.

## 1. Liste des offres (RH)
- [ ] À l'ouverture, seules les offres **publiées** s'affichent (filtre par défaut).
- [ ] Changer le statut, puis « Enregistrer le filtre actuel » avec un nom : le filtre apparaît dans la liste.
- [ ] Cocher « Par défaut à l'ouverture », recharger la page : le filtre s'applique seul.
- [ ] Supprimer un filtre : il disparaît.

## 2. Questions de présélection (RH)
- [ ] Ouvrir une offre publiée, « Modifier » : la section « Questions de présélection » apparaît.
- [ ] Ajouter deux questions, cocher l'une comme éliminatoire, enregistrer : message de succès.
- [ ] Monter / descendre / retirer une question : l'ordre change.

## 3. Candidature publique (sans compte)
- [ ] Ouvrir `/postuler/<identifiant de l'offre>` : le détail et les questions s'affichent.
- [ ] Envoyer sans CV : message « Joins ton CV ».
- [ ] Envoyer sans répondre à une question : refusé.
- [ ] Envoyer correctement avec un PDF : « Ta candidature est bien reçue ».
- [ ] Renvoyer la même adresse à la même offre : « Tu as déjà candidaté ».

## 4. Kanban d'une offre (RH)
- [ ] La candidature reçue apparaît dans « Nouveau ».
- [ ] Ouvrir la fiche : bloc « Questions de présélection » avec les réponses ; une réponse éliminatoire « non » est marquée « À revoir ».
- [ ] Bloc « Messages au candidat » : accusé « En attente ».
- [ ] Planifier un entretien : la carte passe seule en « Entretien planifié ».
- [ ] Passer en « Offre envoyée », puis changer la proposition : « Acceptée » ; le blocage des autres se voit à l'intégration.

## 5. Vivier (RH)
- [ ] Enregistrer un filtre sur les étiquettes ; le réappliquer depuis la liste.

## 6. Accueil « Mes tâches » (RH et manager)
- [ ] Les entretiens prévus dans les 7 jours apparaissent en une ligne avec un nombre.
- [ ] Le lien « Voir les candidatures » ouvre l'offre concernée quand elle est unique.

## 7. Droits (collaborateur)
- [ ] Le collaborateur ne voit ni le Kanban, ni les questions, ni les doublons, ni le vivier.
- [ ] Tenter d'ouvrir `/recrutement/vivier` à la main : accès refusé.

## 8. Liste des collaborateurs, entretiens, anomalies (RH)
- [ ] Enregistrer un filtre « service » sur la liste des collaborateurs, puis l'appliquer.
- [ ] Sur les anomalies d'import, enregistrer un filtre colonne, puis l'appliquer.

## À noter pendant les tests
Tout écart (message d'erreur, bouton manquant, texte incorrect) : noter l'écran, l'action, le compte utilisé, et la capture.
