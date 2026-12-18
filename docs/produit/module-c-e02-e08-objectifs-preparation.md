# E-02 / E-08 — Objectifs mesurables et kit de préparation : challenge produit (14/12/2026)

> **Statut : Proposée.** Étape 0 du circuit. Périmètre : module C seulement (aucun autre module modifié). Priorité 2 du prompt du 14/12 (E-02), E-08 attaché au même lot. Dépendance : E-01c (point d'étape mi-année) a besoin du % de E-02.

## 1. Besoin
Aujourd'hui un objectif n'a qu'un **statut** (Non démarré / En cours / Atteint / Non atteint, RG-ENT-15) : on ne sait pas « à combien » on en est, ni sur quoi repose l'avancement. E-02 ajoute un **% reposant sur une mesure** ; E-08 s'en sert pour que l'entretien se prépare (collaborateur et manager) au lieu de partir de zéro.

## 2. Principe : zéro nouvel écran
| Besoin | Écran réutilisé | Ajout |
|---|---|---|
| Définir le mode de mesure | Ligne d'objectif du panneau d'entretien (manager) | Champ « Mode de mesure » + cible/unité ou 3 à 5 étapes |
| Mettre à jour son avancement | Onglet « Mes objectifs » existant + bloc « Mes objectifs » de l'accueil | Carte avec barre de % et bouton « Mettre à jour » |
| Valider les mises à jour | Onglet « Mon équipe » existant | Bloc « Objectifs de l'équipe » + case à cocher en masse |
| Alerte manager | Accueil > À faire (existant) | Tâche « N mises à jour à valider » |
| Kit collaborateur | Carte de l'entretien en cours (existante) | Encart replié « Prépare ton entretien » |
| Kit manager | Panneau de l'entretien (existant) | Fiche repliable en tête |
| Récapitulatif équipe | Onglet « À réaliser » (existant) | Bouton « Préparer mes entretiens » (PDF) |

Écrans nouveaux : **0**. Blocs ajoutés dans des écrans existants : 6.

## 3. Alternatives et arbitrages
| Option | Verdict |
|---|---|
| Un seul mode (% saisi librement) | Refusée : % invérifiable, c'est le défaut à corriger |
| 3 modes (chiffré / par étapes / qualitatif) | **Retenue** (demande de l'équipe) |
| Plafonner le % à 100 | Refusée : 120 % doit se voir (« Objectif dépassé ») |
| 100 % ⇒ « Atteint » automatique | Refusée : le manager confirme le statut final |
| Mise à jour du collaborateur appliquée tout de suite | Refusée : elle s'affiche « en attente de validation » jusqu'à validation du manager |
| Signal « Performance à reconnaître (prime, augmentation…) : à étudier » | **À trancher** (voir §5) : proche de la paie (module E hors périmètre) |
| Graphique d'avancement par statut en tête de l'équipe | **Retenu, sobre** : un seul graphique (statuts) + avancement moyen pondéré ; pas de tableau de bord supplémentaire |
| Kit manager : PDF « Préparer mes entretiens » | **Retenu en dernier** dans le lot (le seul PDF exigé par le CDC §11 existe déjà ; sacrifiable sans perte de valeur métier) |
| Questions de préparation du collaborateur | Rédigées par rh-metier, 3 à 5, fixes (pas de nouveau paramétrage) |

## 4. Note /50
| Critère | /5 | Justification |
|---|---|---|
| Réduction des clics | 4 | Mise à jour en un bouton ; validation en masse |
| Simplicité | 3 | 3 modes de mesure = une notion de plus, limitée à la création de l'objectif |
| Valeur utilisateur | 5 | Suivi réel des objectifs ; préparation de l'entretien |
| Respect du CDC | 4 | CDC §8.4 prévoit statut et suivi ; % et mode de mesure sont une évolution, pas un écart ; le signal de prime est le seul point sensible |
| Respect RGPD | 4 | Objectifs = données d'évaluation, mêmes droits qu'aujourd'hui ; fiche de préparation sans potentiel ni 9-box |
| Compatibilité mobile | 4 | Cartes empilables, barres de progression |
| Cohérence avec Jules | 4 | Messages d'attente et rappels dans les cartes, pas dans les menus |
| Cohérence avec le reste du produit | 4 | Mêmes onglets, mêmes pastilles de statut, tâche « À faire » existante |
| Modernité | 4 | Barres de progression, graphique lisible |
| Impact soutenance | 4 | Démontre le suivi de la performance, visible en 2 minutes |
| **Total** | **40/50** | **Go** |

## 5. Arbitrages à trancher (recommandation)
1. **Signal « Performance à reconnaître (prime, augmentation…) : à étudier »** : l'écart avec « module E hors périmètre » existe seulement si l'on parle de prime/augmentation. **Recommandation** : libellé neutre « Objectif dépassé : à reconnaître lors de la revue RH », visible manager et RH seulement, **aucun montant, aucun calcul, aucune proposition d'augmentation** ; l'écart est alors minime et à consigner. Si l'équipe veut le libellé « prime, augmentation », c'est un écart au périmètre à valider.
2. **Qui valide une mise à jour** : l'évaluateur de l'entretien (comme RG-ENT-15) ; les autres managers de la ligne voient sans valider. À confirmer par rh-metier.
3. **Objectifs d'un entretien déjà Signé** : ils portent déjà le suivi (RG-ENT-15) ; le mode de mesure doit être choisi **à la création** (avant signature), pas après. Les objectifs déjà signés (démo CDC §8) restent en mode « Qualitatif » par défaut pour ne rien casser.
4. **Ordre de livraison** : E-02a (mode de mesure, % et validation, côté collaborateur et manager) → E-02b (tableau de bord équipe, alerte, fiche collaborateur) → E-08 (kit) → PDF récapitulatif en dernier.

## 6. À transmettre
- **rh-metier** : règles RG-ENT-40 et suivantes (formules des 3 modes, % sans plafond, cas cible = 0, jalons 3 à 5, échelle qualitative 0/25/50/75/100 avec commentaire obligatoire, validation par l'évaluateur, historique, 100 % ≠ Atteint, signal de dépassement), cas limites (cible nulle ou négative, valeur réalisée négative, objectif sans mesure existant, départ ou changement d'évaluateur en cours d'année), 3 à 5 questions de préparation.
- **rgpd-securite** : qui lit les % (évalué, évaluateur, ligne hiérarchique, RH), journalisation des mises à jour et validations, contenu autorisé de la fiche de préparation (pas de potentiel, pas de 9-box), refus côté serveur.
- **ux-ui** : carte d'objectif (barre, pastille, mention d'attente), formulaire de mesure, bloc équipe, encarts de préparation, messages.
