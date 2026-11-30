# Avis RGPD — Alignement strict sur le CDC (D-129 à D-135)

> Skill rgpd-securite, 29/11/2026. Matrice : `matrice-droits.md` §1 (périmètre « Équipe ») et §12.

## 1. Effets sur la protection des données

| Changement | Effet RGPD | Mesure retenue |
|---|---|---|
| Équipe directe (D-130) | **Gain** : moins de personnes voient chaque fiche (minimisation, art. 5.1.c) | Périmètre recalculé côté serveur ; RLS à aligner (voir §3) |
| Maladie visible du valideur (D-129) | **Recul** : donnée de santé (art. 9) visible d'un manager | Type montré au **seul valideur**, dans ses seuls écrans de décision ; « Absent(e) » partout ailleurs ; aucun justificatif ni commentaire médical (message à l'envoi) ; type absent des exports et des journaux techniques |
| Freelance évalué et soumis à validation (D-132, D-135) | Pas une donnée sensible ; **risque juridique** (indice de subordination, C. trav. art. L8221-6) | À citer dans L4 |
| Import strict (D-131) | Neutre | Valeurs fautives toujours masquées pour salaire et naissance dans les rapports rouverts (inchangé) |
| RH en lecture seule sur l'onboarding (D-135) | Neutre | — |

## 2. Journalisation (inchangée, à vérifier au code)

Décision sur une Maladie : même trace que les autres types (acteur, demande, action, date, code motif), **jamais** le type en clair dans les journaux techniques (P-10). Mise à jour d'objectif : historique existant.

## 3. Points d'audit pour le développement

1. Toutes les fonctions qui calculent le périmètre manager (`calculerPerimetre`, `ligneDe`, tableau de bord) doivent utiliser l'équipe ; contrôler aussi les **politiques RLS** et fonctions SQL qui parcourent la ligne hiérarchique (recherche dans `supabase/migrations/`).
2. Le type de l'absence ne doit être sérialisé vers le navigateur que si la personne connectée est le valideur (ou RH_ADMIN, ou le demandeur).
3. Les tests rôle × vue existants qui supposent la ligne hiérarchique (1094 voit 1004) doivent être **réécrits** et non supprimés.

## 4. Paragraphe pour la section RGPD du rapport L4 (brouillon)

> Pour coller au cahier des charges (§5.3), le manager valideur voit le type « Maladie » d'une demande d'absence. C'est une donnée de santé au sens de l'article 9 du RGPD. Dans l'application, ce type n'est montré qu'au valideur, dans ses écrans de décision ; les vues partagées, les exports et l'agenda n'affichent que « Absent(e) », et aucun justificatif médical n'est déposé. **En production**, nous recommanderions de ne pas exposer le motif au manager : l'arrêt de travail serait transmis au seul service RH (comme le prévoit la pratique de la DSN), le manager n'étant informé que de l'absence ; l'accès au motif serait réservé à des RH habilités, journalisé, et conservé selon le référentiel CNIL « gestion du personnel ».

## 5. Question pour l'équipe

Aucune nouvelle question RGPD : les choix suivent D-129 et D-130.
