# Maquettes module C : piloter les entretiens et écrans à épurer (28/12/2026)

Statut : **Proposée, à valider par Éloïse SCHMIT** (nouveaux boutons et changement de parcours de « Programmer l'entretien » : déclencheur CLAUDE.md §7, point 4).
Règles : RG-ENT-62, 71, 72, 73, 88, 89 à 93 (D-672). Droits : `docs/rgpd/matrice-droits.md` 11.14 (PIL-01 à 12). Produit : `docs/produit/module-c-piloter-entretiens-2026-12-28.md` (39/50).
Style : `docs/charte-graphique.md`, `docs/maquettes/design-system.md` (composants `Bouton`, `Badge`, `Banniere`, `CarteCompteur`, `EtatVide`), tutoiement. **Aucun écran ni onglet ajouté** ; chaque ajout vit dans un écran existant.
Principe de l'épuration : **une action principale par étape**, le reste replié ou en lien discret ; au plus 4 blocs visibles par écran ; l'état en haut en une phrase.

---

## A. Lot « Piloter les entretiens en cours »

### A1. « Changer d'évaluateur » (RG-ENT-89), RH seule
**Où** : dans le Pilotage (bloc « À débloquer » en haut, voir E) et sur chaque ligne du suivi de campagne dont le statut est Brouillon, En cours ou Soumis. Bouton secondaire compact, jamais sur une ligne Signée ou Annulée.

```
Entretien de BARON Thierry · Annuel 2026 · En cours
Évaluateur actuel : ROUSSEAU (contrat terminé le 28/05/2025)   [Changer d'évaluateur]
```
**Fenêtre** (modale, un seul écran, 3 champs) :
1. « Nouvel évaluateur » : liste déroulante, **manager du manager en tête** (« PERRIN, proposé : il encadre l'évaluateur actuel »), puis les autres managers et RH actifs, par ordre alphabétique. La personne évaluée n'apparaît pas.
2. « Pourquoi ? » : liste fermée (« Manager parti ou contrat terminé », « Manager absent durablement », « Réorganisation de l'équipe », « Erreur d'affectation corrigée »).
3. « Commentaire » (200 car., compteur « 0 / 200 ») : obligatoire pour « Erreur d'affectation corrigée », facultatif sinon.
Boutons : **« Confirmer le changement »** (principal) et « Annuler ».
**Succès** (toast + ligne mise à jour) : « C'est fait : BARON sera évalué par FRANCOIS. L'entretien et ses saisies n'ont pas changé. » Jules dans la confirmation : « J'ai prévenu le nouvel évaluateur dans sa cloche. »
**Erreurs utiles** : « Cet entretien est déjà signé : il ne peut plus changer d'évaluateur. » · « Quelqu'un vient de le changer : recharge la page pour voir le nouvel évaluateur. » · « Choisis un évaluateur différent de la personne évaluée. »
**États** : liste vide → « Aucun évaluateur disponible. Vérifie les contrats des managers. » ; chargement : bouton en attente « Changement en cours… ».

### A2. « Reprendre la main » (RG-ENT-90), évaluateur
**Où** : panneau de l'entretien, zone d'actions, visible seulement si l'entretien est **Soumis sans « Vu »**. Bouton discret à côté de l'état « Soumis ».
**Fenêtre** : « Pourquoi rouvrir l'entretien ? » (liste : « Erreur de saisie », « Information manquante », « Demande de la personne évaluée ») + commentaire facultatif (200 car.). Texte d'avertissement : « BARON verra que tu as rouvert l'entretien pour le corriger. Il devra le relire avant de signer. » Boutons : « Rouvrir l'entretien » / « Annuler ».
**Succès** : le panneau repasse à « En cours » ; message : « Tu peux corriger l'entretien. Pense à le soumettre de nouveau. »
**Après « Vu »** : le bouton n'existe pas ; une aide courte explique « Le collaborateur a pris connaissance : l'entretien ne peut plus être rouvert. »
**Côté personne évaluée** : cloche et « À faire maintenant » : « Ton manager a rouvert ton entretien pour le corriger. Tu seras prévenu quand il sera de nouveau prêt. » (texte fixe, sans motif ni note.)

### A3. « Rappeler » (RG-ENT-91)
**Où** : lignes de « Mon équipe » et « À réaliser », colonne « Prochaine étape » = « Le collaborateur doit prendre connaissance ». Bouton discret « Rappeler » ; après clic : badge « Rappelé aujourd'hui » (bouton désactivé jusqu'au lendemain). Pas de fenêtre : un clic, un message : « Rappel envoyé à BARON dans l'application. »
**Côté personne évaluée** : ligne de la cloche « Ton entretien t'attend : prends connaissance du formulaire pour le signer. » avec lien « Ouvrir mon entretien ». Aucune donnée d'évaluation.

### A4. Rappel J-3 (RG-ENT-92)
**Où** : cloche et carte « À faire maintenant » de la **vue Collaborateur** seulement. Libellé : « Ton entretien avec FRANCOIS a lieu le 05/01/2027 : prépare-le avant. » + lien « Préparer mon entretien » vers l'auto-évaluation. Disparaît quand l'auto-évaluation est enregistrée. Ne double pas le rappel des 7 jours (la ligne la plus proche remplace l'autre).

### A5. Enregistrement automatique (RG-ENT-93)
**Où** : en pied discret du formulaire (à côté du bouton « Enregistrer », qui reste), police petite, `aria-live="polite"`.
- Normal : « Enregistré à 10 h 02 ».
- En cours : « Enregistrement… » (≤ 1 s).
- Hors connexion : « Non enregistré, nouvelle tentative dans 2 minutes. Ta saisie reste à l'écran. »
- Modifié ailleurs : bandeau d'attention au-dessus du formulaire : « Ce formulaire a été modifié ailleurs. Recharge la page pour ne rien perdre. » + bouton « Recharger ».
- Formulaire Soumis ou Signé : indicateur masqué.
Aucune fenêtre, aucun son, aucun focus déplacé.

---

## B. « Programmer l'entretien » épuré (RG-ENT-62, 71, 72)

**Constat** (code actuel) : 123 lignes de saisie + 120 lignes de choix, avec grille de créneaux, durées, jours, puces et saisie manuelle en parallèle ; trois façons de proposer un créneau.
**Principe** : un parcours en **trois étapes visibles**, une seule action principale à la fois, état clair en tête.

```
Date de l'entretien                       [Planifié ✔] / [Créneaux proposés] / [À planifier]
────────────────────────────────────────────────────────────────────────
Étape 1 · Proposer des créneaux (évaluateur)     « Choisis jusqu'à 3 créneaux. »
  Durée : (30 min) 45 min  60 min
  ← Semaine du 04/01 →      Lun Mar Mer Jeu Ven     (créneaux libres = boutons ; occupés = grisés avec raison)
  Mes propositions : 05/01 · 10 h · 45 min  [Retirer]   [ Envoyer les créneaux ]  ← bouton principal
  Lien discret : « Saisir une date à la main »
Étape 2 · La personne évaluée choisit (état seulement côté évaluateur : « En attente de BARON »)
Étape 3 · Planifié : « Entretien le 05/01/2027 à 10 h 00 », lien « Voir dans l'agenda »
```
**Côté personne évaluée** (RG-ENT-71) : carte unique « Choisis ta date » : 1 à 3 créneaux en boutons radio larges, bouton principal « Confirmer ce créneau », lien discret « Aucun ne me convient » qui ouvre un champ de motif. Après confirmation : « C'est planifié : 05/01/2027 à 10 h 00. » avec « Ajouter à mon agenda » (agenda de l'application, RG-ENT-72).
**Règles de présentation** : les trois états sont des badges **avec texte** (À planifier, Créneaux proposés, Planifié) ; la saisie manuelle et « Programmer avec l'agenda » fusionnent dans le lien discret ; la grille ne montre qu'une semaine, l'info des conflits est lue en infobulle **et** en texte (« occupé : absence »).
**États** : vide « Aucun créneau libre cette semaine : passe à la semaine suivante. » ; erreur « Ce créneau vient d'être pris. Choisis-en un autre. » ; chargement : squelette de la grille.
**Aucun changement de règle** : seul l'agencement change. Le comportement serveur de RG-ENT-62, 71 et 72 est inchangé.

---

## C. « Mes entretiens » (vue Collaborateur)

Ordre d'écran, de haut en bas (au plus 4 blocs) :
1. **Prochaine étape** (grande carte) : une phrase et un bouton principal. Exemples : « Prépare ton entretien du 05/01/2027 » [Préparer mon entretien] · « Ton manager a soumis l'entretien » [Lire et signer] · « Ton entretien est signé » [Télécharger le PDF].
2. **Frise des étapes** : Préparation → Entretien → Relecture → Signature (étape courante en gras avec le texte « étape en cours » ; jamais la couleur seule).
3. **Mon entretien** : lien vers le formulaire (sections 1 à 5), avec l'indicateur « Enregistré à hh:mm ».
4. **Mes derniers entretiens** : lignes avec année, badge d'évaluation en texte (« À améliorer », « Atteint »…), date de signature et lien PDF (comme décidé pour la carte d'objectif).
**Jamais** de 9-box, de potentiel ni de motif de réaffectation. Tablette : blocs 3 et 4 en une colonne.
**États** : aucun entretien : « Aucun entretien prévu pour l'instant. Ton manager te préviendra dès qu'une campagne est lancée. » (Jules dans l'état vide.)

---

## D. Carte d'objectif

Déjà spécifiée dans `module-c-e02-e08-objectifs-preparation.md` (carte d'objectif : en-tête titre + badge « Poids 40 % » + badge d'échéance ou « En retard », corps barre et pourcentage, actions regroupées, **un seul accordéon « Historique »**, pied discret « Dernière mise à jour »). **Aucune lacune de fond**. Compléments à appliquer au code, sans nouvelle règle :
- Badge « Poids » distinct du pourcentage d'avancement (libellé complet « Poids 40 % »).
- En retard : badge avec icône et texte « En retard de 5 jours », jamais la couleur seule.
- « Derniers entretiens » : lignes en cartes avec badge d'évaluation en texte, date, lien PDF (chaque lien a un nom accessible « PDF de l'entretien 2025 »).

---

## E. Pilotage RH (RG-ENT-73, 88, 89)

Ordre d'écran, de haut en bas :
1. **Compteurs** (existants) : Campagnes ouvertes, Entretiens signés, En retard, Sans date, Évaluateurs à relancer.
2. **À débloquer** (nouveau bloc **dans** cet écran, n'apparaît que s'il y a des cas) : titre « À débloquer » + badge du nombre ; lignes « BARON · évaluateur ROUSSEAU (contrat terminé le 28/05/2025) · En cours depuis 41 jours » + bouton **« Changer d'évaluateur »** (A1). Les évaluateurs au contrat échu viennent en tête. Aucune action par lot.
3. **Avancement par campagne** : graphique empilé (Non commencé, En cours, Soumis, Signé) avec tableau équivalent (RG-ENT-88), légende en texte.
4. **Par service** et **À relancer en premier** (existants), repliés par défaut sur tablette.
**État vide de « À débloquer »** : bloc absent ; sous les compteurs, ligne discrète « Aucun entretien bloqué. » (Jules : « Tout avance. »).
**Libellé** : « Évaluateur » partout (jamais « responsable »).

---

## Accessibilité, responsive, sélecteurs stables

- 13 pouces : deux colonnes (contenu + aide) ; **tablette** : une colonne, boutons ≥ 44 px, modales plein écran avec bouton « Annuler » en haut.
- Toutes les modales : titre en `h2`, focus sur le premier champ, `Échap` pour annuler, retour du focus sur le bouton d'origine ; statuts annoncés par `aria-live="polite"`.
- **Sélecteurs E2E** : `data-testid` : `bloc-a-debloquer`, `ligne-debloquer`, `bouton-changer-evaluateur`, `modale-evaluateur`, `select-nouvel-evaluateur`, `select-motif-evaluateur`, `bouton-reprendre-main`, `modale-reprise`, `bouton-rappeler`, `badge-rappele`, `rappel-j3`, `indicateur-enregistrement`, `bandeau-modifie-ailleurs`, `prochaine-etape-collab`, `frise-etapes`. Rôles : `dialog` pour les modales, `status` pour l'indicateur, boutons par nom exact (« Changer d'évaluateur », « Confirmer le changement », « Reprendre la main », « Rouvrir l'entretien », « Rappeler »).

## Fichiers du module C à modifier après validation

- Nouveaux : `src/components/entretiens/ChangerEvaluateur.tsx`, `ReprendreLaMain.tsx`, `IndicateurEnregistrement.tsx`.
- Modifiés : `PilotageEntretiens.tsx` (bloc « À débloquer »), `SuiviLignes.tsx` / `TableauSuiviCampagne.tsx` (bouton), `ListeEntretiens.tsx` (« Rappeler »), `PanneauEntretien.tsx` (reprise, indicateur, bandeau), `ProgrammerEntretien.tsx` et `CreneauxEntretien.tsx` (parcours en trois étapes), `ObjectifsBloc.tsx` (badges), `AccueilEntretiens.tsx` et la cloche (rappels), `entretiens.module.css`.
- Services et SQL : `src/lib/entretiens/` (`reaffectation.ts`, rappels), `actions.ts`, migration (fonctions `ent_reaffecter`, `ent_reprendre_main`, `ent_rappeler`, table des motifs, événements du journal), `supabase/controle-migrations.sql`.
- Textes : `src/lib/entretiens/messages.ts`.

## Questions pour l'équipe (fermées)

- **Q-UX-P-01** « Programmer l'entretien » : A : parcours en trois étapes et saisie manuelle en lien discret (recommandé) · B : garder les trois modes visibles. **Recommandation : A.**
- **Q-UX-P-02** « Changer d'évaluateur » : A : fenêtre modale (recommandé) · B : panneau latéral. **Recommandation : A** (tablette plein écran).
- **Q-UX-P-03** Bloc « À débloquer » : A : en haut du Pilotage, visible seulement s'il y a des cas (recommandé) · B : dans un onglet à part. **Recommandation : A** (zéro onglet de plus).
- **Q-UX-P-04** « Mes entretiens » : A : carte « Prochaine étape » en tête avec frise (recommandé) · B : liste seule. **Recommandation : A.**
