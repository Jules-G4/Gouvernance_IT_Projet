# Module C — état des lieux et plan en lots (14/12/2026)

> **Statut : Proposée.** Étape 1 du prompt d'Éloïse SCHMIT du 14/12/2026. Rien n'est validé, rien n'est codé. Vérification faite **dans le code de `develop` (1260f58)** : les constats « en ligne » d'Éloïse ne sont pas rejoués ici (pas de parcours navigateur sur la prod), ils sont repris tels quels quand le code ne permet pas de les contredire.
> Légende : **Fait** · **Partiel** · **À faire** · **Bug** · **À confirmer en ligne**.

## 1. Partie A — corrections

| ID | Vue | Écran | État | Preuve (code) |
|---|---|---|---|---|
| C-01 | RH | Onglet « Mes entretiens » | **Bug confirmé** | `src/lib/entretiens/onglets.ts` : `if (ctx.estRh) return ["campagnes","a_realiser","talents","mes"]` ; `listeEntretiens(ctx,"mes")` ne refuse pas en vue de gestion (`entretien.ts:193`, seul `mode !== "mes"` est contrôlé) |
| C-14 | Manager | Onglet « Mes entretiens » | **Bug confirmé** (même cause que C-01) | `onglets.ts` : `["a_realiser","equipe","talents","mes"]` pour la vue manager |
| C-02 | RH | Recherche | **Partiel** | `ListeEntretiens.tsx:22` : la recherche existe (≥ 2 lignes, nom et service) mais l'onglet RH « À réaliser » ne liste que les entretiens où le RH est évaluateur (`entretien.ts:201`). **Aucune liste de toutes les personnes pour le RH**, donc rien à chercher. Évaluateur, matricule et inactifs absents de `filtre.ts` |
| C-03 | RH | Suivi de campagne | **Partiel** | `SuiviCampagne.tsx` : barre, groupes repliés, tableau 3 colonnes (collaborateur, évaluateur, statut). Absents : cartes cliquables, service, dernière action, « Prochaine étape », frise datée, « sans action depuis N jours ». Badge « Brouillon » en `attention` (orange), « En cours » en `information` (`TableauSuiviCampagne.tsx:12`) |
| C-04 | RH | Évaluateurs en retard | **Partiel** | Barres de progression par évaluateur **faites** (`SuiviCampagne.tsx`) ; relance **en bloc** par campagne (`RelancerEvaluateurs`, seulement si campagne clôturée). **Manque** : sélection d'évaluateurs |
| C-05 | RH, manager | 9-box | **À faire (données)** | `20261123000002_entretiens_demo.sql` : 3 potentiels seulement (1048, 1052, 1055). `TalentsClient.tsx` : non-positionnés ouverts, pas de clic sur une case, lot de potentiel présent (`LotPotentiel`) |
| C-06 | RH | Reconduire | **À faire** | Aucune occurrence de « reconduire » dans `src` ; `modeles-campagne.ts` ne propose que des modèles par année |
| C-07 | RH | Modifier / annuler | **Fait** | `modifierCampagne` (RG-ENT-21), `ActionsCampagne.tsx` : boutons `variante="danger"`. À confirmer en ligne |
| C-08 | Toutes | Vérification des liens | **À faire** | Aucun test E2E « entretiens » dans `tests/e2e/`. Reformulé (Éloïse, 14/12) : test E2E qui clique chaque lien du module ; le lien « suivi des offres » signalé en V5 n'a pas été retrouvé le 14/12. À ajouter : un onglet inconnu ou interdit affiche le message générique `AccesRefuse` (`page.tsx`), pas un message d'onglet clair |
| C-09 | RH, manager | Fiche, « Compétences et talent » | **Fait** | `carte-talent.ts`, `blocEntretiensFiche` ; à ne pas casser |
| C-10 | RH | Accueil, « Mes tâches » | **À confirmer en ligne** | `accueil-faire-maintenant.ts:150` : « le RH n'a plus de ligne d'entretien annuel » (D-141). Le « 0 / 66 » vient peut-être de `AccueilEntretiens.tsx` ou du bandeau d'accueil |
| C-11 | Manager | À réaliser, Mon équipe | **À faire** | `ListeEntretiens.tsx` : statut seul, pas de « prochaine étape » |
| C-12 | Manager | Formulaire | **Partiel** | `PanneauEntretien.tsx` : total « Total actuel : N % » **déjà affiché**, poids déjà libellé « Objectif N : poids en % » (masqué visuellement). Absents : sommaire des 5 sections, libellés de niveau 1 à 5, liste de ce qui manque avant soumission, coche par section |
| C-13 | Collaborateur | Accueil, « étape 2 sur 4 » | **À faire** | `accueil-phrases.ts:142` produit « étape N sur 4 » sans nommer les étapes |
| C-15 | Collaborateur | Mes entretiens | **À faire** | `page.tsx` : tableau + `ObjectifsBloc` ; aucune carte d'action, aucun kit de préparation |
| C-16 | Collaborateur | Offres | **À confirmer en ligne** | Doublon « Chargé(e) de formation » / « Chargée de Formation » : à regarder dans les données d'offres, non vérifiable dans le code |
| — | Transverse | Charte, Jules | **À faire** | Jules a 1 fiche module C ; les 4 questions demandées sont à écrire |

## 2. Partie B — évolutions

| ID | Contenu | État | Base existante / écart |
|---|---|---|---|
| E-01 | Formulaires par famille, bloc métier, mi-année « point d'étape », souhaits structurés | **À faire** | Souhaits = 3 champs texte (`PanneauEntretien.tsx:34`) ; compétences = `competences_cles` du CSV seulement ; `referentiel-competences.ts` (recrutement) réutilisable. **Écart** : RG-ENT-16 (mi-année = même formulaire), CDC §8.2 |
| E-02 | Objectifs mesurables, %, validation du manager | **À faire** | Objectifs = statut + commentaire (`ObjectifsBloc.tsx`), `historique_objectifs` immuable déjà en base (réutilisable). Aucun % ni mode de mesure. **Écart** : signal « performance à reconnaître » proche du module E |
| E-03 | Boîte à outils (dispositifs, mobilité interne) | **À faire** | Base : matching offres du module B. **Écart** : « aucun lien avec le module A » (S-ENT) |
| E-04 | Plan de succession | **À faire** | Rien. Audit rgpd-securite obligatoire |
| E-05 | Créneaux d'entretien | **À faire** | Base : `src/app/creneaux/*` (`PlanificationEntretien`, `AbonnementAgenda`), aujourd'hui pour le recrutement |
| E-06 | Entretiens professionnels dus | **Spécifié à moitié** | Challenge produit déjà écrit (`parcours-du-challenge.md`, 42/50, arbitrages A1 à A7 non validés, branch `claude/amazing-mayer-8dc3sr`) ; à fusionner dans ce plan |
| E-07 | Auto-évaluation | **À faire** | **Écart** au CDC §8.2 (section 2 rédigée par le manager) |
| E-08 | Kit de préparation | **À faire** | Données déjà calculables (objectifs, dernier entretien) |
| E-09 | Équité des évaluations | **À faire** | Même esprit que D-318 (recrutement) |

## 3. Dépendances techniques qui bougent l'ordre

1. **C-01 et C-14 d'abord** : même cause, une ligne dans `onglets.ts` + un refus serveur. Aucun risque pour le scénario CDC §8.
2. **C-12 avant E-01, E-02 et E-07** : les trois touchent `PanneauEntretien.tsx` (235 lignes). Le sommaire, les libellés de niveau et la liste « ce qui manque » doivent exister avant d'y ajouter modes de mesure, souhaits structurés et auto-évaluation.
3. **E-06 est petit et indépendant** (alerte + population de campagne) : je le remonte dans le lot 1 si tu valides A1 à A7, car c'est le seul trou du CDC (§8.1). Tu avais mis E-06 au lot 3 ; à toi de choisir.
4. **E-03 et E-04 dépendent de E-01** (souhaits structurés). Rien à faire dessus avant.
5. **Données de démo (C-05)** : migration SQL de plusieurs dizaines de lignes. La prod est utilisée pour la soutenance : à jouer sur une base de test avant.

## 4. Plan en lots

Un lot = une branch `feature/…` ou `fix/…` depuis `develop`, une PR vers `develop`. **Rien vers `main`** avant ton accord.

| Lot | Contenu | Règles touchées ou créées | Validations humaines | Risque démo | Estimation |
|---|---|---|---|---|---|
| **0** `fix/…` | C-01, C-14 (onglet et refus serveur), C-03 (prochaine étape, pastilles, cartes), C-02 (liste RH de toutes les personnes + recherche), C-05 (données 9-box), C-08 (E2E des liens), C-11 | RG-ENT-04 (précision « mes entretiens »), RG-ENT-24 | Nouveau parcours « liste RH de tous les entretiens » ; cohérence C-05 avec la démo | **Moyen** : données 9-box ; scénario CDC §8 non touché | 1 j |
| **1** `feature/…` | C-12 (formulaire), E-06 si validé | RG-ENT-27 (« dû ») ; modif de QC-05 et S-ENT-01 | Nouvelle règle, A1 à A7 | Faible | 1 j |
| **2** | E-01 (modèles, mi-année, souhaits structurés), E-07 si validé | Modifie RG-ENT-16, ajoute RG-ENT-28 et suivantes | **Écart CDC** : mi-année, auto-évaluation ; **nouvel écran** « Formulaires » | **Élevé** : touche le formulaire du scénario | 3 à 4 j |
| **3** | E-02 (mesure, %, validation), E-08 | RG-ENT-15 (figé après signature) à étendre | Signal « à reconnaître » : écart ou non ? | Moyen | 2 à 3 j |
| **4** | E-03, C-13, C-15 | Nouvelles règles | **Écart** : lien avec le module A (catalogue en dur) | Faible | 2 j |
| **5** | E-04, E-09 | Nouvelles règles, audit RGPD | Visibilité du N+2 ; seuil d'effectif | Faible | 2 à 3 j |
| **6** | E-05, C-04 (sélection), C-06, C-10, C-16, Jules | Existantes | — | Faible | 2 j |

Total : environ 12 à 15 jours de travail. **Le gel est le 10/01/2027, soit 27 jours**, dont les fêtes. Marge réelle : un lot sur deux est de trop si la recette en ligne est exigée à chaque lot.

**Si on coupe** (ordre de sacrifice, en protégeant CDC §8, E-01, E-02, E-06) : E-05, puis E-09, puis E-04 en perspective de soutenance, puis E-03.

## 5. Points à trancher (5 au maximum)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| Q1 | Le RH a-t-il une vue de **tous** les entretiens (C-02) ? Aujourd'hui seul le suivi par campagne existe. | A. Nouvelle liste dans « À réaliser » du RH. B. Recherche dans le suivi de campagne seulement. | **B** : aucun nouvel écran, la recherche se fait dans la campagne. |
| Q2 | Le RH et le manager ont-ils une vue Collaborateur (C-01, C-14) ? | Le sélecteur de vue n'apparaît que si la personne a ≥ 2 vues. | **Oui par construction** (RG-GTA-95) : en vue Collaborateur, l'onglet « Mes entretiens » reste ; en vue de gestion il disparaît. |
| Q3 | E-06 au lot 1 ou au lot 3 ? | Lot 1 (seul trou du CDC) ou lot 3. | **Lot 1.** |
| Q4 | C-05 : données de démo 9-box sur la prod ? | Migration sur la prod, ou seulement en base de test. | **Sur la prod avec ton accord**, car la démo est sur la prod ; je prépare la migration, tu l'appliques. |
| Q5 | Quel lien précis est mort (C-08) ? | — | Dis-moi l'écran et le libellé du lien. |

Une fois Q1 à Q5 tranchées, je démarre le lot 0 (circuit : product-owner, rh-metier, rgpd-securite, ux-ui, puis ta validation avant le code).

## 6. Contrainte d'Éloïse (14/12/2026) : ne pas modifier ce qui a été fait dans les autres modules

Règle retenue : **on ne modifie que `src/lib/entretiens/`, `src/components/entretiens/`, `src/app/(app)/entretiens/**`, les tests et migrations du module C.** Les autres modules sont **lus et réutilisés**, jamais modifiés.

| ID | Touche un autre module ? | Conséquence sur le plan |
|---|---|---|
| C-10 | Oui : accueil (`accueil-faire-maintenant.ts`, GTA/accueil) | **Retiré**, sauf si la tâche vient d'un fichier du module C (`AccueilEntretiens.tsx`) : à confirmer en ligne avant toute action |
| C-13 | Oui : `accueil-phrases.ts` (accueil) | **Retiré** : la phrase d'action sera dans la carte de « Mes entretiens » (C-15), pas sur l'accueil |
| C-16 | Oui : offres du module B | **Retiré** : à signaler à l'équipe recrutement, sans correction ici |
| E-03 (mobilité interne) | Lit le matching du module B | **Réutilisé en lecture seule** (import de fonctions existantes, aucune modification) |
| E-05 (créneaux) | Réutilise `src/app/creneaux/*` | **Pas de modification** de ces composants ; si une adaptation est nécessaire, on crée des composants propres au module C |
| E-06 (parcours dû) | Ligne « À faire » de l'accueil | **Pas de ligne sur l'accueil** : l'encart reste dans l'onglet Campagnes du module C (conforme à ton tableau) |
| Jules (4 questions) | Oui : `src/lib/assistant/*` | **À arbitrer** : ajouter des fiches Jules modifie le module Jules. Je ne le fais pas sans ton « oui » |
| Migrations | Nouvelles tables propres au module C seulement | Aucune modification des tables des autres modules |
| Données de démo C-05 | Données du module C seulement | Aucune ligne dans les tables d'autres modules |

Impact : lot 6 allégé (C-10, C-16, Jules sortis), lot 4 sans C-13. Les estimations baissent de 1 jour environ.

## 7. Réponses d'Éloïse (14/12/2026)

- **Q2** : validé. « Mes entretiens » n'existe ni en vue RH ni en vue manager, seulement en vue Collaborateur ; refus côté serveur en vue de gestion.
- **Q4** : validé (« yes »). Migration de données 9-box préparée par Claude, appliquée par l'équipe après test sur base de test.
- **Q5** : remplacée par la reformulation de C-08 ci-dessus.
- **Q3** (E-06) et **Q6** (Jules) : en attente, reformulées.
