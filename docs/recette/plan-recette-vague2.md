# Plan de recette : deuxième vague (D-287 à D-296)

> Pour l'équipe (Responsable recette et PO RH). Rédigé par Claude (skill qa-e2e) le 05/12/2026.
> Application : https://gouvernance-it-projet.vercel.app (main après les releases PR 242 et PR 245).
> Le mot de passe de démo est dans le README : **saisissez-le vous-mêmes**. Ne le recopiez jamais dans un message, un document ou une capture.
> Pour chaque case : **OK** si l'écran correspond, sinon **Écart** avec l'heure, le compte, ce que vous voyez et une capture. Claude transforme les écarts en anomalies dans `anomalies.md`.
> ⚠️ La base en ligne est celle de la soutenance. Les cases marquées **(écrit)** ajoutent une trace définitive : jouez-les sur un candidat fictif créé par l'équipe pour la recette.

Durée estimée : 30 minutes à l'écran, plus 10 minutes pour les E2E.

## 1. Parcours à l'écran avec le compte RH_ADMIN (vue RH)

### Recrutement : fiche et tri
- [ ] **Fiche instantanée (D-288)** : dans un Kanban, survolez un nom puis cliquez. La fiche s'affiche sans attente. Les flèches ← et → ouvrent la fiche suivante aussi vite.
- [ ] **Tri à l'aveugle (D-296)** : ouvrez « Trier les nouveaux » et cochez « Tri à l'aveugle ». Le nom devient « Candidature 1 », le CV est replié et « Ouvrir la fiche complète » est masqué. Les compétences et la correspondance restent visibles.
- [ ] Toujours en mode aveugle, cliquez sur « Afficher le CV (montre l'identité) » : le CV et « Ouvrir la fiche complète » apparaissent. Passez à la candidature suivante : elle repart masquée.
- [ ] Fermez puis rouvrez le tri : la case est restée cochée. Décochez-la : le mode normal revient.

### Recrutement : entretien et messages
- [ ] **Kit d'entretien (D-289)** : ouvrez une grille d'entretien. Chaque compétence propose des « Questions suggérées » et une zone « Ce que j'ai observé ».
- [ ] Essayez de terminer la grille sans avis Oui ou Non : un message demande l'avis. **(écrit)** Terminez-la avec un avis : la fiche candidat affiche les comptes Oui et Non.
- [ ] **Messages au candidat (D-293)** : sur une carte « Présélectionné », ouvrez « Proposition d'entretien » et cliquez sur « Envoyer au candidat » sans toucher au texte. L'envoi est refusé à cause des éléments entre crochets à compléter.
- [ ] **(écrit)** Sur une carte « Entretien planifié » avec une visio à venir, ouvrez « Confirmation d'entretien ». La mention « L'invitation au calendrier (.ics) de l'entretien est jointe » est présente. Envoyez : le bandeau « Mode démonstration… avec l'invitation au calendrier (.ics) » s'affiche, et le fil des échanges montre « Courriel envoyé : Confirmation d'entretien (invitation .ics jointe) (mode démonstration) ».

### Onboarding
- [ ] **Suivi 30-60-90 (D-291)** : ouvrez une fiche d'onboarding. La carte « Suivi des 90 premiers jours » liste le questionnaire J+30, le point J+60 et le bilan J+90 avec leurs dates.
- [ ] **(écrit)** Cochez le point J+60 puis décochez-le : la date et votre nom apparaissent puis disparaissent.
- [ ] **Vigilance (D-294)** : sur une recrue arrivée depuis plus de 45 jours sans réponse au questionnaire, la liste des onboardings affiche le bandeau « personne(s) à surveiller » et le badge « À surveiller ». La fiche détaille les raisons, sans aucun score.

### People analytics
- [ ] **Style commun (D-290)** : les 3 onglets ont le même en-tête neutre et des tuiles de même forme.
- [ ] **Qualité du recrutement (D-292)** : dans l'onglet Recrutement, la carte affiche « Encore en poste à 90 jours », la satisfaction d'intégration (« — » sous 5 questionnaires) et le détail par source.

## 2. Contrôles des droits (compte MANAGER, puis compte COLLABORATEUR)
- [ ] MANAGER sur la fiche d'un candidat de son offre : aucun bloc « Message au candidat », aucun bouton « Envoyer au candidat ».
- [ ] MANAGER : l'URL `/recrutement/onboarding` affiche « accès refusé ». Aucune information de vigilance n'est visible.
- [ ] MANAGER dans le tri (s'il a accès à une offre) : la case « Tri à l'aveugle » est disponible, et ses droits sont inchangés.
- [ ] COLLABORATEUR recruté depuis plus de 30 jours : l'accueil propose le questionnaire d'intégration. **(écrit)** Une fois répondu, il n'est plus proposé.
- [ ] COLLABORATEUR : l'URL `/recrutement/onboarding` affiche « accès refusé ».

## 3. Formats
- [ ] Rejouez le tri à l'aveugle et la fiche d'onboarding en 13 pouces (1280 × 800) et en tablette (768 × 1024) : rien ne déborde, et les boutons restent accessibles.

## 4. E2E en production (lecture seule)

Sur un poste qui a le repo et `npm ci` fait. Le mot de passe se saisit dans le terminal et n'est jamais écrit dans un fichier :

```bash
export E2E_MOT_DE_PASSE='…'        # saisi par vous, jamais commité
npx playwright test --trace off     # cible par défaut : l'URL publique
```

- [ ] `socle-droits.spec.ts` et `socle-import-liste.spec.ts` (socle)
- [ ] `onboarding-arrivee-droits.spec.ts` (onboarding réservé au RH, D-248)
- [ ] `people-analytics-droits.spec.ts`
- [ ] `jules-recrutement-a-faire-droits.spec.ts` (encore jamais joué en prod)
- [ ] `carriere-*.spec.ts` et `recrutement-retours-d140.spec.ts`

Sans `E2E_ECRITURE=1`, aucun test n'écrit en base. Ne l'activez jamais sur la production. Envoyez le rapport (`npx playwright show-report`) ou la liste des échecs : Claude rédige le PV.
