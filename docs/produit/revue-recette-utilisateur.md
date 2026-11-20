# Revue produit du retour de recette utilisateur (19/11/2026)

> product-owner, 19/11/2026. **Aucun développement, aucun code.** La V1 est gelée (D-089) : seuls bug critique, anomalie de recette, problème de sécurité ou régression y entrent. Tout le reste est classé ci-dessous et l'équipe tranche.
> **Sources lues** : `assistant-copilote-v2.md`, `roadmap.md`, `revue-ux-finale.md`, `design-system.md`, `charte-graphique.md`, `module-b-recrutement.md` (RG-REC), `module-c-entretiens.md` (RG-ENT), avis RGPD des modules B et C, D-075 à D-089, et le code (`navigation.ts`, `SelecteurVue.tsx`, `coquille.module.css`, `ui.module.css`, `interactifs.tsx`, `offres.ts`, `entretien.ts`, `onglets.ts`, `talents.ts`, `objectifs.ts`, migration `20261121000001_recrutement.sql`).
> **Limite honnête** : je n'ai pas vu l'application tourner. Les constats viennent du code, des documents et des procès-verbaux ; ceux de la section 8 sont à confirmer par une passe visuelle.
> **Échelle** : classification = Bug V1 / Amélioration V1 / Amélioration V1.1 (après la soutenance) / Évolution V2 / Évolution V3+. Complexité = S (1 à 2 h), M (3 à 6 h), L (7 à 12 h). Priorité = P1 (avant la soutenance, à faire), P2 (avant le gel du 10/01 si le temps le permet), P3 (après la soutenance), P4 (roadmap, sans date).

---

## 1. Renommer « Recrutement » dans la vue Collaborateur

| Point | Analyse |
|---|---|
| **Ce que voit réellement le collaborateur** (code `listeOffres`) | Le menu « Recrutement » est affiché à **tous** les rôles. Le collaborateur voit **uniquement les offres au statut « Publiée »**, avec les champs publics (intitulé, service, contrat, niveau, description, profil, compétences, manager rattaché, date de clôture). Il ne voit **ni candidats, ni nombre de candidatures, ni brouillons, ni poste de référence, ni Kanban**. Un test de la matrice des droits le confirme (RGPD module B, ligne « liste et fiche d'offre »). |
| **« Postuler » existe-t-il ?** | **Non.** Aucune occurrence dans le code. Et c'est voulu : **RG-REC-22 / S-REC-13** (candidatures internes non gérées). Le collaborateur lit une offre, mais ne peut rien en faire dans l'application. De plus, aucune donnée ne dit si une offre est **ouverte aux candidatures internes** : une offre publiée peut viser l'externe seulement. |
| **Diagnostic** | Le mot « Recrutement » est celui du **métier RH** (faire entrer des gens). Pour un collaborateur il est trompeur : il pense à un service qu'il n'est pas censé utiliser. Mais **la bonne cible dépend de ce que la page permet**. Un libellé qui promet « Mobilité » ou « Carrières » sans bouton « Postuler » est une **promesse non tenue** : pire qu'un mot technique. |

**Comparaison des appellations (vue Collaborateur)**

| Appellation | Promesse faite | Tenue aujourd'hui ? | Barre mobile (4 à 6 entrées) | Cohérence V4 Skills & Mobility | Verdict |
|---|---|---|---|---|---|
| Recrutement (actuel) | Un service d'embauche | Oui, mais mal adressée | Court | Non | À remplacer pour le collaborateur |
| **Mobilité** | Je peux changer de poste | **Non** (rien à faire) | Court | Moyenne : jargon RH, évoque aussi la mobilité géographique | Non |
| **Carrières** | Mon parcours, mes évolutions | **Non** | Court | C'est le périmètre de **V5 Career Copilot**, trop large pour une liste d'offres | Non (réservé V5) |
| **Opportunités** | Des possibilités pour moi, avec une action | **Non** tant que « Postuler » n'existe pas | Moyen | **Excellente** : c'est le nom naturel du hub V4 (offres + missions + compétences) | **Cible V4**, pas avant |
| **Opportunités internes** | Idem, plus précis | Non | **Trop long** (tronqué à 390 px) | Bonne, redondante une fois V4 posée | Non |
| **Offres ouvertes** (proposition 6) | Ce que je vois : les offres publiées | **Oui, exactement** | Moyen | Compatible : devient un onglet de « Opportunités » en V4 | **Recommandé pour la V1** |
| Postes à pourvoir (proposition 7) | Idem, sans jargon | Oui | Moyen | Bonne | Alternative acceptable |

**Recommandation** : **« Offres ouvertes » pour le collaborateur dès la V1** (c'est le nom déjà retenu par D-076 pour cet écran), **« Recrutement » conservé pour RH et manager**, puis **« Opportunités » en V4**, quand « Postuler » et l'indicateur « ouverte en interne » existeront. Le libellé suit le rôle, comme c'est déjà le cas pour « Absences » / « Mes absences ». Ne **pas** passer à « Opportunités » maintenant : on promettrait une action qui n'existe pas, et la soutenance le ferait remarquer.

| Fiche | Valeur |
|---|---|
| Classification | **Amélioration V1** (libellé seulement ; ni règle, ni droit, ni parcours modifiés) |
| Valeur utilisateur | Moyenne : le collaborateur comprend que la page lui est destinée et ne cherche pas un accès qu'il n'a pas |
| Impact métier | Aucun sur les règles. Prépare V4 sans la promettre |
| Complexité | **S, 1,5 h** : libellés du menu latéral et de la barre du bas (`navigation.ts`, `libelles.ts`), titre de la page, adapter les textes de l'assistant qui disent « Recrutement » et les tests de navigation |
| Dépendances | Le catalogue de fiches du copilote V2 (« Où voir les offres ? ») devra suivre le libellé par rôle |
| Risques | Faible. Deux noms pour une même page selon le rôle : à dire dans l'aide de l'accueil. Pour V4 : prévoir que **postuler en interne soit confidentiel vis-à-vis du manager actuel** (sinon personne ne postulera) |
| Priorité | **P1** (peu coûteux, visible en démonstration collaborateur) |

---

## 2. Le RH voit son propre entretien dans la vue RH

| Point | Analyse |
|---|---|
| **Ce que fait le code** | `ongletsDisponibles` donne **« Mon entretien » aux onglets RH et manager** (RH : Campagnes, À réaliser, Talents, Mon entretien). Côté serveur, `droitEntretien` accorde à la personne évaluée le rôle « évalué » **dans toutes les vues**, **avant** le rôle « lecture » du RH : le RH qui ouvre son propre entretien en vue RH n'a donc **pas** de droit supplémentaire. Son potentiel et sa case 9-box lui sont déjà masqués (revue C2, `grille9box` : « jamais soi-même »). |
| **Cohérence métier** | Pour les **congés**, la règle est posée (RG-GTA-96 et 98, D-077) : on agit sur **soi** en vue Collaborateur, sur **les autres** en vue RH ou manager. Les entretiens font exception sans raison explicite : c'est une **incohérence de principe**, pas une faille. Le mélange « mes affaires / celles des autres » dans un même menu est aussi ce qui trouble le test utilisateur. |
| **RGPD (RG-GTA-98, revue C2)** | **Pas de gain de sécurité** : il n'y a pas de fuite aujourd'hui (le droit « évalué » prime et le serveur masque le potentiel). Le gain est de **lisibilité** et de **moindre privilège** affiché. Conséquence : **ne pas durcir le serveur** (refuser « évalué » en vue RH casserait les liens de notification et la signature). On change **l'interface** seulement, le serveur reste comme il est. |
| **Utilisateur** | Passer en vue Collaborateur coûte un changement de vue (rechargement complet de la page, 2 à 3 clics). Pour une action **rare** (un entretien par an) c'est acceptable ; pour la lecture il suffit d'un **lien** « Mon entretien : passer en vue Collaborateur », sur le modèle déjà validé pour les congés. |

**Cas particuliers**

| Cas | Comportement recommandé |
|---|---|
| RH évalué par un autre RH (1091 évaluée par 1014, RG-ENT-04) | L'évaluée remplit et signe **en vue Collaborateur** ; l'évaluateur agit **en vue RH**. Les deux fonctionnent déjà côté serveur. |
| RH dans une campagne « tous » | Sa ligne reste **comptée** dans le suivi (les chiffres restent justes) mais elle **n'a pas de lien d'ouverture** dans les listes de la vue RH : même lien vers la vue Collaborateur. |
| Manager | **Même logique**, sinon on crée une incohérence de plus. RG-ENT-13 (« le manager voit les entretiens de sa ligne **et le sien** ») est à réécrire en conséquence. |
| Collaborateur sans autre vue | Aucun changement : il n'a qu'un onglet « Mon entretien ». |
| Entretien en retard à signer | Le compteur d'attente de la barre du bas doit apparaître **aussi** en vue Collaborateur (sinon le RH ne voit plus qu'il doit signer). À vérifier. |

| Fiche | Valeur |
|---|---|
| Classification | **Amélioration V1** (cohérence ; **pas un bug**) |
| Valeur utilisateur | Moyenne : une vue = un rôle, plus facile à expliquer au jury (« la vue RH ne gère que les autres ») |
| Impact métier | Faible. Aucune règle de calcul ne change ; RG-ENT-13 et le texte du README à réaligner |
| Complexité | **S/M, 3 h** : retirer l'onglet en vue RH et manager, ajouter le lien de bascule, **ne pas lister l'entretien propre avec lien d'ouverture** en vue RH, tests de droits (appel direct inchangé) |
| Dépendances | Rien d'autre. Se combine avec la section 7 (la fiche porte le statut) |
| Risques | **Rupture de notification** si l'on touche au serveur : on n'y touche pas. Risque de démonstration : changer de vue fait apparaître la bulle de la section 4, **à corriger d'abord** |
| Priorité | **P2** (utile pour la cohérence, mais ne bloque personne) |
| Recommandation | **Oui, interface seulement**, pour RH **et** manager, après la correction de la bulle. Si le temps manque, c'est le premier point à reporter : aucun risque pour l'utilisateur à le laisser tel quel |

---

## 3. Campagnes d'entretien trop manuelles

**Constat** : créer une campagne demande aujourd'hui 5 saisies (nom, type, début, clôture, population, RG-ENT-01). Pour ~100 personnes et 3 types, c'est **peu** ; le vrai problème n'est pas la saisie, c'est que **rien n'aide à savoir quoi lancer et quand**. Un RH qui oublie l'entretien professionnel n'est averti de rien.

**La distinction légale (de mémoire, à revérifier avant publication dans L4)**

| Notion | Ce que je retiens | Conséquence produit |
|---|---|---|
| Entretien **professionnel** | Obligatoire, **tous les 2 ans** à partir de l'entrée du salarié, consacré à son **évolution et à sa formation**, **jamais à l'évaluation** de son travail (Code du travail L6315-1, modifié par la loi du 24/10/2025 déjà citée en RG-ENT-11). Il doit aussi être proposé après certaines **longues absences** (congé maternité, parental, longue maladie, etc.) | Un type à part, **sans note, sans objectif, sans 9-box** : c'est déjà RG-ENT-11 |
| **État des lieux** à 6 ans | Tous les **6 ans**, bilan qui vérifie que les entretiens ont eu lieu et que le salarié a suivi des actions de formation / progressé. Des sanctions existent pour les entreprises concernées | Un **suivi par personne** (date du dernier entretien professionnel) est plus utile qu'une campagne : à ce jour **aucune date n'est affichée** |
| Entretien **annuel d'évaluation** | **Pas obligatoire** par la loi ; si l'entreprise le pratique, les méthodes doivent être pertinentes, connues du salarié et (de mémoire) le CSE consulté | Ne pas le présenter comme une obligation légale |
| Entretien de **fin de période d'essai** | Pas un entretien légal ; c'est une **bonne pratique** | Pas une campagne |

**Comparaison des trois options**

| Critère | **A. Campagnes standard prédéfinies** | **B. Bibliothèque de modèles** | **C. Cycle annuel automatisé** |
|---|---|---|---|
| Idée | 3 boutons qui préremplissent le formulaire de création | Écran où le RH crée, modifie, range ses modèles | L'application lance seule chaque année |
| Écrans en plus | **0** (le formulaire existant se préremplit) | **+1 à 2** (contre D-076 et l'objectif −20 à −30 %) | 0 mais un réglage |
| Valeur réelle | Réduit les erreurs de type, rappelle les trois entretiens | Faible : le **contenu** des formulaires est **fixé par le CDC** (5 sections, RG-ENT-06) ; un modèle ne modifierait que le nom et les dates | Forte **si** bien fait, mais dangereux |
| Risque | Aucun | Surfabrication, pas de besoin démontré | **Lancer 100 entretiens et notifier tout le monde sans décision humaine** ; erreurs de population (freelances, inactifs) ; incompatible avec l'esprit RG-REC-27 |
| Modernité perçue | Moyenne | Faible (c'est du « logiciel RH classique ») | Élevée, mais seulement en mode **proposition** |
| Effort | **M, 5 à 6 h** | L, 12 h et plus | L, 15 h et plus + règles à écrire |

**Recommandation (sans complaisance)**

1. **A, version allégée, après la soutenance (V1.1)** : dans le formulaire de création, un choix de départ « Annuel / Mi-année / Entretien professionnel / Personnalisée » qui **préremplit** type, nom (« Entretien annuel 2027 »), dates proposées et population « Tous ». Le RH garde la main. **Pas d'écran de plus.**
2. **« Période d'essai » : refusé comme campagne.** C'est un événement **individuel** déclenché par la date d'embauche, pas une campagne de population. D-086 a déjà écarté la fin de période d'essai de l'accueil (sensible). Sa place : rappel du manager en **V3 (Next Best Action)**.
3. **B : refusé** pour la V1, V1.1 et V2. À rouvrir seulement si le CDC ou un client demande des formulaires **différents** par type.
4. **C : ne jamais lancer seul.** En **V3 Smart HR**, Jules **propose** « La campagne annuelle 2028 n'est pas lancée, veux-tu la préparer ? » et ouvre le formulaire prérempli ; l'humain confirme. C'est la forme moderne **et** compatible avec le circuit de confirmation.
5. **Le meilleur gain réglementaire n'est pas une campagne mais l'affichage du « dernier entretien professionnel » par personne** (section 7), qui prépare le rappel des 2 ans et le bilan à 6 ans en V3 (People Insights).

| Fiche | Valeur |
|---|---|
| Classification | A : **Amélioration V1.1** ; C : **Évolution V3** ; B et période d'essai : **refusés** |
| Valeur / impact | Gain de temps modeste pour A, **gain de conformité** réel pour le suivi des 2 ans |
| Complexité / priorité | A : **M, 5 à 6 h**, **P3** |
| Dépendances | Dates par défaut à décider (par exemple annuel : janvier à mars ; mi-année : juin à juillet) ; règle « prochain attendu » (section 7) |
| Risques | Présenter des dates ou durées comme **légales** alors qu'elles sont des **suggestions** ; à écrire clairement dans l'aide |

---

## 4. Bulle informative tronquée au changement de vue (Bug)

**Diagnostic de l'orchestrateur : confirmé dans le code.**

| Élément | Constat |
|---|---|
| `NotificationVue` (`SelecteurVue.tsx`, ligne 144) | Rend `<div class="notificationVue"><Toast …/></div>` |
| `.notificationVue` (`coquille.module.css`, ligne 105) | `position: fixed; top: 16px; left: 50%; transform: translateX(-50%); width: min(92vw, 420px)` |
| `.toast` (`ui.module.css`, ligne 131) | `position: fixed; right: 24px; bottom: 24px` (mobile : `left/right: 16px; bottom: barre du bas + 16px`) |
| Mécanisme | Une propriété `transform` sur un parent fait de ce parent le **repère** de ses descendants `fixed`. Le conteneur n'a **aucun contenu dans le flux** (la bulle en est sortie) : sa hauteur est **0** et son bord bas est à 16 px du haut de la fenêtre. `bottom: 24px` place alors le bas de la bulle à **8 px au-dessus du bord supérieur** de l'écran : la bulle sort **vers le haut** (à peu près **entièrement hors écran**, ce que l'équipe voit comme « tronquée »). Sur mobile c'est pire (le décalage de la barre du bas s'ajoute). |
| Pourquoi aucun test ne l'a vu | Les tests (jsdom) **ne calculent pas la mise en page** ; la bulle n'apparaît qu'après un vrai rechargement suivant un changement de vue (valeur gardée dans `sessionStorage`) ; les autres toasts n'ont pas de conteneur transformé. Aucun test ne cible `NotificationVue`. |

**Correction minimale (la plus sûre)** : **supprimer le conteneur** et rendre `<Toast>` directement. Il prend alors la place standard (en bas à droite sur ordinateur, au-dessus de la barre du bas sur mobile), **comme tous les autres toasts** : un seul comportement à maintenir, aucune nouvelle règle de style. Variante si l'équipe tient au haut de l'écran : retirer `transform` (centrer par `left: 0; right: 0; margin-inline: auto`) **et** rendre la bulle `position: static` dans ce conteneur ; plus fragile, deux endroits à tenir. **Je recommande la première.**

| Fiche | Valeur |
|---|---|
| Classification | **Bug V1** (anomalie de recette, hors du gel) |
| Valeur / impact | Le message de confirmation du changement de vue (M-VUE-06) **n'est pas lisible** : le texte rassurant « Tu es passé en Vue … » disparaît ; visible à **chaque** changement de vue en démonstration |
| Complexité | **S, 1 h** (correction 15 min, vérification) |
| Test proposé | Après un changement de vue, **mesurer la boîte de la bulle dans le navigateur** : tout entière dans la fenêtre (haut ≥ 0, bas ≤ hauteur de fenêtre) à **1280 px et 390 px**, et **au-dessus de la barre du bas** sur mobile. Ajouter à la recette (`docs/recette/`) un cas « changement de vue » avec capture. Un test automatique de mise en page est possible seulement avec un vrai navigateur ; à défaut, cas manuel obligatoire |
| Dépendances / risques | Aucune dépendance. Risque : faible ; vérifier que la bulle ne recouvre pas une action sur mobile |
| Priorité | **P1 immédiate**, avant toute démonstration |

---

## 5. Recrutement : refus en masse, e-mails de refus, vivier

### 5.1 Refus en masse quand un candidat est retenu

**Constat clé : une grande partie existe déjà.** RG-REC-15 et la base de données (`rec_…`, migration `20261121000001`) font passer **automatiquement** en « Refusé » toutes les cartes actives d'une offre quand elle devient « Pourvue » (passage en « Intégré ») ou « Annulée », avec le motif « Poste pourvu ou offre annulée », une ligne d'historique par candidat et l'**annulation des entretiens planifiés**. Une confirmation indique le nombre de cartes concernées. Le motif obligatoire (RG-REC-13) et l'absence de décision automatique (RG-REC-27) sont donc **déjà conciliés** : l'humain déclenche l'embauche, le « Système » exécute une conséquence annoncée et tracée.
(Remarque de numérotation : le motif obligatoire est RG-REC-**13** ; RG-REC-14 est l'historique.)

| Ce qui manque réellement | Analyse |
|---|---|
| Refuser **plusieurs candidats choisis** sans attendre l'embauche (par exemple 6 candidats « Nouveau » à écarter après la présélection) | Besoin **réel** pour un recruteur à volume (30 à 100 candidatures), **faible** avec ~100 salariés et 3 candidats en démonstration |
| Voir **qui** sera refusé avant de confirmer | La confirmation donne un **nombre**, pas la **liste** : amélioration simple |

**Workflow recommandé (V1.1)** : sélection multiple dans le Kanban (cases), bouton « Refuser la sélection », **un seul motif de la liste fermée pour tout le groupe** (obligatoire), commentaire facultatif de 255 caractères, **liste nominative de confirmation**, **une ligne d'historique par candidat avec l'auteur humain**. Aucune sélection automatique de candidats, aucune option « refuser tous les autres » sans liste. Compatible RG-REC-13 (motif) et RG-REC-27 (décision humaine, tracée).

| Fiche | Valeur |
|---|---|
| Classification | Liste nominative dans la confirmation de clôture : **Amélioration V1.1** (S, 2 h). Refus par sélection multiple : **Amélioration V1.1** (M/L, 6 à 8 h) |
| Risques | **Erreur de masse** (un clic sur une mauvaise carte) : confirmation nominative ; **motif unique inadapté** à chacun ; la fiche d'un candidat refusé passe en lecture seule (RG-REC-13) : **irréversible** sans retour arrière dédié. À tester avec un manager (droits, `Offre envoyée` et `Intégré` restent au RH) |
| Priorité | **P3** ; démonstration actuelle suffisante |
| Recommandation | Ne pas dire à l'équipe « il manque le refus en masse » : **il existe déjà à la clôture**. Ajouter seulement la **liste nominative** (V1.1) ; le refus par sélection n'est pas rentable avant que des volumes réels existent |

### 5.2 E-mails automatiques de refus

| Point | Analyse |
|---|---|
| **État** | **Aucun service d'envoi** dans le projet (aucune bibliothèque ni configuration). RG-REC-15 : « l'application n'envoie aucun courriel » ; le journal n'enregistre jamais l'e-mail d'un candidat. |
| **Ce qu'il faudrait pour un vrai envoi** | Un **fournisseur de courrier transactionnel** (nouveau sous-traitant RGPD : contrat, localisation des données), un **nom de domaine** avec authentification (SPF, DKIM, DMARC) sinon les messages tombent en spam, un **gabarit** relu, la gestion des **échecs et rebonds**, l'**information du candidat** sur l'usage de son e-mail, un **journal** de l'envoi sans contenu. Estimation honnête : **L, 12 à 20 h** et une dépendance externe à créer **avant le gel**. |
| **Données fictives** | Les candidats du projet sont **fictifs** (`example.org`) : un envoi réel n'a **aucun destinataire** en démonstration ou, pire, partirait vers de **vraies adresses** si quelqu'un se trompe. La règle « aucune donnée réelle » du projet s'oppose à l'envoi. |
| **Conformité** | Un message de refus **n'est pas une décision automatisée** si l'humain décide (RG-REC-27) ; mais un **envoi déclenché sans relecture** reprenant un motif ou un commentaire interne est risqué : le commentaire RH est une note interne, parfois subjective ; le candidat peut en demander l'accès (RGPD art. 15). Rappel de mémoire : l'employeur **n'a pas l'obligation** de motiver un refus, et s'il le fait, les raisons doivent être **objectives** (à revérifier). |

**Version raisonnable recommandée (V1.1) : un modèle de message à copier, sans envoi.**
Après la confirmation d'un refus, un bandeau « Message pour le candidat » affiche un texte prêt à copier avec bouton « Copier ». Deux modèles :

| Modèle | Contenu | Données utilisées |
|---|---|---|
| **Refus direct** (sans entretien) | « Bonjour {prénom} {nom}, merci de l'intérêt porté au poste de {poste}. Nous ne donnons pas suite à votre candidature. Nous vous souhaitons une bonne continuation. » | prénom, nom, poste : **déjà à l'écran**, rien de plus lu |
| **Refus après entretien** | Même cadre, avec une phrase **choisie par le RH dans une liste courte neutre** (par exemple « Nous avons retenu un profil plus proche de nos besoins actuels ») et une phrase libre facultative | **jamais** le commentaire interne repris automatiquement |

Le texte est **fabriqué dans le navigateur** à partir de données déjà affichées (aucune lecture nouvelle), le RH colle dans **sa messagerie habituelle**. Garde-fous : aucun envoi, aucune mention du motif interne, rappel « Relis avant d'envoyer ». Gain réel, risque nul, 5 h.

| Fiche | Valeur |
|---|---|
| Classification | Envoi réel : **Évolution V3+** (avec Smart HR et sous-traitant validé) ; modèles à copier : **Amélioration V1.1** |
| Valeur utilisateur | Réelle pour un RH (on écrit toujours le même message) ; à ne pas surestimer face à un envoi |
| Complexité | Modèles : **M, 4 à 5 h** ; envoi : **L, 12 à 20 h** et plus |
| Priorité | Modèles **P3** ; envoi **P4** |

### 5.3 Vivier de candidats

| Point | Analyse |
|---|---|
| **Ce qui est décidé** | **S-REC-09 : pas de vivier** ; l'avis RGPD du module B : « aucune prospection, aucun vivier » ; RG-REC-21 : conservation 2 ans après le refus, **sans** recueil de consentement ni purge. |
| **Pertinence** | Pour ~100 salariés, on recrute peu : le vivier n'a de valeur qu'avec des **centaines** de candidatures par an. Aujourd'hui, **zéro** donnée d'étude, localisation ou disponibilité n'existe dans la fiche candidat : il faudrait **ajouter des champs**. |
| **RGPD** | Garder un candidat refusé **pour un autre poste** est une **nouvelle finalité** : il faut **son consentement**, une information claire, un droit de retrait et une **vraie purge** à 2 ans (au-delà seulement avec l'accord, déjà écrit dans l'avis RGPD). La recherche « plein texte » sur des CV est un **profilage** : elle touche à l'esprit de RG-REC-27 (aucun tri par pertinence, aucun score). Le moteur de recherche dans des **fichiers CV** (bucket `cv-candidats`) suppose en plus l'extraction du texte : **L, 12 h et plus**. |
| **Modernité** | C'est la fonction la plus « ATS classique » de la liste, la moins alignée avec « moins d'écrans ». |

| Fiche | Valeur |
|---|---|
| Classification | **Évolution V3+** (avec People Insights, consentement, purge réelle) |
| Valeur / impact | Faible aujourd'hui ; fort risque RGPD si fait vite |
| Complexité | **L+ (20 h et plus)** y compris règles et droits |
| Priorité | **P4** |
| Recommandation | **Refuser** pour la V1 et la V1.1. Une seule étape cohérente avant : le **champ « Je consens à être conservé(e) pour d'autres offres »** à la saisie, sans exploitation, pour ne pas fermer la porte ; encore à décider avec rgpd-securite. Ne pas le lier à une recherche avant la V3 |

---

## 6. Barre de recherche dans Talent / Entretiens

| Point | Analyse |
|---|---|
| **État** | Le module n'a **qu'un filtre « Service »** (onglet Talents). Les listes (À réaliser, Équipe, Campagnes) n'ont **aucune recherche**. Une recherche globale centrale existe sur l'accueil (D-083) ; elle mène à la **fiche**. |
| **Diagnostic** | Avec 100 personnes, une liste d'équipe d'un directeur (toute sa ligne) peut dépasser 40 lignes : **retrouver une personne** est un besoin réel. Mais deux réponses déjà là : la recherche globale et, après la section 7, **le statut Entretien sur la fiche**. |
| **Option retenue** | Un **champ « Rechercher une personne »** au-dessus des **listes** (À réaliser, Mon équipe, suivi de campagne), qui **filtre dans le navigateur** les lignes **déjà chargées** (donc déjà autorisées par le serveur) : **aucune nouvelle requête, aucun risque de droits**. |
| **À refuser** | Une recherche **sur la 9-box** : c'est une grille visuelle de 9 cases, le filtre « Service » suffit ; chercher un nom dans la grille revient à **cibler une personne dans une vue de potentiel**, ce que la règle « jamais de potentiel en dehors de l'onglet » évite. |

| Fiche | Valeur |
|---|---|
| Classification | **Amélioration V1.1** (listes) ; 9-box : **refusée** |
| Complexité | **S/M, 3 h** (filtre du navigateur, test d'accessibilité du champ, état « aucun résultat ») |
| Priorité | **P3** (P2 si l'équipe constate la lenteur en démonstration) |
| Risque | Faible. Attention à ne **pas** filtrer sur le contenu de l'entretien (D-084, point 3 bis) : **nom, prénom, service seulement** |

---

## 7. Informations Talent sur la fiche collaborateur vue par le RH

**État actuel** (`collaborateurs/[id]/page.tsx`, `blocEntretiensFiche`) : la fiche affiche déjà « Entretiens et objectifs » : les **objectifs du dernier annuel signé** et les **3 derniers entretiens** (campagne, date de signature, niveau d'évaluation, évolution). Le serveur contrôle le périmètre (soi-même, RH en vue RH, manager de la ligne en vue manager). **Aucun potentiel, aucune case 9-box** (C3). Il **manque** : entretien en cours, campagne en cours, statut global, prochain attendu, entretien professionnel.

**Règles à respecter** : la fiche **ne montre jamais** potentiel ni 9-box ; mêmes périmètres que l'existant ; mêmes personnes exclues (freelances, stagiaires, inactifs : « Non évalué(e) ») ; pas de couleur rouge ni de mot « mauvais » : c'est un **statut de processus**, pas un jugement.

**Proposition de présentation** (une seule carte, celle qui existe, enrichie ; aucun nouvel écran) :

```
┌─ Entretiens et objectifs ───────────────────────────────────────┐
│  ● En cours                                                      │  statut global : pastille + texte
│    Campagne « Entretien annuel 2027 » : étape « Soumis »         │  campagne en cours + étape
│    à signer avant le 31/03/2027                                  │
│ ─────────────────────────────────────────────────────────────── │
│  Dernier entretien annuel          Signé le 14/03/2026           │
│  Dernier entretien professionnel   Aucun enregistré              │
│  Prochain attendu                  Professionnel : avant le       │
│                                    14/03/2028 (2 ans)            │
│ ─────────────────────────────────────────────────────────────── │
│  Objectifs du dernier entretien signé                 (existant) │
│  Les 3 derniers entretiens                            (existant) │
│                                [ Ouvrir l'entretien en cours ]   │  seulement si droit
└──────────────────────────────────────────────────────────────────┘
Statut global : À jour · En cours · À planifier · Non concerné(e)
```

| Élément | Règle proposée | Question ouverte |
|---|---|---|
| Statut global | **À jour** (dernier entretien signé et aucune campagne ouverte), **En cours** (entretien d'une campagne ouverte), **À planifier** (aucun entretien depuis le dernier cycle), **Non concerné(e)** (freelance, stagiaire, inactif, arrivé depuis moins de 6 mois ?) | Seuil d'ancienneté : **à décider par rh-metier** |
| Campagne en cours | Nom, étape de l'entretien (Brouillon / En cours / Soumis / Vu / Signé), date de clôture | Aucune |
| Dernier entretien annuel / professionnel | Date de signature, **sans** note pour le professionnel (RG-ENT-11) | Aucune |
| Prochain attendu | **Professionnel : dernier + 2 ans** (repère légal, à revérifier). **Annuel : pas de date inventée** : « Prochaine campagne à lancer par le RH » | Une règle « annuel = dernier + 12 mois » serait **inventée** : à ne pas écrire sans décision |
| Lien « Ouvrir » | Seulement pour la personne évaluée, l'évaluateur ou le RH en vue RH (droits existants) | Aucune |

| Fiche | Valeur |
|---|---|
| Classification | Version **allégée** (statut global, campagne en cours, dernier entretien) : **Amélioration V1** si l'équipe l'admet comme anomalie de recette ; « prochain attendu » et professionnel : **Amélioration V1.1** (règle à poser) |
| Valeur utilisateur | **Forte** pour le RH : voir où en est une personne **sans quitter la fiche**, c'est « un besoin = une expérience » ; remplace en partie la recherche de la section 6 |
| Impact métier | Prépare le suivi des 2 et 6 ans (V3 People Insights) |
| Complexité | Allégée : **M, 5 h** (calcul côté serveur, après le contrôle de périmètre existant ; tests de droits avec les 3 rôles) ; complète : **M/L, 8 h** |
| Dépendances | Règles « non concerné » et « prochain attendu » (rh-metier) ; rgpd-securite à relire la liste des champs (aucun nouveau champ personnel, mais un **statut** nouveau) |
| Risques | Un statut « À planifier » peut sonner comme un **reproche** envers le manager ou la personne : libellé neutre. Ne jamais déduire un statut de la **note** d'un entretien |
| Priorité | Allégée **P2** ; complète **P3** |

---

## 8. UX globale et identité visuelle : analyse critique

### 8.1 Ce qui est solide (à ne pas casser)
Tutoiement et ton cohérents, **un menu par rôle sans rubrique grisée**, droits relus côté serveur, jeu de couleurs centralisé et contrastes mesurés, passe graphique faite (boutons à 10 px, tableaux à 48 px, champs à 3:1, Jules réduit), 1056 tests. **Le changement de vue** (Mon espace / Administration) est un schéma **déjà connu** (Factorial, Personio, Lucca ont leur « espace salarié / espace admin »).

### 8.2 Faiblesses, incohérences, zones « prototype » (à confirmer visuellement)

| # | Constat | Gravité | Source |
|---|---|---|---|
| U1 | **Icônes du menu détournées** : Recrutement = **calendrier**, Entretiens = **historique**, Absences = **fichier**, Imports = **envoi**. Neuf icônes pour tout le produit ; un recruteur ne cherche pas un calendrier. Le signe le plus « prototype » de l'écran | Moyenne, très visible | `navigation.ts` |
| U2 | **Barre du bas à 6 entrées pour le RH** (Accueil, Absences, Recrutement, Entretiens, Collaborateurs, Imports) à 390 px : environ 65 px par entrée, libellés tronqués ; la norme mobile est **5 au plus**. Imports sur téléphone est un usage improbable | Moyenne | `entreesBas` |
| U3 | **Le changement de vue recharge toute la page** (`window.location.assign`) puis la bulle disparaît (section 4) : le moment « magique » du produit est le moins soigné | Moyenne | `SelecteurVue.tsx` |
| U4 | **Vocabulaire non unifié** : « Entretiens » (menu), « Talent & Performance » (documents), « Talents » (onglet), « Mon entretien » (onglet) | Faible | libellés |
| U5 | **Entretiens pour le RH : 4 onglets** dont un « Mon entretien » qui mélange moi / les autres (section 2) ; Talents (9-box) à côté de la gestion de campagne | Moyenne | `onglets.ts` |
| U6 | Quatre **familles d'écrans** par module (GTA, Recrutement, Entretiens, Assistant) : le design system les harmonise, mais l'**assistant** (E4) et les onglets (E5) étaient les plus éloignés ; passe à **rejouer sur l'URL publique** (D-088) | Moyenne | `design-system.md` |
| U7 | Écrans **denses** (Kanban, 9-box, suivi de campagne) sans **vues enregistrées** ni **raccourcis clavier** (le « Cmd+K » de Linear, Attio, Notion) | Faible aujourd'hui | absence |
| U8 | Terracotta `#B5472A` (action) et rouge brique `#8A1F12` (erreur) sont **dans la même famille** : sur un bouton principal à côté d'un message d'erreur, la distinction par la seule couleur est faible | Faible, accessibilité | charte |
| U9 | Aucun **tableau de bord RH** (QTB-04) : l'accueil du RH doit dire « qu'est-ce qui m'attend ? » ; l'accueil collaborateur a été enrichi (D-086), pas celui du RH | Moyenne | roadmap |

### 8.3 Mon avis sur l'identité « jules. »

| Élément | Avis franc |
|---|---|
| **Nom + point final + slogan** | **Le meilleur actif.** Mémorisable, humain, rare dans le secteur (Lucca, Factorial, Personio, Workday sont des noms de marque sans personnalité). À garder |
| **Terracotta chaud + papier** | **Différenciant** face au bleu ou violet standard (de mémoire : Lucca bleu, Personio bleu sombre, Linear violet/gris, Attio presque neutre). Plus proche de Notion dans la chaleur, plus rare que le corail de Factorial. **Risque** : donne un air « grand public / éducation » s'il est étalé ; il doit rester un **accent** (boutons, liens, point du logo) sur des surfaces calmes |
| **Mascotte** | **Atout d'adoption** (onboarding, écrans vides, confirmations, 8 intentions du copilote) : un Duolingo du RH est un angle que les concurrents n'ont pas. **Handicap** en zone de travail : D-087 a réduit à raison. Garder **hors** des tableaux, des Kanban et des listes |
| **Pilule** | Les **boutons** en rayon 10 px (D-087) sont le bon choix : c'est la grammaire Linear / Attio. La pilule gardée pour badges, puces, avatars est cohérente |
| **Typographie** (Bricolage Grotesque en titres) | Expressive, **trop** pour des tableaux ; bonne pour accueil et titres de page ; D-087 a limité à 32 px. Pas de changement |
| **Écart réel avec Linear / Attio / Notion** | Il ne vient **pas** de la couleur, mais de la **densité maîtrisée, du clavier, de la rapidité perçue, de la qualité des états vides et des tableaux filtrables**. Changer de couleur ne comblerait rien |
| **Écart avec Lucca / Factorial / Personio** | Eux gagnent par la **profondeur fonctionnelle** (paie, temps, notes de frais) que Jules n'a pas et n'aura pas ; Jules gagne par la **simplicité et la chaleur** : à assumer en soutenance comme un choix, pas à cacher |

### 8.4 Propositions priorisées (sans refonte avant la soutenance)

| Prio | Proposition | Effort | Risque | Effet |
|---|---|---|---|---|
| **P1** | Corriger la bulle du changement de vue (section 4) | S 1 h | Nul | Rétablit le moment clé de la démo |
| **P2** | **Jeu d'icônes cohérent** pour le menu (6 à 8 pictogrammes dédiés : personnes, absence/valise, offres, entretiens/bulle, import) et alignement des libellés | S/M 3 h | Faible (visuel seul ; le test d'accessibilité reste valable : texte + icône) | Réduit le plus l'effet « prototype » |
| **P2** | Barre du bas du RH à **5 entrées** : Imports reste sur ordinateur (accessible depuis « Collaborateurs » sur mobile) ; **à soumettre à l'équipe** (touche D-076) | S 2 h | Faible | Mobile propre à 390 px |
| **P2** | Rejouer sur l'URL publique la passe graphique (D-088) et **vérifier chaque écran à 390 px** | S 2 h | Nul | Évite une surprise de soutenance |
| **P3** | Même mise en page d'**états vides** (Jules + une phrase + une action) pour GTA, Recrutement, Entretiens | M 4 h | Faible | Cohérence |
| **P3 / V2** | **Palette de commande « Cmd+K »** qui est l'entrée naturelle de **Jules Copilot** (V2) | L | Moyen | Image « moderne », sans nouvel écran |
| **P4** | Vues enregistrées, tableau dense en option, tableau de bord RH | L | Moyen | V3 |
| **Refusé** | Changer de couleur, de nom, de police, de mascotte, ajouter un mode sombre, animations d'écran, nouveau logo | — | Régression d'accessibilité, retard | Aucun gain démontrable avant le 13/01 |

---

## 9. Cohérence avec la roadmap validée

| Version | Sujets de cette revue concernés |
|---|---|
| **V1 (stabilisation)** | Bulle (bug), « Offres ouvertes », fiche Talent allégée, « Mon entretien » en vue Collaborateur, icônes |
| **V1.1 (après la soutenance)** | Campagnes préremplies, liste nominative de clôture, modèles de refus à copier, recherche dans les listes, fiche Talent complète |
| **V2 Jules Copilot** | Fiches de navigation (« Où voir mes offres ? ») mises à jour avec les libellés par rôle ; palette Cmd+K |
| **V3 Smart HR** | Next Best Action : proposer la campagne, rappeler l'entretien professionnel (2 ans), fin de période d'essai ; People Insights ; envoi de messages ; vivier avec consentement |
| **V4 Skills & Mobility** | « Opportunités », « Postuler » **confidentiel**, indicateur « ouverte en interne », rapprochement de compétences (RG-REC-19) |
| **V5 Career Copilot** | « Carrières » (parcours, souhaits de mobilité déjà recueillis dans l'entretien) |

---

## 10. Tableau de synthèse

| # | Sujet | Classification | Priorité | Effort |
|---|---|---|---|---|
| 4 | Bulle tronquée au changement de vue | **Bug V1** | **P1** | S, 1 h |
| 1 | « Offres ouvertes » pour le collaborateur | Amélioration V1 | **P1** | S, 1,5 h |
| 7a | Fiche Talent allégée (statut, campagne, dernier entretien) | Amélioration V1 (si admise comme anomalie) | P2 | M, 5 h |
| 2 | « Mon entretien » en vue Collaborateur (RH et manager) | Amélioration V1 (interface seulement) | P2 | S/M, 3 h |
| 8a | Icônes du menu cohérentes | Amélioration V1 | P2 | S/M, 3 h |
| 8b | Barre du bas à 5 entrées (RH) | Amélioration V1 (à arbitrer) | P2 | S, 2 h |
| 8c | Passe visuelle sur l'URL publique à 390 px | Recette | P2 | S, 2 h |
| 6 | Recherche dans les listes d'entretiens | Amélioration V1.1 | P3 | S/M, 3 h |
| 3 | Campagnes standard préremplies (A) | Amélioration V1.1 | P3 | M, 5 à 6 h |
| 5.2 | Modèles de message de refus à copier | Amélioration V1.1 | P3 | M, 4 à 5 h |
| 5.1 | Liste nominative à la clôture ; refus par sélection | V1.1 | P3 | S 2 h ; M/L 6 à 8 h |
| 7b | Fiche Talent : prochain attendu, professionnel | Amélioration V1.1 | P3 | M, 3 h en plus |
| 3 | Cycle annuel (C) en mode « Jules propose » | Évolution V3 | P4 | L |
| 5.2 | Envoi réel d'e-mails de refus | Évolution V3+ | P4 | L, 12 à 20 h |
| 5.3 | Vivier de candidats | Évolution V3+ | P4 | L+, 20 h et plus |
| 1 | « Opportunités » + postuler | Évolution V4 | P4 | L |

---

## 11. Lot proposé : « V1 bugs et améliorations courtes avant la soutenance »

| Ordre | Contenu | Heures |
|---|---|---|
| 1 | Bulle du changement de vue (correction + cas de recette à 1280 et 390 px) | 1 |
| 2 | « Offres ouvertes » pour le collaborateur (menus, titre, assistant, tests) | 1,5 |
| 3 | Fiche Talent allégée (statut global, campagne en cours, dernier entretien ; droits testés avec 3 rôles) | 5 |
| 4 | « Mon entretien » en vue Collaborateur, RH et manager (interface seulement) | 3 |
| 5 | Jeu d'icônes cohérent du menu | 3 |
| 6 | Passe visuelle sur l'URL publique à 390 px et rejouer la recette de la passe graphique | 2 |
| | **Total** | **15,5 h** |
| | **Marge de sécurité de 20 %** (retests, aller-retour du testeur) | **+3 h, soit environ 18,5 h** |

**Ordre de coupe si le temps manque** : on retire d'abord 5, puis 4, puis 3. **Ne jamais retirer 1.** Ce lot tient en 3 à 4 jours de travail d'un développeur, avant le **10/01/2027** ; **aucune migration de base** n'est nécessaire (important : l'accès Supabase reste bloqué, D-084).

## 12. À refuser ou à reporter, et pourquoi

| Idée | Décision | Pourquoi |
|---|---|---|
| E-mails de refus **envoyés** | **Reporter V3+** | Fournisseur, domaine, sous-traitant RGPD, 12 à 20 h ; candidats fictifs ; risque d'envoi à de vraies adresses. Les modèles à copier couvrent 90 % du gain |
| Vivier + recherche plein texte | **Refuser (V1 et V1.1)** | Nouvelle finalité RGPD (consentement, purge), profilage proche de RG-REC-27, aucune donnée d'étude ou de localisation, volume insuffisant avec 100 salariés |
| Bibliothèque de modèles de campagne (B) | **Refuser** | Un écran de plus pour un contenu **fixé par le CDC** |
| Campagne « période d'essai » | **Refuser comme campagne** | Événement individuel, sensible (D-086) ; rappel en V3 |
| Cycle annuel automatique lancé seul | **Refuser** | 100 notifications sans décision humaine ; seul « Jules propose » en V3 |
| « Mobilité », « Carrières », « Opportunités » maintenant | **Reporter** (V4, V5) | Promettent un « Postuler » qui n'existe pas |
| Recherche dans la 9-box | **Refuser** | Cibler une personne dans une vue de potentiel ; le filtre « Service » suffit |
| Refus par sélection multiple | **Reporter V1.1** | Existe déjà à la clôture ; peu de volume à démontrer |
| Refonte de l'identité (couleur, nom, police, mascotte, mode sombre) | **Refuser** | Aucun gain démontrable avant le 13/01 ; risque d'accessibilité et de retard |
| Durcir le serveur pour « Mon entretien » | **Refuser** | Pas de fuite ; casserait notifications et signature |

## 13. Arbitrages demandés à l'équipe (3 au plus)

1. **Gel D-089 : admettre les points 2, 3, 4 et 5 du lot comme « anomalies de recette utilisateur » ?** Recommandation : **oui pour 1 et 2 (bug et libellé), oui pour 3 (fiche allégée), 4 et 5 seulement s'il reste du temps après le 20/12.** Sinon tout passe en V1.1 sauf la bulle.
2. **Libellé collaborateur : « Offres ouvertes » aujourd'hui, « Opportunités » en V4 ?** Recommandation : **oui**. Alternative « Postes à pourvoir ». À l'équipe de choisir le mot, pas de conséquence sur le reste.
3. **Candidats : modèles de message à copier en V1.1 (sans envoi), et aucun vivier avant V3 ?** Recommandation : **oui aux deux**, avec la règle que **le commentaire interne du RH n'est jamais repris dans le message au candidat**.

**À consigner dans `decisions.md` (par l'orchestrateur, après décision)** : réécriture de RG-ENT-13 (manager et « son entretien »), RG-ENT « prochain attendu » (rh-metier), libellé par rôle dans la matrice et le README, et mention « refus à la clôture déjà automatique » dans le rapport L4.
