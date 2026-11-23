# Synthèse du recadrage produit et arbitrages (18/11/2026)

> Assemblage par l'orchestrateur de 4 analyses, **sans aucun code** (D-075) : `audit-ux-global.md` (Product Owner), `analyse-metier.md` (rh-metier), `avis-demandes-equipe.md` (rgpd-securite, dans `docs/rgpd/`), `impacts-techniques.md` (développeur). Contexte : `etat-des-lieux.md`, `demandes-equipe.md`. **Rien n'est décidé tant que l'équipe n'a pas tranché.** Les estimations sont des ordres de grandeur d'un développeur seul.

## 1. Réponse aux 22 demandes

Légende : ✅ déjà fait · ◐ en partie · ⬜ à faire. Effort en heures (développeur), hors recette.

| N° | Demande | État | Proposition | Effort | Arbitrage |
|---|---|---|---|---|---|
| 1 | Supprimer le texte « Une vue ne te donne jamais plus de droits… » | ⬜ | Retrait pur | 0,5 | Aucun |
| 2 | Barre latérale réductible/agrandissable/repliable | ⬜ | Variante V1 : 3 états par bouton (41/50), sans poignée | 10 | À faire en dernier (menu stabilisé) |
| 3 | 3 propositions de menu | ⬜ | **M3 « Collaborateurs » + « Imports »** (45/50), 5 variantes notées | 6 | **Oui/non M3** |
| 4 | Pas d'onglet Agenda, widget sur l'accueil | ⬜ | Widget sans entrée de menu : bandeau de semaine (desktop, 43) ou liste « À venir » (mobile, 44) ; `.ics` sur chaque événement ; Google plus tard | 10,5 | **Doublon avec « Absents de la semaine » du tableau de bord** |
| 5 | Conseils de Jules hors barre latérale ; roadmap « Poser une question à Jules » | ⬜ | Conseils dans accueil, cartes, écrans vides, confirmations (47/50) ; roadmap seulement | 3 | Aucun |
| 6 | « Commentaire (facultatif) » ne se referme pas | ⬜ **défaut confirmé** | Bouton « Retirer le commentaire » (efface et referme) | 1 | Efface le texte ? |
| 7 | Message RH « risque de refuser » | ⬜ | Deux formulations neutres (« la validation dépend du solde ») ; faute « tant que Adrien » à corriger | 1 | Valider les phrases |
| 8 | Valideur : Prénom Nom + rôle | ⬜ | Rôle dans l'application (« manager », « RH référent·e »), poste du CSV seulement dans le détail | 6–8 (8 et 9) | **Levée de QM-02** |
| 9 | « Envoyé à Marie Dupont (RH référente) » | ⬜ | Nom au demandeur seul, **jamais pour une Maladie** (RGPD) | inclus | **QG-01** |
| 10 | Délégations dans « Gestion des absences » | ⬜ | 4ᵉ onglet « Délégation » dans « Absences et congés » (pas de nouveau menu) | 3–5 | Valider l'onglet |
| 11 | Un RH pose son congé depuis la vue Collaborateur | ⬜ | Le serveur contrôle la vue (poser, brouillon, envoyer) | 4 | **QG-05** ; périmètre minimal avant le 15/12 |
| 12 | Recherche partielle (identifiant, nom, prénom, poste, e-mail) | ◐ | Faite ; rapport et rejets restent sur l'identifiant (D-055) | 0,5 | Aucun |
| 13 | Avertissements corrigeables par le RH | ✅ code | 5 avertissements sur ~61 corrigeables, d'où l'impression de lecture seule : phrase d'explication sur chaque « Information » | 1 | Recette en ligne à faire |
| 14 | Supprimer « dernier rapport » | ✅ | — | 0 | — |
| 15 | Aide au format en tableau « Donnée / Format attendu / Exemple » | ◐ | Passer de 4 à 3 colonnes | 1 | Aucun |
| 16 | Fusion des historiques et incohérences | ✅ | Page à 3 onglets ; l'entrée de menu double relève de la demande 3 | — | — |
| 17 | « Moi » fusionné avec le profil | ✅ | Reste la page `/moi` (fusion possible) | 0–1 | Fusion « Moi » ◇ |
| 18 | Recherche globale depuis l'accueil | ✅ | Profil seulement (D-057) | — | — |
| 19 | Tableaux : colonnes masquables, redimensionnables | ✅ | Préférences dans le navigateur (RGPD OK) | — | — |
| 20 | Export Excel **et CSV** | ◐ | CSV sur les 6 tableaux existants (`;`, UTF-8 BOM, formules neutralisées) ; pas d'extension à d'autres tableaux avant le gel | 7 | **QG-03** ; écart à RG-GTA-107 |
| 21 | « Valeur en cause » typographie | ✅ | Vérifier en ligne | 0 | — |
| 22 | Slogan et intégration accueil | ◐ | Connexion (47/50) ; accueil connecté : carte à la première connexion puis signature discrète (48/50) | 1 | Variante |

## 2. Audit UX global (Product Owner)

- **34 écrans à adresse propre** (18 pages codées = 20 vues avec les onglets, + 8 du module B, + ~6 du module C estimés, aucune maquette validée du module C).
- **22 écrans après fusions (−35 %)**, ou **25 (−26 %)** si on écarte les 3 fusions discutables ◇ (« Moi », « Mes décisions », « Offres ouvertes »). Les deux sont dans la cible −20 à −30 %.
- **Menu RH_ADMIN** : 8 à 9 entrées prévues → **6** avec M3. Le hub « Administration » et l'entrée « Admin » de la barre du bas disparaissent.
- **Clics sur 5 parcours clés : 20 → 14 (−30 %)** (poser un congé 5→3, valider 3→2, chercher 2, corriger un avertissement 6→4, exporter 4→3) : à faire vérifier par testeur-qa.
- **Devient inutile si fusionné** : hub `/administration`, page `/agenda` et ses entrées, page des délégations, composant des conseils de Jules en barre latérale, éventuellement `/moi`.
- **Réserve** : un panneau remplace une adresse mais reste à construire et à tester ; le gain est surtout en clics.

### Menus notés /50
| M1 statu quo renommé | M2 tout sous « Collaborateurs » en onglets | **M3 « Collaborateurs » + « Imports »** | M4 administration en tiroir | M5 import en bouton d'action |
|---|---|---|---|---|
| 32 | 33 | **45** | 36 | 36 |

## 3. Avis RGPD (rgpd-securite)

| Sujet | Verdict |
|---|---|
| Nom + rôle du valideur | OK sous conditions (nom calculé côté serveur) |
| Nom de la RH référente pour une **Maladie** | **Déconseillé** : garder « le service RH » |
| Widget Agenda | OK sous conditions : titre « Absent(e) » fixé côté serveur, aucun type, mêmes couleur et icône, `.ics` sans type ni motif |
| Google Agenda | `.ics` avant le gel ; OAuth hors délai |
| Export CSV | OK sous conditions (mêmes colonnes et exclusions, formules neutralisées, UTF-8 BOM) |
| Préférences d'affichage et barre latérale | OK (navigateur seulement) |
| Onglets, recherche globale | OK sous conditions (contrôle serveur par onglet, jamais par l'URL) |
| RH pose son congé en vue Collaborateur | OK, recommandé |
| « Poser une question à Jules » (roadmap) | OK sous conditions (base fixe, pas de donnée personnelle) |

## 4. Impacts techniques et calendrier

| Lot | Contenu | Heures |
|---|---|---|
| L0 | Corrections rapides : demandes 1, 6, 7, 15, 21, 22 | 6,5 |
| L1 | Export CSV | 7 |
| L2 | Jules hors des menus | 3 |
| L3 | Gestion des absences : demandes 8, 9, 10, 11 | 13 |
| L4 | Menu, variante M3/B | 6 |
| L5 | Widget Agenda | 10,5 |
| L6 | Barre latérale | 10 |
| **Total** | | **56 (≈ 65 avec marge)** |

- **Avant le 15/12** : réalistes L0, L1, L2, L4, L5 (≈ 33 h) **si vous arbitrez avant le 25/11**. L3 (trois spécifications à repasser) et L6 (cher pour peu de valeur métier) ne le sont pas.
- **Avant le gel du 10/01** : le volume tient, mais **ces heures sont prises sur le module B** (module C non commencé). Toute modification de navigation doit être finie **avant le 05/01** pour être recettée en ligne ; les recettes déjà faites (import, liste, absences) sont à rejouer.
- La recette de testeur-qa (8 à 10 h) vient en plus.

## 5. Arbitrages nécessitant votre décision

Recommandations entre parenthèses.

1. **Cible de fusion** : −35 % (22 écrans) ou prudente −26 % (25 écrans) *(prudente : conserver « Moi », « Mes décisions », « Offres ouvertes »)*.
2. **Menu** : M3 « Collaborateurs » + « Imports » *(oui)*.
3. **Nom du valideur** : lever QM-02 pour afficher le nom du RH désigné **au demandeur seul**, hors Maladie *(oui ; Maladie : « le service RH » sans nom, QG-01 non)*.
4. **Affichage du rôle** : rôle dans l'application (« RH référent·e ») plutôt que le poste du CSV (les RH désignés y sont PDG et DSI) *(oui)*.
5. **Délégations** : 4ᵉ onglet « Délégation » dans « Absences et congés » *(oui)*.
6. **Un RH pose son congé en vue Collaborateur seulement** (QG-05) *(oui)*.
7. **Widget Agenda vs « Absents de la semaine » du tableau de bord** : garder les deux ou fusionner *(fusionner : un seul bloc d'équipe)* ; et le widget montre l'équipe au manager et au RH en « Absent(e) » (QG-02) *(oui)*.
8. **Export CSV** sur les 6 tableaux, extension non retenue avant le gel (QG-03) *(oui)*.
9. **Barre latérale** : variante 3 états *(à faire en dernier, ou abandonner)*.
10. **Slogan** : connexion + carte d'accueil à la première connexion *(oui)*.
11. **Avatar de Jules dans l'en-tête mobile** *(à confirmer)* ; **place du module C** dans le menu *(à décider avec sa spécification)*.
12. **Historique unique des imports et rejets** et avertissement à l'export : à confirmer par rgpd-securite.
13. **Ordre des travaux** : L0 → L1 → L2 → L4 → L5, puis L3 si le temps le permet *(oui)*.
14. **Module B** : reste gelé jusqu'à validation du recadrage ; challenge Product Owner de sa maquette (RB-01 à RB-18) avant toute validation *(oui)*.
15. **Journal de prompts** : quel membre a envoyé les messages de cette session ?

## 6. Dates à ne pas manquer

- Ven 20/11 : e-mail équipe + modules · Mar 15/12 : point de suivi · Dim 10/01/2027 23 h 59 : envoi L1 à L4 et gel · Mer 13/01 : soutenance.
