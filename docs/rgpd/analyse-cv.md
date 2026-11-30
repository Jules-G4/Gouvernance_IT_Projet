# Analyse automatique des CV et correspondance avec l'offre — droits, RGPD, sécurité

Auteur : skill rgpd-securite. Date : 30/11/2026. Règles auditées : RG-REC-54 à 61 (`docs/regles/module-b-recrutement.md` §12), RG-FIL-19 à 22 (`docs/regles/filtre-candidatures.md`). Évaluation produit : `docs/produit/analyse-cv-correspondance.md`.
Statut : **avis proposé**, à valider avec la spécification (étape 4). Les articles cités le sont de mémoire, **non relus sur Légifrance ou EUR-Lex** : à vérifier avant le rapport final.

## 1. Qualification

| Question | Réponse | Conséquence |
|---|---|---|
| Est-ce du **profilage** (RGPD art. 4, 4) ? | **Oui** : on évalue l'adéquation d'une personne à un poste à partir de ses données. | Information des candidats obligatoire (art. 13 et 14) ; droit d'accès à la logique (art. 15, 1, h) ; analyse d'impact (AIPD) recommandée en production. |
| Est-ce une **décision exclusivement automatisée** (art. 22) ? | **Non, à condition** que le pourcentage ne déclenche aucune action et qu'un humain examine chaque candidature (RG-REC-59). | RG-REC-59 est **la** condition de licéité : un seuil éliminatoire, un refus ou un masquage automatique ferait basculer dans l'art. 22. |
| **Base légale** | Mesures précontractuelles à la demande du candidat (art. 6, 1, b) pour l'examen de sa candidature ; le calcul en est un moyen. | Inchangée par rapport au module B. |
| **AI Act** (règlement (UE) 2024/1689, annexe III, point 4, a : systèmes destinés à « filtrer les candidatures » et « évaluer les candidats ») | Le calcul est une **règle fixe et explicable** (comptage de mots-clés), sans apprentissage ni inférence : à notre avis **ce n'est pas un « système d'IA »** au sens de l'art. 3, 1. **Position à défendre, pas une certitude.** | À écrire dans L4 (perspectives) : passer à un modèle d'IA (IA générative, apprentissage) ferait entrer l'outil dans la catégorie **à haut risque** (obligations lourdes). Ne pas le faire avant le gel. |
| **CNIL, référentiel recrutement** | Les outils d'aide au tri sont admis s'ils sont **transparents**, **pertinents** (liés au poste) et **sous contrôle humain**. | Mots-clés = compétences du poste (RG-REC-55) ; explication toujours visible (RG-REC-58) ; contrôle humain (RG-REC-59). |

## 2. Information des candidats : texte d'information version 4

Les versions 1 à 3 (immuables) disent : « Aucune décision n'est prise automatiquement : pas de score, pas de tri automatique. » Cette phrase **devient fausse** : une **version 4** est obligatoire **avant** toute analyse d'une nouvelle candidature du site.

Phrase proposée pour remplacer la fin de « Qui les voit » (à ajuster par ux-ui, sans changer le sens) :

> « Votre CV est lu automatiquement pour repérer les compétences demandées par l'offre : le service RH voit un pourcentage de correspondance et la liste des compétences repérées. C'est une aide à la lecture : chaque candidature est examinée par une personne, et aucune décision n'est prise automatiquement. Vous pouvez demander quelles compétences ont été repérées dans votre CV. »

- Le droit d'accès « à la logique » (art. 15, 1, h) est tenu : le RH_ADMIN peut répondre avec la liste trouvés / manquants de la fiche.
- **Candidatures reçues sous v1 à v3** (question Q-CV-01) : en exploitation réelle, **ne pas les analyser** (la promesse « pas de score » leur a été faite). Dans le projet, toutes les données sont **fictives** : l'analyse de tous les CV est acceptable **à condition d'être écrite comme écart** dans la section RGPD de L4 (RG-REC-60).
- Les candidatures saisies par le RH ou internes (RG-INT) n'ont pas de texte d'information propre : à ajouter dans la mention d'information du module B (rapport L4) et dans l'aide de l'écran « Postuler » (candidature interne).

## 3. Minimisation et données sensibles

| ID | Mesure | Règle |
|---|---|---|
| ACV-M1 | Le texte extrait est stocké **séparément** de la carte, dans une table sans aucune règle d'accès pour la clé publique ni pour un utilisateur connecté (RLS fermée) ; lecture seulement par des fonctions serveur qui renvoient **un pourcentage, des listes de mots-clés ou un extrait de 160 caractères**, jamais le texte entier. | RG-REC-54, 58 |
| ACV-M2 | Texte limité à 50 000 caractères ; supprimé **dans la même opération** que le CV (purge, effacement, suppression du CV seul, vivier). | RG-REC-54, 61 |
| ACV-M3 | Un CV peut contenir des données de l'art. 9 (santé, handicap, religion…) que le candidat a écrites malgré la consigne : **aucune recherche** sur un mot sensible (RG-FIL-16) et **aucun mot-clé** sensible (RG-REC-55 point 3). Filet, pas garantie (S-FIL-07). | RG-FIL-21 point 4 |
| ACV-M4 | « Non calculé » plutôt que 0 % pour un CV scanné ou en lien : un format ne doit pas défavoriser un candidat (C. trav., art. L1132-1, discrimination indirecte). | RG-REC-57 |
| ACV-M5 | Aucun export (CSV, Excel, PDF) du pourcentage, des listes ou des extraits ; aucune copie dans un journal. | RG-REC-61, RG-FIL-21 point 5 |

## 4. Droits par rôle (à reporter dans `matrice-droits.md`, partie 7)

| ID | Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Contournement à tester |
|---|---|---|---|---|---|---|
| ACV-01 | Voir le pourcentage et le badge d'une carte | Toutes les offres | Offres rattachées | Jamais (pas même sur sa propre candidature interne) | Périmètre recalculé depuis la session ; aucun pourcentage dans « Mes candidatures » | 1004 ouvre « Mes candidatures » : aucun pourcentage ; appel direct de l'action du Kanban avec l'id d'une offre → refus |
| ACV-02 | Voir trouvés / manquants (fiche) | Toutes | Offres rattachées | Jamais | Idem ; fiche d'une autre offre → `AccesRefuse` | 1094 tape l'adresse d'une fiche de « Responsable paie » (rattachée à 1002) → « Accès refusé » |
| ACV-03 | Filtre et tri « Correspondance » | Oui | Ses offres | — | Seuil choisi parmi 4 valeurs fixes ; toute autre valeur ignorée | Seuil « 101 » ou « -1 » dans l'adresse → filtre « Toutes » |
| ACV-04 | Chercher dans le texte des CV | Toutes les offres + vivier | Ses offres, **jamais le vivier** | Jamais | La requête est filtrée en base par le périmètre avant la recherche ; aucun extrait hors périmètre | 1002 cherche un mot présent seulement dans un CV du vivier ou d'une offre de 1094 → aucun résultat |
| ACV-05 | « Comparer à l'offre » dans le vivier | Oui | Jamais | Jamais | Vivier déjà réservé au RH_ADMIN (RG-VIV) | 1002 appelle directement l'action → refus |
| ACV-06 | Déclencher une extraction ou un recalcul | Système seulement | Système (à l'ajout d'un CV sur ses offres) | Jamais | Aucune action publique « analyser » ; l'extraction suit uniquement l'enregistrement d'un CV autorisé | Appel direct d'une fonction d'analyse avec la clé publique → refusé (droits SQL réservés à la clé de service) |
| ACV-07 | Lire le texte extrait brut | **Personne** (ni RH) | Personne | Personne | Aucune fonction ne le renvoie | Lecture de la table avec la clé publique ou une session → 0 ligne |

## 5. Journalisation

- **Pas** de journal des recherches ni des pourcentages consultés (minimisation, RG-FIL-08).
- **Un** événement de journal sans donnée personnelle pour la **mise en service** sur les CV existants (RG-REC-60) : date, nombre de CV analysés, nombre « Non calculé ».
- Les échecs d'extraction ne sont **pas** journalisés avec le contenu du fichier : code d'erreur seulement.

## 6. Sécurité de l'extraction (bibliothèque côté serveur)

| ID | Risque | Mesure attendue |
|---|---|---|
| ACV-S1 | PDF piégé (script, boucle, fichier géant) | Extraction **côté serveur uniquement**, exécution de code du PDF **désactivée**, taille déjà limitée à 2 Mo (RG-CAR-06), **délai maximal** (5 s) puis « Non calculé » ; le refus existant des PDF avec actions (`CV_ACTIF`) reste en place |
| ACV-S2 | Bibliothèque vulnérable | Version fixée dans `package-lock.json`, déclarée dans `docs/decisions.md` et le README (écart au choix « code maison », **pas au CDC**) ; vérifier `npm audit` avant le gel |
| ACV-S3 | Extrait de recherche contenant du code HTML | Extrait affiché **comme du texte** (jamais interprété) ; test d'injection `<script>` dans un CV fictif |
| ACV-S4 | Fuite par la durée de réponse (deviner un mot d'un CV hors périmètre) | Périmètre appliqué **avant** la recherche (ACV-04), donc rien à deviner |

## 7. Questions pour l'équipe

| ID | Question | Recommandation |
|---|---|---|
| Q-CV-01 | CV déjà reçus (textes v1 à v3 « pas de score ») | Analyser tous les CV (données fictives), écart écrit dans L4 ; en réel, seulement les candidatures reçues sous v4 |
| Q-CV-02 | Le manager rattaché voit-il le pourcentage ? | Oui, sur ses offres seulement (il suit déjà ces candidatures, §7.3) |
| Q-CV-03 | Recherche dans le texte des CV pour le manager | Oui, sur ses offres seulement, jamais le vivier |
| Q-CV-04 | AIPD (analyse d'impact) | Hors projet ; à recommander dans L4 pour une mise en production réelle |

## 8. Cas à transmettre à qa-e2e

ACV-01 à ACV-07 ci-dessus (colonne « Contournement à tester ») ; injection HTML dans un CV fictif (ACV-S3) ; PDF scanné → « Non calculé » (ACV-M4) ; recherche « handicap » refusée (ACV-M3) ; suppression du CV seul → texte supprimé (ACV-M2) ; texte d'information v4 affiché sur `/carrieres/<offre>/postuler` (§2).
