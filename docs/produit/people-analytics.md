# Challenge produit — Onglet « People analytics » (demande d'Elsa PAYAN, 04/12/2026)

**Demande** : regrouper dans un seul espace « People analytics » le tableau de bord des effectifs, People Insights et les statistiques de recrutement ; les retirer de l'accueil RH et du module Recrutement.

## État actuel (relu dans le code)
- Accueil RH : bloc « Où en est l'entreprise ? » (`BlocEffectifsRh`, D-104) sous « À faire maintenant ».
- Module Recrutement : onglet **Statistiques** (`/recrutement/statistiques`, RH seulement), à côté de Demandes · Offres · Vivier · Calendrier.
- Points de contact à adapter : assistant Jules (`sujets-rec.ts`, `accompagnement.ts`), exports, tests (Vitest, E2E D-140).

## Valeur, simplicité, clics
- **Problème résolu** : l'accueil RH mélange l'action (« À faire ») et l'analyse ; le module Recrutement mélange le travail quotidien et le reporting.
- **Clics** : accueil RH plus court (0 clic perdu pour l'action) ; analyse = 1 entrée de menu, 1 page (Effectifs · Recrutement · People Insights), contre 3 emplacements aujourd'hui.
- **Fusion** : aucun écran nouveau « de plus » : la page réutilise les composants existants ; on supprime l'onglet Statistiques et le bloc d'accueil. Écrans : **+1** (page People analytics), **−2** (bloc d'accueil, onglet) → net −1.
- **Alternative étudiée** : garder Statistiques dans Recrutement et ne déplacer que les effectifs. Rejetée par la demande (moins cohérent : trois analyses, deux endroits).

## Respect du CDC
- §7.6 : les 4 indicateurs (délai moyen, conversion par étape, sources, recrutements par mois) **restent produits** ; le CDC n'impose pas d'emplacement. **Écart de placement à consigner** (le CDC range les statistiques dans le module B).
- §9.5 (effectifs) : Module D hors périmètre ; le déplacement n'ajoute aucune fonctionnalité.
- §11 (recommandé) : alertes dès la connexion → conservées sur l'accueil (« À faire maintenant », alertes).
- Droits inchangés : RH_ADMIN seulement, seuils de confidentialité inchangés (RG-TBRH, RG-PIN, RG-STA).

## Note /50
| Critère | /5 |
|---|---|
| Réduction des clics | 4 |
| Simplicité | 4 |
| Valeur utilisateur | 4 |
| Respect du CDC (placement du §7.6 hors module B) | 3 |
| Respect RGPD (rien ne change) | 5 |
| Compatibilité mobile | 4 |
| Cohérence avec Jules | 4 |
| Cohérence avec le reste du produit | 4 |
| Modernité | 4 |
| Impact soutenance (démo §7.6 à montrer ailleurs que dans le module) | 3 |
| **Total** | **39 / 50 → Go** |

## Arbitrages à trancher (recommandations)
1. **Où mettre l'entrée** : une ligne « People analytics » dans la barre latérale du RH (comme Onboarding, D-250), visible seulement en vue RH. *Recommandé.*
2. **Un seul lien de repli** : une phrase « Statistiques de recrutement : voir People analytics » sur l'écran des offres, pour la démo du §7.6 et les utilisateurs habitués. *Recommandé (un lien, pas un écran).*
3. **Organisation de la page** : trois onglets Effectifs · Recrutement · People Insights (une vue à la fois, filtres propres à chaque onglet). *Recommandé* plutôt qu'une longue page.
4. **Manager** : aucune analyse (comme aujourd'hui) ; son tableau de bord d'équipe reste sur son accueil (CDC §5.4).
5. **Anciennes adresses** `/recrutement/statistiques`, `/tableau-de-bord-rh`, `/people-insights` : redirection vers le bon onglet (liens enregistrés, assistant).

## À transmettre
- **rh-metier** : aucune règle nouvelle ; RG-STA, RG-TBRH, RG-PIN inchangées. Seul le placement change (note dans RG-STA).
- **rgpd-securite** : matrice des droits : une ligne « People analytics » (RH_ADMIN) ; refus serveur pour manager et collaborateur sur la nouvelle adresse et sur les anciennes.
- **ux-ui** : maquette de la page à onglets (13 pouces et tablette), libellés, état vide, accueil RH allégé.
- **Déclencheurs de validation** (CLAUDE.md §7) : nouvel écran, changement de parcours, écart au CDC → accord explicite d'Elsa avant le code, puis décision D-267 dans `docs/decisions.md`.
