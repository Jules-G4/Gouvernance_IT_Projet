# Accueil « copilote » : spécification par rôle (D-094)

Point de départ : section F de `docs/produit/jules-experience-2.0.md`, mise à jour. **Aucune règle métier, aucun droit, aucune fonction nouvelle.** Tout ce qui s'affiche vient de données déjà lues par `AFaireMaintenant`, le tableau de bord manager et `resumeAccueil`. Tutoiement total. Palette Sauge & corail (D-094).

**Émojis** : jamais porteurs d'information. Un lecteur d'écran les lit mal (« visage souriant »), leur rendu varie selon l'appareil et ils ne suivent pas la palette. On utilise les icônes du design system (un trait, deux états : pleine = à faire, contour = info) et les poses de Jules, toujours avec un texte.

## 1. Ordre des blocs (identique pour les 3 rôles)

```
+--------------------------------------------------------------+
| [ Rechercher une personne ou une page   / ]  (barre fine)    |
+--------------------------------------------------------------+
| (1) Bonjour Camille            [Jules, pose selon le moment] |
|     Phrase de Jules : 1 à 2 phrases courtes                  |
| (2) [icône] 3 actions demandent ton attention                |
| (3) COMMENT PUIS-JE T'AIDER ?                                |
|     Chercher | Poser une question | Lancer une action        |
|     [champ de question .......................] [Demander]   |
|     [action] [action] [action] [action]                      |
| (4) À FAIRE MAINTENANT (3 lignes max)                        |
| (5) Agenda  |  cartes de contexte (équipe, campagne, offres) |
| (6) Progression (une ligne, dans (2) ou (5))                 |
+--------------------------------------------------------------+
```

La barre fine est la première ligne de l'écran mais n'a **ni titre ni cadre épais** : la lecture commence par « Bonjour ». Elle reste masquée pour un COLLABORATEUR et pour toute vue Collaborateur (règle R-11 existante). Dans ce cas la ligne disparaît et « Bonjour » monte.

## 2. Bloc (1) : salutation et phrase de Jules

Titre : « Bonjour {prénom} ». Une ou deux phrases, **nombres uniquement côté RH et manager**. Jamais de santé (type d'absence « Maladie »), de 9-box, de potentiel, de nom d'une autre personne, de score.

Choix de la phrase, dans l'ordre (la première vraie gagne) :

| Rôle | Si... | Phrase exacte |
|---|---|---|
| Collaborateur | un refus ou un entretien est à lire | « Bonjour Camille. Une réponse t'attend, je te montre où. » |
| Collaborateur | rien à faire, solde connu | « Rien d'urgent aujourd'hui. Il te reste {n} jours de congés payés. » (texte existant `ECRAN.accueilTexte`, conservé ; freelance et stagiaire : sans solde) |
| Collaborateur | prochaine absence dans moins de 15 jours | « Ta prochaine absence commence dans {n} jours. » |
| Manager | demandes en attente | « {n} demandes t'attendent, la plus ancienne date du {date}. » (texte RG-GTA-118 inchangé) |
| Manager | rien en attente, entretiens à traiter | « Tes demandes sont à jour. {n} entretiens attendent ta main. » |
| Manager | tout est fait | « Rien à décider ce matin. Tu as un peu de temps devant toi. » |
| RH | lignes d'import à traiter | « {n} lignes d'import attendent ta décision. » |
| RH | demandes ou entretiens | « {n} demandes d'absence et {m} entretiens sont à traiter. » |
| RH | tout est fait | « Tout est à jour. Profites-en. » |

Un RH en vue Collaborateur, un manager en vue Collaborateur : phrase **du collaborateur** et actions du collaborateur (le serveur relit la vue active, comme aujourd'hui).

## 3. Bloc (2) : l'état du jour

Une seule ligne sous la phrase, avec **icône + mot** (jamais la couleur seule) :

- Positif : icône coche, « **Tout est à jour** » (fond sauge doux).
- À traiter : icône pastille, « **3 actions demandent ton attention** » ; au singulier : « 1 action demande ton attention ». Le nombre est celui des lignes de la carte (3 maximum affichées) **plus** les « autres » annoncées : on compte le vrai total.
- Retard : si une ligne porte `attention`, on ajoute « dont 1 en retard » (icône triangle + mot).
- Source en panne : icône pause, « Je n'arrive pas à tout lire pour l'instant » (jamais un faux « Tout est à jour », règle existante).

Annonce lecteur d'écran : cette ligne est dans une région `role="status"` pour que le changement de nombre soit lu après une action.

## 4. Bloc (3) : « Comment puis-je t'aider ? »

Titre de niveau 2. Trois entrées, dans cet ordre.

**Chercher.** Rappel : la barre fine du haut. Dans le bloc, un simple texte « Chercher une personne ou une page : tape / » (manager et RH), « Chercher une page : tape / » n'existe pas pour le collaborateur (pas de recherche, R-11) : l'entrée est alors **absente**, pas grisée.

**Poser une question : version inline, tranchée.** Justification : `QuestionJules` est déjà un composant client branché sur `poserQuestionAction` ; le réutiliser ne crée ni route, ni lecture, ni règle. La réponse s'affiche sur place avec son lien, dans une zone `aria-live="polite"` qui reçoit le focus (comportement déjà éprouvé, ANO-CF-06). Le lien « Voir toutes mes questions possibles » mène à `/assistant` (suggestions complètes). Réserve : si le poids du composant dégrade l'accueil mobile, charger le champ en différé ; le champ reste visible, seule la logique se charge. Libellé du champ : « Pose ta question à Jules » ; exemple : « Par exemple : combien de jours de congés me reste-t-il ? » ; bouton « Demander ». La question inline n'ajoute **aucune suggestion**; trois puces maximum par rôle sous le champ (celles de `fiches.ts` du rôle, les 3 premières).

**Lancer une action.** 3 à 4 liens (bouton contour, 44 px) vers des pages existantes :

| Vue active | Actions (libellé, page) |
|---|---|
| Collaborateur (y compris RH ou manager en vue Collaborateur) | « Poser un congé » `/absences/nouvelle` ; « Voir mes absences » `/absences` ; « Mon entretien » `/entretiens` ; « Mon agenda » `/agenda` |
| Manager | « Voir les demandes » `/absences/a-valider` ; « Mes entretiens » `/entretiens?onglet=a_realiser` ; « Le recrutement » `/recrutement` ; « Mon équipe » `/collaborateurs` |
| RH | « Importer » `/administration/import` ; « Nouvelle offre » `/recrutement/offres/nouvelle` ; « Lancer une campagne » `/entretiens` (la page porte déjà l'action ; à confirmer par le développeur, sinon retirer l'entrée) ; « Voir les incohérences » `/administration/incoherences` |

Une action qu'un rôle ne peut pas faire n'apparaît pas (le serveur filtre par vue, comme `pagesRecherche`). Les droits restent contrôlés par les pages elles-mêmes.

## 5. Bloc (4) : « À faire maintenant »

Carte existante, **inchangée dans ses règles** (RG-GTA-137, 139 : 3 lignes, actions avant informations, ordre figé). Seul le titre passe en tutoiement s'il ne l'est pas. Première ligne en grand avec bouton plein, les suivantes en contour (point F2 conservé). Au-delà de 3 : « et {n} autres » en texte seul, comme aujourd'hui.

## 6. Bloc (5) : agenda et contexte

Sous le bloc « À faire maintenant » : `WidgetAgenda`, puis les cartes de contexte. Manager : tableau de bord actuel **replié** derrière « Voir le tableau de bord de l'équipe » (le tableau, le choix de semaine et de périmètre ne disparaissent pas, ils descendent). RH : cartes « Campagne » et « Recrutement » en chiffres, déjà calculés. Collaborateur : « Ta prochaine absence » et « Ton entretien » (étape Brouillon / En cours / Soumis / Signé).

## 7. Progression (6)

Une ligne sobre, **seulement avec des données déjà calculées** :

| Rôle | Phrase | Source existante |
|---|---|---|
| Manager | « 5 entretiens signés sur 9 » | chiffres entretiens déjà comptés pour la carte (`resumeAccueilEntretiens`) |
| RH | « 63 % d'entretiens signés » | même calcul, global |
| Collaborateur | « Ton entretien : étape 2 sur 4 » | statut déjà lu |

**Non retenu faute de source** : « 2 demandes traitées cette semaine ». Il exige de compter **mes décisions** passées (liste `/absences/mes-decisions`). Cette liste existe mais compter par personne et par semaine est une **nouvelle lecture de journal d'activité d'un acteur** : **avis de rgpd-securite requis** (suivi de l'activité d'un manager, finalité, durée). Pas de progression « série » ni « record » (état mémorisé par personne, RJ-01, D-042). Pas de comparaison entre personnes.

## 8. Présence de Jules (7)

- **Taille** : le héros n'est plus plafonné. Bureau 1280 px : Jules 160 px de haut à droite de la phrase. Tablette : 120 px. Mobile : 88 px, au-dessus du texte, centré à gauche.
- **Pose** : « coucou » le matin ; « bravo » après une action réussie ; « tout calme » (à produire, manque aujourd'hui, voir E) quand tout est fait ; « réfléchit » pendant la réponse inline. Une image par écran au plus.
- **Place** : colonne de droite du bloc (1), jamais dans « À faire maintenant » ni dans les cartes de contexte.
- **Humour** : seulement sur « tout est fait » et la première visite à vide. Jamais sur un refus, un retard, une panne.

Phrases (une est tirée selon le jour de l'année, pas au hasard, pour rester testable) :

| Moment | Variantes |
|---|---|
| **Matin** (avant 12 h) | 1. « Bonjour {prénom}, on regarde ta journée ensemble ? » 2. « Café en main ? Voilà ce qui t'attend. » 3. « Je t'ai préparé le point du matin. » 4. « Belle journée pour avancer. Voici où tu en es. » |
| **Après-midi** (12 h et après) | 1. « Bon après-midi {prénom}. Voici où tu en es. » 2. « Je fais le point pour toi. » 3. « Ça avance. Voilà ce qui reste. » |
| **Après une action** (notification, jamais sur micro-action) | 1. « C'est fait. {phrase concrète, ex. Léa est prévenue.} » 2. « Envoyé. {conséquence}. » 3. « Enregistré. Il te reste {n} à traiter. » 4. « Parfait, on passe à la suite ? » |
| **Fin de liste** (dernière ligne traitée) | 1. « Dernière ligne traitée. Tu peux souffler. » 2. « Et voilà, la liste est vide. Joli travail. » 3. « Plus rien en attente. Merci pour ta réactivité. » |
| **Tout est fait** (humour permis) | 1. « Tout est à jour. Même moi, je n'ai rien à te reprocher. » 2. « Rien à faire. Profites-en, ça n'arrive pas tous les jours. » 3. « Liste vide. Je mets l'eau du thé à chauffer. » 4. « Tout est calme. Je surveille, tu respires. » 5. « Zéro action. J'ai presque envie de te féliciter deux fois. » |

Jamais de variante qui donne un nom, un score ou un état de santé.

## 9. Visite guidée de 3 cartes (8)

**Déclenchement** : à la première connexion **sur ce navigateur**, au premier affichage de l'accueil. Mémoire : `localStorage` seulement (clé « visite-vue »), aucune donnée en base, aucun cookie envoyé au serveur. Une carte centrée, bouton « Suivant », lien « Passer la visite » toujours visible, bouton Échap, focus piégé dans la carte (dialogue accessible). **Relance** : lien « Revoir la visite » dans l'aide (page ou menu d'aide existant ; sinon dans le pied de l'accueil). Si le navigateur refuse le stockage : la visite se propose à chaque connexion mais se passe en un clic.

| Carte | Collaborateur | Manager | RH |
|---|---|---|---|
| 1. « Voici ce que je fais pour toi » | « Je te montre ce qui t'attend : ta demande, ton entretien. » | « Je te montre les demandes et les entretiens qui attendent ta décision. » | « Je te montre les imports, les demandes et la campagne en un coup d'oeil. » |
| 2. « Voici où tu trouves quoi » | « Tes absences, ton entretien, ton agenda : tout part de l'accueil. » | « Ton équipe, les demandes, le recrutement : tout part de l'accueil. » | « Collaborateurs, import, recrutement, entretiens : le menu te mène partout. » |
| 3. « Pose-moi une question quand tu veux » | « Par exemple : combien de jours de congés me reste-t-il ? » | « Par exemple : qui est absent cette semaine ? » | « Par exemple : combien de demandes sont à valider ? » |

Les exemples doivent correspondre à des fiches existantes du rôle (à vérifier dans `fiches.ts` ; sinon prendre la première fiche du rôle). Pas d'humour dans la visite.

## 10. États (9)

| État | Comportement |
|---|---|
| **Première visite** | Visite guidée par-dessus un accueil déjà complet ; pose « coucou » ; état du jour normal. |
| **Rien à faire** | Phrase « tout est fait » ; état « Tout est à jour » ; « À faire maintenant » remplacé par la carte « Tout est à jour » existante (texte `toutAJourTexte`, plus Jules pose « tout calme »). Bloc « Comment puis-je t'aider ? » conservé. |
| **Beaucoup à faire (plus de 3)** | 3 lignes + « et {n} autres » ; état : « 7 actions demandent ton attention ». Pose « coucou » (pas de pose stressée). Pas de rouge seul : icône pastille + mot. |
| **Source en panne** | Les autres blocs s'affichent. État : « Je n'arrive pas à tout lire pour l'instant. Réessaie dans un instant. » + lien « Réessayer ». Aucune pose gênée (règle : pas de tête gênée sur une donnée de personne). |
| **Mobile 390 px** | Ordre : (barre fine si permise) 1 salutation + Jules 88 px, 2 état, 3 question inline puis actions en **2 colonnes**, 4 « À faire maintenant », 5 agenda, 6 cartes de contexte. Cibles tactiles **44 × 44 px minimum**, écart 8 px. Aucun défilement horizontal. |
| **Tablette 768 à 1024 px** | Salutation et Jules côte à côte ; actions sur une ligne de 4 ; agenda et cartes de contexte en 2 colonnes ; le tableau manager (replié) en pleine largeur. |
| **Bureau 1280 px** | Comme le schéma du §1 ; « À faire maintenant » et agenda sur deux colonnes si l'espace le permet. |

## 11. Ce qui est remplacé ou déplacé (10)

| Actuel (`src/app/(app)/page.tsx`) | Après |
|---|---|
| `BarreRecherche` en grand, avant le bonjour | Barre fine (même composant, style réduit), première ligne, sans titre |
| `JulesHero` avec titre « Salut » et actions de la collaboratrice | Titre « Bonjour {prénom} », phrase calculée, Jules plus grand (plafond levé) ; les actions passent dans le bloc (3) |
| Absence de ligne d'état | Nouveau composant `EtatDuJour` (affichage seulement, calculé depuis `composerCarte`) |
| Rien | Nouveau `BlocAide` (réutilise `QuestionJules`, liste des actions par vue) |
| `AFaireMaintenant` | Inchangée (position : après le bloc d'aide) |
| `TableauDeBordManager` (tableau en premier) | Replié sous la carte et l'agenda |
| `RappelEntretiens`, `WidgetAgenda`, `Slogan` | Inchangés, descendent d'un cran ; le slogan reste en pied (H13) |
| Visite guidée | Nouveau `VisiteGuidee` (composant client, `localStorage`) |

Fichiers probablement touchés : `src/app/(app)/page.tsx`, `src/components/jules/Jules.tsx`, `src/components/accueil/accueil.module.css`, `src/components/tableau-de-bord/TableauDeBordManager.tsx`, `src/app/(app)/collaborateurs/BarreRecherche.tsx`, `src/app/(app)/assistant/QuestionJules.tsx` (export réutilisable), `src/lib/libelles.ts` (blocs ACCUEIL, FAIRE), `src/lib/accueil-a-jour.ts`, `src/lib/accueil-faire-maintenant.ts` (compteur total seulement). Nouveaux : `EtatDuJour`, `BlocAide`, `VisiteGuidee`, `src/lib/accueil-phrases.ts` (fonction pure qui choisit la phrase).

## 12. Points d'attention (11)

**Accessibilité.** Ordre de focus = ordre visuel : barre, question, actions, première ligne de « À faire maintenant ». Un lien « Aller à l'essentiel » reste en tête. Titre `h1` = « Bonjour {prénom} » ; chaque bloc est une région nommée (`aria-labelledby`) : « Comment puis-je t'aider ? », « À faire maintenant », « Agenda ». L'état du jour est un `role="status"`. L'image de Jules a un texte alternatif court (« Jules te salue ») ou est décorative si la phrase suffit. Aucune information par la couleur seule (icône + mot). Contrastes à revérifier avec la nouvelle palette (sauge sur blanc).

**Tests existants à adapter, sans les affaiblir** : `accueil-collaborateur`, `accueil-a-jour`, `accueil-faire-maintenant`, `accueil-faire-maintenant-roles`, `accueil-rappel-recrutement`, `ecrans-accueil-par-vue`. Les assertions sur les droits (pas de recherche pour un collaborateur, pas de 9-box, pas de nom ni de type d'absence dans la carte, vue active relue côté serveur) restent **telles quelles** ; seuls les textes (« Salut » vers « Bonjour ») et l'ordre changent. À ajouter : une phrase de Jules ne contient jamais « Maladie », « 9-box », « potentiel » ; la visite ne s'affiche pas deux fois ; le nombre d'actions de l'état du jour égale le total des lignes.

**Risque de régression** : élevé sur le manager (le tableau de bord descend et se replie ; les liens de semaine et de périmètre dans l'adresse doivent continuer de marcher) ; moyen sur le focus de la réponse inline ; faible ailleurs. À faire en deux livraisons : accueil collaborateur d'abord (le plus simple), puis RH, puis manager.

**À soumettre à rgpd-securite** : (a) « demandes traitées cette semaine » (voir §7) ; (b) la clé `localStorage` de la visite : elle ne contient qu'un indicateur sans donnée personnelle, mais à confirmer par écrit.

**Estimation** (développement + tests, hors palette) : collaborateur 6 h ; manager 9 h (repli du tableau, tests de semaine) ; RH 6 h ; transverse (visite, phrases, état du jour, accessibilité, captures) 7 h. **Total environ 28 h.** La production de la pose « tout calme » relève de l'équipe.

## Questions pour l'équipe

1. « Lancer une campagne » : l'action existe-t-elle comme bouton sur `/entretiens` ? Sinon, remplacer par « Suivre la campagne ».
2. D-094 dit « Bonjour » ; le code dit « Salut » (connexion et accueil). Confirmer « Bonjour » sur l'accueil et « Salut » sur la connexion.
3. Où est l'aide qui relance la visite ? Aucune page d'aide n'a été repérée : accepter le lien en pied d'accueil ?
