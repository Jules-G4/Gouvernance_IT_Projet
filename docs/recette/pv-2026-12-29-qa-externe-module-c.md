# PV du contrôle externe du module C (29/12/2026)

Contrôle en **lecture seule** par une autre IA, sur l'aperçu Vercel (deuxième lien de partage) et sur la production, avec les trois comptes de démonstration (RH_ADMIN, MANAGER, COLLABORATEUR). Résultat annoncé : 31 points, 6 majeurs, 4 mineurs, 1 à confirmer, 20 conformes. Le tri ci-dessous est celui de la session principale.

## Tri des points
| Lignes | Constat de l'autre IA | Tri | Raison |
|---|---|---|---|
| 1, 2, 11 | Pas d'onglet « Mon équipe » en vue RH | **Conforme à la conception** | Le consigne de test était fautive : la RH n'a pas de ligne d'entretien annuel à conduire (D-141) ; « Mon équipe » existe en vue Manager. Onglets RH : Campagnes, Pilotage, Formulaires, Talents, Succession. |
| 3, 4 | Manager : pas d'onglet « À réaliser » ni « Mes entretiens » ; collaborateur : une seule page | **Conforme à la conception** | « À faire » est un sous-onglet de « Mon équipe » ; « Mes entretiens » est dans la vue Collaborateur (message de changement de vue voulu). |
| 5 | Collaborateur voit l'évaluation et le bilan de **son** entretien | **Conforme** | Le collaborateur voit le contenu de son propre entretien (CDC §8.3, RG-ENT-26 et 28) ; jamais la 9-box ni le potentiel. |
| 8 | Manager accède à la 9-box de son équipe | **Conforme (D-671, TAL-01)** | « Manager : oui, sa ligne sans lui ; collaborateur : jamais ». Le potentiel n'est jamais envoyé au manager (TAL-02). |
| 14 | L'export RH « toute l'entreprise » contient la ligne de la RH | **Conforme** | La règle « sans lui-même » vaut pour le manager (RG-ENT-95) ; la RH en vue RH voit toute l'entreprise. |
| 26 | Cibles tactiles de 36 px et un lien à 24 px | **Corrigée en partie (reste conforme au design system)** | Filtre « Toute mon équipe / À faire » et lien « Télécharger le PDF » passés à 44 px (CSS du module C). Les boutons « Ouvrir », « Programmer » et « Rappeler » dans les tableaux suivent la règle commune du design system à tous les modules (`--jules-hauteur-bouton-dense`, 36 px **à la souris seulement** ; 44 px au tactile) : conforme, non modifié. |
| 30, 31 | La production n'a pas le module C actuel | **Attendu** | La production suit `main` ; les nouveautés arrivent à la release `develop` → `main`. |

Tous les autres points (droits par URL, export des objectifs à 10 colonnes, avis interne, sujets Jules, 1280 et 768 px, clavier, mot + icône, langue) sont **conformes**.

## À retenir
- Aucune anomalie de droits : collaborateur refusé sur Talents, Pilotage, Mon équipe, Succession et Formulaires ; manager refusé sur Pilotage ; ligne hiérarchique respectée dans « Mon équipe ».
- Non testé par l'autre IA : lecteur d'écran réel, zoom 200 %, export `.xlsx` lu, accès direct à un entretien par URL (panneau sans adresse), toutes les écritures (volontairement).
