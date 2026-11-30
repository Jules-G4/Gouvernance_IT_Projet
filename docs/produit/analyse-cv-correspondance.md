# Analyse des CV et correspondance avec l'offre — évaluation Product Owner

Auteur : skill product-owner. Date : 30/11/2026. Demande : Elsa PAYAN (« Je veux que quand on postule les CV soient analysés, ensuite qu'il y ait un % de matching via les mots clés, et ensuite que je puisse filtrer dessus. Je veux aussi pouvoir chercher dans le vivier et dans mes offres d'embauche des mots clés et que cela fasse sortir les CV » ; « Je ne veux pas que les RH aient à saisir. Je veux qu'elle récupère les candidatures et qu'elle ait tout pour faire un choix facile. »).
Statut : **proposition**, à valider par l'équipe (étape 4 du circuit). Aucun code.

## 1. Besoin utilisateur

**Une RH ouvre une offre et voit tout de suite quels CV collent au poste, sans rien saisir.** Aujourd'hui, elle doit ouvrir chaque CV, lire, puis saisir les compétences du candidat à la main pour obtenir le comparatif (RG-REC-19). Avec 20 candidatures, c'est 20 ouvertures et 20 saisies.

Ancrage CDC : §7.3 demande un « comparatif automatique entre les compétences du candidat et les `competences_cles` des collaborateurs occupant le poste cible ». La demande **automatise la partie candidat** (lue dans le CV au lieu d'être saisie) et ajoute un pourcentage et un filtre.

## 2. Expérience proposée : aucun écran nouveau

| Où | Ce qui change | Clics |
|---|---|---|
| **Kanban d'une offre** (FIL-01) | Chaque carte porte un badge « 67 % » ; le composant de filtres gagne « Correspondance » (≥ 25, 50, 75 %) et un tri « Correspondance » **proposé, pas par défaut** | 1 clic pour filtrer, 0 pour voir |
| **Fiche candidat** | Le bloc « Comparatif des compétences » (RG-REC-19) est **remplacé** par « Correspondance avec l'offre » : pourcentage + mots trouvés + mots manquants, rempli automatiquement depuis le CV ; la saisie manuelle des compétences devient facultative | 0 saisie |
| **Recherche des candidatures** (FIL-01, FIL-02) | La barre existante cherche aussi **dans le texte des CV** ; un résultat trouvé dans le CV affiche « Trouvé dans le CV » + un extrait court + le lien « Ouvrir le CV » | Inchangé |
| **Vivier** (FIL-03) | Même recherche dans le texte des CV ; au choix d'une offre dans « Réactiver », le pourcentage pour cette offre s'affiche sur chaque fiche | 1 clic |
| **Site carrière** | Texte d'information **version 4** : le CV est analysé pour calculer une correspondance avec l'offre, aide à la lecture du service RH, aucune décision automatique | 0 |

Écrans ajoutés : **0**. Écrans fusionnés : le comparatif manuel (RG-REC-19) est absorbé par la correspondance automatique. Écrans supprimés : 0.

**Mots-clés de référence (aucune saisie)** : compétences de l'offre (`offres_emploi.competences`, déjà saisies à la création de l'offre) **+** `competences_cles` des titulaires actifs du poste de référence (CDC §7.3, RG-REC-19 point 2). Pourcentage = mots-clés de référence trouvés dans le texte du CV ÷ nombre de mots-clés de référence.

## 3. Note

| Critère | /5 | Justification |
|---|---|---|
| Réduction des clics | 5 | Supprime l'ouverture et la saisie par candidat |
| Simplicité | 4 | Un badge, un filtre, un tri ; l'explication (mots trouvés et manquants) évite la boîte noire |
| Valeur utilisateur | 5 | « Choix facile » : tri des 20 CV en un geste |
| Respect du CDC | 4 | Prolonge §7.3 ; dépasse la lettre (pourcentage) |
| Respect RGPD | 2 | Score = profilage (art. 4, 4) ; art. 22 tenu seulement si aucune décision automatique ; contredit le texte v3 déjà accepté par les candidats ; CV scannés défavorisés |
| Compatibilité mobile | 4 | Badge et filtre dans le composant existant (FIL-04) |
| Cohérence avec Jules | 4 | Jules peut expliquer « Pourquoi 67 % ? » dans la fiche |
| Cohérence avec le produit | 3 | Contredit RG-REC-27, RG-FIL-04, RG-FIL-13, D-042 QJ-12 : à amender |
| Modernité | 5 | Attendu d'un ATS actuel |
| Impact soutenance | 5 | Démo forte ; question du jury sur l'IA et le RGPD à préparer (L4) |
| **Total** | **41/50** | **Go**, sous réserve des garde-fous du §4 (sans eux, RGPD à 1 et cohérence à 2 : 39, mais risque jury élevé) |

## 4. Garde-fous qui ne coûtent aucun clic (recommandés)

1. **Toujours expliqué** : le pourcentage n'apparaît jamais sans la liste des mots trouvés et manquants (fiche) ; info-bulle « Aide à la lecture : ne remplace pas l'examen du CV ».
2. **Aucune action automatique** : pas de refus, de déplacement dans le Kanban, de masquage ni de relance déclenchés par le pourcentage ; tri par défaut inchangé (date).
3. **« Non calculé »** (et non 0 %) quand le CV est un lien, un PDF scanné sans texte, illisible, ou quand l'offre n'a aucun mot-clé : on ne pénalise pas un candidat pour un format.
4. Le **texte extrait** n'est jamais affiché en entier, jamais exporté, et suit le sort du CV (purge, effacement, suppression du CV seul).

## 5. Arbitrages à trancher (étape 4)

| # | Question | Recommandation |
|---|---|---|
| A1 | CV déjà en base (reçus sous les textes v1 à v3 « pas de score ») | Analyser **tous les CV déjà en base** (jeu entièrement fictif), le consigner comme écart dans la section RGPD de L4 ; en production réelle, seulement les candidatures reçues sous le texte v4 |
| A2 | Qui voit le pourcentage et cherche dans les CV | RH_ADMIN : toutes les offres et le vivier ; MANAGER rattaché : ses offres seulement, jamais le vivier (règles actuelles inchangées) |
| A3 | Tri par correspondance | Proposé dans le menu de tri, jamais par défaut |
| A4 | Bibliothèque d'extraction PDF | Oui (écart au choix « code maison », pas au CDC) : `pdfjs-dist` côté serveur, consigné dans `decisions.md` et le README |

## 6. À transmettre

- **rh-metier** : nouvelles règles RG-ACV (extraction, mots-clés de référence, calcul, « non calculé », filtre et tri, recherche plein texte dans les CV, vivier) ; amender RG-REC-19 et RG-REC-27, RG-FIL-04 et RG-FIL-13 (statut « Remplacée » partiel, D-120) ; cas limites (accents, pluriels, mots composés, mot-clé de plusieurs mots, CV de 2 pages, offre sans compétence, poste sans titulaire).
- **rgpd-securite** : profilage et art. 22, texte d'information v4, droits (A2), minimisation du texte extrait, mots sensibles (RG-FIL-16) jamais utilisés comme mots-clés, journalisation.
- **ux-ui** : badge de carte, filtre et tri dans le composant FIL, bloc « Correspondance avec l'offre » de la fiche, ligne « Trouvé dans le CV » avec extrait, états « Non calculé » et « Analyse en cours ».
