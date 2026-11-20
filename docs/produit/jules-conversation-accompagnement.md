# Jules : barre conversationnelle et accompagnement guidé

> product-owner, 20/11/2026. Demande d'Elsa PAYAN. **Proposition, aucun code.** Sources : `assistant-copilote-v2.md`, `jules-copilote-20-fiches.md`, `jules-experience-2.0.md`, `accueil-copilote.md`, `plan-avant-soutenance.md` (chantier 9, coupure 23/12), `src/lib/assistant/` (service, fiches), `VisiteGuidee.tsx`. Sans IA générative. L'équipe tranche.

## 1. Où placer la barre (3 options)

Notes /5 : clics, simplicité, valeur, CDC, RGPD, mobile, cohérence Jules, cohérence produit, modernité, soutenance.

| Option | Cl | Si | Va | CDC | RGPD | Mob | Jul | Pro | Mod | Sou | **/50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A. Barre fixe en bas de chaque écran | 4 | 3 | 4 | 3 | 3 | 2 | 2 | 2 | 4 | 4 | **31** |
| **B. Tiroir latéral, fermé par défaut, ouvert par un bouton « Jules » dans l'en-tête (toutes pages)** | 5 | 4 | 5 | 3 | 4 | 4 | 4 | 4 | 5 | 5 | **43** |
| C. Statu quo renforcé : champ sur l'accueil + page `/assistant` | 3 | 5 | 3 | 3 | 5 | 4 | 5 | 5 | 2 | 3 | **38** |

- **A** recouvre les formulaires, le Kanban et le clavier mobile ; c'est le « chat flottant » écarté par D-075 et D-080.
- **B** : un seul bouton dans l'en-tête (pas dans le menu latéral), raccourci clavier, plein écran sur mobile. Rien ne s'affiche tant qu'on ne l'ouvre pas : Jules n'encombre pas les zones de travail. Il garde l'écran visible à côté, ce qui est indispensable pour l'accompagnement (section 3).
- **C** ne répond pas à « depuis toutes les pages » et n'accompagne rien.
- **Recommandation : B.** Il **fusionne** le champ de l'accueil (bloc « Comment puis-je t'aider ? ») et la page `/assistant` : un écran de moins (la route reste en repli mobile et pour le lien « Une question sur cet écran ? »). Alternative écartée : un second champ en plus de l'existant (double emploi).
- Nouvel écran ? Non : un composant du gabarit commun. Il remplace deux entrées existantes.

## 2. Historique : trois formes possibles

| Forme | Avantage | Limite |
|---|---|---|
| Liste de conversations (style ChatGPT) | Familière | Notion de « conversation » inutile sans IA ; gestion, titres, suppression : trop lourd |
| **Fil unique du jour + « Questions récentes »** | Simple ; on retrouve et on rejoue | Aucune |
| Fil complet sans limite | Complet | Accumule des données, hors durée utile |

**Recommandation : fil unique, effaçable, stocké dans le navigateur uniquement.**
- Le fil de la session (mémoire de l'onglet) contient les questions et les **réponses des fiches** (textes fixes, sans donnée personnelle). Il est vidé à la déconnexion et à la fermeture de l'onglet.
- « Questions récentes » : les 10 dernières, enregistrées **comme code de fiche ou d'intention** (par exemple `FICHE_09`), **jamais le texte tapé**, dans le navigateur, avec un bouton « Tout effacer ».
- Un clic sur une question récente **la repose** : la réponse est recalculée avec les droits du moment. Les réponses de données (solde, noms de candidats, entretiens) **ne sont jamais conservées**. Le fil affiche « Réponse non conservée : reposer la question ».
- Aucune table en base, aucun serveur, aucun accès par un tiers. Le journal serveur existant reste inchangé (code, rôle, vue, résultat).

## 3. Accompagnement guidé : 2 options (sans IA, code existant)

Principe : une fiche contient déjà un texte, une liste `lignes` et un lien validé contre le menu réel (`lienAutorise`). On ajoute à la fiche un **chemin** : liste de cibles (menu, bouton, onglet). Les menus se retrouvent par leur adresse (`href`) sans retoucher leur code ; une dizaine de boutons et d'onglets reçoivent un repère `data-jules`.

| Option | Cl | Si | Va | CDC | RGPD | Mob | Jul | Pro | Mod | Sou | **/50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **1. « Y aller » : le bouton navigue, la cible clignote (halo + flèche), une phrase de Jules en bulle** | 5 | 5 | 4 | 3 | 5 | 4 | 5 | 4 | 4 | 5 | **44** |
| 2. « Suivre pas à pas » : étapes 1/3, 2/3, 3/3 sur plusieurs pages, projecteur sur chaque cible | 4 | 3 | 5 | 3 | 4 | 3 | 5 | 4 | 5 | 5 | **41** |

**Option 1 (faisabilité forte, 12 à 16 h).**
- L'adresse porte un paramètre de cible (`?jules=nouvelle-offre`) issu d'une liste fermée. Un petit composant client lit le paramètre, fait défiler jusqu'à l'élément, applique un halo animé 3 secondes (réduit à un simple contour avec « réduire les animations »), puis efface le paramètre. Aucune donnée personnelle dans l'adresse.
- **Absente du DOM = pas de halo** : si la personne n'a pas ce bouton (droits), rien ne s'affiche et Jules garde son texte. Aucune règle de droit n'est dupliquée, le serveur reste l'autorité.
- Sur mobile, le halo vise d'abord le bouton de menu, puis l'entrée ; le tiroir se replie pour laisser voir.

**Option 2 (faisabilité moyenne, 20 à 28 h en plus).** Même socle, plus une mémoire d'étape (mémoire de l'onglet) qui survit aux changements de page, un compteur et « Quitter ». Même mécanique que `VisiteGuidee` (cartes numérotées, passables), mais l'intégration à l'écran réel (pages qui se rechargent, éléments absents, mobile) multiplie les cas de test.

**Recommandation : option 1 pour tous les chemins, numérotation « étape 1 sur 2 » seulement sur les 3 parcours qui traversent vraiment plusieurs pages** (création d'offre, poser un congé, onboarding). Le pas-à-pas n'est donc pas une deuxième mécanique : c'est l'option 1 répétée.

## 4. Périmètre minimal démontrable (≈ 35 à 45 h, hors refonte)

1. Tiroir de Jules dans l'en-tête (ouverture, fermeture, Échap, plein écran mobile), champ de question réutilisant `poserQuestion` sans changement de contrôles.
2. Fil de session + 10 questions récentes (codes) + « Tout effacer ».
3. Bouton « Y aller » avec halo sur **5 chemins** : Créer une offre, Poser un congé, Valider les demandes, Onboarding (Recrutement puis l'offre puis l'onboarding), Importer le fichier.
4. Tests : chaque cible d'une fiche existe dans `navigation.ts` ou dans la liste des repères ; aucune fiche ne guide vers une cible interdite au rôle ; test sur les 3 rôles et 390 px.
5. Démo de 2 minutes : « Où créer une offre ? » depuis la page Absences, Jules répond, « Y aller », la page s'ouvre, le bouton pulse.

## 5. Ce qu'on exclut

Texte libre non cadré ou IA ; réponses conservées côté serveur ; historique partagé ou lisible par le RH ; recherche dans l'historique ; export de conversation ; Jules qui clique ou écrit à la place de la personne ; notifications proactives ; chemins pour les 20 fiches (seulement 5, puis selon le temps) ; dimension animée en boucle ; voix ; pastille de nouveauté.

## 6. Risques RGPD à faire examiner par rgpd-securite

| Point | Position product-owner |
|---|---|
| **Où** est conservé l'historique ? | Navigateur seulement (onglet et stockage local) ; rien en base. Risque : poste partagé. Vider à la déconnexion. |
| **Combien de temps** ? | Fil : jusqu'à la déconnexion ou la fermeture de l'onglet. Questions récentes : 30 jours au maximum, 10 entrées, effaçables. À confirmer. |
| **Qui y a accès** ? | La personne sur son appareil. Ni le RH, ni le manager, ni l'équipe technique. À confirmer. |
| Les **questions** sont-elles des données personnelles ? | Le texte libre peut l'être (nom, situation de santé). D'où : on garde le **code** reconnu, jamais le texte tapé. À valider. |
| Les **réponses** contiennent-elles des données personnelles ? | Oui pour les intentions de données (solde, noms de candidats, entretiens, objectifs) : **non conservées**. Non pour les fiches (texte fixe) : conservables en session. |
| Conflit avec l'existant | CT-AST-12 et principe 9 de `assistant-copilote-v2.md`, plus « sans mémoire de conversation » du plan (chantier 9) : **à amender** pour autoriser cette mémoire locale limitée. |
| Paramètre d'adresse du halo | Liste fermée, sans donnée personnelle, retirée après usage ; à vérifier (journaux de navigation). |
| Questions répétées / déduction | Limite de débit actuelle conservée (60 par minute). |
| Information de la personne | Mention courte dans le tiroir : « Ton historique reste sur cet appareil. Tout effacer. » |

## 7. Impacts

- **Accueil** : le bloc (3) « Comment puis-je t'aider ? » perd son champ de question inline, remplacé par un bouton « Pose ta question à Jules » qui ouvre le tiroir (une seule entrée, un clic) ; les 4 « actions » et « À faire maintenant » restent. Les trois puces de suggestion passent dans le tiroir. `QuestionJules` est réutilisé tel quel dans le tiroir. `/assistant` devient la version plein écran du même composant (un écran de moins en pratique).
- **Refonte graphique (chantier 2, jetons + 5 écrans, figée le 12/12)** : faut-il faire cela avant ? **Non, après les jetons, avant le gel du 12/12 seulement pour l'en-tête.** Le tiroir doit être construit avec les jetons (couleurs, rayons, ombres, halo en variable), sinon il sera refait. Ordre : jetons (23-29/11) puis en-tête avec bouton Jules (la refonte doit prévoir sa place) puis tiroir et halo (14-23/12, fenêtre du chantier 9, coupure du 23/12). Le halo repose sur la couleur d'action des jetons : il suivra une éventuelle bascule de palette sans retouche.
- **Calendrier** : le tiroir passe par rh-metier (fiches des 5 chemins), rgpd-securite, ux-ui, validation humaine avant tout code. Si la coupure du 23/12 est menacée : livrer **seulement l'option 1 sans historique des questions récentes** (le fil de session suffit).

## 8. Arbitrages (3)

1. **Placement** : tiroir ouvert par un bouton « Jules » de l'en-tête, qui amende D-075 et D-080 (qui écartaient une bulle flottante, pas un panneau fermé par défaut). **Recommandé : oui, B.** Sinon option C, sans « toutes les pages ».
2. **Historique** : mémoire locale limitée (fil de session, 10 questions en codes, réponses de données jamais conservées), qui amende CT-AST-12 et le principe 9 après examen de rgpd-securite. **Recommandé : oui.** Sinon pas d'historique du tout, et la demande d'Elsa sur ce point n'est pas couverte.
3. **Guidage** : option 1 sur 5 chemins (pas-à-pas numéroté sur 3 d'entre eux), pas d'option 2 générale. **Recommandé : oui**, réalisé après les jetons de la refonte et dans la fenêtre du 14 au 23/12.
