# Challenge produit — Synchronisation Google Agenda (niveau 3, OAuth)

> **Skill** : product-owner (étape 0 du circuit, CLAUDE.md §7) — **Date** : 30/11/2026 — **Statut** : proposé, aucune règle ni code.
> **Contexte** : l'équipe demande le niveau 3 (« connexion au compte Google ») après l'état des lieux du 30/11. C'est un **écart à D-048, D-080 et D-116** (niveau 1 `.ics` seul) et un changement de périmètre : validation humaine obligatoire (§7, déclencheurs 2 et 3).
> **Conditions posées par l'équipe (accord du 30/11)** : mode « test » Google, interrupteur désactivé par défaut, repli `.ics`, module C prioritaire, sens application → Google seulement (D-044).
> **Sources** : `docs/maquettes/plan-refonte-jules.md` §6, `docs/rgpd/registre-traitement-agenda.md`, D-044, D-048, D-078, D-080, `docs/produit/roadmap.md`.

---

## 1. Le besoin utilisateur (pas l'écran)

« Mes congés validés (et, pour les interlocuteurs, les entretiens de recrutement planifiés) sont **déjà dans mon agenda**, sans que j'y pense, et une annulation les retire. »

Le `.ics` actuel est une photo figée : si le congé est annulé ou modifié, l'agenda ne bouge pas. Ce défaut est la seule valeur ajoutée du niveau 3.

## 2. Écrans : zéro nouvel écran

| Besoin | Où | Pourquoi pas une page |
|---|---|---|
| Connecter / déconnecter | **Carte « Mon agenda » dans la page `/moi` existante** (un état : non connecté / connecté / à reconnecter) | `/moi` regroupe déjà les réglages personnels ; pas d'entrée de menu (D-078 : « pas d'entrée Agenda dans le menu ») |
| Écran de consentement | Écran de Google (hors application) | Imposé par Google |
| Retour de Google | Redirection vers `/moi` avec un message (toast) | Pas de page de callback visible |
| Entretien de recrutement | Aucune interface : l'événement part vers l'agenda de l'interlocuteur s'il est connecté | — |
| Absence validée / annulée | Aucune interface : envoi automatique après la validation ou l'annulation | Aucun clic supplémentaire pour le manager |

**Alternatives écartées** : page « Intégrations » dédiée (écran de plus pour une seule carte) ; réglage dans l'en-tête (surcharge) ; synchronisation de l'équipe (D-044, RGPD).

**Bilan écrans** : +0 écran, +1 carte (dans `/moi`), +0 menu. Aucune fusion ni suppression. Un **seul** point d'entrée pour tous les rôles.

## 3. Clics

| Parcours | Aujourd'hui (`.ics`) | Niveau 3 |
|---|---|---|
| Mettre un congé dans mon agenda | Congé validé → ouvrir l'accueil → bouton → télécharger → ouvrir le fichier → importer (≈ 5 clics, à refaire à chaque congé) | **Une fois** : Moi → « Connecter mon agenda Google » → accepter chez Google (≈ 4 clics) ; **0 clic** ensuite |
| Annulation d'un congé | Impossible (fichier figé) | Automatique |
| Se déconnecter | — | 1 clic + 1 confirmation |

Gain réel dès le 2ᵉ congé ; c'est l'argument de soutenance (« une annulation se répercute dans Google »).

## 4. Évaluation /50

| Critère | Note | Justification |
|---|---|---|
| Réduction des clics | 4 | 0 clic par événement après la connexion unique |
| Simplicité | 3 | Un écran de consentement Google et un état « à reconnecter » ajoutent de la complexité ; une seule carte côté application |
| Valeur utilisateur | 4 | Synchronisation et annulations automatiques, mais utile à ceux qui utilisent Google Agenda seulement |
| Respect du CDC | 3 | Non exigé (§11 ne demande aucune synchronisation) ; compatible avec le glossaire GTA (« plannings ») ; priorité §2 : ne doit pas retarder GTA ni un module complet |
| Respect RGPD | 3 | Transfert vers Google (hors UE possible) et jeton OAuth à protéger ; atténué par consentement, titre « Absent(e) », aucun invité, permission minimale, révocation |
| Compatibilité mobile | 4 | Un seul bouton et un retour par redirection ; le flux Google est responsive |
| Cohérence avec Jules | 4 | Conseil de Jules dans la carte seulement (état vide, confirmation) ; rien dans les menus |
| Cohérence avec le reste du produit | 4 | Réutilise `/moi`, le toast, les interrupteurs par variable d'environnement (modèle du site carrière) |
| Modernité | 5 | Comme les produits de référence : intégration agenda native |
| Impact soutenance | 4 | Démo parlante, mais **dépend de Google** (mode test, autorisation de 7 jours) : risque de panne le jour J |
| **Total** | **38 / 50** | |

**Verdict : Go (≥ 35), sous les conditions du §6.** Sans les conditions (pas d'interrupteur, pas de repli `.ics`, module C relégué), le verdict tombe à « Go avec réserves » (≈ 31/50).

## 5. Ce que je refuse (pour garder le produit simple)

1. Lecture de l'agenda Google (sens Google → application) : contourne la validation (CDC §5.3).
2. Agenda d'équipe, invités, lieu : D-044.
3. Synchronisation des absences non validées ou du motif : jamais.
4. Page ou entrée de menu « Agenda / Intégrations ».
5. Choix du calendrier cible, couleurs, rappels paramétrables : un seul agenda « jules. » créé par l'application.

## 6. Conditions du Go (arbitrages à trancher par l'équipe)

| N° | Arbitrage | Recommandation |
|---|---|---|
| PO-GCAL-1 | **Contenu synchronisé** : absences validées (propres) + entretiens de **recrutement** planifiés. **Correction après rh-metier** : les entretiens annuels du module C n'ont ni date ni heure, il n'y a donc rien à synchroniser pour eux (QGC-01) | Oui. Entretiens de **recrutement** : titre neutre, **sans** nom du candidat (CDC §7.4 impose le rappel dans l'application, pas chez Google) |
| PO-GCAL-2 | **Qui peut connecter** : tous les rôles, pour **lui-même** seulement | Oui ; aucune connexion au nom d'un autre |
| PO-GCAL-3 | **Interrupteur** : désactivé par défaut tant que les variables Google ne sont pas renseignées (même écran, bouton absent) | Oui (modèle du site carrière) |
| PO-GCAL-4 | **Panne ou refus de Google** : l'application ne bloque jamais une validation ; l'échec d'envoi est affiché dans la carte (« à reconnecter ») et réessayé | Oui, **jamais bloquant** |
| PO-GCAL-5 | **Priorité** : module C et recette passent avant ; abandon du niveau 3 si la recette du module C glisse au-delà du 03/01 | Oui, à consigner |
| PO-GCAL-6 | **Démo** : un compte Google de test dédié (jamais un compte personnel) connecté la veille de la soutenance (12/01) | Oui |
| PO-GCAL-7 | **Rapport L4** : documenter mode test, durée de validité du jeton, et pas de vérification Google avant le gel | Oui |

## 7. Compte rendu

1. **Note** : 38/50, **Go** sous conditions.
2. **Écrans** : 0 ajouté, 0 fusionné, 0 supprimé ; une carte dans `/moi`.
3. **Arbitrages** : PO-GCAL-1 à 7 ci-dessus.
4. **À transmettre à rh-metier** : périmètre exact des événements (absences validées, annulées, modifiées ; demi-journées ; entretiens de recrutement vs annuels) ; cas limites (absence validée puis annulée avant synchronisation, collaborateur inactif ou sorti, jeton révoqué, congé dans le passé, doublon) ; titres et horizons ; statut « Validée » seul.
5. **À transmettre à ux-ui** (après rh-metier et rgpd-securite) : carte « Mon agenda » en 3 états, messages (consentement, erreur, reconnexion), toast de retour, mobile 390 px.
6. **À transmettre à rgpd-securite** : transfert Google hors UE, stockage chiffré du jeton, `state` + PKCE, révocation, journalisation (connexion/déconnexion sans le jeton), mise à jour du registre `registre-traitement-agenda.md` (aujourd'hui « Brouillon »).
