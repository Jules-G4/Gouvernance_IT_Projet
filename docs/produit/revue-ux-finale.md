# Revue UX finale (D-083)

Charte, couleurs, branding, Jules et design global : non touchés. Aucune règle métier ni aucun droit modifié. Tests : 870 verts ; 30 tests du module B (SQL, RLS, scénario 7.6) échouent seulement après 23 h UTC, car ils comparent la date du jour de Paris et celle de l'horloge (constaté aussi sans mes changements, à relancer le jour suivant).

| Point | Constat exact ? | Statut | Impact technique estimé | Date de prise en compte |
|---|---|---|---|---|
| 1. Import : intitulés de colonnes | Oui : « Colonne », « Colonne en cause », noms techniques entre parenthèses (« Adresse e-mail (email) »), « Niveau », « Lues » | Corrigé : « Champ concerné », « E-mail », « Gravité », « Ligne du fichier », « Lignes lues / rejetées », plus de nom technique (écrans et exports). Filtres : déjà en listes déroulantes. | 3 h (fait) | 18/11/2026 |
| 1 bis. Filtre « Champ concerné » dans le rapport d'un import | Absent (filtres : gravité, raison, état, identifiant) | Arbitrage | 2 h | À fixer |
| 2. Doublon « Passer en vue collaborateur » | Oui (accueil, Mes absences, page de pose, équipe vide) | Corrigé : bouton supprimé ; texte d'aide seul sur la page de pose | 1 h (fait) | 18/11/2026 |
| 3. Recherche globale | Oui : recherche sous le bonjour, personnes seulement | Corrigé : recherche avant le bonjour ; pages de la vue dans les mêmes suggestions (liste calculée par le serveur selon la vue, filtrage local, rien de journalisé) ; collaborateur : pages seulement. Inactifs : trouvables par le RH_ADMIN avec la case « Inclure les inactifs » et le badge « Inactif » visible. | 4 h (fait) | 18/11/2026 |
| 3 bis. Recherche dans le contenu des données | Non faite (demandé) | Arbitrage | 16 h et plus | À fixer |
| 3 ter. Inactifs trouvés sans cocher la case | Case décochée par défaut | Arbitrage | 1 h | À fixer |
| 4. Agenda de l'accueil | Oui : cinq cartes de jours dont quatre « Personne n'est absent. », période répétée | Corrigé : un seul message si la semaine est vide, aujourd'hui mis en avant (bordure et mention, sans nouvelle couleur), liste du téléphone groupée par jour, libellés courts, toujours « Absent(e) » | 3 h (fait) | 18/11/2026 |
| 5. Historique et brouillons masquables | Oui : toujours affichés | Corrigé : sections repliables ; historique replié par défaut, brouillons ouverts ; choix mémorisé dans le navigateur (mot « ouvert » ou « replie » seulement) | 2 h (fait) | 18/11/2026 |
| 6. Portails | Oui : « Mes absences » en onglet RH et manager, soldes dans l'accueil RH | Corrigé : RH et manager = À traiter, Mes décisions, Délégations (RH désigné) ; « Absences » redirige vers « À traiter » ; menu : « Absences » (RH, manager), « Mes absences » (collaborateur). Contrôles serveur inchangés : poser un congé reste refusé hors vue collaborateur. | 3 h (fait) | 18/11/2026 |
| 6 bis. Sommaire interne du portail collaborateur (Solde, Historique, Brouillons) | Page unique à sections, sans onglets | Arbitrage | 3 h | À fixer |
| 7. Aide à l'import | Partiel : valeurs interdites décrites trop largement | Corrigé : 5 phrases explicites, en tutoiement. Écart signalé : l'interdiction de = + - @ ne vaut que pour les colonnes de texte (le solde négatif est accepté avec avertissement) ; l'aide le dit ainsi. Les autres affirmations sont exactes dans le moteur. | 1 h (fait) | 18/11/2026 |

## Arbitrages

**1 bis. Filtre « Champ concerné » dans le rapport**
- A : liste déroulante des champs en cause, comme dans les incohérences (2 h).
- B : ne rien ajouter ; les filtres gravité et raison suffisent (0 h).
- Recommandation : B pour 100 lignes ; A si les imports grossissent.

**3 bis. Recherche dans le contenu des données**
- A : ne pas faire ; la liste Collaborateurs filtre déjà par poste et service (0 h).
- B : étendre à quelques champs non sensibles (service, poste, compétences) avec les mêmes contrôles de périmètre (8 h).
- C : recherche plein texte (16 h et plus, risque RGPD).
- Recommandation : A, puis B après la soutenance si le besoin se confirme.

**3 ter. Inactifs trouvés sans cocher la case**
- A : garder la case (choix actuel, liste claire).
- B : toujours inclure les inactifs pour le RH_ADMIN, avec le badge « Inactif ».
- Recommandation : B, car un RH cherche souvent une personne partie ; à valider avec l'équipe.

**6 bis. Sommaire du portail collaborateur**
- A : garder une page à sections repliables (état actuel).
- B : ajouter une ligne de liens « Solde · À venir · Brouillons · Historique » en haut de page.
- C : quatre onglets (plus de clics).
- Recommandation : B, léger et sans changement de navigation.
