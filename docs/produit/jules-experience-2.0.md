# Jules Experience 2.0 — identité, émotion, direction artistique

> Document de direction artistique et de stratégie produit, rédigé le 19/11/2026 pour répondre à D-092. Ce n'est pas un design system et il ne contient pas de code. **Rien ici n'est à mettre en œuvre avant validation explicite de l'équipe** (D-092). Je ne remets en cause aucune décision fonctionnelle validée.
> Échéances de référence : point de suivi du 15/12/2026, envoi et gel le 10/01/2027 à 23 h 59, soutenance le 13/01/2027.

---

## 0. L'essentiel en dix lignes

1. L'identité que vous avez imaginée existe sur le papier : la charte du 17/11 (Jules sur chaque écran, tutoiement, humour léger, un Jules par poses, des états « Jules accompagne chaque moment »). Elle n'existe presque plus à l'écran.
2. Le recul est en partie **voulu** (vous avez demandé « Jules jamais décoratif », « moins d'écrans », « sobre, crédible ») et en partie **un glissement** : ce que vous aviez expressément gardé (accueil, cartes, confirmations, onboarding, tutoiement partout) n'a pas été construit ou pas terminé, alors que ce que vous aviez retiré (barre latérale) l'a été à la lettre.
3. La palette n'est pas la cause principale du « ressemble à un SIRH fonctionnel ». La cause principale est la **composition** : cartes blanches identiques, boutons contour identiques, icône « info » identique, Jules réduit à un bandeau, aucune phrase de Jules qui raconte la journée de la personne.
4. Le terracotta ne doit pas disparaître : c'est la couleur du pull de Jules. Il devient **la couleur de Jules** (accents, émotion), et un vert sauge devient **la couleur du travail** (actions, navigation). Recommandation détaillée en section C.
5. Ce qui peut vraiment différencier Jules : un assistant **qui montre son travail** (copilote sans IA, déterministe, vérifiable) et dont la personnalité est constante. Le reste (Kanban, 9-box, absences, import) ne différencie pas.
6. Avant la soutenance : tout le niveau 1 (≈ 12 h), les accueils par rôle et les moments de Jules (≈ 20 h), puis la palette en dernier, derrière un point de décision (≈ 8 h). Pas de personnalisation de Jules, pas de stories, pas de refonte des écrans de travail.

---

## Ce que j'ai relu

### Sources et constats, sans complaisance

| Source | Ce que j'y ai trouvé | Constat |
|---|---|---|
| `docs/charte-graphique.md` (17/11, mise à jour D-087) | Positionnement « pas l'esthétique logiciel RH d'entreprise grise et dense » ; Jules « présent sur chaque écran » ; 5 composants mascotte ; ton « humour léger » ; inspirations Notion, Instagram, TikTok, Google Agenda | La charte est ambitieuse et cohérente. Elle a été **amendée dès le 19/11** par le design system qui « prévaut » : la partie émotionnelle (Jules partout, humour) a été remplacée par des règles de sobriété |
| `docs/maquettes/charte-jules/` (14 PNG ouverts : 00, 01, 02, 10, 12 en détail) | La planche d'identité, la connexion avec Jules en arche et sa bulle, l'accueil manager (bandeau, histoires, « Jules te rappelle », agenda coloré), les 4 états avec Jules en grand, les 6 poses | C'est **l'intention initiale** : un accueil dense en vie, des histoires en rang, un fil de rappels où Jules parle à la première personne. Rien de cela n'est livré sous cette forme |
| `public/jules/` (8 images) | coucou, presente, officiel, ordi, reflechit, bravo, tete-joie, tete-oups. Une seule tenue (pull terracotta, pantalon beige), même modèle de rendu 3D | Mascotte réussie et reconnaissable. **Il manque** deux poses prévues par la charte (« bonnes vacances », « tout est calme ») et toute pose de fête, d'accueil d'un nouvel arrivant ou de rassurance |
| `plan-refonte-jules.md`, `messages-tutoiement.md` | Plan validé (D-042) : tutoiement partout ; histoires et fil de rappels retenus mais limités ; lot de messages au tutoiement toujours **« Proposé »** dans son en-tête | Le lot de tutoiement n'a, à ma lecture, jamais reçu de validation textuelle datée. Résultat visible : voir plus bas |
| `journal-prompts.md` (entrées 01, 10, 11, 20, 22, 25 relues ; **les entrées vont jusqu'au 18/11, le prompt de la passe graphique D-087 n'y figure pas**) | Prompt du 18/11 (entrée 10) : « l'expérience doit ressembler à celle des réseaux sociaux et des applis perso du quotidien, pas à un logiciel RH classique ». Prompt de recadrage (entrée 20) : « je ne veux pas que Jules devienne un élément décoratif », « Gmail, Google Agenda, Canva, Notion, Slack, LinkedIn, Linear », « −20 à −30 % d'écrans » | **L'équipe a changé de référence en 24 heures** : des réseaux sociaux (Instagram, TikTok) vers les SaaS sobres (Linear, Slack, Gmail). C'est le tournant, et il est signé de l'équipe |
| `decisions.md` D-041 à D-092 | Voir la chronologie ci-dessous | Les décisions de sobriété (D-079, D-080, D-083, D-084, D-087) pèsent plus lourd que celles d'identité (D-041, D-042) |
| `docs/produit/` (audit-ux-global, revue-recette-utilisateur, quick-wins-et-innovation, assistant-copilote-v2, a-faire-maintenant, jules-copilote-20-fiches) | L'audit UX classe la bulle de Jules en barre latérale comme « haute gravité » et décide son « retrait total » ; la revue de recette juge le nom, le terracotta et la mascotte comme « le meilleur actif » mais recommande **« Refuser » toute refonte d'identité** avant le 13/01 | L'agent product-owner a défendu l'identité en paroles et l'a gelée dans les actes. Son raisonnement (« changer de couleur ne comblerait rien ») est juste sur la couleur, faux sur le reste : il n'a pas proposé de **renforcer** l'identité à périmètre constant |
| `docs/maquettes/design-system.md` | Constat E14 « Jules très présent dans les zones de travail : encombrement », E15 « ton grand public sur écrans denses : sobriété ». Hero 168 à 112 px, pas de Jules dans les tableaux, formulaires, Kanban, entretiens | Cadrage de sobriété cohérent pour les **zones de travail**. Il a été appliqué par extension à **tout** l'écran, accueil compris |
| Captures `docs/recette/preuves/` (une trentaine ouvertes) | Voir section H | L'application est propre, accessible, cohérente, et **neutre** |
| `src/app/theme.css`, `src/components/jules/`, `src/components/accueil/` | Un seul fichier de thème (variables), 5 composants Jules, un composant `Slogan` qui n'affiche le slogan en carte **qu'une fois par appareil** puis le réduit à une ligne grise | Bonne nouvelle : l'identité est **déplaçable** (variables centralisées). Mauvaise : l'accueil n'a aucun composant de « moment » (progression, célébration, phrase du jour) |

### Ce que les captures disent en un coup d'œil

- Connexion (`passe-graphique-connexion-1280.png`) : **l'écran le plus fidèle à l'intention** (arche, bulle, slogan, panneau terracotta). Seule faute visible : « Mot de passe oublié ? **Contactez** le service RH », en vouvoiement.
- Accueils (`nba-collab-1280`, `nba-manager-1280`, `nba-rh-1280`) : un bandeau poudré avec Jules à droite, puis une carte blanche « À faire maintenant » dont chaque ligne a la même icône ronde, le même bouton contour. Trois rôles, **trois fois la même page**.
- Accueil RH quand tout est à jour (`palier2-accueil-rh-1280`) : un titre « Bonjour » sans prénom, une carte « Tout est à jour » avec une tête de Jules, et, dessous, des éléments bruts non stylés (« Champ libre », une zone de texte, « edit »). Je pense à un reste de test, mais il est dans une capture de recette : à vérifier qu'il a disparu.
- Module Entretiens collaborateur (`module-c-collab-mes-bureau-1280`) : tableau nu, listes déroulantes natives, « **Votre** entretien est prêt à lire » (vouvoiement), deux objectifs identiques, un badge d'avertissement pour un simple statut « Soumis ».
- Kanban (`passe-graphique-kanban-1280`) : colonnes tronquées à 1280 px (« Aucune candi… »), un bouton « Déplacer » contour sur chaque carte, aucune présence humaine (pas d'initiales).

---

## Chronologie honnête de la dilution

Légende : **V** = choix délibéré de l'équipe ; **A** = glissement imputable aux agents (orchestrateur, product-owner, ux-ui, développeurs) ; **C** = contrainte (RGPD, délai) acceptée.

| Date | Événement et preuve | Effet sur l'identité | Nature |
|---|---|---|---|
| 17/11 | Charte « jules. » validée : « Jules présent sur chaque écran », réseaux sociaux, humour léger (`charte-graphique.md` §1, §5.2, §6) ; slogan d'origine « Jules s'occupe de l'admin. Toi, des humains. » (`00-identite.png`) | Point haut de l'intention | V |
| 18/11 | D-041 / D-042 : plan validé. **Mais** « aucun état mémorisé par personne » (RJ-01), histoires limitées aux alertes déjà spécifiées, « Plus tard » sans mémoire, pas de nom de candidat dans les histoires | Les mécaniques « vivantes » (nouveau, vu, progression, histoires) sont amputées dès le départ | C |
| 18/11 | D-043 : l'équipe veut l'IA avant le 10/01 ; puis entrée 20 : « pas d'IA, pas un ChatGPT » pour « Poser une question à Jules » | Le périmètre de Jules change de nature : de personnage à fonctions | V |
| 18/11 | **Entrée 20, recadrage produit** : « Jules jamais décoratif », « pas dans la barre latérale, les menus, les zones de travail », références Gmail, Slack, Linear, objectif −20 à −30 % d'écrans, notation sur 50 | **Le tournant.** Les références passent du social au SaaS sobre | V |
| 18/11 | Audit UX : `JulesSidebarTip` classé haute gravité, retrait total ; `audit-ux-global.md` §6 liste les emplacements voulus pour Jules : accueil, cartes, écrans vides, confirmations, **onboarding** | La barre latérale est retirée. **L'onboarding n'a jamais été construit** : aucune occurrence de visite guidée ou de « première connexion » dans `src/` | A |
| 18/11 | D-079 « changement de phase » : « stop expériences complexes, idées non demandées », priorité « fonctionnalités démontrables > expérience utilisateur ». Le slogan devient une carte vue une fois, puis une ligne grise (`Slogan.tsx`) | L'identité devient une idée « à ranger en roadmap » | V (puis A pour le slogan : sa disparition après la première visite n'était pas demandée) |
| 18/11 | D-080(4) : « Jules : ni barre latérale ni décoratif » ; module C : « pas de maquette dédiée » (D-084) | **Le module C n'a eu aucun passage ux-ui** : c'est l'écran le plus froid du produit | V pour le principe, A pour l'absence totale de relecture de ton |
| 19/11 | D-083 : « Hors cadre : charte graphique, couleurs, branding, Jules » ; D-084 : « charte graphique globale reportée » | L'identité est mise hors périmètre pendant plusieurs jours de production | V |
| 19/11 | **D-087, passe graphique « moderne, sobre, crédible »** (texte de la décision : « à la demande de l'équipe ») : boutons à 10 px au lieu de pilule, titres à 32 px, Hero 168 à 112 px, Jules « interdit dans les zones de travail », « grammaire Linear / Attio » (`design-system.md`) | Le produit devient propre et crédible. Il perd son accent « applis perso » | V (mais le prompt n'est pas dans le journal : je ne peux pas citer vos mots) |
| 19/11 | Revue de recette (product-owner) : « Refuser » la refonte d'identité (couleur, nom, police, mascotte) ; quick-wins : « J'abandonnerais toute refonte » | Verrouillage de l'identité à la lettre de D-079 | A (conseil d'un agent, avalisé par D-090 : « refonte graphique complète » reportée) |
| 19/11 | D-091 : le fil « Jules te rappelle » est **fusionné** dans la carte « À faire maintenant » ; accueil collaborateur « jugé trop vide » (D-086) mais enrichi uniquement de données utiles | La voix de Jules (bulles à la première personne) est remplacée par une liste neutre (« 12 demandes d'absence attendent ta décision ») | V pour la fusion, A pour la perte du ton : la fusion ne disait pas « sans la voix de Jules » |
| 19/11 | Tutoiement : D-042 « partout » ; état actuel : 49 occurrences de vouvoiement dans `src/lib/libelles.ts` (certaines sont légitimes, par exemple vers des candidats externes, à trier), connexion et module C en vouvoiement dans les captures | Le tutoiement, premier marqueur d'identité, est inégal | A |
| 19/11 | D-092 : arrêt des développements fonctionnels, lancement de Jules Experience 2.0 | Retour à l'intention | V |

### Bilan

- **Choix délibérés de l'équipe** : abandon du ton réseaux sociaux, « Jules jamais décoratif », sobriété et crédibilité, report de la charte, priorité aux fonctionnalités. Ce sont des choix défendables, mais **vous avez demandé simultanément deux choses incompatibles** si on les applique à la lettre : « pas l'esthétique logiciel RH sérieux » (17/11) et « sobre, crédible, sans copier Lucca » (19/11).
- **Glissements des agents** : (1) avoir appliqué « Jules jamais décoratif » comme « Jules le moins possible » ; (2) ne pas avoir construit les emplacements que vous aviez **confirmés** (onboarding, confirmations, accueil), alors que le retrait de la barre latérale, lui, a été fait ; (3) avoir laissé le tutoiement incomplet ; (4) avoir traité l'identité comme un risque à écarter plutôt que comme un critère de qualité (la note sur 50 de l'entrée 20 comprenait « Cohérence avec Jules », mais jamais « Personnalité »).
- **Ma part** : en tant qu'agent de conception, j'avais écrit le plan de refonte avec 27 garde-fous et 18 questions. Il protège très bien (RGPD, accessibilité) et n'a **aucun critère d'émotion** : rien ne dit à quoi on reconnaît qu'un écran est « chaleureux ». Ce document en est la correction.

---

## A. Qui est Jules

### Ce que Jules est

Un **collègue numérique** qui a regardé votre journée avant vous et vous la résume. Il est copilote (il prépare, vous décidez), guide (il explique où aller et pourquoi), facilitateur (il fait disparaître la saisie inutile), et de confiance (il dit ce qu'il sait, ce qu'il ne sait pas, et ce qu'il ne fera jamais).

Ce qu'il n'est pas : un ERP, un portail administratif, une base de données avec un visage, un chatbot générique, un logiciel froid. Test simple : si on remplace Jules par « Système » dans une phrase et que la phrase marche toujours, la phrase n'est pas de Jules.

### Cinq traits

| Trait | Se voit dans | Contre-exemple |
|---|---|---|
| **Attentif** | Il a déjà lu : « Léa, ta demande du 4 au 5 janvier est refusée. Adrien t'explique pourquoi. » | « Notification : statut modifié. » |
| **Honnête** | Il dit ce qu'il ne fait pas : « Je ne note jamais, c'est toi qui décides. » | Faire croire à une intelligence qu'il n'a pas |
| **Calme** | Il rassure sans dramatiser : « Pas de panique, rien n'a été perdu. » | Point d'exclamation sur une erreur |
| **Léger** | Un sourire par écran au plus, jamais sur un sujet sensible | Blague sur une absence, un refus, une note |
| **Utile** | Chaque phrase ouvre un geste (un bouton, un lien) ou ferme un doute | Phrase d'ambiance sans suite |

### Sa voix

- **Tutoiement** partout, y compris en erreur. Seules exceptions : les messages destinés à des personnes extérieures (candidats), qui restent au vouvoiement.
- **Première personne** quand il agit (« j'ai préparé », « je te préviens »), **impersonnel** quand il informe d'une règle (« Le solde est mis à jour à la validation »).
- **Humour : permis, rare, doux.** Autorisé sur : une réussite, un écran vide, une attente, une salutation. **Interdit sur** : erreur, refus, accès refusé, maladie, entretien, note, potentiel, salaire, données d'une personne nommée, import rejeté.
- **Jamais** : « Veuillez », « Merci de bien vouloir », « Erreur 403 », « Traitement effectué avec succès », un point d'exclamation sur une mauvaise nouvelle, une majuscule d'urgence, une culpabilisation (« Tu n'as toujours pas… »).
- **Toujours** : ce qui s'est passé, pourquoi, quoi faire (règle de la charte §6), et le motif de la présence de Jules (« je te le montre parce que… »).
- **Ce qu'il ne prononce jamais** (RJ-06, à maintenir) : un motif d'absence, un salaire, une note, un potentiel, un pourcentage de candidat.

### Son rapport à l'utilisateur

Jules **propose**, la personne **décide**. Il ne parle pas à la place de l'humain, ne décide rien, ne devine pas, ne conserve rien d'autre que ce qui est déjà en base. Il est **présent mais pas bavard** : une phrase, un geste, et il s'efface.

---

## B. Les émotions recherchées, traduites en choix concrets

| Émotion | Choix d'interface concrets | Ce que ça interdit |
|---|---|---|
| **Rassurant** | Chaque écran dit où l'on est et ce qui reste à faire (« 2 sur 5 »). Toute action irréversible dit ce qu'elle change et laisse un retour (« Tu peux annuler jusqu'à lundi » seulement si la règle existe). Erreurs en trois temps (quoi, pourquoi, que faire). Jules en pose calme sur les erreurs, pas en pose « gênée » grimaçante quand l'enjeu est grave | Le mot « erreur » seul ; les écrans qui s'arrêtent sans suite |
| **Chaleureux** | Salutation avec prénom en premier élément visible de l'accueil. Une phrase de Jules qui contient un fait de la journée. Surfaces crème et beige plutôt que blanc pur et gris. Un coin arrondi généreux sur les cartes de Jules | Le « Bonjour » sans prénom ; le fond blanc partout |
| **Humain** | Initiales colorées pour chaque personne (jamais un sigle d'identifiant en tête de ligne), phrases à la première personne, vocabulaire du métier (« demande d'absence », « entretien »), jamais « enregistrement » ou « objet » | Les identifiants comme premier repère ; « Soumis » comme seul message |
| **Souriant** | Un moment de plaisir par parcours, pas par écran : fin de saisie, fin de campagne, accueil d'une personne qui arrive. Le sourire est dans le texte avant d'être dans l'image | Confettis, sons, animations longues |
| **Moderne** | Raccourcis clavier (déjà « / » et Ctrl+K), transitions de 150 ms, panneaux latéraux plutôt que pages, pas de rechargement visible, états de chargement qui disent ce qui se passe | Rechargement plein écran (la bulle de changement de vue en a souffert) |
| **Intelligent** | Jules **explique son calcul** (« 5 jours ouvrés : 2 jours fériés exclus ») ; il hiérarchise (le premier élément de « À faire maintenant » est plus grand que les autres) ; il sait dire « je ne sais pas » | Les listes à plat sans ordre ; l'intelligence affichée sans preuve |
| **Positif** | Les écrans vides sont des **bonnes nouvelles** (« Rien à valider. Profites-en. »), pas des absences. Les compteurs à zéro ne s'affichent pas dans la navigation (aujourd'hui « Imports (0) ») | « Aucun résultat » sec ; zéro affiché comme une dette |
| **Professionnel** | Jamais de Jules dans les zones de travail denses ni sur les données sensibles ; textes exacts du CDC pour les statuts ; accessibilité tenue ; dates et nombres au format français | Ton de copain sur un sujet grave |
| **Premium sans être élitiste** | Espaces généreux, une seule couleur d'action, une typographie qui a du caractère en titres, des détails soignés (alignements, états de focus, icônes d'un même trait) ; **pas** de dorures ni de noir | Les effets (ombres lourdes, dégradés) ; le jargon « solution », « workflow » |

### Ce qu'on ne veut pas, traduit

| Ambiance à fuir | Signe concret à chasser |
|---|---|
| ERP, administratif | Une page = un tableau + des filtres sans phrase d'introduction ; des identifiants en première colonne ; des boutons « Enregistrer » sans suite |
| Banque, corporate froide | Bleu institutionnel, gris dominant, « Veuillez », fond blanc total, aucun visage |
| Succession de tableaux et formulaires | Trois écrans de suite sans respiration : prévoir une phrase de Jules, un état de progression ou un temps mort entre deux |
| Interface grise et impersonnelle | Icône « info » ronde identique pour tout, boutons contour tous identiques, aucune hiérarchie de couleur |

---

## C. Palette émotionnelle

### Ce qui est déjà proche de votre direction

Votre liste : bleu pétrole doux ou vert sauge, blanc cassé, crème, gris chaud, beige très léger ; accents corail doux, abricot, pêche, jaune chaud. La palette actuelle (`theme.css`) contient déjà : papier `#FBF6F2` (≈ blanc cassé / crème), gris chauds (`#6B5A50`, `#E2D7D0`, `#F3EEEA`), pêche `#FFD9C2`, poudre `#F6DDD3` (corail très doux) et un brun chaud en place du noir. **Environ 60 % de votre direction est déjà là.**

### Ce qui change

| Élément | Aujourd'hui | Votre direction |
|---|---|---|
| Couleur d'action (boutons, liens, focus, actif) | **Terracotta** `#B5472A`, seule couleur saturée | Un bleu pétrole doux ou un vert sauge |
| Rôle du terracotta | Marque **et** action **et** surtitres **et** liens | Un accent corail, plutôt doux |
| Accents chauds | Pêche (rare), pas d'abricot ni de jaune | Corail, abricot, pêche, jaune chaud |
| Verts et bleus | Verts et bleus seulement dans les statuts (succès, information) | Une couleur de fond de marque froide-douce |

### Mon avis net sur le terracotta

**Il ne doit pas disparaître, il doit changer de rôle.** Trois raisons :
1. C'est la couleur du **pull de Jules**, et la charte interdit de recolorer la mascotte (§5.2). Un pull terracotta sur une interface sauge ou pétrole **ressort** (couleurs complémentaires), alors qu'aujourd'hui il se fond dans le fond poudre et dans les boutons.
2. L'audit UX (U8) relevait déjà que le terracotta d'action et le rouge d'erreur `#8A1F12` sont de la même famille. Si l'action devient sauge, **ce défaut disparaît**.
3. Une règle simple en découle : **le corail est la couleur de Jules et de l'émotion** (point du logo, bandeau, célébrations, « nouveau »), **le sauge est la couleur du travail** (boutons, liens, focus, navigation active).

Un honnête bémol : le terracotta entier `#B5472A` est un corail **foncé**. Pour un corail « doux », il faut ajouter une teinte plus claire en aplat (ci-dessous), car on ne peut pas écrire du texte sur un corail doux.

### Trois directions complètes

Les contrastes sont **calculés à la main avec la formule WCAG 2.1** (luminance relative), sans outil automatique : ordre de grandeur fiable à ±0,1. **À revérifier par testeur-qa avec un outil** avant toute mise en œuvre. Seuils : 4,5:1 texte, 3:1 éléments d'interface.

**Direction 1 — « Sauge & corail » (recommandée)**

| Rôle | Valeur | Usage |
|---|---|---|
| Fond de page | `#FAF7F0` (crème) | Fond d'application |
| Surface | `#FFFFFF` | Cartes de travail, champs |
| Surface douce | `#F1ECE2` (beige très léger) | Colonnes, zones de dépôt, survol |
| Texte principal | `#2A2622` (encre chaude) | Texte et titres |
| Texte secondaire | `#62594F` (gris chaud) | Légendes, métadonnées |
| **Action** | `#4A6B5A` (sauge profond) | Boutons, liens, focus, actif |
| Sauge doux | `#E3ECE4` | Navigation active, bandeaux d'information de marque |
| Texte sur sauge doux | `#3E5C4C` | Titres de bandeau |
| **Corail de Jules** | `#B5472A` (terracotta conservé) | Point du logo, surtitres, « nouveau », texte d'accent |
| Corail doux | `#F4A58A` | **Aplats seulement** (arche de Jules, barre de progression) |
| Pêche / abricot | `#FFE2C8` / `#F6C453` (jaune chaud) | Aplats : célébration, accent ponctuel |
| Statuts | Inchangés (succès, attention, erreur, IA, information, inactif) | Toujours avec mot et icône |

| Couple | Contraste | Verdict |
|---|---|---|
| Encre `#2A2622` sur crème | 14,0:1 | Réussi |
| Encre sur blanc | 15,0:1 | Réussi |
| Gris chaud `#62594F` sur crème | 6,4:1 | Réussi |
| Blanc sur sauge profond `#4A6B5A` (bouton) | 5,9:1 | Réussi |
| Sauge profond sur crème (lien, focus) | 5,5:1 | Réussi (le focus exige 3:1) |
| Encre sur sauge doux `#E3ECE4` | 12,4:1 | Réussi |
| Sauge profond sur sauge doux | 4,9:1 | Réussi de peu : préférer `#3E5C4C` (6,1:1) pour du texte |
| Terracotta `#B5472A` sur crème (texte) | 5,0:1 | Réussi ; blanc sur terracotta 5,4:1 |
| Encre sur corail doux `#F4A58A` | 7,6:1 | Réussi ; **jamais** de texte corail doux sur crème (contraste faible) |
| Encre sur pêche `#FFE2C8` / jaune `#F6C453` | 9,9:1 / 9,3:1 | Réussi |

Point de vigilance honnête : le **vert sauge de marque côtoie le vert des statuts « Succès »** (`#DDF3E6` / `#145C38`). Atténuation : le sauge de marque est plus gris et plus sombre ; le statut garde toujours son **mot et son icône**, comme exigé aujourd'hui. À valider visuellement avant de s'engager.

**Direction 2 — « Pétrole & abricot »**

| Rôle | Valeur |
|---|---|
| Fond, surface, texte | Identiques à la direction 1 |
| Action | `#2F6B73` (bleu pétrole doux) |
| Pétrole doux | `#DCEBEC` |
| Accent | Abricot `#E8894A`, pêche `#FFE2C8`, jaune `#F6C453` ; terracotta conservé pour Jules |

Contrastes : blanc sur `#2F6B73` 6,1:1 ; `#2F6B73` sur crème 5,6:1 ; `#2F6B73` sur `#DCEBEC` 4,9:1 (limite) ; encre sur abricot `#E8894A` 5,8:1 ; **blanc sur abricot 2,6:1 : interdit**, l'abricot n'est jamais un fond de bouton à texte blanc.
Plus **premium** et plus contrasté qu'une sauge ; le pull de Jules y ressort encore mieux. Mais un pétrole reste dans le voisinage des bleus des logiciels RH (de mémoire : Lucca, Personio), et il entre en collision avec le **bleu des statuts « Information »** (`#E3EEF8` / `#1B4668`).

**Direction 3 — « Terracotta adouci » (évolution minimale)**

On garde le bouton terracotta `#B5472A` (blanc dessus 5,4:1), on ajoute le sauge doux `#E3ECE4` pour la navigation active et les bandeaux, le jaune chaud et l'abricot en accents. Contrastes identiques à ceux de la direction 1 pour les mêmes couples.
Coût minimal. Mais le produit reste « brique », le rapprochement terracotta / rouge d'erreur subsiste, et la sensation d'un seul ton ne change pas. À retenir si le temps manque.

### Recommandation

**Direction 1.** Argument : c'est celle qui sert le plus Jules (le corail devient son territoire), qui règle un défaut d'accessibilité déjà identifié (U8), qui s'éloigne le plus de l'univers bleu des logiciels RH, et qui exprime « rassurant, chaleureux » avant « premium ». Le « premium » viendra de l'espace et des détails, pas de la couleur.

### Ce que coûterait la bascule

Le thème est un **fichier unique de variables** (`theme.css`), donc le changement de valeurs est rapide. Ordre de grandeur : **2 à 4 h** pour modifier les variables et les rôles (action contre accent), **4 à 6 h** pour revérifier contrastes et captures à 3 largeurs (390, 768, 1280) sur une vingtaine d'écrans, y compris PDF et fenêtres. **Total : 6 à 10 h, soit une journée.** Risques : les arches de Jules (poudre) doivent rester poudre ; les statuts ne doivent pas bouger ; une migration à moitié faite est **pire** que les deux états. Réversibilité : un seul commit.

---

## D. Inspirations : l'ADN, pas la copie

Mes lectures de ces produits viennent de ma connaissance générale (arrêtée à juin 2026), pas d'une analyse faite pour ce projet : à prendre comme hypothèses de travail.

| Produit | Pourquoi il est mémorable | Ce que Jules en retient | Ce qu'il ne reprend surtout pas |
|---|---|---|---|
| **Notion** | Une page blanche qui invite plutôt qu'un formulaire qui exige ; calme visuel ; un peu d'humour dans les textes vides | Les écrans vides comme invitation ; la sobriété des surfaces | La liberté totale (la page blanche) : en RH, la structure rassure |
| **Linear** | La **vitesse perçue** et le clavier ; une décision de design à chaque détail ; le refus de tout ce qui est inutile | « / » et Ctrl+K déjà en place ; transitions courtes ; la précision des statuts | Le froid, le sombre par défaut, la densité pour experts : un manager n'est pas un développeur |
| **Attio** | Des données traitées comme un tableur **agréable** : colonnes intelligentes, filtres lisibles | Les listes filtrables lisibles (collaborateurs, candidats) | L'esprit CRM, l'anonymat des lignes |
| **Factorial** | Un « tout-en-un » accessible aux PME, chaleureux dans ses illustrations et son ton | L'approche douce de l'onboarding et des états vides | La course à la largeur fonctionnelle, que Jules ne gagnera pas ; les illustrations sans personnage |
| **Duolingo** | Un **personnage constant** qui a une voix ; les micro-célébrations liées à un vrai progrès ; un ton immédiatement reconnaissable | Un Jules identique d'un écran à l'autre ; célébrer un **vrai** accomplissement (« Tu as signé ton entretien ») ; un ton constant | La culpabilisation, les séries, la gamification d'obligations RH, tout ce qui est enfantin ou insistant |
| **Lucca** | Sérieux, fiabilité, ancrage français, adoption large | La rigueur des règles françaises (jours ouvrés, fériés), la lisibilité | Le bleu institutionnel ; la neutralité qui efface la marque |
| **Personio** | Clarté du parcours, équilibre entre sobriété et modernité pour les PME européennes | La clarté de la hiérarchie des écrans | L'identité interchangeable : un logo qu'on pourrait remplacer sans que personne le remarque |

**Synthèse** : le seul produit de cette liste qui répond à la question « *pourquoi je me souviens de lui ?* » par un **personnage** est Duolingo. Jules a ce potentiel, et aucun SIRH que je connais ne le revendique. C'est l'angle le plus rare ; à manier sans enfantiser.

---

## E. Présence de Jules

### Principe

**Discrètement partout plutôt qu'absent. Jamais envahissant. Jamais dans les zones de travail denses** (tableaux, Kanban, formulaires d'entretien, 9-box, détail d'une incohérence, fiches sensibles, PDF). Jules vit **aux seuils** : entrée, transition, fin, vide, erreur. Dans les zones de travail, sa présence passe par le **texte** (une phrase, un libellé) et non par l'image.

Fréquence : une apparition par écran **au plus** ; une apparition en **image** par parcours au plus (l'image est la ponctuation, la phrase est le discours).

### Tableau « moment / ce que Jules dit ou fait »

Les phrases sont des **propositions de ton**, pas des textes validés. Les noms sont fictifs.

| Moment | Ce que Jules dit ou fait | Ton | Où à l'écran | Fréquence |
|---|---|---|---|---|
| **Connexion** | Arche + bulle : « Salut ! Moi c'est Jules. On se connecte ? » Déjà en place | Accueillant | Panneau gauche | À chaque connexion |
| **Première visite** | 3 cartes courtes, une à la fois : « Voici ce que je fais pour toi », « Voici où tu trouves quoi », « Pose-moi une question quand tu veux » | Guide, simple | Panneau latéral ou carte centrée, passable | Une seule fois, mémoire dans le navigateur (aucune donnée en base) |
| **Accueil** | Une phrase qui contient un fait du jour : « Salut Camille ! Il te reste 18 jours de congés payés. Rien d'urgent aujourd'hui. » | Chaleureux, factuel | Bandeau d'accueil, avant tout le reste | À chaque visite |
| **État vide** | Pose « tout est calme » : « Rien à valider. Je te préviens dès qu'une demande arrive. » | Léger, positif | Carte ou zone vide | À chaque état vide, en petit dans une carte, en grand sur une page entière |
| **Succès** | Pose bravo + une phrase qui dit **ce qui a changé** : « Envoyé. Adrien reçoit ta demande, ton solde ne bouge qu'à sa validation. » | Soulagé, concret | Notification flottante (et résultat visible dans la page) | Chaque action importante ; pas sur les micro-actions |
| **Erreur** | Tête gênée **seulement** pour une erreur sans enjeu (page introuvable, accès refusé). Texte en trois temps. Pas d'humour. Pas de pose gênée sur un import rejeté ou une donnée de personne | Calme, sérieux | Écran ou bannière | Chaque erreur |
| **Attente** | Pose « je réfléchis » : « Je rassemble les congés de l'équipe… » | Patient | Zone de contenu, pas plein écran | Seulement si l'attente dépasse environ 1 seconde |
| **Confirmation** (avant une action irréversible) | Phrase simple de Jules dans la fenêtre : « Tu vas refuser la demande de Marc. Il verra ton motif. » Pas d'image | Neutre, clair | Fenêtre de confirmation | À chaque confirmation, sans Jules en image |
| **Onboarding** (nouvel arrivant) | À la **prise de poste** de la personne : « Bienvenue, Inès. J'ai préparé ta première semaine. » Dépend de la spécification onboarding du module B | Accueillant | Page d'accueil de la personne, jour J | Une fois |
| **Validation d'une absence** (manager) | Après « Valider » : « C'est fait. Léa est prévenue. Il te reste 11 demandes. » Pose bravo à la dernière demande de la liste : « Tout est traité. Bonne journée. » | Efficace, bref | Notification, puis carte vide | À chaque décision (texte) ; image seulement à la dernière |
| **Fin de campagne d'entretiens** (RH) | Quand tout est signé : « La campagne 2027 est terminée : 100 % des entretiens sont signés. Beau travail. » (calculé sur les données) | Fier, sobre | Accueil RH, carte de campagne | Une fois, à la clôture |
| **Recrutement** (RH / manager) | Nouvelle candidature : « Une candidature vient d'arriver pour Chargé(e) de paie. » **Sans nom ni score, sans pourcentage** | Informatif | Carte « À faire maintenant » | À chaque nouveauté ; jamais dans le Kanban |
| **Premier entretien** (manager et collaborateur) | Avant : « Ton premier entretien annuel est prêt. Prends 5 minutes pour lire la fiche. » Après signature : « Signé. Tu retrouves le PDF dans ton historique. » **Jamais** pendant la saisie des notes | Soutenant | Carte avant, notification après | Une fois par entretien |

### La mascotte : ce qui existe et ce qui manque

- **Existe (8 images)** : coucou, presente, officiel, ordi, reflechit, bravo, tete-joie, tete-oups. Qualité cohérente, même rendu, même tenue, détourées.
- **Constat de code** : la pose « bravo » n'est appelée explicitement que par le rapport d'import ; les autres succès passent par un composant générique à vérifier. Plusieurs poses (presente, officiel) ne servent plus que dans le catalogue de développement depuis le retrait de la barre latérale.
- **Manque** (par ordre d'utilité) : (1) **« tout est calme »** (assis, tasse de thé), prévue par la charte et jamais livrée : c'est la pose de l'état vide positif, la plus utile ; (2) **« bonnes vacances »**, prévue et jamais livrée ; (3) **une pose de fête** (fin de campagne) ; (4) **une pose d'accueil** (un panneau « bienvenue ») ; (5) **une pose rassurante** (main sur le cœur, sourire doux) pour les erreurs à enjeu, pour ne plus employer la tête gênée là où elle est maladroite.
- Les images sortent d'un modèle Canva commun (`12-mascotte-poses.png`) : **la production de poses relève de l'équipe, pas du développeur**. Une pose = quelques minutes ; trois poses suffisent.

---

## F. Les accueils : un par rôle

### Principes communs

1. **Premier regard** : le prénom, une phrase de Jules qui contient un fait, et **un** geste principal. Rien d'autre au-dessus.
2. **Hiérarchie dans « À faire maintenant »** : le premier élément est plus grand et son bouton est plein ; les suivants sont plus petits et en contour. L'icône « info » ronde disparaît au profit d'une icône par type de tâche.
3. **Progression** : une phrase et une barre qui disent où l'on en est, **calculées sur des données existantes** (par exemple « 5 entretiens signés sur 9 »), jamais sur un état mémorisé par personne (RJ-01, D-042).
4. **Tout est fait** : c'est un **moment**, pas un vide. Une pose, une phrase, et un conseil du jour (D-086 H).
5. **Recherche** : D-083 la voulait en premier. Je recommande de la **ramener à une barre fine au sommet de l'écran** (sans titre « Rechercher » ni lien séparé), pour que la salutation reste le premier élément lu. À soumettre à l'équipe (question 2).

### Accueil COLLABORATEUR

```
+----------------------------------------------------------+
| [barre de recherche fine]                          (Moi) |
+----------------------------------------------------------+
|  Salut Camille !                         [Jules, coucou] |
|  18 jours de CP et 4 RTT. Rien d'urgent aujourd'hui.     |
|  [ Poser un congé ]  Voir mes absences                   |
+----------------------------------------------------------+
|  À FAIRE MAINTENANT                                      |
|  [1] Ton entretien est prêt à lire        [ Le lire ]    |
|      (grand, bouton plein)                               |
|  Ta demande du 4 au 5 janvier est refusée  Voir pourquoi |
|  2 objectifs à mettre à jour               Mettre à jour |
+----------------------------------------------------------+
|  TA PROCHAINE ABSENCE            |  TON ENTRETIEN 2027   |
|  Dans 12 jours : 22 au 24 déc.   |  Étape 2 sur 4        |
|  [ Ajouter à mon agenda ]        |  ====----  Soumis     |
+----------------------------------------------------------+
Quand tout est fait :
|  Salut Camille ! Tout est à jour.   [Jules, tout calme]  |
|  Ton prochain rendez-vous : ta prochaine absence.        |
```

Ce qui est mémorable : la phrase, le prochain événement avec compte à rebours, le sentiment d'avancer dans **son** entretien (les étapes du CDC : Brouillon, En cours, Soumis, Signé).

### Accueil MANAGER

```
+----------------------------------------------------------+
| [recherche fine]                                         |
+----------------------------------------------------------+
|  Salut Olivier !                         [Jules, coucou] |
|  12 demandes t'attendent, la plus ancienne date de 5 j.  |
|  [ Voir les demandes ]                                   |
+----------------------------------------------------------+
|  À FAIRE MAINTENANT                                      |
|  [1] 12 demandes d'absence à décider     [ Les voir ]    |
|  3 entretiens à traiter, dont 1 en retard  Les voir      |
|  2 candidatures dans « Nouveau »           Voir tableau  |
+----------------------------------------------------------+
|  TON ÉQUIPE CETTE SEMAINE     |  CAMPAGNE 2027           |
|  Léa absente, Karim absent    |  5 entretiens sur 9      |
|  (« Absent(e) » seulement)    |  =====-----   à terminer |
+----------------------------------------------------------+
Quand tout est fait :
|  « Rien à décider. Tu as 20 minutes de plus. »           |
```

Ce qui est mémorable : le décompte qui se vide au fil des décisions (« Il te reste 11 demandes ») et la fin de liste célébrée, qui donnent au manager le sentiment d'**avoir fini** quelque chose.

### Accueil RH

```
+----------------------------------------------------------+
| [recherche fine]                                         |
+----------------------------------------------------------+
|  Salut Léa !                             [Jules, coucou] |
|  4 lignes d'import attendent ta décision.                |
|  [ Traiter les lignes ]                                  |
+----------------------------------------------------------+
|  À FAIRE MAINTENANT                                      |
|  [1] 4 lignes d'import à traiter          [ Traiter ]    |
|  2 demandes d'absence à décider            Les voir      |
|  3 entretiens à traiter, dont 1 en retard  Les voir      |
+----------------------------------------------------------+
|  CAMPAGNE 2027               |  RECRUTEMENT              |
|  63 % d'entretiens signés    |  3 offres, 7 candidatures |
|  =======---   (+ de détail)  |  dont 2 nouvelles         |
+----------------------------------------------------------+
Quand tout est fait :
|  « Tout est à jour. Profites-en. »   [Jules, tout calme] |
|  Conseil du jour : (une astuce, différente chaque jour)  |
```

Ce qui est mémorable : l'accueil RH devient un **tableau de bord de santé** (import, campagne, recrutement) avec un état « tout est calme » qui est un plaisir. C'est le point U9 de l'audit (« aucun tableau de bord RH »).

### Mise en garde

Ces schémas **réorganisent et enrichissent** l'accueil mais n'ajoutent aucune règle de gestion : tout ce qui est affiché existe déjà dans D-086, D-091 et les modules. À soumettre à rgpd-securite pour la partie « progression » avant mise en œuvre.

---

## G. Différenciation

### Pourquoi un utilisateur reconnaîtrait Jules face à Lucca, Factorial, Personio

Pas par la profondeur fonctionnelle : ces produits ont la paie, le temps, les notes de frais, Jules n'en aura pas, et le dire fait partie d'une soutenance honnête. Jules peut être reconnu par **une manière de faire** : un assistant qui **prépare, explique et montre son travail**, avec un personnage constant.

### Ce qui est réellement différenciant aujourd'hui (preuves dans le produit)

| Élément | Preuve | Solidité |
|---|---|---|
| **Copilote sans IA, déterministe** | `/assistant`, 10 fiches validées (D-091), réponses calculées côté serveur avec le périmètre de la personne (`copilote-assistant-rh-1280.png`) | **Forte, et la plus honnête** : vérifiable, sans hallucination, compatible avec le contrôle des droits. Mais la page est une grille de 20 puces identiques et une carte de réponse, **sans Jules visible** |
| **Carte « À faire maintenant »** | Fusion de GTA, entretiens et recrutement sur une seule carte par rôle (`nba-*-1280.png`) | **Moyenne** : la priorisation est utile ; la forme (liste, icône identique, boutons identiques) est celle d'une boîte de tâches, présente ailleurs |
| **Nom + mascotte + slogan** | `public/jules/`, `Slogan.tsx` | **Forte, sous-exploitée** : le slogan disparaît après la première visite sur un appareil |
| **Tutoiement** | Partiel (49 occurrences de vouvoiement à trier) | **Faible tant qu'il est incomplet** ; potentiellement rare dans le secteur (à vérifier) |
| **Droits et confidentialité expliqués** | Accès refusé au tutoiement, bandeau « Les candidatures ne sont visibles que… », 9-box invisible au collaborateur | **Réel mais invisible** : la protection existe, personne ne la voit |
| **Un seul produit pour GTA, recrutement et entretiens, avec un menu par rôle sans rubrique grisée** | Menu M3, D-076 | **Faible** : toute suite RH fait cela |

### Ce qui ne différencie pas

Kanban, 9-box, workflow d'absences, import CSV avec rapport, bannières d'alerte, changement de vue « Mon espace / Administration » (schéma déjà connu, `revue-recette-utilisateur.md` §8.1). Ces éléments sont **la preuve de sérieux**, pas de l'identité.

### Ce qu'il faudrait pour que ce soit vrai

1. **Une signature** : « Jules explique ». Chaque chiffre important peut être déplié en une phrase (« Pourquoi 5 jours ? ») et chaque limite est assumée (« Je ne note jamais »). C'est l'argument de confiance d'un produit RH sous le règlement européen sur l'IA.
2. **Un ton constant** d'un bout à l'autre (tutoiement complet, y compris module C).
3. **Un Jules visible dans le copilote** (la page qui porte son nom n'a pas son visage).
4. **Des moments** (fin de liste, fin de campagne, accueil) qui font qu'on **raconte** le produit, pas seulement qu'on l'utilise.
5. **Le dire sans exagérer** : « assistant RH » et non « IA », « copilote » et non « agent autonome ».

---

## H. Ce qui paraît encore froid

| # | Écran ou composant | Preuve | Direction de correction (une phrase) |
|---|---|---|---|
| H1 | Accueil RH quand tout est à jour | `palier2-accueil-rh-1280.png` : « Bonjour » sans prénom, carte neutre, éléments bruts en bas | Saluer par le prénom, utiliser la pose « tout est calme » et supprimer tout élément de test |
| H2 | Carte « À faire maintenant » | `nba-collab-1280`, `nba-manager-1280`, `nba-rh-1280` | Une icône par type, un premier élément mis en avant avec bouton plein, une phrase d'ouverture de Jules |
| H3 | Bandeau d'accueil | Texte « Page d'exemple de la carte (données fictives) » sur les trois accueils | Une vraie phrase par rôle, qui contient un fait |
| H4 | Navigation | Barre latérale sans icônes sur desktop, « Imports (0) », bouton « Se déconnecter » de même poids qu'une action principale | Icônes d'un même trait, masquer les compteurs à zéro, passer la déconnexion en lien discret |
| H5 | Kanban | `passe-graphique-kanban-1280.png` : colonnes tronquées, « Déplacer » en contour sur chaque carte, aucune initiale | Initiales colorées, filet de couleur par colonne, « Déplacer » en menu discret, colonne vide en une ligne |
| H6 | Module Entretiens (collaborateur) | `module-c-collab-mes-bureau-1280.png` : tableau nu, « Votre entretien est prêt à lire », badge d'avertissement pour « Soumis », objectifs en double | Tutoiement, indicateur d'étapes du CDC (Brouillon, En cours, Soumis, Signé), carte « Ton entretien » avec une phrase |
| H7 | Panneau d'entretien manager | `passe-graphique-entretien-1280.png` : formulaire long, listes natives, date au format américain dans la capture | Indicateur « section 2 sur 5 » et jauge du total des poids en direct ; **aucun Jules** ici, la chaleur passe par les libellés |
| H8 | Copilote (« Pose ta question à Jules ») | `copilote-assistant-rh-1280.png` : 20 puces de même poids, réponse en carte plate, aucun Jules | Avatar de Jules, réponse en bulle, trois suggestions par rôle et le reste replié |
| H9 | États vides | `passe-graphique-galerie-1280.png` : icône « info » grise sur « Aucun import », « Aucun candidat » ; Jules seulement sur un état | Un seul composant d'état à Jules pour les six écrans les plus vus (déjà identifié : 51 usages, V4) |
| H10 | Accueil mobile à jour | `copilote-carte-vide-390.png` : une carte de 90 px et 700 px de vide | Une pose calme et une phrase qui occupent l'écran |
| H11 | Connexion | `passe-graphique-connexion-1280.png` | Passer « Contactez le service RH » au tutoiement et raccourcir le slogan à 3 lignes |
| H12 | Offres ouvertes (collaborateur) | `palier2-offres-collab-390.png` : titres soulignés, bouton « Ouvrir le tableau » sans contexte pour un collaborateur | Un libellé qui dit ce que la personne trouvera (à valider avec rh-metier) |
| H13 | Slogan | `Slogan.tsx` : carte une fois, puis ligne grise | Garder une signature visible (pied de page de l'accueil et de la connexion) |
| H14 | Libellés non tutoyés | 49 occurrences dans `libelles.ts`, module C et connexion dans les captures | Passe de tutoiement complète, en conservant le vouvoiement des messages aux candidats |

Les composants **les plus génériques** : l'icône « info » ronde, le bouton contour (utilisé pour toute action secondaire), la carte blanche à bordure fine, le badge triangle d'avertissement employé pour un statut neutre. Les éléments **sans aucune personnalité** : tableaux, panneaux d'entretien, états vides hors Jules. Les zones « prototype » : données fictives visibles (« Prénom Fictif », « Page d'exemple »), éléments non stylés dans une capture de recette.

---

## I. Vision idéale : les 30 premières secondes

### Collaborateur (Camille, mardi matin, 8 h 40)

| Seconde | Ce qu'elle voit | Ce qu'elle ressent | Ce qu'elle comprend |
|---|---|---|---|
| 0 à 3 | Écran de connexion : panneau terracotta, Jules qui salue, bulle « Salut ! Moi c'est Jules. On se connecte ? », slogan lisible en trois lignes | Un sourire, un « ah ce n'est pas un logiciel RH » | Quelqu'un m'attend |
| 4 à 8 | Elle tape son e-mail, le champ est net, le mot de passe se révèle à la demande | Rien ne la ralentit | C'est simple |
| 9 à 12 | Un fondu de 150 ms, la page se compose : fond crème, vert sauge discret | Du calme | C'est un lieu agréable |
| 13 à 18 | « Salut Camille ! 18 jours de congés payés et 4 RTT. Rien d'urgent aujourd'hui. » Jules en haut à droite, un bouton plein « Poser un congé » | Soulagement : on lui dit que c'est ok | Mon solde, et ce que je peux faire |
| 19 à 24 | Sous la phrase, « Ton entretien est prêt à lire » (mis en avant) et deux petits éléments | Un sentiment de maîtrise | J'ai une chose à faire, pas dix |
| 25 à 30 | « Ta prochaine absence : dans 12 jours » et une barre « Ton entretien : étape 2 sur 4 » | Elle voit où elle en est | Tout est là et c'est à moi |

**Ce qu'elle dit à un collègue** : « Tu as vu leur appli RH ? Elle te dit bonjour, elle te dit combien il te reste de congés et ce que tu dois faire. Elle s'appelle Jules. C'est pas un truc administratif. »

### Variante manager (Olivier, 8 h 55)

0 à 5 s : même connexion. 6 à 15 s : « Salut Olivier ! 12 demandes t'attendent, la plus ancienne date de 5 jours. » avec **un seul** bouton plein, « Voir les demandes ». 16 à 25 s : un décompte clair (12 demandes, 3 entretiens, 2 candidatures) et un bloc « Ton équipe cette semaine ». 26 à 30 s : l'avancement de la campagne, « 5 entretiens sur 9 ». **Ce qu'il comprend** : sa matinée en une phrase et le geste pour commencer. **Ce qu'il en dit** : « Mon assistant me dit par où commencer. Je décide, il prépare. »

### Variante RH (Léa, 9 h 10)

0 à 5 s : connexion. 6 à 12 s : « Salut Léa ! 4 lignes d'import attendent ta décision. » avec « Traiter les lignes ». 13 à 22 s : trois priorités hiérarchisées, la première en plein. 23 à 30 s : deux cartes « Campagne 2027, 63 % signés » et « Recrutement, 3 offres, dont 2 nouvelles candidatures ». **Ce qu'elle comprend** : ce qui est urgent, ce qui avance, et que rien n'est caché. **Ce qu'elle en dit** : « C'est la première fois qu'un outil RH me dit ce qui compte avant que je cherche. »

---

## J. Principes de direction artistique

Dix règles de décision, utilisables à chaque revue.

1. **Le corail est la couleur de Jules, le sauge est la couleur du travail.** Si une couleur n'a pas de rôle, elle sort.
2. **Chaque écran commence par une phrase qui contient un fait.** Pas de titre seul, pas de « Bonjour » sans prénom.
3. **Jules vit aux seuils** (entrée, transition, fin, vide, erreur). Dans les zones de travail denses et les données sensibles, il passe par le texte, jamais par l'image.
4. **Une image de Jules par écran au plus**, et seulement si elle ajoute du sens.
5. **Un premier élément plus grand que les autres.** Si tout a le même poids, rien n'est prioritaire.
6. **Tout état vide est une bonne nouvelle**, tout compteur à zéro est silencieux.
7. **Le tutoiement est total**, sauf pour les personnes extérieures. Une phrase vouvoyée dans l'application est une anomalie à corriger, pas un choix.
8. **L'humour s'arrête où commence l'enjeu** : erreur, refus, note, maladie, données d'une personne.
9. **Le mouvement dit quelque chose** : 150 à 200 ms, respect de « réduire les animations », jamais décoratif, jamais bloquant.
10. **La chaleur ne coûte jamais l'accessibilité ni la confidentialité** : contrastes, clavier, couleur jamais seule, droits côté serveur.

**Ce qu'il ne faut pas faire** : copier une marque (D-087 l'exigeait déjà), ajouter des fonctions pour « faire vivant », rendre Jules bavard, gamifier une obligation RH, culpabiliser, mettre Jules sur la 9-box, les salaires, les notes, les motifs d'absence, remplacer le contenu du CDC par du ton.

---

## K. Feuille de route de mise en œuvre

### Niveau 1 — quick wins visibles en quelques heures (≈ 12 h)

| Action | Heures | Remarque |
|---|---|---|
| Passe de tutoiement complète (connexion, module C, messages), avec tri des cas légitimes | 2 à 3 | Aucun parcours modifié |
| Vraie phrase de Jules en tête de chaque accueil (remplace « Page d'exemple »), prénom partout | 2 | Données existantes |
| Hiérarchie de « À faire maintenant » (premier élément en avant, icônes par type) | 2 à 3 | Visuel seulement |
| Accueil « Tout est à jour » : pose calme existante (`ordi` ou `reflechit` en attendant la pose « tout est calme »), phrase positive | 1 à 2 | Réutilise l'existant |
| Compteurs à zéro silencieux dans la navigation, déconnexion discrète | 1 | |
| Slogan visible en permanence (pied de l'accueil et de la connexion) | 0,5 | |
| Jules et une bulle dans la page « Pose ta question » | 1 à 2 | |
| Vérifier et supprimer les éléments bruts de test | 0,5 | |

### Niveau 2 — avant la soutenance (≈ 25 à 35 h, sur décision de l'équipe)

| Action | Heures | Remarque |
|---|---|---|
| Accueils par rôle selon la section F (progression calculée, deux cartes de contexte, état « tout est fait ») | 8 à 12 | Passage par rgpd-securite pour la progression |
| Jules aux seuils : confirmation après décision, fin de liste, fin de campagne | 4 à 6 | Texte avant image |
| Composant d'état à Jules unique pour six écrans | 3 à 4 | Déjà identifié (V4) |
| **Visite guidée de 3 cartes** à la première connexion | 5 à 6 | Mémoire dans le navigateur ; **touche D-092 (« pas de nouvelle fonctionnalité »)** : validation explicite nécessaire |
| Kanban et module Entretiens : finitions de ton et d'initiales, indicateur d'étapes | 6 à 8 | Sans toucher aux règles |
| **Palette direction 1** | 6 à 10 | Dernière étape visuelle, derrière un point de décision |
| Trois poses de Jules (calme, vacances, fête) | 2 à 3, par l'équipe | Hors développeur |

### Niveau 3 — après

Personnalisation de Jules, conversation libre avec Jules, animations enrichies, histoires, illustrations additionnelles, mode sombre, vues enregistrées, palette de commande étendue.

### Risques

| Risque | Gravité | Parade |
|---|---|---|
| **Application non déployée en ligne** (migrations en attente d'accès) | Haute | Aucun changement visuel n'est « vérifié » tant qu'il n'est pas rejoué sur l'URL publique ; ne pas lancer la palette avant que l'application soit en ligne et stable |
| **Régression** (CSS en modules, 1056 tests mais peu de tests visuels) | Moyenne | Captures avant/après à 390, 768 et 1280 px sur 12 écrans de référence |
| **Accessibilité** | Moyenne | Contrastes revérifiés par outil, focus sauge, statuts toujours avec mot et icône |
| **Cohérence** (migration à moitié faite) | Haute | Une seule livraison par lot, jamais de palette partielle |
| **Délai** | Moyenne | Gel du **10/01/2027, 23 h 59** ; point de suivi du **15/12** ; ne rien lancer de nouveau après le 3/01 |
| **Périmètre** | Moyenne | D-089 gèle la V1 et D-092 arrête les fonctions : chaque point du niveau 2 passe par une validation explicite |

### Avis tranché

**On fait avant la soutenance** : tout le niveau 1 (dès validation) ; les accueils par rôle ; les moments de Jules ; l'état d'accueil « tout est calme » ; la passe de tutoiement ; **la palette direction 1, mais en dernier**, derrière un point de décision à la mi-décembre, une fois l'application en ligne et le niveau 1 livré, **et gelée visuellement dès le 3/01**. Si l'application n'est pas en ligne à cette date, **on ne fait pas la palette** : le niveau 1 apporte déjà l'essentiel du ressenti.
**On ne fait pas** : personnalisation de Jules, stories, conversation libre, animations enrichies, refonte des écrans de travail, changement de nom ou de typographie, mode sombre, nouveaux modules.
**À cadrer** : la visite guidée, qui est la seule vraie nouveauté du niveau 2 et que D-092 interdit tant que vous ne l'avez pas expressément autorisée.
Je classe les priorités par **rapport ressenti / heures** : phrase de Jules en accueil et hiérarchie de la carte (≈ 5 h pour l'effet maximal), puis tutoiement, puis accueil « tout est calme », puis palette (≈ 8 h pour un effet visible sur toutes les captures du rapport L1 et L4).

---

## L. Questions pour l'équipe (trois au maximum)

1. **Palette** : validez-vous la **direction 1 « Sauge & corail »** (le terracotta devient la couleur de Jules, le sauge celle des actions), ou préférez-vous garder le terracotta en action (direction 3) ? **Ma recommandation : direction 1**, mise en œuvre en dernier, avec point de décision mi-décembre.
2. **Place de Jules sur l'accueil** : acceptez-vous d'amender D-087 (Hero plafonné à 112 px, Jules « réduit ») et D-083 (recherche en premier) pour que l'accueil de chaque rôle commence par la **phrase de Jules** (recherche ramenée en barre fine), et d'autoriser la **visite guidée de 3 cartes** malgré D-092 ? **Ma recommandation : oui pour les deux**, en maintenant l'interdiction de Jules en image dans les zones de travail et les données sensibles.
3. **Tutoiement et humour** : confirmez-vous un **tutoiement total** (y compris le module Entretiens), un humour **permis uniquement sur les réussites et les écrans vides**, et le vouvoiement conservé pour les messages aux candidats ? **Ma recommandation : oui**, ce qui valide aussi le lot `messages-tutoiement.md`, resté « Proposé ».

---

*Fichier unique écrit : `docs/produit/jules-experience-2.0.md`. Aucune autre modification du dépôt.*
