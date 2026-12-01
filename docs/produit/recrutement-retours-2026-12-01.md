# Recrutement — retours de recette du 01/12/2026 : challenge produit et maquette (D-140)

Skills : product-owner (challenge) et ux-ui (parcours). Source : Google Doc de suivi, onglet « Copie de Suivi - 01/12/2026 ».

## Challenge produit

| Retour | Verdict | Arbitrage |
|---|---|---|
| Offres : n'afficher que les publiées | Retenu | Filtre de statut existant, valeur par défaut « Publiée », compteur par statut. 0 écran, 0 clic de plus pour le cas courant. |
| Statistiques : filtres service / offre / statut | Retenu | Un seul bloc de filtres en haut, bouton « Afficher » (un calcul par validation). |
| Statistiques : recherche d'offre avec propositions | Retenu | Combobox commune au Vivier (même règle de début de mot). |
| Statistiques : période en dates complètes | Retenu | « Du / Au » remplace le sélecteur d'année ; défaut = année en cours. |
| Statistiques : export Excel / CSV | Retenu (écart à RG-REC-35 point 4 validé) | Agrégats seulement, un bouton par tableau + un global. |
| Statistiques : « vision tableau de bord » | Retenu | Chiffres clés + 3 graphiques ; tableaux détaillés repliables. |
| Vivier : « Étiquettes » peu clair | Retenu, amendé | « Direction » seul aurait masqué le niveau : 2 colonnes « Direction » et « Niveau ». |
| Vivier : tri sur toutes les colonnes | Retenu | Tableau interactif commun (déjà utilisé par la liste des collaborateurs). |
| Vivier : recherche avec propositions | Retenu | Propositions = offres d'origine, directions, niveaux (jamais un nom de candidat). |
| Vivier : Jules et phrases en gris | Retenu | Retirés ; seule l'alerte d'expiration reste. |
| Calendrier | Reporté | Pas de solution attendue dans le retour. |
| Onboarding | Refusé (conserver) | CDC §7.5 et scénario de démonstration, étape 4. |

Note produit : 41/50 (moins de bruit visuel sur le Vivier, statistiques enfin pilotables ; point d'attention : la page Statistiques s'allonge, compensée par les tableaux repliables).

## Parcours et maquette (ux-ui)

**Statistiques (RH_ADMIN)**
```
[Offres][Calendrier][Onboarding][Statistiques][Vivier]
Statistiques de recrutement                              [Exporter]  ← global
┌ Filtres ───────────────────────────────────────────────────────────┐
│ Service      ☐ RH ☐ Informatique ☐ Comptabilité …                  │
│ Statut       ☐ Publiée ☐ Pourvue ☐ Annulée                         │
│ Rechercher une offre [Pa_______] ▾ Paie / Gestion de paie  Du [..] Au [..] │
│ (Offre : Paie ✕)                                                    │
│ [Afficher]  Réinitialiser les filtres                               │
└────────────────────────────────────────────────────────────────────┘
[Offres actives] [Candidatures] [Recrutements] [Délai moyen] [Taux global]
┌ Recrutements par mois (histogramme vertical, pleine largeur) [Exporter] ┐
┌ Entonnoir de conversion [Exporter] ┐ ┌ Répartition des sources [Exporter] ┐
┌ Délai moyen (par poste / par service) [Exporter] ┐
┌ Candidatures reçues par offre (Offre · Service · Statut · Nb) [Exporter] ┐
```
Messages : date inversée → « La date de début doit précéder la date de fin : la période de l'année en cours est affichée. » ; aucun résultat → « Aucune statistique disponible pour ces filtres. »
Responsive : graphiques en 2 colonnes à partir de 1024 px, 1 colonne en dessous ; l'histogramme défile horizontalement au-delà de 24 mois sur tablette.

**Vivier (RH_ADMIN)** : barre de recherche avec propositions ; filtres « Offre », « Direction », « Niveau » ; tableau Nom · Prénom · Direction · Niveau · Offre d'origine · Jusqu'au · État, chaque en-tête triable (flèche), bouton « Colonnes ».
