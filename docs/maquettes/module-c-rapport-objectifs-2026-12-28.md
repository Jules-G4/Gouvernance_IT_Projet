# Maquette — Rapport exportable du suivi des objectifs (module C, RG-ENT-95)

> **Statut : proposition ux-ui du 28/12/2026, à valider** (écart à RG-EXP-08, Q-RAP-01 à 03). **Aucun nouvel écran, aucun onglet de plus** : un second bouton d'export, de la même mécanique que l'export des entretiens d'une campagne (`BoutonExport`, fenêtre d'avertissement, état « prêt », erreurs du moteur). Pas de PNG : il n'y a rien de nouveau à dessiner, seulement un bouton et un texte.

## Où
- **Manager** : onglet existant « Mon équipe », juste sous l'export des entretiens d'une campagne, avant la synthèse des objectifs.
- **RH_ADMIN (vue RH)** : onglet existant « Pilotage », en bas de la page.

```
Mon équipe
 [liste des entretiens de l'équipe]
 Exporter les entretiens de la campagne  [Annuel 2026 v]   (Exporter)      ← existe
 Suivi des objectifs de l'équipe                           (Exporter)      ← nouveau
 [Objectifs de l'équipe : synthèse]                                        ← existe
```

## Libellés (tutoiement)
- Bouton : « Exporter le suivi des objectifs » ; nom accessible : « Exporter le suivi des objectifs de ton équipe (Excel ou CSV) » (RH : « …de l'entreprise »).
- Fenêtre d'avertissement (trois lignes, comme l'export existant) : « Le fichier contient l'intitulé, le poids, l'échéance et l'avancement des objectifs. » · « Il ne contient jamais de commentaire, d'évaluation, de potentiel ni de souhait. » · « Ton propre entretien n'y figure pas. » (manager seulement).
- Prêt : « Fichier prêt : N objectifs. » · Vide (bouton désactivé, mot visible) : « Aucun objectif signé dans ton équipe pour l'instant. »
- Nom du fichier : « Suivi des objectifs.xlsx » (jamais un nom de personne ni de campagne, RG-EXP-12). Feuille « Informations » : auteur, périmètre (« Ta ligne hiérarchique » ou « Toute l'entreprise »), date, mention de confidentialité.

## États
Chargement : roue du bouton, comme les autres exports. Erreur / trop d'exports / trop de lignes : messages existants du moteur (M-EXP). Succès : téléchargement et message « Fichier prêt ».

## Responsive et accessibilité
Le bouton reprend le gabarit des exports existants : 44 px de haut, pleine largeur sur tablette et téléphone, mot visible (jamais la couleur seule), focus clavier.

## Sélecteurs stables
`export-objectifs-equipe` (bouton), `export-objectifs-pret`, `export-objectifs-vide`.

## Fichiers à modifier au développement
`src/lib/export/moteur.ts` (tableau `objectifs`), nouveau `src/lib/entretiens/export-objectifs.ts` et `export-objectifs-colonnes.ts`, `src/app/(app)/export/actions.ts`, `ExportEquipe.tsx`, `PilotageEntretiens.tsx`, `src/lib/libelles.ts`, `docs/regles/export-tableaux.md` (RG-EXP-08), tests Vitest.

## Question pour l'équipe
- **Q-UX-RAP-01** — Colonne « Avancement » : A : pourcentage seulement (ex. 40 %) · B : pourcentage + valeur chiffrée réalisée / cible. **Recommandation : A** (même chiffre que « Mes objectifs » ; moins de colonnes).
