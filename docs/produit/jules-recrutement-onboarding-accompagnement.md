# Jules : accompagner le recrutement et l'onboarding jusqu'au bout (RH / Manager / Collab)

> product-owner, 04/12/2026. Demande d'Elsa PAYAN : « Jules ne répond pas à assez de questions et n'accompagne pas encore assez. Il devrait aider vraiment jusqu'au bout des étapes », sur le recrutement et l'onboarding, du point de vue RH, Manager et Collab. **Proposition, aucun code.** Sans IA générative (D-100). L'équipe tranche.
> **Correction du 04/12/2026 (D-270)** : cette note supposait que le manager coche des tâches d'onboarding ; D-248 le lui interdit (onboarding réservé au RH). Les lignes « Manager » de l'onboarding (inventaire, 3.1, 3.2) sont **caduques**.
> Sources : `src/lib/assistant/sujets-rec.ts` (20 sujets J-REC), `fiches.ts` (FICHE_21), `accompagnement.ts` (chemins « Y aller »), RG-REC-30 à 34, D-264, D-265, D-266.

## 1. Inventaire : ce que Jules sait aujourd'hui

| Étape du processus | RH | Manager | Collab |
|---|---|---|---|
| Faire une demande de recrutement | ❌ | ❌ | n/a |
| Traiter une demande (accepter / refuser) | ❌ | n/a | n/a |
| Créer, publier, annuler une offre, rattacher un manager | ✅ J-REC-02, 22, 23 | n/a | n/a |
| Suivre ses offres | ✅ J-REC-17, 21 | ✅ J-REC-24 | ✅ J-REC-17, 21 |
| Postuler (interne) | n/a | n/a | ✅ J-REC-16 |
| Suivre ses candidatures | n/a | n/a | ❌ |
| Kanban, ajouter un candidat, fiche, filtrer, rejeter | ✅ | ✅ | n/a |
| Planifier et noter un entretien, calendrier | ✅ | ✅ | n/a |
| Passer en Offre envoyée / Intégré | ✅ J-REC-11 (explique) | ✅ J-REC-11 (« préviens le RH ») | n/a |
| Vivier | ✅ J-REC-15 | n/a | n/a |
| **Onboarding** : retrouver la fiche | ✅ FICHE_21 | ❌ | n/a |
| Onboarding : qui coche quoi, avancement | ❌ | ❌ | n/a |
| Onboarding : fin de période d'essai | ❌ | ❌ | n/a |
| Onboarding : créer le collaborateur, lien d'activation | ✅ J-REC-14 (partiel, pas le lien) | n/a | ❌ |
| Onboarding : PDF | ✅ J-REC-13 | ❌ (non prévu) | n/a |
| « Mon arrivée » (futur collaborateur) | n/a | n/a | ❌ |
| **Et après ?** (prochaine étape selon l'état) | ❌ | ❌ | ❌ |

Constats :
1. **L'onboarding n'a que 3 réponses, toutes pour le RH.** Le manager, qui coche 5 tâches sur 6 (RG-REC-31), n'a rien.
2. **Aucun sujet « où en suis-je ? »** : Jules explique un écran, il ne dit jamais « ta prochaine étape est… ». C'est le manque d'accompagnement signalé.
3. **Le chemin « Y aller » de l'onboarding s'arrête au menu** (1 étape) ; les autres sujets n'ont pas de chemin vers l'écran précis.
4. **Trous côté amont** (demandes de recrutement) et **côté aval** (suivi des candidatures du collaborateur, activation du compte).

## 2. Options (notes /5 : clics, simplicité, valeur, CDC, RGPD, mobile, cohérence Jules, cohérence produit, modernité, soutenance)

| Option | Cl | Si | Va | CDC | RGPD | Mob | Jul | Pro | Mod | Sou | **/50** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A. Statu quo + quelques sujets en plus | 3 | 5 | 2 | 3 | 5 | 4 | 3 | 4 | 2 | 2 | **33** |
| **B. Compléter le catalogue (≈ 14 sujets) + « Prochaine étape » : une réponse qui dépend de l'état réel + chemins « Y aller » jusqu'à l'écran de l'étape** | 5 | 4 | 5 | 4 | 4 | 4 | 5 | 5 | 4 | 5 | **45** |
| C. Parcours pas-à-pas numéroté sur tout le processus | 4 | 2 | 5 | 3 | 4 | 3 | 4 | 3 | 5 | 4 | **37** |

**Recommandation : B.** Pas de nouvel écran, pas de nouvelle mécanique : on réutilise `definir`, le moteur de compréhension et les chemins existants. C est écartée (usine à gaz, multiplie les cas de test). Verdict B : **Go (45/50)**.

## 3. Contenu proposé (B)

### 3.1 « Où en est… ? » : réponses calculées selon l'état réel (le vrai accompagnement)
Une réponse dynamique, calculée **côté serveur avec les droits de la personne** (même mécanique que les réponses de données, jamais conservée) :

| Question | Point de vue | La réponse dit |
|---|---|---|
| « Où en est mon recrutement ? » | Manager | Pour chaque offre qui lui est rattachée : étape, candidats par colonne, **prochain pas** (« 2 candidats à présélectionner », « l'offre est envoyée : le RH fait le dernier pas ») |
| « Qu'est-ce que je dois faire pour l'arrivée de X ? » | Manager | Tâches restantes de sa fiche d'onboarding qu'**il a le droit de cocher** (2 à 6), fin d'essai, lien « Y aller » vers la fiche |
| « Qu'est-ce qui reste à faire en recrutement ? » | RH | Demandes à traiter, offres sans manager, cartes en Offre envoyée à intégrer, fiches d'onboarding sans collaborateur créé, tâche 1 non cochée |
| « Où en est ma candidature ? » | Collab | Ses candidatures et leur statut (le motif de refus suit la règle existante), rien sur les autres |

Chaque réponse se termine par **une seule action suivante** et son bouton « Y aller ».

### 3.2 Sujets à ajouter (réponses texte, droits comme indiqué)

| Sujet | Droits | Chemin « Y aller » |
|---|---|---|
| Faire une demande de recrutement | Manager | Recrutement > Demandes > nouvelle demande |
| Suivre / comprendre le statut de ma demande | Manager | Recrutement > Demandes |
| Traiter une demande (accepter, refuser + motif, créer l'offre) | RH | Recrutement > Demandes |
| Suivre mes candidatures, les retirer | Collab | Mes candidatures |
| Onboarding : qui coche quoi (tâche 1 = RH, 2 à 6 = manager) | RH, Manager | Fiche d'onboarding |
| Onboarding : avancement et pourquoi c'est sur 5 ou 6 | RH, Manager | Fiche d'onboarding |
| Fin de période d'essai : calcul, CDD / stage « sans objet » | RH, Manager | Fiche d'onboarding |
| Corriger la date d'arrivée | RH | Fiche d'onboarding |
| Créer le collaborateur et **envoyer le lien d'activation** (compléter J-REC-14) | RH | Créer le collaborateur |
| « Le nouvel arrivant n'a pas reçu son lien » : renvoyer, durée de validité (D-265) | RH | Fiche d'onboarding |
| Onboarding côté manager : accès à la fiche, pourquoi pas de PDF | Manager | Onboarding |
| « Mon arrivée » / activer mon compte | Futur collaborateur | voir question Q1 |
| Refuser une candidature : motif obligatoire (compléter J-REC-07 côté étapes) | RH, Manager | déjà |
| Après « Intégré » : ce que fait le manager, ce que fait le RH (comble J-REC-11 « préviens le RH ») | Manager | Onboarding |

Les sujets existants gardent leur identifiant (les tests y font référence). Les trois points de vue sont couverts : RH (6 nouveaux), Manager (6), Collab (2 + activation).

### 3.3 Chemins « Y aller »
Ajouter des chemins qui vont **jusqu'à l'écran** de l'étape, sur le modèle `creer-offre` : demande de recrutement, traiter une demande, fiche d'onboarding (cocher), créer le collaborateur, mes candidatures. L'élément absent du DOM (droit manquant) n'est pas mis en évidence : aucune règle de droit dupliquée.

## 4. Ce qu'on exclut
IA générative ou texte libre non cadré ; Jules qui coche, envoie ou crée à la place de la personne ; rappels ou e-mails proactifs (D-265) ; réponses conservées ; sujets hors recrutement et onboarding (GTA, entretiens : plus tard) ; nouvelle page ou nouveau menu.

## 5. RGPD à faire examiner par rgpd-securite
- Les réponses « Où en est… ? » sont des **réponses de données** : calculées au moment de la question, avec le périmètre de la personne (manager = offres rattachées, D-266 ; RH = tout ; collab = ses seules candidatures), **non conservées** (principe existant de `memoire.ts`).
- Aucun nom de candidat dans la réponse au manager au-delà de ce que montre déjà son écran ; pas d'e-mail, de téléphone, de CV, de note (cohérent RG-REC-30 point 4).
- Un manager ne reçoit jamais « la fiche de X » s'il n'est pas le manager rattaché : même contrôle serveur que la page.
- Journalisation : le journal serveur existant (code, rôle, vue, résultat) suffit.

## 6. Écrans
Ajoutés : 0. Fusionnés / supprimés : 0. Tout passe par le tiroir de Jules existant.

## 7. Arbitrages (à valider par l'équipe)
1. **Option B** (≈ 14 sujets + « Où en est… ? » + chemins jusqu'à l'écran). Recommandé : oui.
2. **Q1. Le futur collaborateur (compte pas encore activé) a-t-il accès à Jules ?** Il n'est pas dans l'application avant activation. Recommandé : non, son parcours reste guidé par la page « Mon arrivée » ; Jules ne couvre que le collaborateur déjà actif. Sinon, il faut une version publique de Jules (nouveau contrôle d'accès).
3. **Q2. « Où en est mon recrutement ? » pour le RH : une liste de ce qui reste (compteurs + liens), plafonnée à 5 lignes.** Recommandé : oui, plafonnée.
4. **Q3. Faut-il aussi un point de vue « RH en vue Manager » ?** Il suit déjà `T6` ; recommandé : même réponse que le manager.

## 8. À transmettre
- **rh-metier** : aucune nouvelle règle de gestion ; deux règles d'assistant (« Prochaine étape » : ordre de priorité des actions restantes ; plafond de 5 lignes) à consigner si l'équipe valide.
- **rgpd-securite** : section 5, audit des réponses de données avec les 3 profils et la vue Manager du RH.
- **ux-ui** : forme de la réponse « Où en est… ? » (liste courte + une action), libellés des boutons « Y aller », cas vide (« Rien à faire : tout est à jour »).
- **qa-e2e** : le manager non rattaché n'obtient aucune donnée d'une offre ou fiche d'onboarding ; le collab ne voit que ses candidatures ; les cibles « Y aller » existent dans le menu réel et l'écran pour chaque profil.
