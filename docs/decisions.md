# Registre des décisions

Toute décision qui précise, complète ou **s'écarte** du cahier des charges est consignée ici **le jour même**. Ce registre alimente le rapport de cadrage (L1), le rapport final (L4) et les réponses au jury.

- **Décidée par** : le nom du membre de l'équipe (ou « Équipe »). L'IA ne décide jamais : elle propose.
- **Statut** : Validée / Proposée (à valider) / Remplacée par D-xxx.

## Décisions

| N° | Date | Décision | Décidée par | Pourquoi | Impact | Statut |
|---|---|---|---|---|---|---|
| D-001 | 17/11/2026 | Traiter **deux modules** : B (Recrutement, avec onboarding) et C (Entretiens & performance), en plus du socle GTA. | _Équipe — nom à compléter_ | L'équipe considère la mention « un seul module » (§2.1) comme une erreur du document. | Charge de travail doublée sur le module. Priorité : GTA > un module complet > le second. À signaler à l'enseignant dans l'e-mail de choix du module (avant le 20/11). | Validée |
| D-002 | 17/11/2026 | Tout est en **UTF-8**. À l'import, un fichier qui ne respecte pas le format du §4 (encodage Windows-1252, séparateur `;`, dates JJ/MM/AAAA) est **converti automatiquement** au format attendu au lieu d'être rejeté. Chaque conversion est signalée dans le rapport d'import. | _Équipe — nom à compléter_ | Le CSV remis ne respecte pas le §4 (Windows-1252, `;`, JJ/MM/AAAA) ; appliqué à la lettre, le §4.2 rejetterait les 100 lignes. | Écart au §4.2 (qui cite « 01/09/2015 » comme anomalie) : à justifier dans le README et le rapport. Les dates **invalides** (ex. 2015-13-01, 31/02/2020) restent rejetées. Règles détaillées à rédiger par rh-metier (RG-GTA). | Validée |
| D-003 | 17/11/2026 | Le CSV est stocké dans le dépôt en version conforme (`docs/donnees/collaborateurs.csv` : UTF-8, `,`, AAAA-MM-JJ). L'original (`collaborateurs_original_cp1252.csv`) est conservé tel quel comme fichier de test de l'import. | _Équipe — nom à compléter_ | Données pré-chargées exigées (§15.2) et besoin de tester la conversion automatique. | Contenu inchangé : seuls l'encodage, le séparateur et le format des 226 dates ont été modifiés. | Validée |
| D-004 | 17/11/2026 | Les CDD et stages dont la `date_fin_contrat` est passée (25 personnes, dont les managers 1006, 1007, 1035, 1061 et 1089) sont **importés comme historiques, non actifs**. | _Équipe — nom à compléter_ | Fichier fictif ; ces contrats sont échus au 17/11/2026. | Conséquences à préciser par rh-metier (connexion possible ? équipes à réaffecter ? voir Q-03). | Validée |
| D-005 | 17/11/2026 | Les codes service **MKT, JUR, DIR et ACHAT** sont acceptés, en plus de RH, IT, COMPTA, VENTES et LOG. | _Équipe — nom à compléter_ | Le §4.1 donne des exemples ; le fichier remis contient 9 services. | Liste des codes service autorisés = les 9 codes du fichier. | Validée |
| D-006 | 17/11/2026 | Un MANAGER voit **toute sa ligne hiérarchique** (subordonnés directs et indirects), pas seulement ses subordonnés directs. | _Équipe — nom à compléter_ | Besoin de pilotage (ex. le DG 1094). | Extension du §5.1. Reste à préciser par rh-metier : qui **valide** les absences et qui **évalue** dans les entretiens (direct seulement ?). Droits à formaliser par rgpd-securite. | Validée |
| D-007 | 17/11/2026 | Stack : **Next.js + Supabase + Vercel**. **SQLite exclu** (données perdues sur Vercel). | Équipe 4 | Persistance obligatoire (§11). | Validée le 17/11/2026 : le développement peut démarrer, fonctionnalité par fonctionnalité, après validation de chaque spécification. | Validée |
| D-008 | 17/11/2026 | Les **freelances ne peuvent pas poser de CP ni de RTT** (leurs soldes du CSV ne sont pas utilisés). | _Équipe — nom à compléter_ | Un freelance n'est pas salarié : il n'acquiert pas de congés payés. | Règle à formaliser par rh-metier (RG-GTA), avec le traitement de leurs soldes à l'import (avertissement ?). | Validée |
| D-009 | 17/11/2026 | Préfixes des règles : **RG-GTA-xx** (socle, import inclus), **RG-REC-xx** (module B), **RG-ENT-xx** (module C). L'agent rh-metier couvre les trois. | _Équipe — nom à compléter_ | Traçabilité règle → test. | — | Validée |
| D-010 | 17/11/2026 | « Avec bording » = **avec l'onboarding** du §7.5. Le module C est intitulé « Entretiens & performance » (§8). | _Équipe — nom à compléter_ | Clarification du vocabulaire. | — | Validée |
| D-011 | 17/11/2026 | L'agent **rh-metier couvre aussi le module C** (Entretiens & performance) : pas de 6e agent. | Équipe 4 | Les règles du module C (RG-ENT-xx) relèvent du même métier RH ; confirme D-009. | Aucun nouvel agent ; rh-metier rédige les règles GTA, B et C. | Validée |

## Questions ouvertes

À trancher par le Product Owner RH, après la proposition de l'agent indiqué. Une fois tranchée, la question devient une ligne D-xxx ci-dessus.

| N° | Date | Question | Agent qui propose | Bloque |
|---|---|---|---|---|
| Q-01 | 17/11/2026 | **Collaborateurs sans manager** (1012, 1014, 1015, 1091, 1093, 1094, 1095 : DRH, DSI, PDG, DG) : qui valide leurs absences et qui conduit leurs entretiens ? Proposer un processus conforme à la loi et simple. | rh-metier | Absences, campagnes d'entretiens |
| Q-02 | 17/11/2026 | **Stagiaires** : ont-ils droit à des congés (gratification, convention de stage, C. éduc., art. L124-13) ? Sous quelle forme dans l'application (CP ? « congés et autorisations d'absence » ?) | rh-metier | Absences |
| Q-03 | 17/11/2026 | **Contrats échus** (D-004) : les personnes inactives peuvent-elles se connecter ? Qui reprend les équipes des managers inactifs (1006, 1007, 1035, 1061, 1089 : 16 collaborateurs concernés) : le N+1 du manager ? Les inactifs figurent-ils dans les statistiques et les campagnes ? | rh-metier | Import, rôles, absences |
| Q-04 | 17/11/2026 | **Matrice 9-box** : la note globale a 5 niveaux (Insuffisant → Exceptionnel), l'axe performance de la grille en a 3. Quelle correspondance ? (Exemple : Insuffisant et À améliorer → faible ; Atteint → moyen ; Dépasse et Exceptionnel → fort.) | rh-metier | 9-box (module C) |
| Q-05 | 17/11/2026 | **Intitulés de poste mal formés** dans le CSV (« Directeurtrice », « Développeuruse », « Contrôleureuse », etc.) : les importer tels quels, ou les corriger à l'import ? | rh-metier / ux-ui | Affichage, comparatif de compétences (module B) |
| Q-06 | 17/11/2026 | **Type d'absence « Maladie »** : le manager doit-il voir le motif, ou seulement « absent » ? (donnée de santé) | rgpd-securite | Absences, tableau de bord manager |
| Q-07 | 17/11/2026 | **Kanban** : la colonne « Refusé » est-elle accessible depuis toutes les colonnes ? Un retour en arrière est-il permis ? | rh-metier | Kanban (module B) |
| Q-08 | 17/11/2026 | **Freelances** : sont-ils inclus dans les campagnes d'entretiens (module C) ? | rh-metier | Campagnes (module C) |
| Q-09 | 17/11/2026 | **Questions issues de la spécification de l'import CSV** : 9 nouvelles questions de rh-metier (`docs/regles/import-csv.md`, section « Propositions pour arbitrage »), QR-01 à QR-12 de rgpd-securite (`docs/rgpd/import-csv.md`) et Q-UX-01 à Q-UX-10 de ux-ui (`docs/maquettes/import-csv.md`). Chaque réponse retenue deviendra une ligne D-xxx. | rh-metier / rgpd-securite / ux-ui | Import CSV, connexion |
