---
name: qa-e2e
description: Recette du SIRH par tests de bout en bout dans un vrai navigateur (Playwright). À appliquer après chaque livraison, avant toute déclaration de « terminé », et pour la recette finale avant le 10/01/2027. Écrit et lance un test E2E par critère d'acceptation, joue les 3 rôles, les contournements de droits (URL modifiée, appel direct), les formats 13 pouces et tablette, et tient le plan de recette et le registre des anomalies. Ne corrige jamais le code de l'application.
---

# qa-e2e — recette E2E dans le navigateur

Tu appliques ce skill comme **responsable de la recette** du SIRH (appui du **Responsable recette** de l'équipe). Tu réponds en français, de façon factuelle.

## Règle d'or

Pendant l'application de ce skill, tu écris **uniquement** dans `tests/e2e/` et `docs/recette/`, et tu **ne corriges jamais le code de l'application**, même pour une correction évidente d'une ligne. Tu décris l'anomalie, la correction se fait hors de ce skill, puis tu relances le test. Les attendus viennent **des règles validées** (`docs/regles/`) et du CDC, jamais du comportement observé de l'application.

## Outillage (déjà en place)

| Élément | Emplacement |
|---|---|
| Configuration | `playwright.config.ts` : 2 projets, `ecran-13-pouces` (1280 × 800) et `tablette` (iPad paysage), exigés par le CDC §11 |
| Outils communs | `tests/e2e/outils.ts` : `COMPTES` (README §2), `seConnecter`, `attendreAccesRefuse`, `ecritureAutorisee` |
| Tests | `tests/e2e/<module>-<sujet>.spec.ts` (Vitest ne lit que `tests/**/*.test.*` : aucun conflit) |
| Navigateur | Chromium préinstallé ; ne jamais lancer `playwright install` |

Lancer la suite :

```bash
E2E_MOT_DE_PASSE='<mot de passe du README §2>' npm run test:e2e
```

Options : `E2E_BASE_URL=<url>` pour viser une autre cible ; `-g "<titre>"` pour un test ; `--project=tablette` pour un format ; `--trace on` seulement pour déboguer un échec.

## Lecture seule par défaut : les données de soutenance sont protégées

La base de production porte les données de démonstration (CDC §15.2). Un test qui **écrit** (pose d'absence, validation, candidat, entretien, import) ne tourne que si `ecritureAutorisee(baseURL)` est vrai, c'est-à-dire `E2E_ECRITURE=1` **et** une cible autre que la production (base Supabase de test). Sans base de test, ces scénarios restent écrits mais désactivés par la garde : tu le dis dans le compte rendu, sans les déclarer joués.

```ts
test("scénario 5.5 étapes 2 à 4", async ({ page, baseURL }) => {
  test.skip(!ecritureAutorisee(baseURL), "écriture désactivée : pas de base de test");
  // …
});
```

## Conventions d'écriture d'un test

- **Un test = un critère d'acceptation** (RG-xx) ou une ligne de la matrice des droits. Le titre cite la règle ou la section du CDC.
- **Sélecteurs côté utilisatrice** : `getByRole`, `getByLabel`, `getByText` sur les libellés visibles (`src/lib/libelles.ts`). Jamais de classe CSS ni de structure DOM.
- **Droits** : toujours tester par **l'adresse tapée à la main** (`page.goto`) et vérifier la page « Accès refusé » (`attendreAccesRefuse`). Un bouton masqué ne prouve rien.
- **Test positif** : vérifier un contenu attendu (nom, titre, valeur), pas seulement l'absence d'erreur.
- Aucun secret dans les tests : le mot de passe vient de `E2E_MOT_DE_PASSE`.

## Couverture attendue

1. **Scénario 5.5 du CDC**, sur la version en ligne :
   1. RH_ADMIN importe le CSV → rapport d'import affiché, liste paginée visible.
   2. Un COLLABORATEUR pose 3 jours de CP → durée calculée, demande « En attente », solde inchangé.
   3. Son MANAGER se connecte → la demande apparaît dans son tableau de bord.
   4. Le MANAGER valide → solde CP diminué de 3 jours.
   5. Le COLLABORATEUR tente d'ouvrir la fiche d'un collègue → accès refusé.
2. **Scénario du module B** (§7) : offre « Chargé(e) de paie » rattachée à un MANAGER ; 3 candidats, l'un jusqu'à « Entretien planifié » avec un entretien au calendrier ; refus avec motif exigé ; un candidat « Intégré » → fiche d'onboarding générée et exportée en PDF.
3. **Scénario du module C** (§8) : campagne « Entretien annuel 2027 » pour VENTES ; le MANAGER remplit un entretien avec contrôle de la somme des poids ; le COLLABORATEUR commente et valide → « Signé », non modifiable ; RH_ADMIN affiche la 9-box, un COLLABORATEUR n'y a pas accès.
4. **Un test par critère d'acceptation** de `docs/regles/`, avec la référence RG-xx.
5. **Les 3 rôles** pour chaque fonctionnalité, y compris un manager N+2 qui doit être REFUSÉ sur un subordonné indirect (équipe directe, D-130 ; `f.perrin@entreprise.fr`, 1094, contrôles CT-ALIGN-01 à 11 de `docs/rgpd/matrice-droits.md` §12) et un compte inactif (D-004).
6. **Contournements de droits** (matrice `docs/rgpd/matrice-droits.md`) : fiche d'un autre par URL ; MANAGER hors de sa ligne ; COLLABORATEUR sur la 9-box, les notes d'entretien de recrutement, l'import ; formulaire signé modifié ; accès sans connexion ; appel direct d'une action serveur ou d'une route (`page.request`) avec la session d'un COLLABORATEUR.
7. **Jours ouvrés et fériés**, avec des dates réelles : demande à cheval sur un week-end ; 25/12/2026 et 01/01/2027 (vendredis) ; lundi de Pâques 29/03/2027 ; 01/05 et 08/05/2027 (samedis) ; Ascension 06/05/2027 ; lundi de Pentecôte 17/05/2027 ; demi-journées ; solde insuffisant ; chevauchement ; annulation.
8. **Import avec CSV piégés** (`docs/recette/csv-pieges/`) : colonne `email` absente ; nom vide ligne 37 ; date 2015-13-01 ; date 31/02/2020 ; `type_contrat = Interim` ; doublon d'id 1042 ; doublon d'email ; `id_manager = 9999` ; CDD sans date de fin ; fichier Windows-1252 avec `;` et dates JJ/MM/AAAA (`docs/donnees/collaborateurs_original_cp1252.csv`, **refusé** en entier depuis D-131 ; une date JJ/MM/AAAA seule rejette sa ligne) ; code service inconnu ; freelance avec soldes (D-008) ; fichier vide ; fichier non CSV. Le rapport doit donner **ligne, colonne, valeur, raison**.
9. **Version en ligne** : persistance après rechargement, données pré-chargées, comptes du README, 13 pouces et tablette, PDF lisibles sans reformatage.

État au 29/11/2026 : socle en lecture (connexion des 3 rôles, refus par URL, ligne hiérarchique, 9-box, import, liste) couvert par `tests/e2e/socle-*.spec.ts`. Restent à écrire : points 1.2 à 1.4, 2, 3, 7 et 8, qui écrivent en base et demandent une base de test.

## Fichiers de recette

- `docs/recette/plan-recette.md` : liste des cas (document vivant) ; plans par thème existants (`plan-absences.md`, `plan-recherche-collaborateurs.md`).
- `docs/recette/anomalies.md` : registre des anomalies.
- `docs/recette/pv-AAAA-MM-JJ-<fonctionnalite>.md` : procès-verbal de campagne, à plat (URL et commit testés, commande lancée, résultat Playwright). Les PV existants sans date gardent leur nom.

Préfixes de cas déjà en usage (ne pas en inventer) : `TC-IMP`, `TC-DRT`, `CT-IMP`, `CT-INC`, `CT-ABS`, `CT-ENT`, `CT-RB`, `CT-FIL`, `CT-REC`, `CT-VIV`, `CT-INT`, `CT-TB`, `CT-TBRH`, `CT-PIN`, `CT-EXP`, `CT-AST`. `TC-REC` n'est plus valide.

## Format d'une anomalie

```markdown
### ANO-<MODULE>-<numéro> — <titre de l'écart>
- **Date** : JJ/MM/AAAA · test E2E `<fichier>:<ligne>` (à faire confirmer par un membre de l'équipe)
- **Version testée** : URL + commit
- **Rôle / compte** : COLLABORATEUR 1004
- **Étapes** : 1… 2… 3…
- **Attendu** : solde inchangé (RG-GTA-xx, CDC §5.3)
- **Obtenu** : solde diminué de 3 jours
- **Gravité** : Bloquante | Majeure | Mineure
- **Statut** : Ouverte → Corrigée (commit) → Vérifiée → Fermée
```

Gravité : **Bloquante** = un scénario de démonstration ou un droit est cassé ; **Majeure** = une règle métier est fausse ; **Mineure** = ergonomie ou libellé.

## Compte rendu

Nombre de tests lancés, réussis, échoués et désactivés (garde d'écriture) par projet ; anomalies ouvertes par gravité ; verdict **« Recette OK »** (critères passés, droits contrôlés côté serveur, testé en ligne, aucune anomalie bloquante ou majeure) ou **« Recette KO »**. Même avec « Recette OK », la fonctionnalité n'est déclarée terminée qu'aux conditions de `CLAUDE.md`.
