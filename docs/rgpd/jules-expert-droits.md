# Jules expert : matrice des droits, risques et audit (lot L10, D-486)

Skill rgpd-securite, 15/12/2026. Périmètre : Jules sur Recrutement, Onboarding/Offboarding et People analytics, y compris les actions après « Confirmer ». Statut : **Proposée** (à valider par Elsa PAYAN). Détail du socle : `module-c-et-assistant.md`, matrice générale `matrice-droits.md` 11.5.

## 1. Principes (inchangés, vérifiés par `tests/jules-audit-droits.test.ts`)
- Jules n'a **aucun droit propre** : la session de la personne, mêmes services, mêmes actions serveur que l'écran ; rôle, vue, offre et carte sont relus côté serveur.
- **Aucun LLM, aucun réseau, aucun aléa** dans l'assistant (tous les fichiers de `src/lib/assistant/` sont testés).
- **Aide à la décision, jamais décision** (RGPD art. 22, AI Act) : pas de refus, d'offre ni d'intégration depuis Jules ; le conseil s'explique par la seule correspondance des compétences (D-179).
- **Journal** : code, rôle, vue, résultat ; jamais le texte tapé. Réponses de données jamais conservées dans le navigateur.

## 2. Matrice par capacité

| Capacité | RH (vue RH) | Manager (vue Manager) | Collaborateur | RH en vue Manager | Contrôle serveur |
|---|---|---|---|---|---|
| Explications Onboarding / Départs (J-ONB, J-OFF) | oui | non (sauf explications marquées « vue C ») | vue C seulement | neutre | RG-REC-30, D-248 |
| Explications People analytics (J-PA) | oui | J-PA-09 seulement (pourquoi pas d'accès) | non | neutre | RG-PIN-02, seuils 5/10 |
| « Où en est <personne> ? », conseil sur une offre (L3) | oui | offres rattachées | non | neutre | `kanbanDe`, `ficheCandidat` (aperçu) |
| Diagnostic des offres | oui | offres rattachées | non | neutre | `listeOffres` |
| Onboardings à suivre, arrivées du mois, délai d'embauche | oui | non | non | neutre | `listeOnboardings`, `lireCarte` |
| Action « Cocher » (tâche d'onboarding) | après Confirmer | non | non | neutre | `actionCocherTache` |
| Action « Présélectionner » | après Confirmer | offres rattachées | non | neutre | `actionDeplacer` (seulement Nouveau vers Présélectionné) |
| Action « Planifier » un entretien | service RH, phrase complète | non | non | neutre | `actionPlanifierEntretien` |
| Action « Valider » une absence | si valideur ou délégataire | si valideur | non | non | `actionDecider` |
| Formulaires préremplis (absence, offre) | offre | non | absence (vue Collaborateur) | non | écran revalide tout, rien n'est enregistré |

## 3. Risques et réponses

| Id | Risque | Gravité | Réponse | Test |
|---|---|---|---|---|
| JEX-01 | Fuite de données de candidats à un profil non autorisé | Bloquante | Droit relu avant toute lecture ; réponse neutre identique hors rôle | `jules-sujets` (rôle × vue), tests de chaque intention |
| JEX-02 | Jules agit hors de ce que l'écran permet | Bloquante | Actions = actions serveur de l'écran ; liste fermée de types ; aucun refus, envoi extérieur, suppression ni Offre envoyée / Intégré | `jules-audit-droits` |
| JEX-03 | Décision automatisée ou discriminante sur des candidats | Majeure | Conseil limité à la correspondance de compétences, jamais d'ordre imposé ni de refus ; critères sensibles exclus (mots interdits dans les textes) | `jules-sujets` (mots interdits), tests L3 |
| JEX-04 | Texte tapé conservé (peut contenir un nom) | Majeure | Journal sans texte ; mémoire navigateur : code seul, jamais pour les données | `jules-audit-droits`, `jules-memoire-ecrans` |
| JEX-05 | Identifiant d'action forgé (autre carte, autre onboarding) | Majeure | L'identifiant n'est qu'un choix ; le serveur relit le droit sur la carte et la colonne réelle | tests des actions L7 |
| JEX-06 | Moteur contourné par un appel réseau externe | Bloquante | Test statique sur tous les fichiers | `jules-audit-droits` |
| JEX-07 | Lien « Y aller » vers un écran interdit | Mineure | Liens contrôlés contre le menu réel de la personne ; test de liens | `jules-liens-et-evaluation` |

## 4. Reste à faire côté équipe
- E2E sur l'URL publique avec les 3 rôles (appel direct, URL modifiée) après le retour du quota Vercel ; l'action « Cocher » seulement sur une base de test.
- Mettre à jour le registre des traitements si Elsa valide les noms cités dans les réponses L3 (écart au plan D-467, D-471).
