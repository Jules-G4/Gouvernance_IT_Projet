# Challenge produit : télétravail et repos compensateurs (retours de Marie-Lou, 02/12/2026)

> Skill product-owner. Source : onglet « Suivi - 01/12/2026 GTA » (lignes « Télétravail », « Période d'astreinte », « Intervention sur astreinte », « Repos travail de nuit », « Repos compensateur d'astreinte »). Demande de l'équipe du 02/12/2026 : lancer ces chantiers.
> Contexte : gel le **10/01/2027 à 23 h 59** (39 jours), D-092 et D-116, tout le monde au forfait jours (D-149), **aucune donnée d'horaires, de nuits ou d'astreintes dans le CSV**, paie hors périmètre, soldes en jours (CP, RTT).
> Statut : **Proposé**, aucune règle écrite, rien codé.

## 1. Notes /50

Ordre des critères : clics, simplicité, valeur, CDC, RGPD, mobile, cohérence Jules, cohérence produit, modernité, soutenance (/5 chacun).

| Option | Détail | Total | Verdict |
|---|---|---|---|
| **A1. Télétravail, version minimale** : un type « Télétravail » dans le formulaire existant, accord du manager puis du RH dans les listes existantes, trois contrôles (ancienneté, quota, double accord) | 4, 3, 5, 3, 4, 4, 4, 4, 4, 4 | **39** | **Go** |
| **A2. Télétravail complet** (planning d'équipe dédié, jours fixes récurrents, statistiques, politique par service) | 2, 1, 3, 2, 3, 2, 2, 2, 3, 3 | **23** | **No go** |
| **B1. Repos compensateurs, version minimale** : le manager ou le RH **déclare** une nuit travaillée ou une période d'astreinte depuis la fiche (fenêtre existante), le serveur **crédite** un solde « Repos compensateur » en jours selon un barème fixe, consommable par un type « Repos compensateur » | 3, 2, 3, 2, 4, 3, 3, 3, 3, 2 | **28** | **Go avec réserves** (barème à fournir) |
| **B2. Astreintes et interventions complètes** (planning des astreintes, heures d'intervention, majorations) | 2, 1, 2, 2, 3, 2, 2, 2, 2, 1 | **19** | **No go** |

## 2. Pourquoi

**A1 : télétravail (Go).** C'est un vrai accord de l'entreprise, visible en démonstration, et il tient dans les écrans existants.
- Le télétravail **n'est pas une absence** mais suit le même parcours : choisir des dates, envoyer, faire valider. On l'ajoute au formulaire (groupe « Autres motifs »), sans page de plus. Libellé du menu à trancher par ux-ui : l'écran s'appelle « Faire une demande d'absence » (D-149).
- **Trois contrôles seulement** : (1) ancienneté d'au moins 3 mois au premier jour demandé ; (2) 25 jours au plus par trimestre civil (validés et en attente compris) ; (3) **double accord** : le manager d'abord, le RH ensuite, dans les listes « Demandes à valider » qui existent déjà. Aucun solde n'est touché.
- **Réserve** : le double accord est un **nouveau circuit** (aujourd'hui un seul valideur). La version minimale le garde simple : un accord du manager enregistré sur la demande, qui la fait apparaître chez le RH ; la demande n'est « Validée » qu'au second accord.

**A2 (No go)** : un planning dédié ou des jours fixes récurrents ajoutent un écran et des règles que le document de Marie-Lou ne demande pas.

**B1 : repos compensateurs (Go avec réserves).**
- **Problème de fond** : « se générer automatiquement » suppose de **savoir qui travaille la nuit ou fait une astreinte**. L'application n'a **aucune de ces données**, et en forfait jours il n'y a pas d'horaires. La seule façon d'automatiser est qu'un manager ou un RH **déclare** l'événement, et que le serveur calcule le crédit.
- **Barème inconnu** : combien de repos pour une nuit, pour une astreinte, pour une intervention ? Le document dit « vérifier avec l'agent RH ». **Sans barème, on ne peut pas coder** : c'est la première question à trancher.
- **Réserve** : cela crée un **nouveau solde** (jours de repos compensateur) et une **trace** de chaque crédit, donc une migration et une fonction SQL atomique, comme la régularisation. C'est faisable, mais c'est le chantier le plus lourd des deux.

**B2 (No go)** : planning d'astreintes, heures d'intervention et majorations relèvent de la paie et du décompte d'heures (hors périmètre, forfait jours).

## 3. Écrans

| Action | Détail |
|---|---|
| Ajoutés | **Aucun.** |
| Fusionnés | Télétravail dans le formulaire de demande existant et dans les listes « Demandes à valider ». Déclaration d'une nuit ou d'une astreinte dans une **fenêtre** de la fiche du collaborateur (même principe que « Régulariser une absence passée »). Le solde « Repos compensateur » apparaît à côté de CP et RTT dans « Mes absences » (une carte de plus). |
| Supprimés | Aucun. |
| Refusés | Planning d'astreintes, planning de télétravail, saisie d'heures. |

## 4. Version minimale à livrer avant le gel

Ordre proposé (du plus simple au plus lourd) :
1. **Deux contrôles à écrire d'abord** (petits, sans nouvelle donnée) : plafond de la réserve et anomalie de la paternité non accolée (règles RG-GTA ci-dessous, demandées le 02/12/2026).
2. **Télétravail A1** : type, trois contrôles, double accord.
3. **Repos compensateurs B1** : seulement quand le **barème** est fourni (nuit, astreinte, intervention), en jours.

Date limite réaliste pour décider du barème de B1 : **fin de semaine du 07/12/2026**, sinon B1 passe après le gel (limite à citer).

## 5. Ce qu'on refuse

Heures et horaires, planning d'astreintes ou de télétravail, majorations, paie, alertes de repos quotidien de 11 h, statistiques de télétravail par service, télétravail pour les freelances (pas de congés ni de soldes aujourd'hui, à confirmer).

## 6. Arbitrages à trancher par l'équipe (avec recommandation)

| # | Question | Recommandation |
|---|---|---|
| T1 | Le télétravail est-il un type du formulaire existant (groupe « Autres motifs ») ? | Oui |
| T2 | Ordre du double accord : manager puis RH ? | Oui (le manager connaît l'équipe, le RH contrôle l'accord collectif) |
| T3 | Quota de 25 jours par trimestre : **bloquant** ou simple alerte ? | **Bloquant** (c'est un maximum de l'accord) |
| T4 | Ancienneté de 3 mois : calculée à partir de `date_embauche` ? Freelances exclus ? | Oui ; freelances exclus (pas de contrat de travail) |
| R1 | **Barème des repos** : combien pour une nuit travaillée, une astreinte, une intervention, en jours ? | À fournir (agente RH ou accord d'entreprise) |
| R2 | Qui peut déclarer une nuit ou une astreinte : manager de la personne, RH, ou les deux ? | Les deux, jamais pour soi-même |
| R3 | Un solde « Repos compensateur » a-t-il une date limite d'utilisation ? | À fournir ; sinon pas de limite |

## 7. Points à transmettre

- **`rh-metier`** : règles RG-GTA du télétravail (ancienneté, quota trimestriel, double accord, cas limites : demande à cheval sur deux trimestres, annulation, jours fériés), du plafond de la réserve, de l'anomalie de la paternité, et du crédit de repos (dès que le barème existe).
- **`rgpd-securite`** : le télétravail n'est pas sensible ; le motif d'un repos compensateur révèle un travail de nuit ou d'astreinte, donnée d'organisation visible du manager (D-151). Journal des crédits.
- **`ux-ui`** : libellé du menu (« demande d'absence » et télétravail), carte « Repos compensateur », fenêtre de déclaration sur la fiche, message « Ton télétravail est envoyé à ton manager, puis au service RH ».
