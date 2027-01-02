# Calendrier commun : planification, invitations, salles (challenge produit, 29/12/2026)

Skill `product-owner` (étape 0). Demande d'Éloïse SCHMIT. **Aucun code, aucune règle créée.** Ajout hors CDC, sans contradiction avec lui : validation humaine obligatoire (CLAUDE.md §7, déclencheurs 3 et 4).

## 1. État des lieux (lu sur la PR #423, `claude/amazing-mayer-8dc3sr`)

| Sujet | Constat |
|---|---|
| Où est le calendrier | **Uniquement dans la PR #423** (ouverte, 221 commits, 288 fichiers, à jour sur `develop`). Absent de `develop`, de `main` et donc de l'URL publique. |
| Page | `/calendrier`, entrée de menu, `CalendrierCommun` sans état client, lecture seule (D-492 à D-495, RG-CAL-01 à 05 « Proposée ») |
| Vues | **Semaine et mois seulement. Pas de vue Jour** (elle existe dans le calendrier du recrutement). |
| Fournisseurs | `absences`, `entretiens` (module C), `recrutement`, `feries` ; panne isolée par fournisseur ; `?equipe=1` recalculé côté serveur selon la vue (D-493, D-494) |
| Non publiés | Onboarding ; événements personnels du recrutement (D-203, table `evenements_calendrier`, visibles du seul auteur) |
| Salles, réunions, invitations | Rien. Les entretiens de recrutement ont un `lieu` en texte libre (D-630). |
| Checklist d'onboarding | Pas de date en base : échéances **calculées** depuis la date d'arrivée (`echeanceTache`, RG-REC-121). La PR #494 modifie ce fichier. |
| Cloche | Texte sans nom, nombres seuls (D-540) : « 1 invitation à répondre » |
| Numérotation | Premier numéro libre : **D-693** (maximum vu : D-692 sur #423). D-495 est pris deux fois (`develop` : GTA ; #423 : agenda) : à renuméroter avant le merge de #423. |

## 2. Contraintes de calendrier

- Fonctionnel jusqu'au **31/12** ; du 01 au 10/01, visuel seulement (D-672). Un bug de droits ou de migration trouvé après le 31/12 ne serait plus corrigeable selon cette règle.
- **Prérequis** : merge de #423 dans `develop` (à défaut, branche empilée dont la PR embarque tout #423).
- **Base unique = production** : les E2E d'écriture (créer, inviter, répondre) ne peuvent pas tourner sans base de test (CLAUDE.md §11.7). Couverture : Vitest et PGlite, puis recette manuelle par un membre.

## 3. Options

| | **A : minimale (recommandée)** | **B : complète** |
|---|---|---|
| Réunion | créer, modifier, annuler (titre, date, début, fin, salle ou lieu, description 255) | idem |
| Invitations | accepter, refuser ; réponses visibles par l'organisateur ; cloche | idem + proposer un autre horaire |
| Salles | liste fixe créée par migration + « Autre lieu » ; **conflit refusé par la base** | + gestion des salles par la RH |
| Vues | ajout de la vue Jour | idem |
| Modules | + Réunions, + arrivées (onboarding), + mes événements D-203 en lecture | + échéances de checklist |
| Planification d'entretien | bouton « Planifier » qui ouvre les pages des modules B et C | idem |
| Extras | aucun | `.ics` d'une réunion, indisponibilité des invités (sans motif) |
| Hors périmètre | e-mail, Google ou Teams, récurrence, glisser-déposer | idem |
| Travail actif (estimation) | 2 à 3 h | 4 à 6 h |
| Jouable avant le 31/12 | **oui, si maquette validée et #423 mergée le 30/12** | non garanti |

Les estimations excluent l'attente des validations (maquette, merge, release), qui est le chemin critique.

**Limite commune** : les planificateurs d'entretien des modules B et C ne verront pas les réunions créées ici (règles des modules non modifiées) ; le conflit de salle ne porte que sur les réunions.

## 4. Note /50

| Critère | A | B |
|---|---|---|
| Réduction des clics | 3 | 3 |
| Simplicité | 3 | 2 |
| Valeur utilisateur | 4 | 4 |
| Respect du CDC (ajout, pas de contradiction) | 3 | 2 |
| Respect RGPD | 4 | 3 |
| Compatibilité mobile | 3 | 2 |
| Cohérence avec Jules | 4 | 3 |
| Cohérence avec le reste du produit | 3 | 2 |
| Modernité | 5 | 5 |
| Impact soutenance | 4 | 3 |
| **Total** | **36 : Go** | **29 : Go avec réserves** |

Réserves : ce chantier ne rapporte rien sur le socle GTA ; deux lieux de création d'événement coexisteront (ici et « Nouvel événement » du recrutement). Repli si #423 n'est pas mergée le 30/12 : ne rien ajouter.

**Écrans** : 0 page ni onglet ajouté. Un panneau de création et de détail sur `/calendrier`.

## 5. Questions fermées (Éloïse SCHMIT)

| N° | Question | Recommandation |
|---|---|---|
| Q-CAL-01 | Version minimale (A) ou complète (B) ? | A |
| Q-CAL-02 | Salles en liste gérée ou en texte libre ? | Liste fixe + « Autre lieu », sans écran de gestion |
| Q-CAL-03 | L'invité peut-il proposer un autre horaire ? | Non : accepter ou refuser |
| Q-CAL-04 | Réunions visibles de la ligne hiérarchique ou des seuls invités ? | Organisateur et invités seulement, RH comprise |
| Q-CAL-05 | Onboarding dans la première version ? | Oui, arrivées seulement ; checklist plus tard |

## 6. À transmettre

- **rh-metier** : qui peut inviter qui (recommandation : tout collaborateur actif invite toute personne active), réponse remise à zéro si l'horaire change, réunion passée non modifiable, départ d'un invité, titre d'une arrivée sans nom avant création de la fiche.
- **rgpd-securite** : RLS et fonctions SQL ; journal sans titre ni description ; conservation recommandée 12 mois après la réunion ; la description libre ne doit porter ni motif d'absence, ni candidat, ni évaluation (mention sous le champ).
- **ux-ui** : panneau, réponses en mot + icône, vue Jour, 13 pouces et tablette.

## Complément du 29/12/2026 : « un emploi du temps façon Outlook »

Demande d'Éloïse SCHMIT : bouton Filtres, visuel et fonctionnement proches du calendrier recrutement, inventaire de ce qu'on peut connecter.

**Note : 42/50, Go** (clics 5, simplicité 4, valeur 5, CDC 4, RGPD 4, mobile 3, Jules 4, cohérence 5, modernité 4, soutenance 4). Aucun écran ajouté.

| Lot | Contenu | Arbitrage |
|---|---|---|
| 1, avant le 31/12 | Bouton « Filtres » (replié) ; grille horaire Jour et Semaine, ligne « Journée », Mois en puces comme le recrutement ; glisser sur la grille pour créer une réunion | Recommandé |
| 2, si le temps reste | « Occupé » à côté d'un invité (jamais le motif) ; accepter ou refuser depuis la case ; export `.ics` de mes réunions | « Occupé » révèle une absence ou une réunion à un non-habilité : décision requise |
| 3, à décider | Entretiens de recrutement de mes offres même si je n'en suis pas interlocuteur ; dates limites d'offre ; fins de période d'essai (RH, manager) | Élargit les droits : règles à écrire |
| Écarté | Récurrence, synchronisation Outlook / Teams, e-mails (D-116), contre-proposition d'horaire, gestion des salles, anniversaires (RGPD) | Trop long ou hors cadre |

Connecté aujourd'hui (PR 499) : absences, entretiens module C et clôtures de campagne, entretiens de recrutement **dont je suis interlocuteur**, mes événements du recrutement, arrivées, jours fériés, réunions.
