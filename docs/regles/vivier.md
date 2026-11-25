# Vivier avancé du module B : règles de gestion RG-VIV

> **Auteur** : agent rh-metier — **Création** : 20/11/2026 — **Statut du document** : **Proposée**. Aucune règle n'est validée ; seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4).
> **Origine** : chantier 7 « Vivier avancé » de `docs/produit/plan-avant-soutenance.md` (D-099, note 35/50). Date de coupure du plan : **19/12/2026** (non terminé et non recetté = retiré).
> **Sources** : `docs/regles/module-b-recrutement.md` (RG-REC-08, 09, 10, 13, 14, 15, 16, 17, 18, 19, 21, 27, 40, 41 ; S-REC-09, 11) ; `docs/rgpd/module-b-recrutement.md` (§2, §3, §4, §7, §9, §10 ; R-RB-03, R-RB-07, R-RB-15) ; `docs/regles/export-tableaux.md` (RG-EXP-01) ; CDC §7.3 et annexe C (« 2 ans après le dernier contact », CNIL) ; D-005, D-006, D-042 (QS-04), D-043, D-099 ; RGPD art. 5 (minimisation, limitation de la conservation), art. 6, 1, a (consentement), art. 7 (retrait aussi simple que l'octroi), art. 13, art. 17, art. 22.
> **Numérotation** : RG-VIV-01 à RG-VIV-16, continue et stable. Simplifications : S-VIV-01 à S-VIV-06.
> **Aucun code** : ce document dit *quoi*, pas *comment*. Les références juridiques sont citées de mémoire et à revérifier sur cnil.fr avant le rendu (comme pour RG-REC-21).

## 0. Lecture rapide

**En une phrase.** Le RH_ADMIN peut garder, **avec leur accord**, la fiche minimale d'un candidat non retenu dans un **vivier** limité à 2 ans, la retrouver par étiquette ou compétence, la **réactiver** vers une nouvelle offre (nouvelle candidature, historique d'origine intact), et le système **purge** la fiche à la date d'expiration, avec un rappel 30 jours avant.

**Pourquoi le consentement (décision proposée).** Garder un candidat refusé pour **de futures offres** est une **nouvelle finalité** par rapport à la candidature initiale (RG-REC-21 : conservation 2 ans pour la preuve). Elle repose donc sur le **consentement** (art. 6, 1, a), pas sur l'intérêt légitime : sans accord enregistré, pas d'entrée au vivier. Cela correspond à la position de la CNIL (au-delà du délai, accord de la personne).

**Ce que le vivier n'est pas** : ni un moteur de recommandation, ni un classement, ni une base de prospection (RG-REC-27, D-043).

### Glossaire

| Terme | Sens |
|---|---|
| **Fiche vivier** | Fiche **minimale** d'une personne conservée avec son accord (RG-VIV-05). Distincte de la carte Kanban d'origine. |
| **Carte d'origine** | Candidature Refusée à partir de laquelle la fiche vivier a été créée. Elle n'est **jamais modifiée** par le vivier. |
| **Étiquette** | Valeur d'une liste fermée (RG-VIV-06). |
| **Réactivation** | Création d'une **nouvelle** candidature (colonne « Nouveau ») sur une offre Publiée, à partir de la fiche vivier (RG-VIV-08). |

### Synthèse des droits

| Action | RH_ADMIN (vue RH) | MANAGER (même rattaché) | COLLABORATEUR |
|---|---|---|---|
| Voir l'onglet Vivier, chercher, ouvrir une fiche | oui | **non** | non |
| Ajouter, étiqueter, renouveler, retirer, réactiver | oui | non | non |

Contrôles **côté serveur**, y compris par appel direct (CDC §5.1). Le contrôle de vue suit RG-GTA-98 : un RH_ADMIN en vue manager ou collaborateur ne reçoit **aucune** donnée du vivier.

---

## 1. Statut Vivier, accès, entrée

### RG-VIV-01 — Le statut « Vivier » est un attribut de la personne, pas une colonne du Kanban
**Statut** : Proposée
**Source** : CDC §7.2 (6 colonnes fixes) ; RG-REC-09 ; RG-REC-16 ; S-REC-09 (révisée par D-099)
**Règle** :
1. Le Kanban garde ses **6 colonnes fixes** (RG-REC-09). « Vivier » n'est **pas** une colonne.
2. « Vivier » est l'état d'une **fiche vivier** (RG-VIV-05). La carte d'origine garde son état « Refusé » et sa lecture seule (RG-REC-13).
3. La carte du Kanban **n'affiche rien de plus** (RG-REC-09 point 2). Sur la **fiche candidat** (panneau) d'une carte Refusée, le RH_ADMIN voit soit le bouton « Ajouter au vivier », soit la mention « Dans le vivier jusqu'au JJ/MM/AAAA ».
4. Cette règle **remplace** S-REC-09 (« pas de vivier ») pour le périmètre décrit ici ; RG-REC-16 reste vraie : **une candidature par offre**, la fiche vivier ne fusionne rien.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Carte Refusée dont la personne est déjà au vivier → le bouton est remplacé par la mention.
- Carte en colonne active ou Intégrée → ni bouton ni mention (RG-VIV-03).
**Critères d'acceptation** :
- **Étant donné** Karim BENALI (carte Refusée le 17/12/2026, offre « Chargé(e) de paie »), **quand** 1091 ouvre sa fiche, **alors** le bouton « Ajouter au vivier » est visible **et** la colonne « Refusé » du Kanban contient toujours sa carte, avec seulement nom, prénom, date de candidature et source.
- **Étant donné** Léa MARCHAND en « Entretien planifié », **quand** 1091 ouvre sa fiche, **alors** aucun bouton « Ajouter au vivier » n'est proposé.
**Simplification assumée** : S-VIV-01.

### RG-VIV-02 — Qui accède au vivier : RH_ADMIN en vue RH seulement
**Statut** : Proposée
**Source** : RG-REC-08 ; D-006 ; RG-REC-17 point 3 ; RG-GTA-98 ; plan chantier 7
**Règle** :
1. Seul le **RH_ADMIN actif, en vue RH**, voit le vivier, cherche, ouvre une fiche et agit dessus.
2. Un **MANAGER**, y compris rattaché à l'offre d'origine ou supérieur de ce manager (1094), n'a **aucun accès** : ni onglet, ni liste, ni fiche, ni compteur, par appel direct non plus. Message neutre : « Oups, cette page n'est pas pour toi. ».
3. Le COLLABORATEUR n'a aucun accès.
4. **Justification** : le vivier est **transverse aux offres** (une personne y est conservée pour d'autres offres que la sienne) ; le droit d'accès aux candidats se calcule **par offre** (RG-REC-08). Un manager rattaché à une offre ne peut donc pas voir des personnes qui n'ont jamais candidaté à ses offres. La décision d'inviter une personne du vivier appartient au service RH. Le manager continue de voir les cartes de **ses** offres, vivier ou pas.
**Rôles concernés** : RH_ADMIN (accès) ; MANAGER, COLLABORATEUR (refus).
**Cas limites** :
- Le freelance 1015 (RH_ADMIN, D-033) accède comme tout RH_ADMIN : risque déjà signalé (R-RB-01), à citer dans le rapport.
- RH_ADMIN en vue manager → aucun accès et aucune donnée renvoyée.
**Critères d'acceptation** :
- **Étant donné** une fiche vivier existante, **quand** le MANAGER 1002 (rattaché à l'offre d'origine) appelle directement la liste ou la fiche, **alors** le serveur refuse **et** aucune donnée n'est renvoyée.
- **Étant donné** la même fiche, **quand** 1094 (supérieur de 1002) et 1004 (COLLABORATEUR) font le même appel, **alors** même refus.
- **Étant donné** 1091 en vue manager, **quand** il appelle la liste du vivier, **alors** le serveur refuse.
**Simplification assumée** : S-VIV-02.

### RG-VIV-03 — Conditions d'entrée au vivier
**Statut** : Proposée
**Source** : RG-REC-13, 15, 16 ; plan chantier 7
**Règle** : le RH_ADMIN peut ajouter une personne au vivier si **toutes** les conditions suivantes sont réunies :
1. la carte d'origine est **Refusée** (y compris par clôture automatique d'offre, RG-REC-15) ;
2. le **consentement** est enregistré (RG-VIV-04) ;
3. la personne n'a pas déjà une fiche vivier (même e-mail, insensible à la casse) : « Cette personne est déjà dans le vivier » ;
4. la carte n'est ni en colonne active ni « Intégré » (un candidat intégré devient collaborateur, ses données suivent le dossier du salarié, RG-REC-21 point 4) ;
5. au moins **une étiquette** de domaine est choisie (RG-VIV-06).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Motif de refus « Désistement du candidat » → l'ajout reste possible **si** la personne consent (c'est le consentement qui compte, pas le motif).
- Même e-mail sur deux cartes Refusées d'offres différentes → une seule fiche vivier.
- Appel direct pour une carte Intégrée → refusé.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI Refusé le 17/12/2026, **quand** 1091 l'ajoute le 18/12/2026 avec consentement et l'étiquette « Paie », **alors** la fiche vivier est créée **et** la carte d'origine reste inchangée.
- **Étant donné** Julie ROUSSEAU « Intégrée », **quand** 1091 tente (appel direct) de l'ajouter, **alors** le serveur refuse.
- **Étant donné** Karim déjà au vivier, **quand** 1091 tente de l'ajouter une seconde fois, **alors** refus « Cette personne est déjà dans le vivier ».
**Simplification assumée** : S-VIV-01.

---

## 2. Consentement et contenu

### RG-VIV-04 — Consentement du candidat : information, preuve, base légale
**Statut** : Proposée
**Source** : RGPD art. 6, 1, a ; art. 7 ; art. 13 ; C. trav., art. L1221-8 (information du candidat, de mémoire) ; CNIL (2 ans, accord au-delà) ; RG-REC-21 ; R-RB-15
**Règle** :
1. **Base légale** : consentement. La conservation du dossier de candidature (preuve, 2 ans, RG-REC-21) reste fondée sur l'intérêt légitime et **ne change pas**.
2. **Avant d'enregistrer**, le formulaire affiche un texte d'information **fixe** : responsable (l'entreprise), finalité (« être contacté pour de futurs postes »), durée (2 ans), données conservées (RG-VIV-05), droit de **retirer** son accord à tout moment, aucune décision automatique.
3. Le RH_ADMIN coche « Le candidat a donné son accord et a reçu cette information » et choisit un **mode** dans une liste fermée : « Accord par e-mail », « Accord par courrier », « Accord à l'entretien ». Sans case cochée **et** sans mode, l'entrée est refusée.
4. L'application enregistre : **date du consentement = date du jour fixée par le serveur** (non saisissable, donc non antidatable), mode, auteur. Elle ne stocke **ni le texte de l'e-mail ni un justificatif**.
5. Le retrait du consentement est traité par RG-VIV-12.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Case cochée sans mode → refus « Choisissez comment l'accord a été donné ».
- Appel direct avec une date de consentement dans le corps de la demande → ignorée, la date serveur s'applique.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI Refusé, **quand** 1091 enregistre l'ajout le 18/12/2026 sans cocher la case, **alors** l'ajout est refusé **et** aucune fiche n'est créée.
- **Étant donné** la même situation avec la case cochée et le mode « Accord par e-mail », **quand** 1091 enregistre, **alors** la fiche affiche « Consentement du 18/12/2026, accord par e-mail, enregistré par 1091 ».
**Simplification assumée** : S-VIV-03.

### RG-VIV-05 — Contenu de la fiche vivier : minimum repris, rien d'autre
**Statut** : Proposée
**Source** : RG-REC-17 ; RGPD art. 5, 1, c ; rgpd module B §2.1 et §2.5
**Règle** :
1. La fiche vivier contient **uniquement** : nom, prénom, e-mail, téléphone (s'il existe), **compétences déclarées**, **CV** (RG-VIV-14), **étiquettes**, **offre d'origine** (intitulé, référence), date d'entrée, date et mode du consentement, **date d'expiration**, état (« Disponible » ou « En cours sur l'offre … »).
2. **Jamais repris** : notes d'entretien, motif de refus, commentaire de refus, historique de la carte d'origine, entretiens, comparatif de compétences.
3. **Aucun champ libre** (ni commentaire, ni « observations »). Les données de RG-REC-17 point 2 (date de naissance, âge, sexe, photo, nationalité, adresse, situation familiale, santé…) restent **interdites**.
4. Les données identité et compétences sont **copiées** au moment de l'entrée et **non modifiables** dans la fiche vivier (une correction passe par la carte d'origine puis un retrait et un nouvel ajout avec accord).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Candidat sans téléphone → fiche créée sans téléphone.
- Appel direct avec un champ « commentaire » ou « motif » → ignoré ou refusé.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI ajouté le 18/12/2026, **quand** 1091 ouvre sa fiche vivier, **alors** elle affiche nom, prénom, e-mail, compétences, étiquettes, offre d'origine « Chargé(e) de paie », consentement et expiration **et** n'affiche **ni** note, **ni** motif « Compétences insuffisantes », **ni** commentaire.
- **Étant donné** le formulaire de la fiche vivier, **quand** on inspecte les champs, **alors** il n'existe aucun champ de texte libre.
**Simplification assumée** : aucune.

### RG-VIV-06 — Étiquettes : liste fermée courte
**Statut** : Proposée
**Source** : D-005 (9 codes service) ; RG-GTA-42 (catégories Employé, TAM, Cadre) ; RG-REC-17 (pas de texte libre sensible)
**Règle** :
1. Les étiquettes viennent d'une **liste fermée de 12 valeurs** : les **9 domaines** (un par code service de D-005, avec le libellé affiché dans l'application) et les **3 niveaux** (Employé, TAM, Cadre, mêmes libellés que RG-GTA-42).
2. Une fiche porte **de 1 à 3 étiquettes**, dont **au moins 1 domaine**, et **au plus 1 niveau**.
3. Aucune étiquette libre, aucune étiquette décrivant la personne (âge, santé, origine, situation, disponibilité personnelle, « bon profil »…). Une étiquette décrit **le type de poste visé**.
4. Les étiquettes se modifient par le RH_ADMIN ; modification tracée (RG-VIV-15).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 4 étiquettes → refus « 3 étiquettes au plus ».
- Aucun domaine → refus.
- Valeur hors liste envoyée par appel direct → refusée.
**Critères d'acceptation** :
- **Étant donné** la fiche de Karim BENALI, **quand** 1091 choisit « Paie » (domaine) et « Employé » (niveau), **alors** les deux étiquettes sont enregistrées.
- **Étant donné** la même fiche, **quand** 1091 envoie l'étiquette « Sympathique », **alors** le serveur refuse.
**Simplification assumée** : S-VIV-04.

---

## 3. Recherche et réactivation

### RG-VIV-07 — Recherche dans le vivier
**Statut** : Proposée
**Source** : RG-REC-19 point 3 (comparaison sans casse ni accent) ; RG-REC-27 ; D-042 (QJ-12)
**Règle** :
1. Filtres, combinables par **ET** : **étiquette** (une ou plusieurs), **mots** (**amendé le 22/11/2026, RG-FIL-15, D-111** : barre unique de RG-FIL-02 et 03 sur le nom, le prénom et les compétences, par mots entiers et débuts de mot, sans casse ni accent ; elle remplace les anciens filtres « compétence » par égalité exacte et « nom ou prénom » par « contient »), **offre d'origine**. Les mots sensibles de RG-FIL-16 sont refusés.
2. Liste en **ordre alphabétique** (nom, puis prénom). **Aucun tri par pertinence, aucun score, aucun pourcentage, aucune mise en avant.**
3. Chaque ligne affiche : nom, prénom, étiquettes, date d'expiration, état. **Ni e-mail ni téléphone** dans la liste (visibles à l'ouverture de la fiche).
4. Aucun résultat : « Aucune personne ne correspond à ces critères. ».
5. La liste **n'est pas exportable** (pas de bouton, RG-EXP-01 point 5 : seules les listes énumérées sont exportables).
6. Les fiches **expirées** (RG-VIV-11) ne sont plus cherchables.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Compétence « sirh » cherchée alors que la fiche contient « SIRH » → trouvée.
- « Excel » cherché alors que la fiche contient « Microsoft Excel » → **trouvée** (amendé le 22/11/2026, RG-FIL-03 : débuts de mot et mots d'un libellé composé ; le comparatif de RG-REC-19 reste en égalité exacte).
- Deux filtres d'étiquettes (« Paie » et « Cadre ») → ET.
**Critères d'acceptation** :
- **Étant donné** deux fiches : Karim BENALI (étiquette « Paie », compétences SIRH, Recrutement) et Léa MARCHAND (étiquette « RH », compétence Excel), **quand** 1091 filtre sur « Paie », **alors** seul BENALI apparaît.
- **Étant donné** les mêmes fiches, **quand** 1091 ne met aucun filtre, **alors** l'ordre est alphabétique, donc **BENALI puis MARCHAND**, sans indicateur de pertinence.
- **Étant donné** la liste affichée, **quand** on inspecte la réponse du serveur, **alors** elle ne contient ni e-mail ni téléphone.
**Simplification assumée** : pas de recherche plein texte (S-VIV-05).

### RG-VIV-08 — Réactivation vers une offre : nouvelle candidature, historique conservé
**Statut** : Proposée
**Source** : RG-REC-10, 11, 14, 16 ; RG-REC-27 ; plan chantier 7
**Règle** :
1. Depuis la fiche vivier, le RH_ADMIN choisit une **offre Publiée** et clique « Proposer cette offre ». C'est une **action humaine** : aucune suggestion ni alerte automatique d'offre.
2. Le système crée une **nouvelle candidature** en « Nouveau » sur cette offre, avec les données de la fiche vivier (nom, prénom, e-mail, téléphone, compétences, CV), **date de candidature = date du jour**, source **« Vivier »** (valeur ajoutée à la liste fermée de RG-REC-10 point 5, question Q-VIV-01).
3. Contrôles de RG-REC-10 inchangés : offre Publiée, date du jour postérieure ou égale à la publication ; doublon d'e-mail sur la même offre refusé (RG-REC-16).
4. **Historique** : la nouvelle carte commence par « Candidature créée depuis le vivier, JJ/MM/AAAA, par 1091 ». La **carte d'origine, ses notes, son motif et son historique ne sont ni modifiés ni recopiés**. Les deux cartes sont indépendantes (une candidature par offre).
5. La fiche vivier passe à l'état « En cours sur l'offre X » ; **sa date d'expiration ne change pas** (une réactivation ne renouvelle pas le consentement).
6. Issue de la nouvelle candidature : **Refusée** → la fiche redevient « Disponible » (même expiration) ; **Intégrée** → la fiche vivier est **supprimée** (la personne devient collaborateur, RG-VIV-11 point 3).
7. Le consentement doit être **valide** : réactivation impossible si la date du jour est postérieure à l'expiration.
**Rôles concernés** : RH_ADMIN. Le manager rattaché de l'offre voit ensuite la carte « Nouveau » comme toute candidature de **son** offre (source « Vivier »), sans accès au vivier.
**Cas limites** :
- Offre Brouillon, Pourvue ou Annulée → refusée.
- Personne déjà « En cours sur l'offre X » → une seconde réactivation sur une **autre** offre reste possible (une personne peut candidater à plusieurs offres, RG-REC-16).
- Offre en « Clôture dépassée » → avertissement non bloquant (RG-REC-03).
**Critères d'acceptation** :
- **Étant donné** Karim BENALI au vivier depuis le 18/12/2026 (expiration 18/12/2028) et l'offre « Gestionnaire paie » publiée le 04/01/2027, **quand** 1091 la lui propose le 05/01/2027, **alors** une carte « Nouveau » est créée avec la date de candidature 05/01/2027 et la source « Vivier », **et** sa carte d'origine sur « Chargé(e) de paie » est inchangée (Refusé, motif conservé), **et** l'expiration de la fiche vivier reste 18/12/2028.
- **Étant donné** la même offre, **quand** 1091 relance la réactivation de Karim sur la même offre, **alors** refus (doublon d'e-mail).
- **Étant donné** Karim réactivé puis refusé de nouveau le 20/01/2027 avec le motif « Autre candidat retenu », **quand** 1091 ouvre le vivier, **alors** la fiche est « Disponible », expiration inchangée.
**Simplification assumée** : S-VIV-06.

---

## 4. Expiration, rappel, purge, retrait

### RG-VIV-09 — Date d'expiration
**Statut** : Proposée
**Source** : CNIL (2 ans après le dernier contact) ; RGPD art. 5, 1, e ; RG-REC-21 (même méthode de calcul)
**Règle** :
1. **Date d'expiration = date du consentement + 2 ans** (même jour et même mois ; si le jour n'existe pas, dernier jour du mois : 29/02 devient 28/02).
2. La date est **affichée** sur la fiche et dans la liste (« Dans le vivier jusqu'au JJ/MM/AAAA »).
3. La fiche est **active jusqu'à la date d'expiration incluse**. Le lendemain, elle est expirée (RG-VIV-11).
4. Elle ne dépend **pas** de la date de refus de la carte d'origine (qui garde sa propre échéance, RG-REC-21).
**Rôles concernés** : système ; RH_ADMIN (lecture).
**Cas limites** :
- Consentement le 29/02/2028 → expiration 28/02/2030.
- Consentement le 28/02/2027 → expiration 28/02/2029.
- Consentement le 31/12/2026 → expiration 31/12/2028.
**Critères d'acceptation** :
- **Étant donné** le consentement de Karim BENALI le 18/12/2026, **quand** 1091 ouvre la fiche, **alors** elle affiche « Dans le vivier jusqu'au 18/12/2028 ».
- **Étant donné** un consentement le 29/02/2028, **quand** la fiche est créée, **alors** l'expiration affichée est 28/02/2030.
**Simplification assumée** : aucune.

### RG-VIV-10 — Rappel avant expiration et renouvellement
**Statut** : Proposée
**Source** : RGPD art. 5, 1, e et art. 7 ; D-066 (nombres seulement dans les rappels)
**Règle** :
1. À partir de **30 jours avant** l'expiration (date du jour ≥ expiration − 30 jours), la fiche porte le badge « Expire bientôt » et l'onglet Vivier affiche en haut : « N fiche(s) expirent dans les 30 jours. » (**nombre seulement**, pas de nom dans le rappel ; la liste nominative est dans l'onglet).
2. Action **« Renouveler »** : le RH_ADMIN enregistre un **nouveau** consentement (mêmes contrôles que RG-VIV-04) ; la nouvelle date du jour devient le point de départ de 2 ans. Il n'existe **aucun renouvellement automatique ni silencieux**.
3. Sans renouvellement, la fiche expire (RG-VIV-11).
4. Renouveler une fiche **déjà expirée** est impossible : il faut un nouvel ajout, depuis une carte Refusée encore présente.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Expiration le 18/12/2028 → badge à partir du 18/11/2028 (18/12 moins 30 jours).
- Renouvellement le 10/12/2028 → nouvelle expiration 10/12/2030.
**Critères d'acceptation** :
- **Étant donné** la fiche de Karim BENALI (expiration 18/12/2028), **quand** 1091 ouvre l'onglet le 17/11/2028, **alors** aucun badge ; **le 18/11/2028**, le badge « Expire bientôt » et le message « 1 fiche expire dans les 30 jours. » apparaissent.
- **Étant donné** le renouvellement enregistré le 10/12/2028 avec le mode « Accord par e-mail », **quand** 1091 ouvre la fiche, **alors** elle affiche « Dans le vivier jusqu'au 10/12/2030 ».
**Simplification assumée** : aucun courriel au candidat (l'application n'en envoie aucun) ; le recueil se fait hors de l'application (S-VIV-03).

### RG-VIV-11 — Purge à l'expiration (visible)
**Statut** : Proposée
**Validation** : non validée (question Q-VIV-03, car elle déroge à D-042 QS-04)
**Source** : RGPD art. 5, 1, e ; art. 17 ; D-042 (QS-04, aucune purge des cartes pendant le projet)
**Règle** :
1. Une fiche dont l'expiration est **strictement antérieure à la date du jour** est **supprimée** (nom, prénom, e-mail, téléphone, compétences, étiquettes, CV supprimé du stockage). Ce n'est **pas** une simple mention : la fiche n'est plus lisible, y compris par le RH_ADMIN.
2. La purge a lieu **au plus tard le jour suivant l'expiration** ; entre-temps, une fiche expirée **n'est plus affichée ni cherchable ni réactivable** (RG-VIV-07 point 6, RG-VIV-08 point 7).
3. Le même traitement supprime la fiche d'une personne devenue collaboratrice (réactivation suivie de « Intégré », RG-VIV-08 point 6).
4. **Visibilité** : l'onglet affiche « N fiche(s) purgée(s) ces 30 derniers jours (expiration ou retrait) » **sans nom ni identifiant de personne**. Le journal garde la trace (RG-VIV-15).
5. La purge de la fiche vivier **ne touche pas** à la carte d'origine, qui suit RG-REC-21 (la purge des cartes reste informative pendant le projet, S-REC-11). Inversement, la purge d'une carte en production **ne supprime pas** le CV tant que la fiche vivier est active (RG-VIV-14).
**Rôles concernés** : système ; RH_ADMIN (lecture du compteur).
**Cas limites** :
- Expiration le 18/12/2028 → fiche visible le 18/12/2028, **supprimée le 19/12/2028**.
- Fiche « En cours sur l'offre X » le jour de l'expiration → la fiche vivier est purgée ; la candidature en cours, qui est une carte à part entière, **continue**.
**Critères d'acceptation** :
- **Étant donné** la fiche de Karim BENALI (expiration 18/12/2028), **quand** on consulte l'application le 19/12/2028, **alors** la fiche n'apparaît plus, la recherche sur « Paie » ne la trouve pas, son CV n'existe plus dans le stockage **et** l'onglet affiche « 1 fiche purgée ces 30 derniers jours ».
- **Étant donné** la même fiche le 18/12/2028, **quand** 1091 l'ouvre, **alors** elle est encore lisible.
- **Étant donné** la carte d'origine de Karim, **quand** la fiche vivier est purgée, **alors** la carte Refusée est inchangée.
**Simplification assumée** : S-VIV-01.

### RG-VIV-12 — Retrait du consentement
**Statut** : Proposée
**Source** : RGPD art. 7, 3 ; art. 17
**Règle** :
1. Le RH_ADMIN dispose d'un bouton « Retirer du vivier » (confirmation : « La fiche sera supprimée définitivement. »). Le retrait est **aussi simple que l'ajout** (aucun motif demandé).
2. L'effet est **immédiat** : suppression de la fiche et du CV comme en RG-VIV-11 ; compteur et journal mis à jour.
3. Le retrait ne supprime **pas** la carte d'origine (qui garde son échéance de 2 ans, RG-REC-21) : en production, un effacement anticipé de la carte relève d'une procédure distincte (R-RB-15).
4. Après un retrait, un nouvel ajout exige un **nouveau consentement**.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Retrait pendant « En cours sur l'offre X » → la fiche vivier est supprimée ; la candidature en cours continue.
**Critères d'acceptation** :
- **Étant donné** la fiche de Karim BENALI, **quand** 1091 clique « Retirer du vivier » le 05/01/2027 et confirme, **alors** la fiche n'est plus visible ni cherchable, **et** sa carte d'origine reste « Refusé ».
- **Étant donné** le MANAGER 1002, **quand** il appelle directement le retrait, **alors** le serveur refuse.
**Simplification assumée** : S-VIV-03.

---

## 5. Cohérence, garde-fous, journal, interface

### RG-VIV-13 — Aucun matching automatique, aucun score, aucune IA
**Statut** : Proposée
**Source** : RG-REC-27 ; D-043 ; RGPD art. 22 ; plan chantier 7 (« Exclu : matching automatique »)
**Règle** :
1. Le vivier **ne calcule** aucun score, pourcentage, classement ni « profils correspondants » ; il **n'affiche** aucun nombre de personnes du vivier sur une offre ni sur une carte ; il **ne propose** aucune personne lors de la publication d'une offre.
2. Le comparatif de RG-REC-19 n'est **pas** calculé dans le vivier.
3. Aucune donnée du vivier n'est envoyée à un service d'IA (assistant Jules compris) ; Jules ne cite jamais un nom du vivier.
4. La réactivation est **toujours** déclenchée par un humain identifié (RG-VIV-08).
**Rôles concernés** : tous.
**Cas limites** :
- Publication de l'offre « Gestionnaire paie » alors qu'une fiche est étiquetée « Paie » → aucune alerte, aucune suggestion.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI au vivier (étiquette « Paie ») et l'offre « Gestionnaire paie » publiée le 04/01/2027, **quand** 1091 ouvre la liste des offres, la fiche de l'offre et le Kanban, **alors** aucun écran ne mentionne le vivier, un score ou des profils correspondants.
**Simplification assumée** : aucune.

### RG-VIV-14 — Cohérence avec le refus et avec les données existantes (CV, motif)
**Statut** : Proposée
**Source** : RG-REC-13, 18, 21 ; rgpd module B §7 ; RG-EXP-01
**Règle** :
1. **Motif et commentaire de refus** : jamais copiés dans la fiche vivier, jamais affichés dans l'onglet Vivier, jamais exportés (le vivier n'est pas exportable, RG-VIV-07 point 5). Ils restent dans l'historique de la carte d'origine, visibles du RH_ADMIN et du manager rattaché.
2. **CV** : le fichier existant (PDF de 2 Mo au plus, espace privé non public, RG-REC-18) est **rattaché** à la fiche vivier sans nouvelle copie dans un autre espace. Il reste ouvrable **par adresse temporaire créée après contrôle des droits** (RH_ADMIN en vue RH). Un CV sous forme de lien URL est repris tel quel (https).
3. Tant que la fiche vivier est active, la purge de la carte d'origine ne supprime pas le fichier. À la purge de la fiche vivier (RG-VIV-11, RG-VIV-12), le fichier est supprimé **du stockage** sauf s'il reste rattaché à une carte encore conservée (alors seul le lien de la fiche vivier disparaît).
4. Le vivier **ne remplace pas** RG-REC-21 : la carte d'origine garde sa propre date de fin de conservation, affichée sur sa fiche.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Candidat sans CV → fiche sans CV.
- Remplacement du CV sur la carte d'origine après entrée au vivier : la carte est en lecture seule (RG-REC-13), donc impossible.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI avec le CV `cv-karim-benali.pdf` (300 Ko) et un motif « Compétences insuffisantes », **quand** 1091 l'ouvre depuis le vivier, **alors** le CV est ouvrable **et** aucun motif n'apparaît nulle part dans l'onglet Vivier.
- **Étant donné** la réponse du serveur pour la fiche vivier, **quand** on l'inspecte, **alors** elle ne contient ni le motif, ni le commentaire, ni le texte d'une note.
**Simplification assumée** : aucune.

### RG-VIV-15 — Journal sans valeur de contenu
**Statut** : Proposée
**Source** : RG-REC-40 ; rgpd module B §9 ; P-10
**Règle** : sont journalisés avec **auteur** (ou « Système »), **date et heure** : entrée au vivier (identifiant opaque de fiche, carte d'origine, **mode de consentement en code**, expiration) ; modification d'étiquettes (**codes** ancien/nouveau) ; renouvellement (nouvelle expiration) ; réactivation (fiche, offre, nouvelle carte) ; retrait ; purge (« Système », motif en code : expiration, retrait, intégration) ; accès refusé (action visée, motif en code). **Jamais** : nom, prénom, e-mail, téléphone, compétences, contenu du CV. La **consultation et la recherche** ne sont **pas** journalisées (même choix que QRB-07 : éviter un journal de surveillance). Après purge, la trace ne contient qu'un identifiant opaque. Lignes non modifiables ni supprimables. Conservation : 1 an en production.
**Rôles concernés** : système ; RH_ADMIN (lecture, selon l'écran de journal retenu par rgpd-securite).
**Cas limites** :
- Tentative de 1002 d'ouvrir une fiche → trace « accès refusé » sans donnée de personne.
**Critères d'acceptation** :
- **Étant donné** l'ajout de Karim BENALI le 18/12/2026 par 1091, **quand** on consulte le journal, **alors** il contient « Entrée au vivier, 18/12/2026, 1091, accord par e-mail, expiration 18/12/2028 » avec un identifiant opaque **et** ni nom, ni e-mail, ni téléphone.
- **Étant donné** la purge du 19/12/2028, **quand** on consulte le journal, **alors** il contient « Purge, Système, expiration » **et** aucune donnée personnelle.
**Simplification assumée** : aucune.

### RG-VIV-16 — Emplacement dans l'interface et périmètre minimal démontrable
**Statut** : Proposée
**Source** : produit (moins d'écrans, moins de clics) ; plan chantier 7
**Règle** :
1. **Aucune nouvelle entrée de menu.** Le vivier est **un onglet « Vivier »** de la page Recrutement, visible du seul RH_ADMIN en vue RH ; absent pour tout autre rôle ou vue.
2. L'ajout se fait depuis la **fiche candidat** d'une carte Refusée (bouton, RG-VIV-01) ; la fiche vivier s'ouvre en **panneau**.
3. **Périmètre minimal démontrable** (dans l'ordre) : ajout avec consentement et étiquettes (RG-VIV-03 à 06) ; recherche (RG-VIV-07) ; réactivation vers une offre (RG-VIV-08) ; date d'expiration affichée (RG-VIV-09) ; rappel et purge (RG-VIV-10, 11) ; retrait (RG-VIV-12). Si le temps manque : couper d'abord le renouvellement (RG-VIV-10 point 2), jamais le consentement ni la purge.
4. **Données de démonstration** : uniquement les candidats fictifs de RG-REC-41 (Léa MARCHAND, Karim BENALI, Julie ROUSSEAU) ; Julie, « Intégrée », ne peut pas être ajoutée.
5. Messages, libellés et textes d'information : à rédiger par ux-ui ; rgpd-securite valide le texte d'information et la matrice des droits.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Aucune fiche → « Le vivier est vide. Ajoutez une personne depuis la fiche d'un candidat refusé. ».
**Critères d'acceptation** :
- **Étant donné** 1091 en vue RH, **quand** il ouvre la page Recrutement, **alors** un onglet « Vivier » est présent **et** le menu principal n'a aucune entrée supplémentaire.
- **Étant donné** 1002 (vue manager) sur la page Recrutement, **quand** il l'ouvre, **alors** l'onglet « Vivier » est absent.
**Simplification assumée** : aucune.

---

## 6. Simplifications assumées (à reprendre dans `simplifications.md`)

| N° | Simplification | Référence réglementaire | Règle |
|---|---|---|---|
| S-VIV-01 | Vivier limité à des candidats **Refusés** ; une fiche minimale distincte de la carte ; la purge de la fiche vivier est réelle, celle des cartes reste informative (S-REC-11) | RGPD art. 5, 1, e | RG-VIV-01, 03, 11 |
| S-VIV-02 | Aucun accès du manager au vivier, même rattaché ; la réactivation est réservée au RH_ADMIN | RGPD art. 5, 1, c ; RG-REC-08 | RG-VIV-02 |
| S-VIV-03 | Consentement recueilli **hors application** puis enregistré (case, mode, date serveur) ; aucun justificatif ni courriel automatique ; pas de portail candidat pour retirer l'accord | RGPD art. 7 et 13 | RG-VIV-04, 10, 12 |
| S-VIV-04 | 12 étiquettes fixes (9 domaines, 3 niveaux), 3 au plus ; pas de compétences ni d'étiquettes libres | RGPD art. 5, 1, c | RG-VIV-06 |
| S-VIV-05 | Recherche par mots entiers et débuts de mot (amendé le 22/11/2026, S-FIL-01) ; pas de plein texte, pas de synonymes, pas de tolérance aux fautes, pas de tri par pertinence | RGPD art. 22 | RG-VIV-07 |
| S-VIV-06 | Réactivation = nouvelle candidature sans fusion avec la carte d'origine ; une réactivation ne renouvelle pas le consentement | — | RG-VIV-08 |

---

## 7. Questions à trancher (3)

- **Q-VIV-01 — Source « Vivier ».** Ajouter la valeur « Vivier » à la liste fermée des sources de RG-REC-10 (LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre) ? **A** : oui (recommandé : la répartition par source des statistiques montre l'effet du vivier, un seul libellé de plus). **B** : non, utiliser « Autre » (statistiques moins lisibles).
- **Q-VIV-02 — Accès du manager.** **A** : aucun accès au vivier, même rattaché (recommandé : le vivier est transverse aux offres, RG-REC-08 ; minimisation). **B** : le manager rattaché voit seulement les personnes réactivées sur **son** offre (déjà vrai via la carte, donc sans objet). **C** : lecture du vivier pour tous les managers (déconseillé : étend la diffusion de données de candidats non rattachés à leurs offres).
- **Q-VIV-03 — Purge réelle pour le vivier.** D-042 (QS-04) interdit toute purge des cartes pendant le projet. **A** : purge **réelle** des fiches vivier uniquement, car la durée limitée est le critère d'évaluation du chantier (recommandé, la fiche est jetable et la démonstration est parlante). **B** : purge simulée (fiche masquée, données conservées), plus faible sur le plan RGPD et plus difficile à défendre en soutenance.

**À transmettre à rgpd-securite** : texte d'information du consentement ; base légale (consentement) et durée de 2 ans à revérifier sur cnil.fr ; droits par vue du nouvel onglet ; suppression du CV dans le stockage ; journal sans donnée personnelle ; rappel du freelance 1015 (R-RB-01) ; nouvelle ligne de la matrice des droits.
**À transmettre à ux-ui** : onglet Vivier, formulaire de consentement avec texte d'information, badge « Expire bientôt », messages « Cette personne est déjà dans le vivier », « 3 étiquettes au plus », compteur de purges, état vide.
