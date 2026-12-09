# PV : passe accessibilité AA (D-326, idée 27), 06/12/2026

Méthode : contrôle outillé, rejouable (`tests/accessibilite-contrastes-d326.test.ts`) + relecture ciblée du code.

| Contrôle | Résultat |
|---|---|
| Contraste texte des jetons (WCAG 1.4.3, 4,5:1) : texte et fonds de la charte, boutons, 7 familles de statut | 25 paires conformes (test) |
| Contour de champ (WCAG 1.4.11, 3:1) | conforme (test) |
| Jeton `texte-deco` (contraste volontairement faible) : jamais utilisé comme couleur de texte | aucune occurrence dans le CSS ni les composants |
| Focus clavier visible (2.4.7) | `:focus-visible` global, 2 px couleur d'action ; barre de Jules : `:focus-within` |
| Éléments cliquables non natifs | 5 `div onClick` : tous des voiles de fermeture (la fermeture au clavier passe par Échap et le bouton « Fermer ») |
| Boutons icône sans nom accessible | aucun trouvé |
| Images sans `alt` | aucune |
| Nouveaux composants de la vague (cloche, cooptation, accusés de lecture) | jetons de la charte, `aria-label`, `aria-expanded`, Échap, cibles 44 px |

Limites : pas de lecteur d'écran réel ni d'audit automatique sur les pages rendues (aucun accès à l'URL publique depuis l'environnement de développement) ; à jouer par l'équipe (NVDA ou VoiceOver, navigation au clavier seule) sur : Accueil, Kanban, fiche candidat, Mon arrivée.
