# Calendrier : planification (D-693, RG-CAL-06 à 18)

Maquette visuelle : `calendrier-planification.html`. **À valider par Éloïse SCHMIT avant tout code.** Prénoms et contenus fictifs.

## Écrans
Aucune page ni onglet ajouté : tout vit sur `/calendrier`.

| Zone | Contenu |
|---|---|
| En-tête | « Calendrier », bouton « Planifier » ; sous-titre actuel supprimé |
| Barre | Aujourd'hui, précédent, suivant, période ; vues Jour, Semaine, Mois |
| Filtres | couleur + icône + mot par module ; « Mon équipe » inchangé (absences seulement) |
| Panneau « Nouvelle réunion » / « Modifier » | titre, date, début, fin, lieu, invités, description |
| Panneau de détail | organisateur : réponses, Modifier, Annuler la réunion ; invité : Accepter, Refuser |

## Changements sur l'existant
- Case du mois : ajout de l'icône du module dans la puce (aujourd'hui couleur seule à l'écran).
- Couleurs : absences en bleu, réunions en indigo, arrivées en poudre.

## Parcours
| Action | Clics |
|---|---|
| Créer | Planifier → Réunion → saisir → Inviter et enregistrer |
| Répondre | cloche → réunion → Accepter ou Refuser |
| Annuler | réunion → Annuler la réunion → confirmer |

## États et messages
- Vide : « Rien de prévu sur cette période. »
- Confirmations : « Réunion enregistrée. » · « Réponse envoyée. » · « Réunion annulée. »
- Confirmation d'annulation : « Annuler « Point paie » ? Les invités verront qu'elle est annulée. »
- Changement d'horaire : « Les invités devront répondre à nouveau. »
- Conflit : « Salle occupée sur ce créneau. Choisis une autre salle ou un autre horaire. »
- Fin avant début : « La fin doit être après le début. »
- Refus ou objet absent : « Cette réunion est introuvable. »

## Repères pour les tests
Boutons « Planifier », « Inviter et enregistrer », « Accepter », « Refuser », « Annuler la réunion » ; dialogues nommés par leur titre ; liste « Modules affichés ».
