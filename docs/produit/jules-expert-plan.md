# Jules expert : plan en lots (Recrutement, Onboarding/Offboarding, People analytics)

Statut : **proposition, à valider par Elsa avant tout code** (CLAUDE.md §7, déclencheurs 3 et 4). Cadrage de base : D-340 à D-344 (niveaux N0-N3, principes validés le 06/12). Ce document ne les refait pas, il planifie la suite.

## 1. État des lieux (code `develop`, 15/12/2026)

**Ce que Jules sait déjà** (`src/lib/assistant/`, sans LLM, déterministe) :
- Compréhension : normalisation, synonymes, fautes, score de proximité, question de précision à 2 choix (`comprehension.ts`).
- Contenu : 12 fiches historiques + 71 sujets (GTA 19, Recrutement 30, Entretiens 22), texte fixe, droits par rôle/vue, sources RG-xx.
- Données : 11 intentions calculées par les services (soldes, offres en cours, candidats en attente, reste à faire en recrutement, entretiens, objectifs, talents, campagnes, **« Y a-t-il un problème ? »**, absences à valider).
- Guidage « Y aller » : 17 chemins fermés avec halo étape par étape (`accompagnement.ts`).
- Codes d'erreur REC/CAR/ENT/IMP/GTA : message officiel + étapes (`codes-erreur.ts`).
- « Demander à la RH » (migration 40) et récaps RH agrégés (migration 41).
- **1 seule action N2** : valider une absence après « Confirmer ».
- Garde-fous : session utilisateur (pas de droit propre), journal sans donnée personnelle, limiteur, sujets interdits (salaire, santé), mémoire navigateur en liste fermée.

**Trous** :
1. **Onboarding/Offboarding** : aucun sujet dédié (quelques mentions dans les fiches Recrutement). Aucune intention de données (« qui arrive ce mois-ci ? tâches en retard ? »), aucun sujet offboarding / départs.
2. **People analytics** : aucun sujet ni intention (définition des indicateurs, « pourquoi ce chiffre ? », lecture d'un tableau, rapports). C'est le module où l'on a le plus besoin d'explication.
3. **Recrutement** : 30 sujets « comment faire », mais pas de « où en est CE candidat/CETTE offre » ni de diagnostic (« pourquoi je ne peux pas… » seulement pour Intégré).
4. **Actions** : une seule action (absence). Rien en recrutement / onboarding : déplacer un candidat, planifier, cocher une tâche d'onboarding, relancer.
5. **Pas de formulaires préremplis** (N1) : Jules guide, mais ne prépare pas la saisie.
6. **Pas de mesure** : on ne sait pas quel % de questions n'est pas compris (seuil LLM D-340 : > 20 %). Le journal enregistre le code mais pas les « inconnues » exploitables.
7. **Pas de test d'évaluation** de la compréhension (jeu de questions de référence avec taux de reconnaissance).
8. **Lisibilité des réponses** (audit §1 bis).
9. Cohérence : Jules renvoie encore vers des écrans qui bougent (Mon pipeline fusionné, onboarding déplacé, bloc « À faire » supprimé D-439). Pas de test qui vérifie que chaque lien/chemin existe encore.

## 1 bis. Audit du design des réponses actuelles (demande d'Elsa, 15/12)
Constats (rendu `TiroirJules.tsx`, texte des sujets) :
- **Mur de texte** : les 44 sujets Recrutement/Entretiens/GTA chiffrés ont un texte d'un seul paragraphe, médiane ~360 caractères, max ~450. Le « chemin, règle, raison » est fondu en 3 à 5 phrases.
- **Pas de hiérarchie** : pas de réponse courte en tête ; l'information clé (quoi cliquer) est au milieu du paragraphe.
- **Listes sous-utilisées** : `lignes` (max 10) sert aux données, jamais aux pas à suivre ; les étapes d'un « comment faire » sont en prose.
- **Actions peu visibles** : le lien « Ouvrir … » est un lien-texte sous le paragraphe ; « Y aller », « Confirmer », « Demander à la RH » n'ont pas de hiérarchie primaire/secondaire claire.
- **Un seul gabarit** pour des intentions différentes (donnée, explication, diagnostic, action à confirmer, refus).
- **Statuts** (refus, inconnue, limite) peu distincts visuellement.
- Points OK à garder : texte affiché comme texte (pas de HTML), D.A existante, accessibilité du tiroir (focus), plein écran mobile.

Cible (lot LD) : gabarit en 3 blocs : **1) réponse en une phrase** (gras) ; **2) étapes numérotées** (3 à 5 max) pour les « comment », la règle utile tenant en une phrase (pas de bloc « Bon à savoir », retiré à la demande d'Elsa le 15/12) ; **3) actions** : un seul bouton (« Y aller avec moi » ou « Confirmer »), sans lien « Ouvrir … » à côté (retiré à la demande d'Elsa le 15/12). Gabarits distincts : explication, donnée (chiffre en évidence + lien), diagnostic (liste problème → action), confirmation (récap encadré), refus/inconnue (ton neutre, suggestions de questions). Réutiliser composants et jetons existants (`base.tsx`, `ui.module.css`), 13 pouces et tablette.
Pour cela : le type `ReponseAssistant` gagne des champs structurés (`resume`, `etapes`) ; les ~70 textes sont découpés en gardant le fond identique (aucune règle changée, relecture Elsa sur échantillon).

## 2. Principes (validés, rappel)
Jules sans droit propre ; mêmes `actions.ts` et fonctions SQL que l'écran ; **« Confirmer » avant toute écriture** avec récap relu ; pas de N3 autonome ; pas de donnée personnelle dans le journal ; refus neutre identique à une donnée absente ; viser le mieux **sans LLM**.

## 3. Lots proposés (petits, ordonnés, une branch par lot)

| # | Lot | Valeur | Effort | Risques | Décision |
|---|---|---|---|---|---|
| L0 | **Mesure et jeu d'évaluation** : journal des « non compris » (code seul, jamais le texte), jeu de ~150 questions de référence par module et rôle, test Vitest du taux de reconnaissance, test « chaque chemin/lien existe dans le menu réel » | Fort : on pilote par la mesure, on évite les liens cassés | S (1 j) | Journal : ne jamais stocker le texte tapé (RGPD) | À valider : stocker un **hash/mot-clé agrégé** plutôt que le texte ? (reco : codes de proximité seulement) |
| L1 | **Base de connaissance Onboarding/Offboarding** : ~20 sujets (préparer l'arrivée, tâches, questionnaire d'intégration, suivi 90 j, dossier d'arrivée, départs, matériel, clôture) avec droits par rôle, sources RG | Fort (trou majeur) | M (1,5 j) | Contenu à relire par Elsa (règles exactes) ; ne rien inventer : tout vient de `docs/regles/` | Relecture Elsa du contenu |
| L2 | **Base de connaissance People analytics** : ~20 sujets (définition de chaque indicateur, formule, périmètre/seuil d'anonymat, lecture des goulots, rapports, comment lire un écart) | Fort (explicabilité = différenciant) | M (1,5 j) | Seuils d'anonymat à citer exactement ; aucune donnée chiffrée dans la réponse sauf agrégée déjà visible à l'écran | Idem |
| L3 | **Assistant Recrutement « je sais tout »** : connaît toutes les fonctionnalités du module ; répond aux questions sur une offre (où en est-elle, qui est en lice, qu'est-ce qui bloque), sur les candidats (étape, ancienneté dans l'étape, entretiens et avis, pièces manquantes) ; **conseille** : recommandation de candidats pour une offre (adéquation compétences, expliquée critère par critère, issue du vivier et des candidatures) ; **ouvre la fiche** d'un candidat ou d'une offre à la demande (« ouvre la fiche de … ») | Très fort (demande d'Elsa 15/12 : un vrai assistant) | L (4 à 5 j, en 2 PR : questions et ouverture de fiche, puis recommandations) | RGPD art. 22 et AI Act : aide à la décision seulement ; données candidat sensibles ; discrimination | **Décidé par Elsa (15/12)**, garde-fous du §5 bis appliqués d'office |
| L4 | **Intentions de données Onboarding/PA** : « qui arrive ce mois-ci ? », « tâches d'onboarding en retard ? », « délai d'embauche moyen ? », « où sont mes goulots ? » ; branchées sur les services existants, nombres seuls | Fort | M (1,5 j) | Périmètre manager (ligne hiérarchique, D-006) à tester ; RH en vue Manager = réponse neutre (D-270) | Aucune |
| L5 | **Accompagnement guidé étendu** : chemins pas à pas pour toutes les actions clés des 3 modules (~20 chemins : planifier entretien, refuser avec raison, lancer onboarding, cocher une tâche, ouvrir un rapport PA…) + liens « pourquoi bloqué » | Fort (« jusqu'au bout ») | M (2 j) | Maintenance des repères quand l'UI change → test L0 | Aucune |
| L6 | **Formulaires préremplis (N1)** : Jules ouvre l'écran avec champs pré-remplis (nouvelle offre depuis un poste existant, demande d'absence, planification d'entretien), rien n'est enregistré sans le bouton de l'écran | Moyen-fort | M (2 j) | Paramètres d'adresse : liste fermée, jamais de donnée libre ni d'identifiant manipulable | À valider : champs concernés |
| L7 | **Actions N2 avec Confirmer** (une par PR, dans cet ordre) : (a) cocher une tâche d'onboarding, (b) déplacer un candidat d'étape (hors Offre envoyée/Intégré = RH), (c) planifier un entretien proposé sur un créneau libre, (d) relancer (courriel interne de rappel au manager/RH). Chaque action = action serveur existante + récap + journal du code | Fort (c'est le « accompagner jusqu'au bout ») | L (4 à 5 j) | **Le plus risqué** : écriture. Contrôles serveur identiques à l'écran, id opaque relu côté serveur, test des 3 rôles + appel direct, annulation possible | **À valider action par action** (déclencheur 1/3) ; pas de suppression, pas de refus candidat, pas d'envoi externe depuis Jules |
| L8 | **Support L1/L2/L3** : « Y a-t-il un problème ? » étendu à Recrutement/Onboarding/PA (blocages détectés), fiches de résolution pour les erreurs restantes, escalade vers « Demander à la RH » pré-rédigée avec contexte technique (code, écran) | Moyen-fort | M (1,5 j) | Contexte sans donnée personnelle | Aucune |
| L9 | **UX et D.A** : tiroir cohérent (réutiliser composants/jetons existants), suggestions contextuelles selon la page (« Sur cette page, je peux t'aider à… »), vide/erreur soignés, 13 pouces + tablette | Moyen | S-M (1 j) | Ne pas alourdir l'écran : une seule entrée Jules | Validation d'écran (déclencheur 4) |
| LD | **Design des réponses** (audit §1 bis) : gabarits résumé / étapes / actions, par type de réponse ; migration des ~70 textes vers la structure ; tests de rendu | Fort (lisibilité = adoption) | M (2 j) | Découpage sans changer le sens des règles ; ne pas alourdir le tiroir | Validation d'écran (déclencheur 4) : maquette avant code, 1 exemple par gabarit |
| L10 | **Sécurité et recette** : audit rgpd-securite (matrice Jules × rôle × action, SEC-01/05/08/09/10/15), tests anti-contournement (id d'un autre périmètre, rejeu, injection dans le texte), E2E 3 rôles sur l'URL publique 13" et tablette, PV | Obligatoire | M (2 j, transversal, s'exécute par lot) | — | Aucune |
| L11 | **LLM (optionnel, J5)** : uniquement si L0 montre > 20 % de questions non comprises ; limité au **choix d'intention** (liste fermée), jamais de génération libre ni de donnée perso envoyée | Conditionnel | L | Données hors UE, coût, hallucination, AI Act | **Décision Elsa après mesure L0** |

Total estimé hors L11 : environ 18 à 20 jours-Claude, soit ~5 à 6 PR-lots utiles livrables après chaque étape.

## 4. Ordre recommandé
1. **L0** (mesure), puis **LD en premier** (les nouveaux contenus L1/L2/L3 s'écrivent directement dans le bon gabarit), puis **L1 + L2** (connaître Onboarding et PA : c'est ce qu'Elsa demande en premier).
2. **L3** (assistant Recrutement : questions, conseil, ouverture de fiche) juste après L2, puis **L4** (données Onboarding/People analytics).
3. **L5, L8, L9** (accompagnement et support).
4. **L6, L7** (formulaires préremplis puis actions N2, validées une par une).
5. **L10** à la fin de chaque lot (pas seulement à la fin).
6. **L11** seulement sur preuve.

Calendrier : 19/12 = limite fixée pour réduire l'écart best of breed ; le gel de l'application est le **10/01/2027 23 h 59**. Mis à jour le 15/12 (demande d'Elsa : assistant Recrutement « je sais tout ») : **fait** L0, L1 ; **d'ici le 19/12** LD, L2, puis **L3 (questions sur offres et candidats, ouverture de fiche)** ; **L4 et les recommandations de candidats (2e PR de L3) glissent** vers le 20/12 au 10/01 avec L5 à L8. L5 à L8 avant le gel si Elsa le souhaite, avec recette E2E ; sinon, L7 s'arrête après la 1re action.

## 5. Garde-fous transverses (checklist de chaque lot)
- Droits côté serveur (`services.ts`), refus neutre ; test 3 rôles + RH en vue Manager (D-270).
- Réponse sans nom de candidat, note, motif d'absence ni salaire ; MOTS_SENSIBLES → non mémorisable.
- Journal : code, rôle, vue, résultat seulement. Aucun texte libre.
- Action écrite : id opaque, relu serveur, récap, « Confirmer », trace, test appel direct.
- Textes dans `libelles-jules.ts` / sujets ; règles RG-xx citées ; contenu relu par Elsa.
- Cyber : SEC-01, 05 (limiteur), 08 (entrées), 09 (pas de HTML), 10 (CSRF via server actions), 15 (trace).

## 5 bis. Garde-fous de l'assistant Recrutement (nommer, conseiller, ouvrir une fiche)
Appliqués d'office (décision d'Elsa 15/12 : Jules connaît Recrutement « sur le bout des doigts » et peut parler des candidats) :
- **Mêmes droits que l'écran** : Jules agit avec la session de la personne (RLS, services existants). RH : tous les candidats ; manager : uniquement les offres qui lui sont rattachées ; collaborateur : rien. Hors droit : réponse neutre identique à une donnée absente. Aucune donnée n'est lue en dehors des services déjà utilisés par l'écran.
- **Aide à la décision, jamais décision** : une recommandation est expliquée critère par critère (compétences trouvées, étape, ancienneté) et ouvre la fiche pour décider ; **aucun rejet, aucun changement d'étape, aucun classement présenté comme définitif** sans action humaine « Confirmer » (RGPD art. 22 ; AI Act : pas de décision automatisée sur des personnes).
- **Critères autorisés seulement** : compétences, expérience liée au poste, étape, disponibilité, pièces ; **jamais** l'âge, le sexe, l'origine, la santé, la situation familiale, la photo, le nom ni l'adresse (cohérent avec le tri à l'aveugle RG-REC-128 et la vigilance RG-REC-127).
- **Notes d'entretien et avis** : lus seulement pour les personnes qui y ont droit à l'écran (RH et manager de l'offre) ; jamais recopiés dans le journal.
- **Journal** : thème + score de la question, jamais le texte tapé, jamais un nom ni un contenu de candidat. Les réponses nommant une personne ne sont jamais mémorisées dans le navigateur (non mémorisable, comme les données).
- **Ouvrir une fiche** : lien vers l'écran réel (contrôle d'accès serveur au chargement) ; un identifiant de candidat n'est jamais construit par le navigateur : Jules renvoie un lien opaque relu côté serveur.
- Entrée dans la matrice des droits (`docs/rgpd/matrice-droits.md`) et audit rgpd-securite avant merge de chaque PR du lot ; fiche à ajouter au registre des traitements (traitement d'aide à la recherche de candidats).

## 6. Questions pour Elsa
1. Ordre proposé OK (L0 → L1/L2 → L3/L4 → …) ?
2. Jules peut-il nommer une personne (candidat, collaborateur) dans ses réponses, ou seulement des compteurs + lien ? (reco : compteurs + lien)
3. Actions N2 souhaitées dans l'ordre : cocher tâche onboarding, déplacer candidat, planifier entretien, relancer. Un ordre ou un retrait ?
4. Journal des questions non comprises : accepter de stocker un score de proximité et un thème, jamais le texte ? (reco : oui)
5. Maquette LD : je te propose 3 exemples (explication, donnée, confirmation) avant de coder ?
6. Relecture du contenu L1/L2 : par Elsa, ou on valide à la recette ?
