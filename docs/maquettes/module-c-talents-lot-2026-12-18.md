# Module C — Page Talents : sous-onglets, filtres, 9-box lisible, départs et compétences critiques (maquette, 18/12/2026)

**Demande** : Éloïse SCHMIT, 18/12/2026 (retours d'une collègue, « le CDC prime », « à peu près tout A »). **Statut** : **proposée, en attente de validation humaine** (nouvel écran et changement de parcours : déclencheur n° 4 de `CLAUDE.md`). **Aucun code avant validation.**
**Sources** : `docs/produit/talents-lot-2026-12-18.md` (40/50, Go), RG-ENT-83 à 88, D-670, droits `docs/rgpd/matrice-droits.md` § 11.13 (TAL-01 à 12). Tokens : palette A indigo (`docs/charte-graphique.md`), statuts de `docs/maquettes/design-system.md`. Rangement inspiré des pratiques génériques de `docs/produit/inspirations-process-performance-2026-12-18.md` ; **notre visuel prime**.

**Rappels non négociables** : le calcul de la 9-box ne change pas (performance = évaluation globale signée ; potentiel posé par la RH, 1 à 3). **Zéro entrée de menu en plus.** Jamais visible du collaborateur (ni onglet, ni lien grisé). Jules reste hors des zones de travail.

---

## 1. Principe : une page, une barre de filtres, trois vues

```
Talents                                              [Exporter ▾ non : voir Q-UX-T-05]
┌ Filtres ────────────────────────────────────────────────────────────────┐
│ Service [Tous ▾]   Manager [Tous ▾]   Campagne [2026 ▾]   [Réinitialiser] │
└─────────────────────────────────────────────────────────────────────────┘
 ▌9-box ▐   Potentiel   Départs et compétences critiques      ← sous-onglets
 ─────────────────────────────────────────────────────────────────────────
 (contenu du sous-onglet)
```

- **Sous-onglets en haut** (pas « à droite » : à droite, la grille 3×3 perd de la largeur en 13 pouces et en tablette ; voir Q-UX-T-01). Composant `Onglets` existant, `role="tablist"`, flèches gauche/droite au clavier, `aria-selected`.
- **Une seule barre de filtres**, **au-dessus** des sous-onglets, partagée par les trois vues ; elle reste dans l'adresse (`?sous=…&service=…&manager=…&campagne=…`), donc un lien se partage et le bouton « Retour » fonctionne.
- **Trois filtres au plus** (RG-ENT-86). Libellés tutoyés. « Réinitialiser » n'apparaît que si un filtre est actif.
- **Sous-onglet par défaut** : « 9-box ». Une valeur inconnue dans l'adresse retombe sur « 9-box » et « Tous ».
- **Vue manager** : sous-onglets « 9-box » et « Départs et compétences critiques » seulement (**pas de « Potentiel »**, TAL-02). Le filtre « Manager » propose **lui-même et ses subordonnés** ; pour le manager sans subordonné intermédiaire, le filtre est **masqué**.
- **« Montrer à un manager sa situation en 2 clics »** : Talents → choisir le manager dans « Manager » ; la 9-box se recalcule sur sa ligne.

Libellés des filtres : `Service`, `Manager`, `Campagne`. Options : « Tous les services », « Toute l'équipe de Prénom Nom », « 2026 · Entretien annuel ». Message si rien ne correspond : « Aucune personne ne correspond à ces filtres. Retire un filtre pour élargir. »

---

## 2. Sous-onglet « 9-box »

```
Avancement : 62 personnes positionnées sur 71 évaluables · 9 non positionnées → [Voir dans « Potentiel »]
[?] Comment ça marche ?   (repliable, 3 lignes)

              Performance →   À améliorer        Conforme          Excellente
  Potentiel fort    ┌ ⚠ À accompagner ┐ ┌ ★ Futur talent ┐ ┌ ★★ Talent clé ┐
  Potentiel moyen   ┌ ⚠ À surveiller ─┐ ┌ ● Solide ──────┐ ┌ ★ Performant ┐
  Potentiel faible  ┌ ✕ À traiter ────┐ ┌ ● À stabiliser ┐ ┌ ● Expert  ───┐
  (chaque case : mot + icône + nombre de personnes ; clic = liste en dessous)

Personnes de la case « Talent clé » (4)
  Prénom Nom · VENTES · Évaluation : Excellente          [Voir la fiche]
  ▸ Objectifs atteints : 4 sur 5 (repère, ne change pas la case)   ← lecture seule, RH, dans le détail
```

### Code couleur plus prononcé (RG-ENT-86, retour « pas assez marqué »)
Trois familles de **zones**, chacune avec **fond, mot et icône** (jamais la couleur seule) ; la hiérarchie vient de la saturation, pas d'un arc-en-ciel :

| Famille | Cases | Fond / texte (tokens existants) | Icône + mot dans la case |
|---|---|---|---|
| **Talents** (haut-droite) | Talent clé ; Futur talent ; Performant | Succès `#DDF3E6` / `#145C38`, **bordure 2 px** plus foncée pour « Talent clé » | ★ « Talent clé », « Futur talent », « Performant » |
| **Solides / stables** (centre) | Solide ; À stabiliser ; Expert | Information `#E3EEF8` / `#1B4668` | ● « Solide », « À stabiliser », « Expert » |
| **À accompagner / à surveiller** (bas-gauche et gauche) | À accompagner ; À surveiller ; À traiter | Attention `#FFF0D6` / `#7A4A00` ; « À traiter » en Erreur `#FBE4E0` / `#8A1F12` | ⚠ « À accompagner », « À surveiller » ; ✕ « À traiter » |

- Le libellé de la case reprend **la combinaison réelle** (« Performance excellente · Potentiel fort ») dans l'`aria-label`, comme aujourd'hui. Les **noms de zones** ci-dessus sont des repères de lecture, pas de nouvelles règles : à valider avec la RH (Q-UX-T-02).
- **Légende permanente** sous la grille : trois pastilles (icône + mot) « Talents · Solides · À accompagner ».
- Cases **vides** : fond neutre `#F3EEEA`, nombre « 0 », texte « Personne ici ».
- Case **sélectionnée** : contour indigo 2 px (`--jules-action`), `aria-pressed`.
- **Ajusté** (RG-ENT-83, **potentiel seulement**) : une personne dont le potentiel a été corrigé porte la pastille « Ajusté » (icône crayon) dans la liste de sa case, **visible de la RH uniquement** ; le manager voit la personne dans sa case sans la mention.
- **Repère « Objectifs atteints »** (Q-ENT-18b A) : une ligne grise dans le détail d'une personne, **RH et manager de sa ligne**, jamais dans la grille ; libellé « Objectifs atteints : 4 sur 5 » + infobulle « Repère. Il ne change pas la case : la performance reste l'évaluation globale signée. »

### Aide « Soumis » (RG-ENT-87)
Sur chaque pastille « Soumis » du module C : une icône `?` focusable ouvrant une infobulle (aussi au clavier, `aria-describedby`) : « **Soumis** : l'évaluateur a terminé sa partie et l'a envoyée. Il reste à la personne évaluée à la lire, puis à signer. » Aucun nouveau statut, aucune donnée dans l'infobulle.

---

## 3. Sous-onglet « Potentiel » (RH seulement)

Regroupe l'existant : saisie du potentiel, « Non positionnés », lot ; **plus** la correction motivée.

```
Potentiel de tes collaborateurs         9 sans potentiel · 0 sans entretien signé
[Raison ▾ : Tous | Potentiel manquant | Entretien signé manquant | Les deux]     [Valider tout]
 ☐ Prénom Nom  VENTES  Excellente   Potentiel [ 1 ▾ ]   Calculé : Excellente × Fort   [Corriger]
 ☐ Prénom Nom  IT      Conforme     Potentiel [ — ▾ ]   « Entretien signé manquant »
```

- Même tableau et même saisie en lot qu'aujourd'hui (RG-ENT-23, 25) ; **la saisie du potentiel d'une personne positionnée = « Corriger »**.
- **Corriger** ouvre un panneau latéral (tablette : feuille du bas) : `Nouveau potentiel` (Faible / Moyen / Fort), `Motif` (liste fermée : « Objectif fixé trop élevé », « Changement de poste ou de périmètre », « Événement exceptionnel de l'année », « Erreur de saisie corrigée »), `Commentaire` (200 caractères, compteur, **obligatoire**), bouton **« Enregistrer la correction »**.
- Mise en garde sous le champ : « N'écris rien sur la santé, la famille ou les opinions de la personne. »
- Confirmation : « Correction enregistrée. La case est marquée « Ajusté » jusqu'au prochain entretien annuel signé. » La personne **n'est pas informée** ; le texte le rappelle : « La personne concernée n'est pas prévenue. »
- Ligne « Calculé : … » **toujours lisible** à côté de la valeur corrigée (le calcul d'origine ne disparaît pas).
- **Sa propre ligne** : « non communiqué », non corrigeable (D-031).
- Erreurs : « Le commentaire dépasse 200 caractères. Raccourcis-le. » · « Choisis un motif dans la liste. » · « Tu ne peux pas corriger ton propre potentiel. »
- **Vue manager** : ce sous-onglet n'existe pas ; le lien « Voir dans Potentiel » de l'avancement n'est pas affiché.

---

## 4. Sous-onglet « Départs et compétences critiques »

Deux blocs **côte à côte** en 13 pouces, **empilés** en tablette. Bandeau permanent : « **Signaux issus des entretiens et des contrats, pas une prédiction.** »

### 4.1 Départs critiques (RG-ENT-84)
Graphique **3×3 « risque de départ × impact de la perte »** (même grille que la 9-box, pour ne rien réapprendre) : abscisse Risque (Faible, Moyen, Élevé), ordonnée Impact. Chaque case = **nombre de personnes** (pas de points ni de bulles, TAL-05) ; cases « Risque élevé × Impact élevé » en Erreur `#FBE4E0` avec ⚠ et le mot **« Critique »**. Clic sur une case → liste (RH : **noms**, motif du signal « Fin de contrat dans moins de 12 mois » ou « Souhait de mobilité dans moins d'1 an », lien vers la fiche) ; **manager : compteur seulement**, texte « 3 personnes de ta ligne ; les noms sont réservés à la RH. » Compteur < 5 : « Effectif trop petit pour être affiché (moins de 5 personnes). »
**Tableau équivalent** sous le graphique (repliable, même réponse serveur) : Risque · Impact · Nombre.

### 4.2 Compétences critiques (RG-ENT-85)
Graphique **à barres horizontales** (plus lisible que des bulles, et sans nom possible : R-TAL-03) : une barre par compétence = **nombre de personnes qui la portent** ; marque d'alerte ⚠ « Critique » quand elle est requise par au moins un poste clé **et** portée par 2 personnes au plus ; seconde colonne « Postes clés qui la requièrent ». Tri : critiques d'abord. **Noms des porteurs : RH seule** (clic sur la barre) ; manager : « 1 ou 2 personnes » sans nom (TAL-07, Q-RGPD-C-03 A). Volet « Besoins » : « 6 personnes souhaitent développer cette compétence » (**sans les nommer**, RG-ENT-39).
**Tableau équivalent** repliable : Compétence · Porteurs · Postes clés.

### Dataviz (règles appliquées)
Une seule teinte indigo (`--jules-action`) pour les barres ; l'alerte passe par **icône + mot**, pas par une couleur de plus ; barres fines à coins arrondis de 4 px côté valeur, écart de 2 px ; étiquettes directes (valeur au bout de la barre) ; pas de double axe ; grille discrète ; légende présente dès 2 séries ; survol et focus clavier avec infobulle ; **états vides** : « Aucun départ critique avec ces filtres. » / « Aucune compétence critique avec ces filtres. »

---

## 5. Suivi de campagne en graphique (RG-ENT-88), dans « Pilotage » (RH seule)

Au-dessus du tableau existant, **une barre empilée par campagne** (1 ligne, pleine largeur) : segments **Non commencé · En cours · Soumis · Signé**, valeurs et pourcentage en étiquette directe ; segments séparés par un écart de 2 px. Les segments se distinguent par **teinte indigo en 4 pas de clarté + texture et mot en légende** (jamais la couleur seule). Sous la barre : « 38 sur 71 entretiens signés (54 %) ». **Service de moins de 5 personnes : masqué** (PIL-02). **Tableau équivalent** : le tableau de Pilotage lui-même. Aucune page nouvelle.

---

## 6. États, rôles, responsive

| Cas | Rendu |
|---|---|
| Chargement | Squelettes gris des 9 cases et de la barre de filtres ; pas de saut de mise en page |
| Aucune donnée (début de campagne) | « Aucun entretien annuel signé pour l'instant. La grille se remplira à mesure des signatures. » + lien « Voir le Pilotage » (RH) |
| Erreur de chargement | « Les chiffres ne sont pas disponibles pour l'instant. Réessaie dans un instant. » + bouton « Réessayer » ; jamais de détail technique |
| Accès refusé (collaborateur, RH en vue collaborateur) | Composant `AccesRefuse` : « Tu n'as pas accès à cette page. » ; **aucun lien dans la navigation** |
| 13 pouces | Filtres sur une ligne ; départs et compétences côte à côte ; grille 3×3 à gauche, liste de la case à droite |
| Tablette | Filtres sur deux lignes ; blocs empilés ; panneau de correction en feuille du bas ; cases ≥ 44 px |
| Clavier | Filtres → sous-onglets (flèches) → cases (`Entrée` = ouvrir) → liste → panneau ; focus visible 2 px indigo |
| Daltonisme / impression | Chaque zone porte **icône + mot** ; les barres portent leur valeur écrite |

---

## 7. Questions pour l'équipe (UX, fermées, avec recommandation)

- **Q-UX-T-01** Position des sous-onglets : (A) **en haut (recommandé : la grille garde toute la largeur)** ; (B) à droite en colonne verticale (demande orale d'Éloïse, plus dur en tablette).
- **Q-UX-T-02** Noms des zones de la 9-box (« Talent clé », « Futur talent », « Solide », « À stabiliser », « Expert », « À accompagner », « À surveiller », « À traiter ») : (A) **les garder comme repères de lecture (recommandé)** ; (B) n'afficher que « Performance × Potentiel » sans noms (plus neutre, moins parlant).
- **Q-UX-T-03** Graphique des compétences critiques : (A) **barres horizontales (recommandé, sans nom, lisible)** ; (B) bulles (RG-ENT-85 d'origine ; risque de nommer par survol, R-TAL-03).
- **Q-UX-T-04** Filtre « Manager » : (A) **liste des managers ayant des subordonnés, validée côté serveur (recommandé)** ; (B) champ de recherche libre.
- **Q-UX-T-05** Export de ces vues : (A) **aucun pour l'instant (recommandé : le potentiel ne sort jamais en export, TAL-02)** ; (B) export des compteurs seulement.

## 8. Pour le développement (après validation)

**Fichiers du module C à modifier** : `src/components/entretiens/TalentsClient.tsx` (sous-onglets, filtres, couleurs), nouveau `src/components/entretiens/DepartsCompetences.tsx` et `FiltresTalents.tsx`, `src/components/entretiens/PilotageEntretiens.tsx` (barre empilée), `src/components/entretiens/entretiens.module.css`, `src/lib/entretiens/talents.ts` (paramètres de filtres, périmètre manager ∩ filtre), nouveaux services `departs.ts` et `competences-critiques.ts` (calcul pur dans `regles`-like, sans Next.js), migration SQL de la correction du potentiel (fonction unique + table réservée RH + RLS + `supabase/controle-migrations.sql`), libellés dans `src/lib/libelles-entretiens.ts`.
**Ordre proposé** : (1) « Soumis » + graphique de campagne + couleurs ; (2) filtres ; (3) sous-onglets + correction du potentiel ; (4) départs et compétences critiques.
**Sélecteurs stables pour qa-e2e** : `role=tablist[name="Vues de la page Talents"]` avec `tab` « 9-box », « Potentiel », « Départs et compétences critiques » ; `getByLabel("Service")`, `getByLabel("Manager")`, `getByLabel("Campagne")` ; bouton « Réinitialiser » ; cases `role=cell` avec `aria-label="Performance …, Potentiel … : N personnes"` ; boutons « Corriger » et « Enregistrer la correction » ; champs « Motif » et « Commentaire » ; pastille « Ajusté » ; infobulle `role=tooltip` « Soumis » ; `data-testid` : `graphique-departs`, `graphique-competences`, `graphique-campagne`, `tableau-equivalent`.
**Validation couleur** : passer les teintes du graphique de campagne et de la grille au validateur de palette du skill dataviz (clair uniquement : l'application n'a pas de mode sombre), puis contrôler le contraste texte/fond des 3 familles (déjà ≥ 6,7:1 par les tokens de statuts).
