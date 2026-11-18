# État des lieux du projet — 18/11/2026 (21 h UTC)

> Établi par l'orchestrateur à la reprise, après la pause (limite d'usage) pendant laquelle **une autre session Claude (autre compte) a poursuivi le projet** sur la même branche. Sources : historique Git de `claude/wonderful-ride-030mxc`, fichiers présents dans le dépôt, `docs/decisions.md`. **Rien n'a été testé en ligne** depuis ici. Décision D-075 : **gel de tout développement** jusqu'à validation de l'analyse produit.

## 1. Santé du dépôt (vérifiée à la reprise)

| Contrôle | Résultat |
|---|---|
| Vérification de typage (`npm run lint`) | OK |
| Tests automatisés | **665 réussis sur 28 fichiers**, 0 échec |
| Dernier commit de la branche avant le recadrage | `76f0467` (D-074) |
| Migrations Supabase dans le dépôt | 8 fichiers (`20261117…` à `20261120000004`) ; le tableau de bord manager n'en ajoute aucune |
| Déploiement en ligne | **Non vérifié** (pas d'accès à Vercel ni à Supabase d'ici) |

## 2. Ce que chaque agent a produit depuis le dernier arrêt

> « Dernier arrêt » = la limite d'usage de 16 h 20 UTC. Deux sources : (a) la session de l'autre compte (commits du 18/11 de 18 h à 19 h), (b) cette session avant et après la limite.

### developpeur
- **Produit (autre session)** :
  - Tableau de bord manager : services serveur et tests (`d4d1281`, RG-GTA-114 à 126, 128, 129), puis écrans TB-01 à TB-13, export des deux tableaux et README (`856ebba`).
  - Corrections issues de la recette de l'import : avertissement « Ce rejet laisse N collaborateurs sans manager » (`0fe6fe5`, D-072), message « Import interrompu » reformulé (`b370c4e`, D-073), plus de nom de variable secrète dans les scripts publics (`2ff3960`), journal des tentatives refusées de l'import (`0ed7efe`), **déconnexion après 30 minutes non contournable** (`d882a8f`).
- **Fichiers principaux** : `src/lib/tableau-de-bord/`, `src/components/tableau-de-bord/`, `src/app/(app)/tableau-de-bord/`, `src/lib/activite.ts`, `src/lib/refus.ts`, `src/proxy.ts`, `src/lib/import/decisions.ts`, `src/lib/libelles.ts`, 6 nouveaux fichiers de tests.
- **Cette session** : mon développeur a été interrompu par la limite pendant qu'il écrivait le tableau de bord. Son travail local **faisait doublon** avec celui de l'autre session : il a été **mis de côté sans être publié** (copie dans le dossier temporaire de session) pour ne pas écraser la version livrée.
- **Décisions** : aucune de sa part.
- **Points ouverts** : tableau de bord non testé en ligne ; scénario 5.5 (étapes 3 et 4) jouable en théorie, à vérifier.

### testeur-qa
- **Produit (autre session)** : recette de l'import et de la connexion, ronde 1 (`b2dd8fe`) : plan de recette (169 cas), procès-verbal `pv-import-ronde-1.md`, registre `anomalies.md` (6 anomalies : 0 bloquante, 2 majeures, 4 mineures), check-list `a-jouer-par-l-equipe.md`, 51 CSV piégés, scripts.
- **Cette session** : la recette locale du lot « corrections » (avertissements éditables, vues, export) a été **interrompue par la limite avant d'écrire un fichier** : **non faite**.
- **Décisions** : D-072 (anomalie à coder), D-073 (limite acceptée), D-074 (valeurs sensibles masquées dès la fin de l'import).
- **Points ouverts** : recette du tableau de bord manager et du lot « corrections » à faire ; toutes les recettes en ligne restent à jouer par l'équipe.

### ux-ui
- **Produit (cette session, avant la limite)** : maquette complète du **module B** `docs/maquettes/module-b-recrutement.md` (1 514 lignes : écrans RB-01 à RB-18, 191 messages M-REC, questions QMB-01 à 17). **Le fichier n'était pas commité** : il l'est maintenant (statut « Proposée », **gelée** par D-075).
- **Points ouverts** : 17 questions QMB ; la maquette est à **challenger par le Product Owner** (nombre d'écrans) avant toute validation.

### rh-metier
- **Produit (cette session)** : règles du module B `docs/regles/module-b-recrutement.md` (RG-REC-01 à 48, S-REC), dont la conversion candidat → collaborateur (D-071).
- **Depuis la pause** : rien de nouveau. Questions ouvertes Q-23 et Q-24 (QB-01 à 22).

### rgpd-securite
- **Produit (cette session)** : droits et RGPD du module B `docs/rgpd/module-b-recrutement.md` (matrice partie 7, CT-RB-01 à 72, questions QRB-01 à 16).
- **Limite** : aucune vérification juridique en ligne (articles du Code du travail et CNIL cités de mémoire : **à revérifier avant le rapport L4**).
- **Points ouverts** : Q-25, dont l'exclusion du freelance 1015 de la création de collaborateurs (QRB-13).

### Orchestrateur
- Reprise de la branche de l'autre session (fusion simple, aucun conflit), consignation de **D-075** (recadrage produit), création du rôle **Product Owner** (`.claude/agents/product-owner.md`, CLAUDE.md §6 et §7), `docs/produit/demandes-equipe.md` (vos 22 demandes), lancement de 4 analyses en lecture seule (audit UX global, analyse métier, avis RGPD, impacts techniques).
- Entrée 15 du journal de prompts : **déjà rédigée par l'autre session**, champs d'analyse « À compléter par l'équipe ». L'entrée de cette session reste à écrire : **quel membre a envoyé les messages d'aujourd'hui ?**

## 3. Tableau de synthèse

| Sujet | Terminé | En cours | Bloqué | Validation requise |
|---|---|---|---|---|
| Import CSV et connexion (code) | ✅ (+ corrections ANO-001 à 006) | — | — | Recette en ligne ronde 2 ; confirmation de l'équipe sur D-072 à D-074 |
| Recherche, liste, fiche collaborateur | ✅ code + recette locale | — | — | Recette en ligne ; ANO-001 de tri corrigée à re-vérifier |
| Absences et congés | ✅ code + recette locale + corrections | — | — | Recette en ligne (114 pas) ; 3 demandes de reformulation (voir analyse) |
| Corrections (avertissements éditables, vues, export Excel) | ✅ code | — | Recette locale non faite (interrompue) | Recette locale puis en ligne |
| Tableau de bord manager | ✅ code (autre session) | — | Recette non faite | Recette ; débloque le scénario 5.5 étape 3 |
| Module B — Recrutement | Règles, droits, maquette produits | — | **Gelé (D-075)** | Challenge Product Owner puis validation Q-23 à Q-25 et QMB |
| Module C — Entretiens et performance | — | — | Non commencé | Règles, droits, maquette, validation |
| Export CSV | — | Analyse | — | Arbitrage |
| Recadrage produit (audit UX, 22 demandes) | Cadre posé (D-075) | **Analyses en cours** | — | **Votre validation** avant tout code |
| Migrations Supabase | 8 fichiers prêts | Application par l'équipe | Dépend de vous | Dites ce que vous avez appliqué |
| Journal de prompts L3 | Entrée 15 (factuelle) | — | Auteur de la session à préciser | Champs d'analyse à rédiger par l'équipe |

## 4. Échéances

- **Vendredi 20/11** : e-mail composition d'équipe + modules (D-001 : B et C).
- **Mardi 15/12** : point de suivi (application en ligne, import, connexion, brouillon L1, questions).
- **Dimanche 10/01/2027, 23 h 59** : envoi L1 à L4, gel.
- **Mercredi 13/01/2027** : soutenance.
