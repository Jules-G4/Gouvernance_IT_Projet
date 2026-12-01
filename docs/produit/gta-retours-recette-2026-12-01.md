# Challenge produit : retours de recette GTA du 01/12/2026 (Q-GTA-01 à 06)

> Skill product-owner. Source : onglet « Suivi - 01/12/2026 GTA » du document de suivi de Marie-Lou, décision D-149, questions Q-GTA-01 à 06 (`docs/decisions.md`).
> Contexte : gel de l'application le **10/01/2027 à 23 h 59** (40 jours), D-092 et D-116 (plus de nouveau chantier majeur), périmètre GTA + modules B et C. La paie (module E) est **hors périmètre**.
> Statut : **Proposé**, aucune règle écrite, rien codé. Toute suite est un déclencheur de validation humaine (CLAUDE.md §7).

## 1. Notes /50 (critères du skill, /5 chacun)

Ordre des critères : clics, simplicité, valeur utilisateur, CDC, RGPD, mobile, cohérence Jules, cohérence produit, modernité, impact soutenance.

| Chantier | Détail des notes | Total | Verdict |
|---|---|---|---|
| **Q-GTA-03** Vues semaine / mois / année et solde à une date | 4, 4, 4, 4, 5, 3, 4, 4, 4, 4 | **40** | **Go** |
| **Q-GTA-01** Nouveaux types d'absence, **version courte** (≈ 10 types, pas 40) | 4, 3, 4, 3, 4, 4, 4, 4, 3, 3 | **36** | **Go** (avec la liste réduite du §3) |
| **Q-GTA-01** Les ~40 types demandés tels quels | 2, 1, 2, 3, 3, 2, 3, 2, 2, 2 | **22** | **No go** |
| **Q-GTA-05** Contrôles : champs de l'arrêt maladie (prolongation, date d'effet, sortie autorisée) et justificatif sous 48 h | 3, 3, 4, 3, 3, 4, 4, 4, 3, 3 | **34** | **Go avec réserves** |
| **Q-GTA-05** Autres contrôles (réserve 15 j, paternité 4 j accolés, repos de nuit et d'astreinte générés) | 2, 2, 2, 3, 4, 3, 3, 2, 2, 2 | **25** | **Go avec réserves**, **reporté** : dépend de types qu'on n'ajoute pas |
| **Q-GTA-04** Rétroactivité réservée au RH (jusqu'à 2 ans) | 4, 4, 3, 3, 3, 4, 4, 4, 3, 3 | **35** | **Go**, si l'agent RH confirme la durée |
| **Q-GTA-02** Régularisations (CET, forfait jours, heures supplémentaires, indemnités) | 1, 1, 2, 2, 2, 2, 2, 2, 2, 2 | **18** | **No go** |
| **Q-GTA-06** Télétravail (workflow, quota 25 j par trimestre, 3 mois d'ancienneté) | 2, 2, 3, 2, 3, 3, 3, 2, 3, 3 | **26** | **Go avec réserves**, **reporté** : c'est un petit module, pas une absence |

## 2. Pourquoi

- **Q-GTA-03 (Go)** : le calendrier de « Mes absences » existe déjà (vue mois par défaut) ; ajouter semaine et année ne crée **aucun écran**, seulement un sélecteur. Le solde à une date se fond dans le bloc des soldes. **Réserve de fond** : les soldes viennent du CSV et sont statiques (aucune acquisition mensuelle modélisée). « Solde au 31/12 » ne peut donc que **retrancher les absences validées ou en attente jusqu'à cette date** ; il ne prévoit pas les droits acquis. À écrire noir sur blanc dans l'écran, sinon le jury y verra un chiffre faux.
- **Q-GTA-01 (liste réduite)** : 40 types noient le collaborateur dans un menu (contraire à « limiter les clics », demandé par le même document). On garde les types qui changent un calcul ou un droit (§3) et on groupe le menu : **les plus utilisés d'abord, le reste sous « Autres motifs »** (même écran, pas de page de plus).
- **Q-GTA-05 (maladie)** : le champ « Prolongation Oui/Non », la date d'effet et la sortie autorisée tiennent dans le formulaire existant. Le plafond « 184 jours » n'est **pas une règle légale générale** : c'est une règle de convention ou d'entreprise à faire confirmer par l'agent RH avant de l'écrire.
- **Q-GTA-04** : un RH qui régularise une absence passée est un besoin réel. Mais la durée de 2 ans est une règle d'entreprise à confirmer ; aujourd'hui le passé est interdit sauf Maladie (RG-GTA-67).
- **Q-GTA-02 (No go)** : ces régularisations sont des écritures de **paie** (majorations d'heures supplémentaires, titres-restaurant, allocation de nuit), donc le module E hors périmètre, et elles ne se démontrent pas en 2 minutes. À mettre en feuille de route.
- **Q-GTA-06 (reporté)** : le télétravail n'est pas une absence ; il demande un quota par trimestre, une ancienneté minimale et un double accord (manager et pôle RH). C'est un module en soi. Le document de Marie-Lou le propose lui-même comme chantier à lancer auprès de l'agent RH.

## 3. Liste courte proposée pour Q-GTA-01 (à valider par l'agent RH)

Aujourd'hui : Congés payés, RTT, Maladie, Absence non rémunérée (+ « Autre » pour freelances et stagiaires).

À ajouter (**10 types**), chacun avec une raison d'être concrète :

| Type | Pourquoi le garder | Solde touché |
|---|---|---|
| Accident du travail / de trajet | Distinct de la Maladie (justificatif, suivi RH) | Non |
| Congé naissance ou adoption | Règle légale propre | Non |
| Congé paternité | Règle légale propre | Non |
| Congé pour événement familial (dont décès, mariage) | Durées légales fixes | Non |
| Congé de proche aidant (soins famille) | Règle légale propre | Non |
| Deuil d'un enfant | Jours supplémentaires légaux | Non |
| Journée école (alternant) | Spécifique aux 8 alternants du fichier | Non |
| Congé révision (alternant) | Idem, cité dans le document | Non |
| Réserve militaire / police / sapeur-pompier | Plafond cumulé de 15 jours par an à confirmer | Non |
| Heures syndicales | Motif protégé | Non |

**Écartés** (les ~30 autres de la liste de Marie-Lou : compte épargne-temps, repos compensateurs, crédits d'heures, astreinte, bons de délégation, etc.) : ils dépendent d'accords d'entreprise, de la paie ou d'un décompte d'heures que l'application n'a pas (tout le monde est au forfait jours, D-149).

## 4. Écrans

| Action | Détail |
|---|---|
| Ajoutés | **Aucun.** |
| Fusionnés | Types supplémentaires dans le menu « Type » existant (groupe « Autres motifs ») ; vues de calendrier et solde à une date dans « Mes absences ». |
| Supprimés | Aucun. |
| Refusés | Écran de régularisations RH (Q-GTA-02), écran de télétravail (Q-GTA-06). |

## 5. Ordre proposé avant le gel

1. **Q-GTA-03** : vues et solde à une date (40/50, rapide, visible en démonstration).
2. **Q-GTA-01 liste courte** : 10 types, sans règle de calcul nouvelle (aucun ne touche un solde), les plus utilisés en tête.
3. **Q-GTA-05 maladie** : champs prolongation, date d'effet, sortie autorisée ; rappel au manager si le justificatif manque après 48 h.
4. **Q-GTA-04** : rétroactivité RH, **seulement** si l'agent RH confirme la règle.

Après le gel ou en feuille de route : Q-GTA-02, Q-GTA-06, autres contrôles de Q-GTA-05, forfait heures (D-149).

## 6. Arbitrages à trancher par l'équipe (avec recommandation)

| # | Question | Recommandation |
|---|---|---|
| A1 | Liste courte de 10 types au lieu de 40 ? | Oui |
| A2 | Régularisations de paie : hors périmètre ? | Oui, feuille de route |
| A3 | Télétravail : reporté ? | Oui (module à part) |
| A4 | Solde « à une date » : afficher la mention « droits acquis non inclus » ? | Oui, obligatoire |
| A5 | Rétroactivité : durée à confirmer par l'agent RH (2 ans ?) | Attendre la réponse ; en attendant, RH seul, sans plafond codé |
| A6 | Ordre §5 | Valider |

## 7. Points à transmettre

- **`rh-metier`** : règles RG-GTA pour les 10 types (durée légale ou « libre », justificatif, qui valide, imputation sur un solde ou non), champs de l'arrêt maladie et délai de 48 h, rétroactivité RH, mention du solde à une date. Questions à l'agent RH : 184 jours, 15 jours de réserve, 2 ans de rétroactivité.
- **`rgpd-securite`** : justificatif d'arrêt maladie = donnée de santé (le manager ne doit jamais voir le type ; R-ABS-05 déjà identifié) ; les nouveaux types « deuil », « accident du travail », « proche aidant », « heures syndicales » révèlent aussi une situation personnelle ou une activité syndicale (**donnée sensible**) : le manager voit « Absence », jamais le motif.
- **`ux-ui`** : menu Type groupé (« Les plus utilisés » puis « Autres motifs »), sélecteur Semaine / Mois / Année, bloc « Solde au [date] » avec sa mention, en 13 pouces et en tablette.
