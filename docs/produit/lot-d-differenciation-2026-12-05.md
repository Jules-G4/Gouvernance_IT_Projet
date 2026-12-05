# Lot D : différenciation (idées 1, 2, 6, 7, 8), spec courte

Validation du périmètre : Elsa PAYAN, 05/12/2026 (carte de décision). Les règles ci-dessous sont **proposées** (RG-REC-129 à 137) : elles demandent une validation explicite (CLAUDE.md §7, déclencheur 1). Les choix par défaut sont marqués ★.

Skills appliqués : product-owner (moins d'écrans : tout se greffe sur des écrans existants), rh-metier, rgpd-securite, ux-ui.

## D-8 · Délai et coût par recrutement (People analytics, onglet Recrutement)

Existant : délai moyen par poste et par service (statistiques.ts). Ajout :
- **RG-REC-129** Délai par source : moyenne (jours calendaires) de la date de candidature à l'intégration, par source, recrues de la période. Seuil d'affichage : 3 recrues minimum par source, sinon « Trop peu de données » (agrégat, pas de personne identifiable).
- **RG-REC-130** Coût par recrutement = coût saisi de l'offre (diffusion, cabinet) ÷ recrues de l'offre. Saisie facultative par le RH sur l'offre (montant HT, en euros) ★. Sans coût saisi : l'offre est exclue du calcul, et le nombre d'offres exclues est affiché.
- Droits : RH seulement (comme l'onglet). Donnée : colonne `cout_diffusion` sur `offres` (migration 29, non destructive).

## D-2 · Approbation de l'offre avant envoi

- **RG-REC-131** Avant « Envoyer l'offre » au candidat, le RH demande l'approbation du **manager de l'offre** ★ (pas de DRH distinct dans le CSV). Le manager approuve ou refuse avec un motif, depuis « Mes tâches ».
- **RG-REC-132** Contrôles automatiques affichés à l'approbateur : salaire ≥ SMIC (existant), écart à la médiane des salaires du même poste dans l'entreprise (médiane affichée seulement si 3 personnes minimum sur le poste, sinon « non comparable »).
- **RG-REC-133** Toute modification du salaire après approbation relance l'approbation. Trace dans l'historique (qui, quand, décision, motif).
- Droits : demande RH ; décision manager de l'offre (et RH, en secours, si le manager est absent ★). Fonction SQL unique (statut + trace).

## D-6 · Parrain d'intégration

- **RG-ONB-PAR-01** Le RH ou le manager choisit un parrain sur le dossier d'onboarding, parmi les collaborateurs actifs de la même direction ★ (pas le manager lui-même).
- **RG-ONB-PAR-02** Le parrain reçoit 3 tâches dans « Mes tâches » : présentation le J1, déjeuner la première semaine, point à J+30. Il les coche ; la checklist d'onboarding affiche leur avancement.
- **RG-ONB-PAR-03** Le parrain voit seulement : nom, poste, date d'arrivée de la recrue et ses 3 tâches. Aucune autre donnée du dossier (documents, salaire).
- Donnée : `parrain_id` sur `onboardings` (migration 29).

## D-7 · « Ma première semaine » (dans « Mon arrivée »)

- **RG-ONB-SEM-01** Section de « Mon arrivée » visible à partir de J-7 : date et heure d'arrivée, tâches datées de la première semaine (checklist existante), manager et parrain (nom, poste, photo ou initiales).
- **RG-ONB-SEM-02** Équipe : prénom, nom et poste des collègues qui ont le même manager ★, rien d'autre. Montré seulement à partir de J-7 (minimisation RGPD : le futur collaborateur n'est pas encore salarié).

## D-1 · Auto-planification par lien

- **RG-REC-134** Depuis la fiche (étape « Présélectionné »), le RH propose 3 à 8 créneaux. Le candidat reçoit un lien unique (jeton aléatoire, valable 7 jours ★, un seul usage).
- **RG-REC-135** Créneaux proposés automatiquement : jours ouvrés, 9 h-18 h, hors absences validées du jury (GTA) et hors entretiens déjà planifiés. Le RH peut retirer un créneau.
- **RG-REC-136** Le candidat choisit un créneau sur une page publique sans compte, qui montre seulement l'intitulé de l'offre et les créneaux (aucun nom du jury). Choix = entretien planifié (même fonction que la planification manuelle, .ics envoyé), lien invalidé.
- **RG-REC-137** Si personne ne choisit avant l'expiration : tâche « Relancer ou planifier » chez le RH. Lien révocable à tout moment.
- Données : table `rec_liens_creneaux` (RLS, jeton haché), migration 29. Courriel réel seulement quand la clé courriel sera en place, sinon courriel de démo.

## Ordre de livraison proposé

D-8 → D-7 → D-6 → D-2 → D-1 (du plus simple au plus lourd). La migration 29 regroupera les 3 ajouts de données (non destructive), à appliquer par Elsa avant la release.
