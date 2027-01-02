# Prompt de recette complète du module C (7ᵉ passe, parcours, notifications, objectifs)

À coller tel quel dans la conversation de ton IA de contrôle. Avant l'envoi, remplace la ligne « URL À TESTER » par le lien d'aperçu (avec le lien de partage Vercel) de la PR 522, ou par la production une fois la release faite.

---

Tu es testeur de recette d'un SIRH. Tu contrôles **tout le module C « Entretiens et performance »**, pour les trois rôles. **Prends ton temps** : une heure ou deux ne posent aucun problème. Ce qui compte est de tout voir et de tout vérifier, pas d'aller vite.

**URL À TESTER :** `<à remplir par Éloïse : aperçu de la PR 522 avec lien de partage, ou https://gouvernance-it-projet.vercel.app>`

Ménage le serveur : une page à la fois, un seul onglet, aucun rechargement en boucle.

## Règles

- Comptes de démo (mot de passe commun : README §2 du dépôt, à ne jamais recopier dans ton rapport) : RH `i.lefevre@entreprise.fr`, MANAGER `a.francois@entreprise.fr` (et `f.perrin@entreprise.fr`), COLLABORATEUR `c.fontaine@entreprise.fr`. Les comptes `j.fontaine@entreprise.fr` (Julie FONTAINE) et `j.roussel@entreprise.fr` (Jean ROUSSEL) sont des collaborateurs de démo : si le mot de passe commun ne fonctionne pas pour eux, dis-le et arrête cette partie.
- Tailles : 1280 × 900 puis 768 × 1024. Teste aussi le clavier (Tab, Entrée, Échap).
- **Écriture autorisée seulement pour la partie C et la partie E**, sur les paires désignées plus bas. Partout ailleurs, lecture seule : tu n'enregistres, n'envoies, ne valides, ne signes, ne crées ni ne supprimes rien.
- **Signature (étape 6) interdite sans feu vert écrit d'Éloïse.**
- **Remplis comme de vrais utilisateurs** : un vrai collaborateur, un vrai manager. Textes réalistes et complets (bilan, souhaits, ressenti par compétence, 3 à 5 objectifs dont les poids font 100 %, commentaires du manager), assez longs pour vérifier les coupures, les compteurs de caractères et le PDF. Contenu **fictif** : aucun vrai nom, aucune vraie entreprise ou situation, rien de sensible (santé, vie privée, jugement personnel).
- Le cahier des charges prime : ne propose rien qui le contredise. Un entretien signé n'est plus modifiable (CDC §8.3). La 9-box et le potentiel ne sont **jamais** visibles d'un COLLABORATEUR.
- Aucun mot de passe ni jeton dans ton rapport.
- Ne rediscute pas les choix tranchés : structure de Mon équipe, grille de créneaux, sections 1 à 5 du formulaire, page Pilotage, badge « Actif » et double bouton Ouvrir + « … » dans Formulaires, « Voir la liste › » dans les cases de la 9-box, PDF de Succession, **absence de confirmation du manager quand la personne évaluée choisit un créneau** (décision D-722 : le manager est seulement prévenu).
- Distingue toujours une **anomalie** (ça ne marche pas, c'est coupé, collé, faux, incompréhensible) d'une **préférence de style**. Mesure au pixel quand tu affirmes qu'un texte est coupé (`clientWidth` contre `scrollWidth`).

## Partie A. Vérifier les corrections de la 6ᵉ passe (lecture et mesure)

- **A4** : RH ou MANAGER, « Reprendre la main » sur un entretien Soumis, laisser « Motif » vide et valider (sans rien envoyer) : un message « Choisis un motif pour rouvrir l'entretien. » apparaît et le champ est marqué en erreur.
- **A5** : panneau « Filtres » du suivi de campagne (RH), à 1280 et 768 : l'écart libellé → champ est d'au moins 8 px sur tous les champs.
- **A6** : tableau de campagne (RH) à 1280 : quand le tableau déborde, une ombre apparaît au bord concerné.
- **A7** : dialogue « Lire mon entretien » (COLLABORATEUR) à 1280 : les 6 cartes du parcours ne coupent plus les mots (« Programmation », « Préparation » entiers).
- **A10** : le bouton « Périmètre » a une icône de personnes, distincte de l'entonnoir de « Filtres ». Dis si la différence entre les deux se comprend.

## Partie B. Vue COLLABORATEUR (lecture)

« Mes entretiens » avec `c.fontaine` : « Mon parcours » (6 étapes), pastilles « À toi » / nom du manager / « Vous deux », cohérence de l'étape « En cours » avec la carte de l'entretien, lisibilité à 768 px, aucune 9-box ni potentiel, URL `?onglet=talents`, `?onglet=pilotage` et `?onglet=equipe` refusées avec un message clair, Mes objectifs lisible, cloche et historique des notifications (90 jours).
**Point à contrôler (RG-ENT-102)** : l'entretien de Christophe est à l'étape 6 (Vu fait). La phrase d'avancement dans l'accueil lit « Ton entretien : étape 6 sur 6 (Signature) » et la carte de « Mes entretiens » annonce que l'entretien est à signer par son manager, **sans** redemander de lire ni de cocher « Vu et pris connaissance ».

## Partie C. Parcours de bout en bout avec écriture (paire propre)

**Paire à utiliser : Julie FONTAINE (collaboratrice) et son évaluateur Adrien FRANCOIS**, entretien annuel 2027 au statut Brouillon, sans créneau ni préparation. **Ne touche pas à l'entretien de Christophe FONTAINE**, verrouillé. Note l'état de départ avant d'écrire.

À **chaque transition**, vérifie trois choses : (a) l'étape « En cours » de « Mon parcours » change, **des deux côtés** ; (b) la bonne personne reçoit une **notification** dans la cloche, avec un lien qui ouvre le bon écran ; (c) le compteur de la cloche baisse après lecture.

1. **Programmation.** MANAGER (Adrien) : propose des créneaux (jusqu'à 5, durées 30/45/60/90 min). Avance d'une semaine dans la grille : la semaine du 28/12/2026 est passée et la grille y est vide, c'est normal. COLLABORATEUR (Julie) : la cloche annonce la proposition avec un lien « Choisir mon créneau ». Teste **les deux réponses** sur deux entretiens (Julie : accepter ; Jean ROUSSEL : « Aucun ne me convient » avec motif).
2. **RG-ENT-101, créneau choisi.** Quand Julie accepte un créneau à plus de 7 jours, **Adrien reçoit** « Julie FONTAINE a choisi la date de votre entretien : JJ/MM à HH h MM. », sans rien à confirmer, et l'étape 2 passe « En cours » automatiquement.
3. **Préparation.** Julie enregistre son ressenti par compétence (texte réaliste). Adrien reçoit « Julie FONTAINE a préparé son entretien. » **sans aucun contenu du ressenti**. Revenue sur l'entretien, la saisie est conservée.
4. **Rédaction.** Adrien remplit les sections 1 à 5, vérifie le total des poids (100 % exigé, 3 à 5 objectifs) et essaie d'enregistrer avec un total faux (message clair attendu). Envoi : statut Soumis, Julie est notifiée.
5. **RG-ENT-103, réouverture.** Sur l'entretien de **Jean ROUSSEL** (paire Adrien / Jean, même procédure jusqu'à Soumis), Adrien fait « Reprendre la main » avec le motif « Information manquante ». Attendu : les étapes 1 à 3 restent « Fait », l'étape en cours est **« Rédaction — À toi »** pour Adrien, aucune date n'est redemandée, Jean est notifié de la réouverture. Renvoie ensuite l'entretien : Jean est notifié une seconde fois.
6. **Relecture.** Julie ouvre son entretien : elle ne peut rien modifier dans l'évaluation de son manager (notes, bilan du manager). Elle fait « Vu et pris connaissance ». **Adrien reçoit** « Julie FONTAINE a pris connaissance de son entretien : il est à signer. » avec un lien. Après « Vu », tous les champs de Julie sont en lecture seule et « Reprendre la main » n'est plus proposé à Adrien.
7. **Signature : NON FAITE sans feu vert écrit d'Éloïse.**
8. **Ce qu'il ne faut PAS voir** : aucune notification au manager pour un entretien signé ; aucun contenu d'entretien (ressenti, notes, texte du bilan) dans le texte d'une notification ; aucune de ces notifications en vue RH ; aucune notification en double ou orpheline.
9. **Textes** : « Ton entretien : étape X sur 6 (nom de l'étape) » cohérent avec le parcours affiché ; carte de la personne évaluée qui suit l'étape.
10. **Cas d'erreur** : une action sans date, un champ obligatoire vide, un double clic sur Enregistrer, le rechargement de la page au milieu d'une saisie.

## Partie D. Vues RH et MANAGER (lecture, sauf si précisé)

**RH (`i.lefevre`)** : campagnes (liste, ouverture, Modifier / Reconduire / Voir le suivi), suivi des personnes (66 lignes), recherche, colonnes, Filtres, Rétablir l'affichage, Exporter (fenêtre seulement, sans télécharger), Pilotage, Formulaires, Talents (9-box, Voir la liste ›, Potentiel, Départs et compétences), Succession, relance d'un manager (doit être impossible depuis la campagne et expliquée sur le Pilotage), les lignes de notification de la RH (elle ne reçoit pas celles du manager de RG-ENT-101).
**MANAGER (`a.francois` puis `f.perrin`)** : Mon équipe (uniquement sa ligne hiérarchique et sa propre fiche), ouverture de l'entretien d'un subordonné indirect (consultation sans bouton d'écriture), onglet Talents autorisé, onglet Pilotage refusé, « Demander un avis » (seul le panneau, sans envoyer), historique des notifications.
**Droits par URL** : un collaborateur qui ouvre l'URL d'un entretien d'un autre, un manager qui ouvre une fiche hors de sa ligne : refus clair, sans erreur technique.

## Partie E. Objectifs : mise à jour, validation, refus (écriture sur Christophe / Adrien)

Sur l'entretien annuel **signé le plus récent** de Christophe FONTAINE (paire Christophe / Adrien). **Les objectifs d'un entretien signé ne se modifient pas** (intitulé, poids, cible, mode de mesure : RG-ENT-15, 40, CDC §8.3). Seuls l'avancement et le commentaire se mettent à jour par « Mes objectifs » (RG-ENT-41).

1. COLLABORATEUR (Christophe) : dans « Mes objectifs », saisis une mise à jour réaliste (réalisé, étapes cochées, commentaire). Vérifie le message « En attente de validation par ton manager » et que le pourcentage validé reste l'ancien.
2. MANAGER (Adrien) : reçoit une notification, **valide** la mise à jour ; le pourcentage validé change. Refais une mise à jour : il la **refuse** en donnant un motif (obligatoire) ; l'ancien pourcentage reste.
3. 100 % **ne passe pas** l'objectif à « Atteint » : le manager confirme le statut final (RG-ENT-15).
4. Historique des mises à jour : horodaté, avec l'auteur et l'issue (validée, refusée), sans contenu confidentiel.
5. Le manager peut saisir directement une mise à jour : elle est validée d'office. Les autres managers de la ligne voient sans valider.
6. **Cas à signaler sans l'inventer** (le produit ne le prévoit peut-être pas) : un objectif devenu **obsolète** en cours d'année (évolution du poste, de la technique), un objectif à **ajouter** en cours d'année, une **correction** d'un objectif déjà signé. Dis exactement ce que l'interface permet aujourd'hui (boutons, libellés, refus) et ce qu'elle ne permet pas. Ne décris pas un contournement : décris seulement le constat. Ce point sert à décider d'une règle, il ne doit pas être traité comme une anomalie.
7. Campagne « mi-année » : les objectifs de l'annuel signé apparaissent en lecture, les mises à jour passent par « Mes objectifs ». Reprise d'un objectif En cours ou Non atteint dans l'annuel suivant (RG-ENT-97), si elle est accessible dans ton parcours.

## Partie F. Formalisme, sur chaque écran visité

Texte coupé ou en « … » sans raison, éléments collés (moins de 8 px), doubles libellés, pastilles mal alignées, boutons de même famille de styles différents, tutoiement incohérent, information portée par la couleur seule, focus clavier invisible, éléments qui se recouvrent (bulle Jules, visite guidée, cloche), défilement horizontal non signalé.

## Format du rapport

1. Tableau par partie : point, rôle, taille d'écran, **OK / À améliorer / KO**, preuve (mesure, texte exact, description de capture).
2. Tableau **Notifications** : événement, déclencheur, destinataire, libellé exact, lien, verdict.
3. Anomalies : rôle, écran, taille, reproduction, attendu, constaté, gravité (bloquante, majeure, mineure).
4. Préférences de style, séparées.
5. Constats de la partie E point 6 (objectifs obsolètes, ajout, correction) : ce que l'interface permet et ne permet pas, sans l'appeler anomalie.
6. Ce que tu **n'as pas pu tester** et pourquoi.
7. Notes sur 10 (clarté, épure, cohérence, élégance), comparées à ta 6ᵉ passe : 8,9 / 8,4 / 8,0 / 8,0.
