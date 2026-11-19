# Assistant RH « Pose ta question à Jules » : architecture (D-084)

**Sans IA** : aucune bibliothèque d'IA, aucun appel externe. Jules reconnaît une question parmi une **liste fermée** (mots-clés et règles), puis demande la réponse aux **services existants** avec l'identité, le rôle et la vue de la personne. Droits : `docs/rgpd/module-c-et-assistant.md` partie B (CT-AST-01 à 15).

## 1. Principe

1. **Entrée** : un texte (200 caractères maximum). Le navigateur n'envoie rien d'autre : identité, rôle, statut et vue sont relus côté serveur.
2. **Ordre des contrôles** (`src/lib/assistant/service.ts`) : texte valide, limite de débit (60 par minute et par personne), sujets interdits, reconnaissance de l'intention (aucune lecture), rôle et vue **avant toute lecture**, appel d'un service, journal.
3. **Reconnaissance** (`intentions.ts`, `normalisation.ts`) : texte passé en minuscules sans accents, découpé en mots ; une intention est reconnue quand tous les radicaux d'un de ses groupes apparaissent (« conge » reconnaît « congés ») ; la plus précise l'emporte. Paramètre lu : le type de solde (CP ou RTT) seulement.
4. **Réponse** : texte court, lignes (10 au maximum), lien vers l'écran concerné. Pas de commentaire libre, pas de motif d'absence.
5. **Refus neutre** : hors rôle, hors vue, autre personne nommée, service refusé ou en panne : « Je n'ai pas cette information pour toi. » (identique à une donnée absente). Question non comprise : liste des questions possibles **pour son rôle**.
6. **Aucune lecture directe** : l'assistant ne touche pas la base. `sources.ts` enveloppe les services ; sans service, pas de réponse.
7. **Journal** : code de la question, rôle, vue, résultat, date. Jamais le texte, un nom ni la réponse. Pour l'instant dans les journaux du serveur ; table en base après les migrations.
8. **Interdits pour tous** : salaire, date de naissance, maladie ou motif d'absence, 9-box ou potentiel pour un collaborateur (et jamais pour soi-même, même pour un manager). Aucune réponse en cache. Les réponses ne nomment que des personnes de la ligne de l'utilisateur ; pas de seuil d'effectif (consigne du coordinateur).

## 2. Catalogue des sources et services à réutiliser

| Domaine | Données | Service existant | État |
|---|---|---|---|
| GTA | Soldes, absences à venir, brouillons, historique de la personne | `mesAbsences` (`lib/absences/services.ts`) | Branché (soldes) |
| GTA | Demandes à traiter, agenda, tableau de bord manager | `demandesAValider`, `tableauDeBord` et blocs (`lib/tableau-de-bord/services.ts`) | Prévu, pas encore demandé |
| Recrutement | Offres, candidatures par offre | `listeOffres`, `kanbanDe` (`lib/recrutement/`) | Branché |
| Recrutement | Entretiens, onboarding, statistiques | `calendrierEntretiens`, `rappelEntretiens`, `lib/recrutement/onboarding.ts`, `statistiques.ts` | Prévu |
| Talent & Performance | Campagnes, entretiens, objectifs, potentiel | `src/lib/entretiens/` | Branché |

## 3. Cas d'usage

| Question | Rôles (vue) | Source | Service |
|---|---|---|---|
| Combien de jours de congés me reste-t-il ? | Tous, sur soi seulement | GTA | `mesAbsences` |
| Quels recrutements sont en cours ? | RH (vue RH), manager (ses offres) | Recrutement | `listeOffres` |
| Quels candidats sont en attente d'entretien ? | RH, manager rattaché | Recrutement | `listeOffres` + `kanbanDe` (colonne « Présélectionné ») |
| Quels collaborateurs ont un entretien à réaliser ? | RH (vue RH), manager (vue manager) : entretiens non signés dont il est l'évaluateur | Talent & Performance | `listeEntretiens(« a_realiser »)` ; lien « Entretiens » > À réaliser |
| Quels objectifs sont en retard ? | Collaborateur : ses propres objectifs seulement ; manager : sa ligne, sans lui-même ; RH (vue RH) : toute l'entreprise, sans elle-même | Talent & Performance | `syntheseObjectifs` (périmètre moi / ligne / tous) ; lien « Mon entretien », « Mon équipe » ou « Campagnes » |
| Quels talents à fort potentiel sont identifiés ? | RH (vue RH), manager (sa ligne, sans lui-même) ; jamais le collaborateur ni une vue Collaborateur | Talent & Performance | `grille9box` (case « performance forte, potentiel fort », noms seulement, aucune valeur de potentiel) ; lien « Entretiens » > Talents |
| Quels managers ont des campagnes incomplètes ? | RH seul (vue RH) | Talent & Performance | `listeCampagnes` + `suiviCampagne` (campagnes lancées sous 100 %) ; lien « Entretiens » > Campagnes |
| Que sais-tu faire ? | Tous | Aucune | Liste filtrée par rôle et vue |

Branché (`moduleC` dans `sources.ts`) sur les services de `src/lib/entretiens/`, **sans requête concurrente sur ses tables**. Rôle et vue sont contrôlés avant toute lecture, puis une seconde fois par le service. Pas de seuil d'effectif : la déduction par questions répétées ne donne que ce que l'onglet correspondant montre déjà au même rôle ; limite de 60 questions par minute.

## 4. Accès et limites

Accès : lien « Pose ta question à Jules » sous la recherche de l'accueil, page `/assistant` (zone de saisie simple, sans habillage). Tests : `tests/assistant.test.ts`. Limites : mots-clés (pas de compréhension libre), français seulement, journal non persistant en base, « en attente d'entretien » défini comme « Présélectionné » dans le Kanban (à confirmer par l'équipe).
