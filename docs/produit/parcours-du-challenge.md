# Entretien de parcours « dû » — challenge produit (02/12/2026)

> **Statut : Proposée.** Étape 0 du circuit (product-owner). Rien n'est validé : les arbitrages de la section 4 attendent l'équipe (demande d'Eloïse). Source : CDC §8.1 (bonus) ; QC-05 et S-ENT-01 de `docs/regles/module-c-entretiens.md` ; proposition P1 de `module-c-revue-orchestrateur-2026-11-27.md`.

## 1. Besoin utilisateur

Le RH_ADMIN veut **savoir qui doit avoir un entretien de parcours professionnel** (C. trav. L6315-1) sans tenir un tableur. Aujourd'hui il cible lui-même la population de la campagne « parcours professionnel » : rien ne lui dit qui est concerné.

Cas du CDC : (a) personne en **1re année d'ancienneté** sans entretien de parcours ; (b) **dernier entretien de parcours de plus de 4 ans**.

## 2. Alternatives étudiées

| Option | Écrans nouveaux | Clics RH pour agir | Verdict |
|---|---|---|---|
| A. Nouvelle page « Entretiens dus » | 1 | 3 à 4 | Refusée : un écran de plus pour une liste courte |
| **B. Ligne dans « À faire » de l'accueil RH + population « Entretien dû » dans la création de campagne parcours** | **0** | **2** (ligne → campagne préremplie → lancer) | **Retenue** |
| C. Badge « Parcours dû » sur la fiche collaborateur seule | 0 | 3+ | Insuffisante seule : pas de vue d'ensemble |
| D. Statu quo (QC-05 option C) | 0 | — | Écarte le seul trou du CDC §8.1 |

**Pourquoi pas de nouvel écran** : la création de campagne existe déjà (population tous / service / contrat). On ajoute **une valeur de population** et **un compteur** sur l'accueil RH.

## 3. Note /50 (option B)

| Critère | /5 | Justification |
|---|---|---|
| Réduction des clics | 5 | Ligne d'accueil → campagne préremplie |
| Simplicité | 4 | Une règle de calcul, une population en plus |
| Valeur utilisateur | 4 | Conformité légale, fin du suivi manuel |
| Respect du CDC | 4 | Couvre le bonus §8.1 ; périodicité à confirmer |
| Respect RGPD | 4 | Date d'embauche et dernier entretien seulement ; aucun contenu d'entretien, ni note, ni potentiel |
| Compatibilité mobile | 5 | Une ligne de liste, un menu existant |
| Cohérence avec Jules | 4 | Phrase de Jules dans « À faire » |
| Cohérence avec le produit | 5 | Réutilise « À faire » et la création de campagne |
| Modernité | 3 | Alerte proactive classique |
| Impact soutenance | 4 | Prouve l'analyse du texte de loi |
| **Total** | **42/50** | **Go** |

## 4. Arbitrages à trancher (recommandation)

| N° | Question | Recommandation |
|---|---|---|
| A1 | Qui voit l'alerte ? | **RH_ADMIN seulement** (il crée les campagnes). Le manager n'a rien de nouveau ; le collaborateur ne voit pas son propre « dû ». |
| A2 | Périodicité : « 4 ans » du CDC, mais non confirmée dans les sources consultées le 27/11 | **Garder les 4 ans du CDC**, **paramètre unique** dans le code, à confirmer sur Légifrance avant le jury. |
| A3 | 1re année : échéance = date d'embauche + 12 mois ? Alerte dès quand ? | Alerte **dès 9 mois d'ancienneté** (le temps de planifier), échéance à 12 mois, **« en retard »** au-delà. |
| A4 | Personne en poste depuis plus de 4 ans **sans aucun** entretien de parcours | **Dû** (jamais fait = plus de 4 ans). Utile : les données de démo n'ont pas d'entretien de parcours signé. |
| A5 | Freelances, sortants, contrats finis | **Exclus** (cohérent avec RG-ENT : freelances exclus). |
| A6 | Un entretien de parcours en cours (non signé) | **Ne compte pas** comme fait ; la personne reste « dû », mais n'est pas proposée si elle est dans une campagne parcours déjà lancée et ouverte. |
| A7 | Lien avec le bilan des 8 ans | **Hors périmètre** (S-ENT-01 inchangé). |

## 5. Écrans ajoutés, fusionnés, supprimés

- Ajouté : **aucun**.
- Modifié : accueil RH (une ligne « À faire »), création de campagne (population « Entretien dû » pour le type parcours).
- Supprimé : aucun.

## 6. À transmettre

- **rh-metier** : RG-ENT-27 (calcul du « dû »), cas limites A3, A4, A5, A6 ; révision de QC-05 et S-ENT-01 ; vérification légale de la périodicité (A2).
- **rgpd-securite** : calcul côté serveur, réservé au RH_ADMIN en vue RH ; aucune donnée de contenu d'entretien.
- **ux-ui** : libellé de la ligne « À faire », libellé de la population, message quand personne n'est dû.
- **Déclencheurs de validation humaine** : nouvelle règle métier, modification de QC-05, nouveau choix de population (changement de parcours).
