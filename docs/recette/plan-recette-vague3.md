# Plan de recette : troisième vague (D-298 à D-309)

> Pour l'équipe (Responsable recette et PO RH). Rédigé par Claude (skill qa-e2e) le 06/12/2026.
> **Prérequis : migrations 29 à 32 appliquées** (`supabase/migrations_lot_d.sql` dans les fichiers du projet), puis release de `develop` sur `main`. Sans les migrations, les blocs du lot D restent masqués.
> Le mot de passe de démo est dans le README : **saisissez-le vous-mêmes**. Ne le recopiez jamais dans un message, un document ou une capture.
> Pour chaque case : **OK** si l'écran correspond, sinon **Écart** avec l'heure, le compte, ce que vous voyez et une capture.
> ⚠️ La base en ligne est celle de la soutenance. Les cases **(écrit)** ajoutent une trace : jouez-les sur un candidat fictif créé pour la recette.

Durée estimée : 40 minutes à l'écran (13 pouces puis tablette).

## 1. RH_ADMIN (vue RH)

### Accueil
- [ ] **Chiffres du jour (D-305)** : 4 compteurs sous la phrase de Jules (entretiens aujourd'hui, candidatures à trier, arrivées sous 7 jours, absents aujourd'hui), chacun avec son lien. 2 par ligne en tablette.
- [ ] **Mes tâches** : les lignes « grilles d'entretien à finaliser » (D-308), « recrues à surveiller » (D-309) et « candidats n'ayant pas choisi leur créneau » (D-303) apparaissent quand elles s'appliquent, avec un nombre et sans nom.
- [ ] **Recherche (D-309)** : depuis n'importe quelle page, touche / ou Ctrl+K, tapez « offre » : « Créer une offre » est proposé. Tapez « grille » : « Modèles de grille d'entretien ».
- [ ] **Avatars (D-304)** : l'avatar de Jules s'affiche partout (plus de rond beige vide).

### Recrutement
- [ ] **Navigation (D-298, D-304)** : depuis un Kanban filtré, ouvrez une offre puis « Retour aux offres » : un seul bouton retour, les filtres sont conservés.
- [ ] **Kanban (D-300, D-309)** : 5 colonnes égales ; l'en-tête de l'offre montre « N profils du vivier » s'il y en a ; un clic descend à la section. Survolez « Trier » : l'infobulle annonce le tri à l'aveugle.
- [ ] **Recherche du module (D-301)** : une seule ligne onglets + recherche.
- [ ] **Fiche « Entretien planifié » (D-307)** : bouton principal « Envoyer la confirmation » ; il ouvre le message prêt dans la fiche, rien n'est envoyé sans clic sur « Envoyer au candidat ».
- [ ] **Fiche « Offre envoyée » (D-304, D-307)** : suivi de l'offre en pleine largeur ; bouton « Envoyer l'offre ». **(écrit)** Envoyez le message « Envoi de l'offre » d'un CDI ou CDD : le bandeau indique « avec l'offre de contrat (PDF) » et le fil montre « (offre de contrat PDF jointe) » (D-306).
- [ ] **Entretien passé sans grille terminée (D-309)** : bouton principal « Remplir la grille ».
- [ ] **Approbation du salaire (D-303)** : **(écrit)** sur une carte « Entretien planifié », demandez l'approbation d'un salaire : SMIC et médiane (3 personnes min.) affichés. Tentez de déplacer la carte en « Offre envoyée » avant approbation : refus « approbation requise ».
- [ ] **Auto-planification (D-303)** : **(écrit)** sur une carte « Présélectionné » avec une adresse de test, « Proposer des créneaux » : jusqu'à 8 créneaux sur jours ouvrés. Cochez-en 3 et envoyez. Le courriel (démo) contient le lien. Ouvrez le lien dans une fenêtre privée : seul l'intitulé de l'offre et les créneaux s'affichent (aucun nom). Choisissez : confirmation ; la carte passe en « Entretien planifié » ; le lien rouvert affiche « Ce lien n'est plus valable ».
- [ ] **Coût de diffusion (D-303)** : **(écrit)** sur la page d'une offre, saisissez un coût ; People analytics > Recrutement : carte « Délai et coût par recrutement » (« — » sous 3 recrutements).

### Onboarding
- [ ] **Parrain (D-303)** : **(écrit)** sur un dossier, choisissez un parrain du même service ; le manager de l'offre et la recrue ne sont pas proposés.
- [ ] **Tablette (D-302)** : la liste Onboarding s'affiche en fiches compactes.

## 2. MANAGER
- [ ] Ligne « salaires proposés à approuver » dans Mes tâches ; **(écrit)** approuver puis refuser avec motif.
- [ ] Aucun bouton « Proposer des créneaux », « Envoyer la confirmation » ni « Coût de diffusion ». Recherche : ni « Créer une offre » ni « Importer ».
- [ ] Ligne « grilles d'entretien à finaliser » seulement pour les entretiens dont il est interlocuteur.
- [ ] Aucun compteur « Chiffres du jour ».

## 3. COLLABORATEUR
- [ ] Parrain désigné : page « Mes parrainages » avec nom, poste, date d'arrivée de la recrue et 3 tâches, rien d'autre.
- [ ] Recrue à J-7 : « Ma première semaine » dans Mon arrivée (manager, parrain, collègues : prénom, nom, poste).
- [ ] Aucun accès à `/recrutement/onboarding`, `/people-analytics`, `/recrutement/offres/nouvelle` (« accès refusé »).

## 4. Contrôles automatiques (Claude, 06/12/2026)
- `npm run lint` vert ; Vitest complet : 3 389 tests, 1 échec trouvé et corrigé (PR 267), puis vert.
- Droits côté serveur relus pour chaque nouvelle action : RH gestionnaire (`droitSurCarte`, accès « rh ») pour créneaux, approbation (demande), coût, parrain, PDF joint ; manager de l'offre pour la décision d'approbation ; page `/creneaux` publique limitée à l'intitulé et aux créneaux, jeton haché, no-referrer et no-store.
- Nouvelles tables avec RLS et objets listés dans `supabase/controle-migrations.sql`.
- Non joué : E2E Playwright sur l'URL publique (proxy du conteneur). À jouer par l'équipe après la release : `npm run test:e2e` avec `E2E_MOT_DE_PASSE` dans l'environnement local.
