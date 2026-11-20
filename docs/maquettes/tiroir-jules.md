# Tiroir de Jules et accompagnement guidé (D-100)

> ux-ui, 20/11/2026. Sources : `docs/produit/jules-conversation-accompagnement.md` (option B + option 1, périmètre validé), `accueil-copilote.md`, `design-system.md`, palette Sauge & corail (D-094). **Aucune règle métier nouvelle, aucun droit nouveau.** Tutoiement partout. Jetons du design system : action sauge `#4F6B49` (sur fond `#FAF7F0` : environ 5,5:1), focus contour 2 px, cibles 44 px, rayon 16 (panneau), `ombre-flottante`. Les textes de fiches (réponses de Jules) viennent de `fiches.ts` ; seuls les libellés du cadre sont nouveaux.

## 1. Bouton « Jules » et tiroir

**Bouton, dans l'en-tête de toutes les pages** (les 3 rôles, y compris en vue Collaborateur), à droite, avant le menu de vue : avatar de Jules 24 px + mot « Jules » (jamais l'icône seule). Hauteur 44 px, secondaire. `aria-label` « Ouvrir Jules, ton assistant », `aria-expanded`, `aria-controls`. Raccourci clavier : `?` (hors champ de saisie), indiqué dans l'infobulle.

| Format | Bouton | Tiroir |
|---|---|---|
| Bureau 1280 px | Avatar + « Jules » | Panneau latéral droit, **400 px**, pleine hauteur sous l'en-tête. La page reste visible et utilisable à gauche (pas de voile) ; elle se resserre, sans défilement horizontal. |
| Tablette 768 à 1023 px | Avatar + « Jules » | Panneau droit **360 px**, par-dessus la page, voile léger ; clic sur le voile = fermer. |
| Mobile 390 px | Avatar seul 44 x 44 avec texte caché pour lecteur d'écran « Jules » (exception : l'en-tête est étroit ; le menu garde son libellé) | **Plein écran**, retour par la flèche « Fermer » en haut à gauche. Champ de saisie collé en bas, au-dessus du clavier. |

```
+-------------------------------------+
| (J) Jules        [Tout effacer] [X] |  en-tête du tiroir (h 56)
| Ton historique reste sur cet appareil|  mention, 13 px
+-------------------------------------+
| Questions récentes (3)   v           |  repliable
|  [Où créer une offre ?]  (rejouer)   |
+-------------------------------------+
| Toi : Où créer une offre ?           |  fil des messages
| Jules : Va dans Recrutement ...      |  (zone aria-live="polite")
|        [Y aller]  [Pas maintenant]   |
+-------------------------------------+
| Essaie : [Combien de congés ?] ...   |  3 exemples du rôle
| Pose ta question à Jules             |  libellé visible
| [ ........................ ][Demander]|  champ toujours visible
+-------------------------------------+
```

**Comportements.** À l'ouverture, le focus va au champ de saisie. Échap ferme et rend le focus au bouton « Jules ». Focus piégé en tablette et mobile (plein écran) ; en bureau, Tab peut sortir vers la page. Le fil est dans une région nommée « Conversation avec Jules ». « Tout effacer » demande une confirmation dans le tiroir (pas de modale) : « Effacer le fil et les questions récentes de cet appareil ? [Effacer] [Garder] ».

**États.**

| État | Contenu |
|---|---|
| Vide | Petit Jules 96 px (pose « coucou »), « Pose-moi une question, je te montre aussi où cliquer. » puis 3 exemples du rôle (les 3 premières fiches de `fiches.ts`). |
| Chargement | Bulle « Jules cherche... » (pose « réfléchit »), `aria-busy`, bouton « Demander » désactivé. |
| Réponse | Bulle de Jules, lien éventuel, bouton « Y aller » si la fiche a un chemin. |
| Réponse de données ancienne | « Réponse non conservée. [Reposer la question] » (jamais de solde ni de nom conservé). |
| Erreur | Bannière d'information en tête du fil, icône + mot : « Jules n'a pas pu répondre. Ta question n'est pas perdue : réessaie dans un instant. [Réessayer] » |
| Neutre hors rôle | Question reconnue mais non permise à ce rôle, ou non reconnue : réponse neutre identique, sans dire si la fonction existe. Proposition des 3 exemples du rôle. |
| Limite atteinte | Champ désactivé, bannière attention : « Tu poses beaucoup de questions d'un coup. Attends environ une minute, puis réessaie. » Le fil reste lisible. |

## 2. Accueil allégé

Le bloc (3) « Comment puis-je t'aider ? » garde son titre h2 et ses 3 à 4 boutons d'action. **Le champ de question et les puces disparaissent** ; à leur place un seul bouton plein (sauge) de 44 px : **« Pose ta question à Jules »**, qui ouvre le tiroir (focus dans le champ, retour du focus sur ce bouton à la fermeture). Mobile : pleine largeur. Rien d'autre ne change : salutation, état du jour, « À faire maintenant », agenda, cartes. Le lien « Voir toutes mes questions possibles » reste, vers `/assistant` (version plein écran du même composant, repli mobile).

## 3. Accompagnement : « Y aller »

**Principe.** Jules répond, puis propose **[Y aller]**. Le bouton ouvre la bonne page ; sur la cible, un **halo** attire l'oeil et une bulle de Jules dit quoi faire. Si la personne n'a pas ce bouton (droits), rien ne s'affiche et Jules garde son texte (le serveur reste l'autorité).

**Halo.** Contour sauge d'action 3 px + anneau extérieur pulsant (3 pulsations, 3 secondes au total), **toujours accompagné** d'une petite étiquette « Ici » avec flèche, et d'une bulle de Jules (la couleur n'est jamais seule). Contraste halo/fond >= 3:1 (sauge sur fond : environ 5,5:1 ; à mesurer sur surface douce `#F1ECE2` et sur le bouton plein). Avec `prefers-reduced-motion: reduce` : **aucune pulsation**, contour fixe 3 px + étiquette « Ici », maintenu jusqu'au clic ou à Échap. L'élément ciblé reçoit le focus et défile dans la vue (centré). Lecteur d'écran : la bulle est dans une région `role="status"` : « Jules : c'est ce bouton, "Nouvelle offre". Appuie sur Entrée. » Échap ou clic ailleurs : le halo disparaît, le focus reste sur la cible.

**Tiroir et « Y aller » (D-102).** Sur tous les formats, « Y aller » replie le tiroir pour que le bandeau et le halo restent lisibles ; il se rouvre par le bouton Jules et le fil de la session est conservé.

**Cible hors écran.** On fait défiler jusqu'à elle ; si elle est sous une zone repliée ou derrière le menu (mobile, menu replié), le halo vise **d'abord le bouton du menu**, bulle « Ouvre le menu, puis choisis Recrutement », puis passe à l'entrée une fois le menu ouvert. Si la cible n'existe pas sur la page : bulle « Je ne trouve pas ce bouton sur cet écran. Tu n'y as peut-être pas accès. [Fermer] » (M-JUL-33).

**Bandeau « étape 1 sur 2 »** (3 parcours qui traversent plusieurs pages : créer une offre, poser un congé, onboarding). Bandeau fin sous l'en-tête, jamais sur le contenu : « Jules : étape 1 sur 2. Clique sur "Recrutement". [Quitter] ». Il passe à « étape 2 sur 2 » à l'arrivée sur la page suivante. Texte et progression en mots (pas en couleur seule). Les 2 autres chemins (valider, importer) : une seule étape, pas de bandeau.

**Les 5 chemins** (une cible par étape ; absent du DOM = pas de halo).

| # | Chemin | Rôle concerné | Étape 1 | Étape 2 |
|---|---|---|---|---|
| 1 | Créer une offre | RH_ADMIN (manager seulement si autorisé par la matrice) | Menu « Recrutement » | Bouton « Nouvelle offre » |
| 2 | Poser un congé | Tous (vue Collaborateur) | Menu « Absences » | Bouton « Poser un congé » |
| 3 | Valider les demandes | MANAGER, RH_ADMIN | Menu « Demandes à valider » (une étape, halo direct) | |
| 4 | Onboarding | RH_ADMIN, MANAGER | Menu « Recrutement » puis offre concernée | Onglet « Onboarding » |
| 5 | Importer | RH_ADMIN | Menu « Importer » (une étape) | |

Le chemin 4 compte 2 étapes d'écran ; le choix de l'offre reste à la personne (aucune donnée dans l'adresse, seulement un repère de liste fermée).

## 4. Barre latérale redimensionnable

**3 états** (bureau et tablette ; sur mobile le menu reste le tiroir actuel) :

| État | Largeur | Contenu |
|---|---|---|
| Large | 256 px | Icône + libellé |
| Étroite | 72 px | Icône seule ; libellé en infobulle et `aria-label` ; entrée active marquée par barre sauge + fond sauge doux |
| Masquée | 0 px | Seul reste un bouton « Menu » 44 px dans l'en-tête |

**Commande.** Un bouton « Réduire le menu » / « Agrandir le menu » en pied de barre (boutons, **pas seulement une poignée**, pour le clavier et la tablette) fait passer large, étroite, masquée en cycle ; une **poignée** verticale de 8 px (zone de saisie 24 px) permet de tirer à la souris, avec crans sur les 3 largeurs. La poignée est un `role="separator"` focalisable : flèches gauche/droite changent d'état. Tablette : démarrage en étroite. Mémoire : **localStorage du navigateur** (clé d'état, une valeur parmi 3, aucune donnée personnelle) ; sans stockage, état par défaut à chaque visite.

## 5. Libellés et messages (tutoiement)

| Id | Où | Texte |
|---|---|---|
| M-JUL-01 | Bouton d'en-tête | « Jules » |
| M-JUL-02 | `aria-label` du bouton | « Ouvrir Jules, ton assistant » |
| M-JUL-03 | Titre du tiroir | « Jules » |
| M-JUL-04 | Mention de confidentialité | « Ton historique reste sur cet appareil. » |
| M-JUL-05 | Bouton d'effacement | « Tout effacer » |
| M-JUL-06 | Confirmation | « Effacer le fil et les questions récentes de cet appareil ? » ; boutons « Effacer » / « Garder » |
| M-JUL-07 | Après effacement (toast) | « C'est effacé. Il ne reste rien sur cet appareil. » |
| M-JUL-08 | Fermer | « Fermer Jules » |
| M-JUL-09 | Libellé du champ | « Pose ta question à Jules » |
| M-JUL-10 | Bouton d'envoi | « Demander » |
| M-JUL-11 | Titre des exemples | « Essaie par exemple : » |
| M-JUL-12 | État vide | « Pose-moi une question, je te montre aussi où cliquer. » |
| M-JUL-13 | Chargement | « Jules cherche... » |
| M-JUL-14 | Questions récentes | « Questions récentes » ; bouton par ligne « Reposer la question » |
| M-JUL-15 | Réponse de données non conservée | « Réponse non conservée. Pose la question à nouveau pour la voir à jour. » |
| M-JUL-16 | Erreur | « Jules n'a pas pu répondre. Ta question n'est pas perdue : réessaie dans un instant. » ; bouton « Réessayer » |
| M-JUL-17 | Réponse neutre hors rôle ou inconnue | « Je n'ai pas de réponse pour ça. Essaie une de ces questions, ou contacte ta gestionnaire RH. » |
| M-JUL-18 | Limite atteinte | « Tu poses beaucoup de questions d'un coup. Attends environ une minute, puis réessaie. » |
| M-JUL-19 | Bouton d'accueil | « Pose ta question à Jules » |
| M-JUL-20 | Lien accueil | « Voir toutes mes questions possibles » |
| M-JUL-21 | Bouton d'accompagnement | « Y aller » |
| M-JUL-22 | Refus d'accompagnement | « Pas maintenant » |
| M-JUL-23 | Étiquette sur la cible | « Ici » |
| M-JUL-24 | Bandeau | « Jules : étape {n} sur {total}. {consigne} » ; lien « Quitter » |
| M-JUL-25 | Consigne chemin 1 | Étape 1 : « Clique sur "Recrutement". » Étape 2 : « Clique sur "Nouvelle offre". » |
| M-JUL-26 | Consigne chemin 2 | Étape 1 : « Clique sur "Absences". » Étape 2 : « Clique sur "Poser un congé". » |
| M-JUL-27 | Consigne chemin 3 | « Voilà les demandes qui t'attendent. Clique sur "Demandes à valider". » |
| M-JUL-28 | Consigne chemin 4 | Étape 1 : « Ouvre l'offre concernée dans "Recrutement". » Étape 2 : « Clique sur l'onglet "Onboarding". » |
| M-JUL-29 | Consigne chemin 5 | « Clique sur "Importer", puis choisis ton fichier. » |
| M-JUL-30 | Annonce lecteur d'écran | « Jules : c'est cet élément, "{nom}". Appuie sur Entrée. » |
| M-JUL-31 | Menu replié (mobile) | « Ouvre le menu, puis choisis "{entrée}". » |
| M-JUL-32 | Fin de parcours | « C'est là. Je reste dans le coin si tu as besoin. » |
| M-JUL-33 | Cible absente | « Je ne trouve pas ce bouton sur cet écran. Tu n'y as peut-être pas accès. » |
| M-JUL-34 | Barre latérale, boutons | « Réduire le menu » / « Agrandir le menu » / « Masquer le menu » / « Afficher le menu » |
| M-JUL-35 | Poignée (`aria-label`) | « Largeur du menu : utilise les flèches gauche et droite » |

**Interdits (rappel).** Jamais de nom, solde, score, santé ou 9-box dans un message du cadre ; pas de 9-box dans un exemple pour un COLLABORATEUR ; pas d'émoji porteur d'information.

## 6. Questions ouvertes (3)

1. **Raccourci d'ouverture** : `?` peut gêner la saisie dans un champ. Recommandation : `?` hors champ uniquement, plus bouton visible ; pas d'autre raccourci.
2. **Chemin 1 pour un MANAGER** : peut-il créer une offre ? Recommandation : suivre `matrice-droits.md` ; si non, Jules ne propose pas « Y aller » (cible absente, M-JUL-33 jamais montré car la fiche n'est pas proposée).
3. **Mobile : bouton « Jules » avatar seul** (exception au « mot toujours »). Recommandation : accepter, avec `aria-label` et infobulle, car l'en-tête de 390 px ne tient pas un mot de plus.

## 7. Points d'attention pour le développeur

Construire avec les jetons (halo en variable, couleur d'action) ; tester les 3 rôles et 390 px ; absence de cible = aucun halo ; paramètre d'adresse en liste fermée, retiré après usage ; focus rendu au déclencheur ; contrastes du halo à mesurer sur les 3 surfaces.
