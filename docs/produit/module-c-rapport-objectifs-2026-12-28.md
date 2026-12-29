# Challenge produit — rapport exportable du suivi des objectifs (RG-ENT-95)

Date : 28/12/2026. Demande : Éloïse SCHMIT (« le 3 est à faire », puis « lance la suite sur le rapport des objectifs du manager »). Règle : RG-ENT-95 (Proposée). CDC §8.4 (suivi des objectifs) et §11 (au moins un export PDF lié au module).

## Besoin
Le manager veut sortir, en un clic, l'état d'avancement des objectifs de son équipe pour sa réunion ou son point RH. Aujourd'hui il lit « Mon équipe » à l'écran (synthèse RG-ENT-42) mais ne peut rien emporter ; l'export existant (RG-EXP-08) ne contient que le statut des entretiens.

## Ce qui existe déjà (à réutiliser, pas de nouvel écran)
- Moteur d'export commun (`src/lib/export/moteur.ts`) : Excel (xlsx) et CSV, plafond de lignes, limite de débit (5 exports / 10 min), trace sans contenu, feuille « Informations », mention de confidentialité.
- `ExportEquipe` dans « Mon équipe » (bouton `BoutonExport` du suivi de campagne) et `syntheseObjectifs` (ligne hiérarchique, dernier annuel signé, avancement validé).
- **Constat important** : le moteur ne sait pas produire de PDF. Le PDF exigé par le CDC §11 est **déjà fourni** par l'entretien signé et le kit de préparation. Un PDF du rapport serait un chantier à part (code maison de mise en page) sans valeur ajoutée pour le CDC.

## Note /50
| Critère | Note |
|---|---|
| Réduction des clics (1 clic depuis « Mon équipe ») | 5 |
| Simplicité (aucun écran, un bouton) | 5 |
| Valeur utilisateur | 4 |
| Respect du CDC (§8.4 ; écart assumé à RG-EXP-08 pt 2, pas au CDC) | 4 |
| Respect RGPD (aucun commentaire, aucune évaluation ; ligne hiérarchique) | 4 |
| Compatibilité mobile / tablette (réutilise le bouton d'export) | 4 |
| Cohérence avec Jules | 4 |
| Cohérence avec le reste du produit (même mécanique que les autres exports) | 5 |
| Modernité | 3 |
| Impact soutenance | 4 |
| **Total** | **42 / 50 — Go** |

## Écrans
Ajouté : aucun. Fusionné : le bouton s'ajoute à côté de l'export existant. Supprimé : aucun. Zéro onglet de plus.

## Arbitrages à trancher
- **Q-RAP-01** (écart à RG-EXP-08) : A, intitulé + poids + avancement + statut pour le manager (sa ligne) et la RH, jamais les commentaires. **Reco A.**
- **Q-RAP-02** (format) : **recommandation modifiée** par ce constat : **A' = Excel et CSV (moteur existant)**, PDF non repris (le PDF exigé est déjà couvert par l'entretien signé). B : ajouter un PDF maison (≈ 1 jour, hors moteur). **Reco A'.**
- **Q-RAP-03** (emplacement) : A, dans « Mon équipe » pour le manager ; pour la RH, dans l'onglet « Pilotage » existant. **Reco A.**

## Points pour les autres skills
- rh-metier : mettre à jour RG-ENT-95 (format, ligne RH) et RG-EXP-08 (ajouter la précision « sauf rapport RG-ENT-95 »).
- rgpd-securite : matrice 11.16, mention de confidentialité, refus du collaborateur et du manager hors ligne.
- ux-ui : libellés du bouton, état vide, avertissements.
