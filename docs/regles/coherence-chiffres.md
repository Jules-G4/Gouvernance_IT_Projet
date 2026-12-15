# Cohérence des chiffres entre écrans (D-371, 09/12/2026)

Contrôle demandé par Elsa : un même mot = un même périmètre, écrit sur la tuile. Base de démo au 09/12 : 310 candidatures (126 Nouveau, 93 Présélectionné, 2 Entretien planifié, 86 Refusé, 3 Intégré) sur 12 offres publiées (302), 3 pourvues (8), 4 brouillons (0).

| Indicateur (écran) | Source | Périmètre | Libellé affiché | Valeur démo |
|---|---|---|---|---|
| Accueil RH · Candidatures à trier | `chiffresDuJourRh` | colonne Nouveau, MES offres publiées ; aucune note affichée (D-461) | chiffre seul + lien « Offres par candidature » | 2 offres : voir pipeline |
| Accueil RH · Mes entretiens aujourd'hui | idem | planifiés aujourd'hui, créés par moi ou où je suis interlocuteur ; « n au total » | idem | selon RH |
| Accueil RH · Arrivées sous 7 jours | idem | toute l'entreprise (même périmètre que la liste Onboarding) | — | global |
| Accueil RH · Absents aujourd'hui | idem | absences validées du jour, toute l'entreprise | — | global |
| Offres par candidature (page cible) | `monPipeline` | candidatures actives de MES offres publiées | « n attendent une action, sur m en cours dans tes offres » | = tuile accueil (hors Nouveau) |
| PA · Effectifs · Candidatures en cours | `lireCarte("recrutement")` | Nouveau + Présélectionné + Entretien planifié + Offre envoyée, toutes offres | « toutes offres, hors refusées et intégrées » | 221 (126+93+2) |
| PA · Recrutement · Candidatures reçues | `statistiques` | reçues sur la période choisie, toutes offres, refusées comprises | « Reçues sur la période, toutes offres confondues (y compris refusées) » | 309 à 310 |
| PA · Tableau de bord · tuiles | mêmes services | filtre Service + Période dans l'adresse | période écrite sous les filtres | — |
| Ancienneté moyenne · People Insights | `ancienneteBloc` | actifs hors freelances, mois révolus | « Les freelances ne sont pas comptés » | 8,5 ans |
| Ancienneté moyenne · Rapports | `lignesEffectifs` | actifs, freelances compris | « Population : … freelances compris » | 8,1 ans |
| Effectifs actifs | `tableauEffectifs` | actifs au jour, seuil de 5 | — | 93 (86 hors freelances : 7 freelances) |
| Délai d'embauche | `statistiques` / rapports | offres pourvues, ≥ 5 offres pour la moyenne (D-335) | « n.d. » sous le seuil | n.d. (3 pourvues) |

Écarts expliqués (aucun n'est une erreur de calcul) : 126 / 221 / 309 = trois périmètres différents (Nouveau seulement / actives / toutes reçues) ; 8,1 / 8,5 ans = freelances inclus ou non ; 93 / 86 = freelances ; salaire moyen arrondi à l'euro.
Tests : `tests/coherence-chiffres-d371.test.ts` (libellés de périmètre présents, mêmes colonnes actives, mêmes règles de population).

## Dictionnaire des indicateurs de recrutement (D-392)
- **Candidatures reçues** : candidatures créées dans la période, toutes offres confondues, y compris refusées.
- **En cours** : candidatures dans une étape non terminale à la date du jour (Nouveau, Présélectionné, Entretien planifié, Offre envoyée).
- **Recrutements** : passages en « Intégré » dans la période, comptés dans le mois de la décision.
- **Délai de recrutement** : jours entre la publication de l'offre et le passage en « Intégré » (offres pourvues).
- **Délai de première action** : médiane des jours entre la réception et le premier mouvement humain (avance, retour, refus, intégration) ; création par le site et clôture automatique exclues ; non affiché sous 5 candidatures traitées.
- Un groupe de moins de 5 n'est jamais détaillé. Suppression complémentaire (D-393, validée par Elsa le 10/12, appliquée), c'est-à-dire réunir le plus petit groupe visible au reste masqué quand celui-ci est sous 5, pour qu'il ne se déduise pas du total (RG-PA-RAP-01).

## RG-TBRH-06 bis (D-399, choix d'Elsa le 10/12/2026) : tranches de part
Quand la protection du seuil de 5 absorberait la seule modalité de 5 personnes ou plus (la répartition ne montrerait plus que « Autres »), l'écran et l'export disent la **part** de cette modalité en tranche de 5 points, jamais un nombre : « Temps plein : au moins 75 % ; Autres (effectifs réduits) : au plus 25 % ». Aucun nombre exact sous 5 personnes n'est publié ; la règle de regroupement et la suppression complémentaire (RG-TBRH-06, RG-PA-RAP-01) restent inchangées dans tous les autres cas.
