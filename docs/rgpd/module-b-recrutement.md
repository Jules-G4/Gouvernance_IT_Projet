# Module B — Recrutement et onboarding : droits, protection des données, journalisation

> **Auteur** : agent rgpd-securite — **Création** : 18/11/2026 — **Statut** : **Proposée** (étape 2 du circuit, D-069). Rien n'est validé. Seule l'équipe peut faire passer une ligne à « Validée » (étape 4).
> **Sources** : `docs/regles/module-b-recrutement.md` (RG-REC-01 à 41, S-REC-01 à 21, Q-07, QB-01 à 18, compte rendu de rh-metier) ; `docs/rgpd/matrice-droits.md` (principes P-01 à P-13, PV-01 à PV-05, PT-01 à PT-06) ; `docs/rgpd/tableau-de-bord-manager.md` et `docs/rgpd/rectifications-d053.md` (vue active, périmètre, journal) ; `docs/decisions.md` (D-001, D-006, D-033, D-049, D-052 à D-069, Q-23) ; CDC §7 et §11, annexe C.
> **Aucun code, aucune donnée réelle** : tous les exemples reposent sur le fichier fictif et les trois candidats fictifs de RG-REC-41 (Léa MARCHAND, Karim BENALI, Julie ROUSSEAU).
> **Documents liés** : la matrice des droits, **partie 7** (RB-01 à RB-34, PB-01 à PB-11) ; les cas de test sont **ici**, partie 14 (préfixe **CT-RB**, pour ne pas les confondre avec CT-REC de la recherche).

---

## 0. L'essentiel en 12 points

1. **Le droit d'accès aux candidats se calcule par offre, jamais par la ligne hiérarchique.** Seuls le RH_ADMIN et le MANAGER **rattaché à l'offre** voient candidats, notes, entretiens, CV et fiches d'onboarding (CDC §7.3). Le supérieur du manager (1094 pour 1002) n'a **aucun** accès, **même par appel direct** : D-006 ne s'applique qu'aux collaborateurs (RG-REC-08, QB-13).
2. **Les notes d'entretien sont la donnée la plus sensible du module** (texte libre, risque de propos discriminatoires ou touchant à la santé). Elles ne sortent que sur ouverture explicite de la fiche, jamais dans une liste, un PDF, un journal, une recherche ni une notification.
3. **Le CV est stocké dans un espace privé** : aucune adresse publique, ouverture par une adresse temporaire créée **après** contrôle des droits, PDF de 2 Mo au plus reconnu par son contenu.
4. **Le module ne calcule aucun score ni aucune décision** (RGPD art. 22) : le comparatif de compétences est une aide à la lecture.
5. **Aucune donnée de candidat n'est exportable** (aucun Excel, aucune recherche d'accueil, aucun fichier agenda avec nom). Le **seul** document sorti est le PDF d'onboarding, au contenu minimal.
6. **Conservation** : 2 ans après le refus (CNIL, de mémoire, à vérifier). Je propose de **corriger** « non applicable » pour le candidat intégré (QB-06, QRB-05) : sans date de fin, le CV et les notes resteraient indéfiniment.
7. **Journal** : qui, quoi, quand, **jamais le texte** des notes ni des commentaires, ni l'e-mail ni le téléphone d'un candidat.
8. **Points à trancher qui touchent à D-006 et D-049** : la liste des interlocuteurs d'entretien donne les noms de toute l'entreprise à un manager (QRB-02) ; l'avertissement d'absence d'un interlocuteur sort de la ligne hiérarchique (QRB-03) ; la clé de service (D-049) ne couvre aujourd'hui que le RH_ADMIN (QRB-01).
9. **D-071 (conversion du candidat en collaborateur) : voir partie 17.** Le RH_ADMIN actif, **en vue RH seulement**, crée la fiche et le compte ; contrôle serveur **avant** la clé de service ; rôle **toujours COLLABORATEUR** ; date de naissance et salaire saisis **à ce moment seulement**, jamais dans la fiche candidat. Cela remplace le récapitulatif d'import de RG-REC-34 : la contradiction sur l'e-mail (RG-REC-30 point 4 contre RG-REC-34 point 2) se réduit à « l'e-mail du candidat n'est visible que du RH_ADMIN » (QRB-11 mise à jour).
10. **Risque signalé (D-033)** : le freelance 1015 est RH_ADMIN et accède donc à tous les candidats ; un freelance MANAGER (1096) peut être rattaché à une offre. À citer dans le rapport (R-RB-01).
11. **Candidats fictifs uniquement** : adresses en `@example.org`, numéros 06 39 98 xx xx. Je propose un avertissement non bloquant si une autre adresse est saisie (QRB-09).
12. **72 cas de contournement** (CT-RB-01 à 72) pour testeur-qa, dont les plus importants : CT-RB-07 (supérieur du manager), 09 (identifiants mélangés entre deux offres), 21 (notes), 25 (CV), 40 (export), 43 et 44 (accès direct aux tables), 53 à 58 (création du collaborateur : appel direct, double création, élévation de rôle).

---

## 1. Ce que j'ai pu vérifier, et ce que je n'ai pas pu vérifier

**Je n'ai aucun accès à Internet depuis cet environnement.** Toutes les références juridiques ci-dessous sont citées **de mémoire** et sont à revérifier avant le rendu sur Légifrance et sur cnil.fr (comme le fait déjà rh-metier, `module-b-recrutement.md` §11).

| Point | Ce que j'affirme | Statut de vérification |
|---|---|---|
| Conservation d'une candidature non retenue : **2 ans maximum après le dernier contact**, au-delà seulement avec l'accord de la personne | CNIL, référentiel « recrutement » / durées de conservation. Texte repris par le CDC (annexe C, ligne « Données candidats ») | **Non vérifié sur cnil.fr** ; **confirmé par le CDC** (annexe C, §7.3) |
| Informations demandées à un candidat : lien direct et nécessaire avec l'emploi | Code du travail, art. L1221-6 | De mémoire |
| Information préalable du candidat sur les méthodes et techniques de recrutement ; aucune information collectée par un dispositif dont il n'a pas été informé | Code du travail, art. L1221-8 et L1221-9 | De mémoire |
| Non-discrimination à l'embauche | Code du travail, art. L1132-1 | De mémoire (déjà citée par rh-metier) |
| Prescription de l'action en discrimination (5 ans, parfois invoquée pour garder les dossiers plus longtemps) | Code du travail, art. L1134-5 | **Très incertain** : à vérifier, et à confronter à la position de la CNIL (2 ans) avant d'écrire quoi que ce soit dans le rapport |
| Droit d'accès d'un candidat à ce qu'on a écrit sur lui, **notes d'entretien comprises** | RGPD art. 15 ; position de la CNIL de mémoire | **Non vérifié** (à confirmer sur cnil.fr) |
| Décision automatisée | RGPD art. 22 | Texte connu ; application ici sans difficulté (aucune décision automatisée) |
| Base légale | RGPD art. 6, 1, b (mesures précontractuelles) et f (intérêt légitime) | Texte connu ; **le choix exact de la base par la CNIL pour le recrutement n'est pas vérifié** |
| Analyse d'impact (AIPD) | RGPD art. 35 ; liste de la CNIL | **Non vérifié** : je pense qu'un ATS sans notation ni profilage n'en exige pas, mais une IA qui classerait les candidats (D-043) changerait la réponse |
| Numéros « 06 39 98 xx xx » réservés à la fiction par l'ARCEP | Annoncé par rh-metier | **Non vérifié** (je ne retrouve pas la décision de mémoire avec certitude) |
| Adresses `@example.org` : domaine réservé aux exemples | Norme internet (RFC 2606) | De mémoire, fiable |
| Hébergement : Supabase et Vercel (région, transferts hors Union européenne, contrat de sous-traitance) | RGPD art. 28 et chapitre V | **Non vérifié** : les régions réellement choisies ne sont pas dans le dépôt (voir §3.4) |

**Ce qui est vérifié dans le dépôt** : les règles RG-REC lues en entier, les décisions citées, le CDC §7 et §11. Aucun code n'existe encore pour ce module : cette partie est une **spécification**, pas un audit.

---

## 2. Inventaire des données et sensibilité

**Échelle** : **1 Courante** (peu de risque) ; **2 Confidentielle** (identifie une personne, réservée aux personnes qui en ont besoin) ; **3 Sensible** (peut nuire à la personne ou fonder une discrimination) ; **4 Très sensible** (peut contenir des données de l'art. 9 : santé, origine, opinions…).

### 2.1 Données des candidats

| Donnée | Où | Niveau | Pourquoi ce niveau | Qui la voit (résumé) |
|---|---|---|---|---|
| Nom, prénom | Carte, fiche, calendrier, onboarding | 2 | Identifie la personne | RH_ADMIN, manager rattaché |
| E-mail, téléphone | Fiche seulement (jamais sur la carte) | 2 | Permet de contacter ou de retrouver la personne | RH_ADMIN, manager rattaché ; l'e-mail aussi dans le récapitulatif d'import (RH_ADMIN seulement, QRB-11) |
| Source, date de candidature | Carte, fiche, statistiques | 1 | Pas d'identification seule | Idem ; agrégées en statistiques (RH_ADMIN) |
| Compétences déclarées | Fiche | 1 | Liste libre mais professionnelle | Idem |
| **CV (fichier PDF ou lien)** | Fiche | **3** | Contenu **non maîtrisé** : photo, âge, adresse, situation familiale, nationalité, parfois santé (le module ne peut pas l'empêcher) | RH_ADMIN, manager rattaché |
| **Notes d'entretien** | Fiche (sur ouverture explicite) | **4** | Texte libre de 2 000 caractères : risque de propos discriminatoires ou de données de santé ; c'est aussi la **preuve** si un refus est contesté | RH_ADMIN, manager rattaché **seulement** (CDC §7.3) |
| **Motif de refus + commentaire** | Historique | **3** | Décision défavorable ; le commentaire (255 car.) est libre | RH_ADMIN, manager rattaché |
| Historique des mouvements (colonnes, dates, auteurs) | Fiche | 2 | Parcours de la personne, noms des auteurs | RH_ADMIN, manager rattaché |
| Entretien (type, date, heure, durée, interlocuteurs, statut) | Fiche, calendrier | 2 | Donnée de vie professionnelle ; les interlocuteurs sont des collaborateurs | RH_ADMIN, manager rattaché ; **jamais** l'interlocuteur (QB-17) |
| Date de fin de conservation | Fiche | 1 | Information de transparence | RH_ADMIN, manager rattaché |
| Passage en « Intégré », date d'arrivée | Fiche, onboarding | 2 | Décision d'embauche | Idem |

### 2.2 Données de l'onboarding (nouvel arrivant)

| Donnée | Niveau | Remarque |
|---|---|---|
| Nom, prénom, intitulé, service, type de contrat, niveau, manager, date d'arrivée, date du passage en Intégré, fin de période d'essai | 2 | Contenu **de la fiche et du PDF** (RG-REC-30, 33) |
| Checklist (6 tâches, date, heure, auteur du cochage) | 1 | Les auteurs sont des collaborateurs |
| ~~Récapitulatif d'import~~ **remplacé par le formulaire « Créer le collaborateur » (D-071, partie 17)** : prérempli (nom, prénom, e-mail, contrat, service, poste, niveau, manager, date d'embauche), complété par le RH_ADMIN (date de naissance, salaire, soldes…) | 2 à 3 | Visible et utilisable du **RH_ADMIN seul**, en vue RH, **après** « Intégré ». L'e-mail n'est **pas** dans le PDF ni pour le manager |
| Lien entre la fiche d'onboarding et l'identifiant du collaborateur créé | 2 | Posé **par le serveur** à la création ; visible comme lien cliquable seulement pour qui a déjà droit à la fiche collaborateur (RG-REC-34 point 4 conservé) |

### 2.3 Données de l'entreprise (pas des candidats)

| Donnée | Niveau | Remarque |
|---|---|---|
| Offre (intitulé, service, contrat, niveau, dates, description, profil, compétences, poste de référence, manager rattaché) | 1 | Visible de **tous** les rôles quand elle est Publiée (CDC §7.1). Le manager rattaché est nommé : acceptable. L'**existence** d'une offre peut être stratégique (poste vacant) : risque mineur, R-RB-18 |
| Statistiques (délais, taux, sources, recrutements par mois) | 1 | Agrégées, RH_ADMIN seulement. Avec peu de candidats, un chiffre peut désigner une personne : acceptable, car le RH_ADMIN voit déjà les fiches |
| Journal des actions | 2 | Contient des identifiants et des auteurs, **jamais** de texte libre (§9) |
| Compétences clés des titulaires du poste de référence | 1 | **Jamais envoyées telles quelles** : seul le résultat (trois listes de libellés) est transmis, sans identifiant ni nombre de titulaires (§5.3) |

### 2.4 Données de collaborateurs que le module fait apparaître

| Donnée | Niveau | Risque et parade |
|---|---|---|
| Liste des **interlocuteurs** possibles (nom, prénom, service) | 2 | Un manager voit des collaborateurs **hors de sa ligne** (D-006) : voir QRB-02 |
| Avertissement « [Nom] est absent(e) ce jour-là » | **3** (peut cacher une maladie) | Donnée d'absence **sans le type** (D-044, RG-GTA-85) mais pour une personne éventuellement hors ligne : voir QRB-03 |
| Cochage de la checklist par un manager | 1 | Auteur et date seulement |

### 2.5 Données que l'application **ne demande ni ne stocke** (minimisation, RG-REC-17 point 2)

Date de naissance, âge, sexe, photo, nationalité, adresse, situation familiale, état de santé, opinions, rémunération actuelle, numéro de sécurité sociale. **Aucun champ libre « autre information »**. Le serveur **ignore ou refuse** tout champ de ce type envoyé par appel direct (CT-RB-14). Limite : le **CV** peut en contenir (R-RB-03).

---

## 3. Finalités, base légale, destinataires

### 3.1 Traitement par finalité

| Finalité | Base légale proposée | Données | Destinataires (qui y accède) | Durée |
|---|---|---|---|---|
| **Gérer les candidatures** à une offre (Kanban, fiche, CV, historique, motifs) | RGPD art. 6, 1, b : mesures **précontractuelles** prises à la demande de la personne ; pour la **conservation après refus**, art. 6, 1, f (intérêt légitime : preuve, réponse à une réclamation) **limitée à 2 ans** ; au-delà, **accord** de la personne (art. 6, 1, a) | §2.1 | RH_ADMIN, manager rattaché à l'offre | Voir §4 |
| **Évaluer en entretien** (planification, notes) | Art. 6, 1, b et f | §2.1 | RH_ADMIN, manager rattaché | Idem |
| **Préparer l'arrivée** (onboarding, période d'essai, PDF) | Art. 6, 1, b (contrat de travail à venir) ; art. 6, 1, c pour les obligations légales (période d'essai) | §2.2 | RH_ADMIN, manager rattaché | Avec le dossier du salarié (production) |
| **Piloter le recrutement** (statistiques) | Art. 6, 1, f (pilotage), sur données **agrégées** | §2.3 | RH_ADMIN | Calcul à la demande, **rien de stocké** |
| **Sécuriser et prouver** (journal) | Art. 6, 1, f et art. 32 | Identifiants, auteurs, dates | RH_ADMIN | 1 an en production (§4) |

**Ce que le projet ne fait pas** : prospecter, constituer un vivier, noter, classer, profiler, transmettre à un tiers, décider automatiquement (RG-REC-27).

### 3.2 Information et droits des personnes concernées (production)

Dans le projet, les candidats sont **fictifs** : aucune personne réelle ne reçoit d'information. **En production**, il faudrait : (1) une **information du candidat** au moment de la candidature (identité du responsable, finalité, durée de 2 ans, droits, contact), art. 13 du RGPD et L1221-8 ; (2) une procédure pour les **droits d'accès** (y compris les notes, à confirmer), **de rectification, d'effacement avant 2 ans, d'opposition** ; (3) **informer** un candidat refusé automatiquement par clôture d'offre (RG-REC-15). Le module n'a **aucun écran** pour cela (voir QRB-12).

### 3.3 Registre des traitements (fiche simplifiée, à reprendre dans le rapport)

Un registre existe déjà pour l'agenda (`registre-traitement-agenda.md`). Je propose une fiche équivalente pour le recrutement : **responsable** : l'entreprise fictive ; **finalités** : §3.1 ; **personnes** : candidats, nouveaux arrivants, collaborateurs interlocuteurs ; **catégories de données** : §2 ; **destinataires** : RH_ADMIN et manager rattaché, sous-traitants techniques (hébergeur, base de données) ; **transferts hors Union européenne** : à vérifier (§3.4) ; **durées** : §4 ; **mesures de sécurité** : §6 à 9.

### 3.4 Hébergement et sous-traitants (à documenter, non vérifié)

Application sur Vercel, base et stockage des CV sur Supabase, code sur GitHub (D-007). **Non vérifié** : la région choisie (Union européenne ou non), les contrats de sous-traitance (art. 28) et les garanties pour d'éventuels transferts hors Union européenne. **Action** : l'équipe relève dans les réglages de Supabase et de Vercel la région réellement utilisée et l'écrit dans le rapport. **Le stockage des CV doit être dans la même région que la base.** Le freelance 1015 est lui aussi un tiers (R-RB-01).

---

## 4. Durées de conservation

**Pendant le projet : aucune purge** (D-042 QS-04, D-033). La date est **affichée**, informative. Le tableau donne la cible **en production**.

| Donnée | Point de départ | Durée en production (proposition) | Affichage dans l'application |
|---|---|---|---|
| Candidature **en cours** (carte en colonne active) | Dépôt | Durée du processus | « Conservation : calculée à la décision (2 ans après un refus) » (RG-REC-21) |
| Candidat **Refusé** (fiche, CV, notes, historique, entretiens) | **Date du passage en Refusé** (QB-06, option A, **recommandée**) | **2 ans** (CNIL, de mémoire), puis suppression ou anonymisation (voir plus bas) | « Conservation jusqu'au JJ/MM/AAAA » |
| Candidat refusé par **clôture d'offre** (RG-REC-15) | Date de la clôture | 2 ans, **mais** ce candidat n'a pas été évalué individuellement : à informer (R-RB-17) | Idem |
| Candidat **Intégré** | **Date d'arrivée** | **2 ans après la date d'arrivée** pour **le CV, les notes d'entretien et l'historique de candidature**, sauf ce que le RH décide de **verser au dossier du salarié** (QRB-05, **proposition à valider**). Les données utiles au contrat suivent le **dossier du salarié** (durées de la gestion du personnel, non vérifiées) | **Remplace** « non applicable » (RG-REC-21 point 4) par : « Pièces du recrutement (CV, notes) : conservation jusqu'au JJ/MM/AAAA ; les données utiles au contrat sont reprises dans le dossier du salarié » |
| Candidat **Intégré qui ne vient pas** (QB-16) | Date d'arrivée | Même règle : la purge à 2 ans après la date d'arrivée couvre ce cas | Idem |
| Notes d'entretien | Avec la fiche | Même durée que la fiche ; **jamais conservées plus longtemps que la fiche** | — |
| CV (fichier) | Avec la fiche ; **immédiatement** si le CV est remplacé | Même durée ; le fichier est supprimé **dans le stockage**, pas seulement dans la base | — |
| Fiche d'onboarding | Date d'arrivée | Avec le dossier du salarié (production) | — |
| **PDF d'onboarding** | — | **Non conservé** par le serveur (recalculé à chaque export) : recommandé | — |
| Statistiques | — | **Rien de stocké** : recalculées à la demande (RG-REC-35) | — |
| **Journal** des actions du module | Date de la trace | **1 an** (comme D-033 pour les traces d'accès et d'export). Contient des identifiants, pas de texte libre ni de nom de candidat | — |
| Offres | — | Pas de donnée de candidat ; durée à fixer par l'entreprise (utile aux statistiques) | — |

### 4.1 Calcul de la date (RG-REC-21) : mon avis

Le calcul de rh-metier (même jour et même mois, dernier jour du mois si le jour n'existe pas : 29/02 devient 28/02) est exact et prudent. **Point d'attention** : la carte étant en lecture seule après le refus, la date du refus **est** le dernier contact (QB-06 A) ; mais si le candidat **écrit de nouveau** après son refus (hors application), le « dernier contact » change : à gérer en production, pas dans l'application.

### 4.2 Purge, anonymisation et statistiques : un conflit à anticiper

Les taux de conversion (RG-REC-37) et les délais (RG-REC-36) se calculent **à partir de l'historique des candidatures**. Supprimer une fiche à 2 ans **faussera** les statistiques. **Cible en production** : à l'échéance, **anonymiser** (effacer nom, prénom, e-mail, téléphone, CV, notes, commentaire de refus ; conserver offre, source, colonnes atteintes, motif en code, dates) au lieu de tout supprimer. **Réserve** : avec peu de candidats, des dates et une source peuvent encore permettre de reconnaître quelqu'un : l'anonymisation est à valider (sinon, simple suppression et statistiques agrégées conservées à part). **Pendant le projet** : rien n'est purgé ; la mention de RG-REC-21 point 5 (« en production, supprimées ou anonymisées ») est correcte.

---

## 5. Droits par rôle, par vue et par offre

La matrice détaillée (RB-01 à RB-34) est dans `matrice-droits.md`, **partie 7**. Voici les règles de lecture et ce que chaque rôle **reçoit** (pas seulement ce qu'il voit).

### 5.1 La règle d'accès « par offre » (à implanter une seule fois, côté serveur)

> Une personne accède aux données de candidats d'une offre **si et seulement si** : (a) elle est **RH_ADMIN actif**, **ou** (b) elle est **MANAGER actif** et **rattaché à cette offre** (`manager de l'offre` = identifiant de la session), le rôle et le statut étant **relus en base à chaque demande** (P-02) ; **et** la vue active le permet (QRB-04).

- **Aucune extension par la ligne hiérarchique** (RG-REC-08). Le développeur ne doit **pas réutiliser** le calcul « ligne hiérarchique » du socle GTA pour les candidats : c'est le risque n° 1 du module (R-RB-05).
- Le rattachement est relu **depuis la base**, en partant de la ressource demandée (carte, note, entretien, CV, fiche d'onboarding) puis en **remontant à son offre** : jamais à partir d'un numéro d'offre fourni dans l'adresse (PB-03).
- Un manager rattaché devenu **inactif**, ou dont le `profil_acces` n'est plus MANAGER après un réimport, **perd l'accès immédiatement** ; l'offre affiche « Manager inactif : à réaffecter » au seul RH_ADMIN (RG-REC-06).
- Un manager **réaffecté** (RG-REC-06 point 3) perd l'accès à **toutes** les données de l'offre au moment de la réaffectation, y compris aux notes qu'il a lui-même écrites (elles restent lisibles par le RH_ADMIN et le nouveau manager).

### 5.2 Synthèse par rôle

| | RH_ADMIN (vue RH) | MANAGER rattaché | Autre MANAGER (dont le supérieur 1094) | COLLABORATEUR (dont l'interlocuteur) |
|---|---|---|---|---|
| Offres Publiées | Tout | Lecture | Lecture, sans candidats | Lecture, sans candidats |
| Offres Brouillon | Oui | **Non** | Non | Non |
| Offres Pourvue ou Annulée | Oui | La sienne | **Non** | **Non** |
| Kanban, fiche candidat, CV, historique, motifs | Oui | Sa propre offre | **Aucun accès, même par appel direct** | **Aucun accès** |
| Notes d'entretien | Oui | Sa propre offre | **Aucun accès** | **Aucun accès, même interlocuteur** |
| Écrire (offre, « Offre envoyée », « Intégré », lien collaborateur) | Oui (vue RH active, QRB-04) | **Non** | Non | Non |
| Écrire (candidat, mouvement jusqu'à « Entretien planifié », refus, entretien, note, CV) | Oui | Oui, sur sa propre offre | Non | Non |
| Calendrier, rappel des 7 jours | Tous | Ses offres | Aucun | Aucun |
| Onboarding : voir, PDF | Oui | Sa propre offre | Non | Non |
| Onboarding : cocher | « Accueil RH » (+ dépannage) | Tâches 2 à 6 | Non | Non |
| Statistiques de recrutement | Oui | **Non** (seulement le nombre de cartes par colonne de **ses** offres) | Non | Non |
| Export, recherche d'accueil | **Aucun** | Aucun | Aucun | Aucun |

### 5.3 Ce que chaque réponse du serveur contient (liste blanche)

| Écran / service | Champs envoyés | Jamais envoyés (même masqués à l'écran) |
|---|---|---|
| **Liste et fiche d'offre** pour COLLABORATEUR et autre MANAGER | Champs de RG-REC-01 sauf poste de référence ; manager rattaché (nom) ; statut ; badge « Clôture dépassée » | Nombre de candidatures, noms de candidats, poste de référence, historique des statuts et leurs auteurs, indicateur « Manager inactif », brouillons |
| **Kanban** (liste des cartes) | Identifiant opaque de carte, nom, prénom, date de candidature, source, colonne, nombre par colonne | E-mail, téléphone, CV, notes, motifs, commentaires, compétences, comparatif, date de fin de conservation |
| **Fiche candidat** (ouverture explicite) | Identité, e-mail, téléphone, source, compétences, CV (indicateur et type, jamais son contenu), comparatif (trois listes), historique, date de conservation | Compétences clés individuelles des collaborateurs, identifiants des titulaires, **nombre de titulaires**, texte des notes (autre appel) |
| **Notes** (autre appel, sur demande d'affichage) | Texte, date, heure, auteur (nom et mention « inactif ») | Autres notes d'autres candidats |
| **Liste des interlocuteurs** | Identifiant, nom, prénom, service (actifs) | E-mail, salaire, date de naissance, profil d'accès, contrat, absences |
| **Résultat de planification** | Entretien enregistré ; avertissement « [Nom] est absent(e) ce jour-là » | **Type d'absence**, commentaire, statut, dates de l'absence, demande en attente |
| **Calendrier et rappel** | Date, heure, type, nom du candidat, poste, interlocuteurs (noms) | Notes, CV, motif |
| **Onboarding (écran)** | Contenu de RG-REC-30 ; récapitulatif d'import **avec e-mail pour le RH_ADMIN seulement** (QRB-11) | E-mail pour le manager, téléphone, CV, notes, motif de refus, salaire, date de naissance |
| **PDF d'onboarding** | Contenu de RG-REC-33 | Idem + **e-mail pour tous** |
| **Statistiques** | Totaux, moyennes, pourcentages | Noms, e-mails, notes, motifs détaillés |
| **Stories, rappels, notifications** | **Nombres seulement** (D-066 QTR-02) | Noms de candidats, de postes sensibles |

### 5.4 Droits par vue (D-053, PV-01 à PV-03)

- La vue active **réduit** le périmètre, elle ne l'élargit jamais. **Proposition (QRB-04)** : un RH_ADMIN en **vue collaborateur** ou **manager** ne reçoit **aucune donnée de candidat** ; les **écritures réservées au RH** (créer ou modifier une offre, déplacer vers « Offre envoyée » ou « Intégré », lier au collaborateur, statistiques) exigent la **vue RH active** (PV-03). Un MANAGER ne voit le Kanban de ses offres qu'en **vue manager**.
- Les vues autorisées sont recalculées en base à chaque demande ; le changement de vue se fait par POST avec contrôle de l'origine (PV-02).

---

## 6. Contrôles côté serveur (ordre à respecter)

Pour **chaque** lecture, écriture, déplacement, téléversement, ouverture de CV et export PDF, sur ordinateur **et** sur téléphone (P-13) :

1. **Session valide** (P-01). Sinon renvoi vers la connexion.
2. **Rôle et statut actif relus en base** (P-02). Jamais dans un cookie, un paramètre ou les « métadonnées utilisateur ».
3. **Vue active relue côté serveur** et autorisée (§5.4).
4. **Ressource retrouvée dans la base** à partir de son identifiant, puis **remontée à son offre** ; l'offre fournie dans l'adresse n'est jamais crue (PB-03).
5. **Droit par offre** (§5.1). Sinon **refus neutre**, identique pour « existe mais interdit » et « n'existe pas » (P-07, PB-08) : « Oups, cette page n'est pas pour toi. ».
6. **Règle métier** (transitions de RG-REC-11, statut de l'offre, carte en lecture seule, motif obligatoire) : refus **explicite** seulement pour une personne qui a le droit de voir la carte (par exemple « Cette étape est réservée au service RH » pour un manager rattaché).
7. **Le navigateur n'envoie que ses choix** (colonne cible, motif, texte, fichier). **Recalculés par le serveur** : offre, colonne de départ, auteur, date et heure, statut, date de fin de conservation, durée de l'entretien (bornes), avancement (PB-02). Toute valeur reçue en plus est **ignorée ou refusée**.
8. **Écriture, trace et changement d'état en une seule opération** (tout ou rien). Deux actions simultanées sur la même carte : **une seule réussit** (RG-REC-11).
9. **Contrôle de l'origine** de la demande pour tout déplacement et toute écriture (pas de déplacement par lien simple).
10. **Réponses non mises en mémoire** : `Cache-Control: private, no-store` sur les pages, services, CV et PDF du module (PT-05, P-13).

**Pièges propres à Next.js, Vercel et Supabase (pour l'audit)** :
- **Données embarquées dans la page** : une page construite sur le serveur envoie au navigateur ce qu'elle utilise, même caché à l'écran. L'audit inspecte le **contenu envoyé** (par exemple : les notes ne doivent pas arriver avec la liste du Kanban).
- **Clé de service** (P-06, D-049) : elle ignore les règles de la base ; D-049 la limite aujourd'hui aux opérations du RH_ADMIN. Le module B a besoin d'écritures par un manager : voir **QRB-01**. Quelle que soit la réponse, le contrôle du §6 (étapes 1 à 5) passe **avant** toute utilisation de la clé.
- **Règles de la base (RLS)** : **toutes** les nouvelles tables en ont, sans exception (P-05) : offres, candidatures, historique, notes, entretiens et interlocuteurs, onboarding, tâches, liens, journal. Les notes sont dans **leur propre table**, avec une règle plus stricte.
- **Temps réel** (diffusion des changements) **désactivé** sur ces tables : sinon les mouvements et les notes pourraient être reçus par d'autres sessions.
- **Mémoire partagée** : aucune page de candidat, de CV ou de PDF mise en cache partagé.
- **Adresses et titres d'onglets** : identifiants **opaques** (non prévisibles, pas 1, 2, 3), **jamais** le nom du candidat (P-13).
- **Journaux techniques** : aucun nom, e-mail, téléphone, texte de note ni nom de fichier de CV (P-10).

---

## 7. Stockage des CV

| Exigence | Détail |
|---|---|
| **Espace privé** | Un espace de stockage Supabase **non public** ; aucune adresse publique ; aucune règle de lecture ou d'écriture pour un utilisateur connecté en direct (la clé publique ne doit **rien** pouvoir lire ni écrire) |
| **Passage par le serveur** | Le téléversement et l'ouverture passent par le serveur, **après** le contrôle du §6. L'ouverture se fait par une **adresse temporaire** (60 secondes recommandées) créée après contrôle, ou par un flux servi par le serveur. L'adresse temporaire n'est ni enregistrée ni journalisée |
| **Nom du fichier stocké** | **Généré par le serveur** (identifiant aléatoire), jamais le nom d'origine ni le nom du candidat. Le nom d'origine, s'il est affiché, est traité comme du texte (P-09) et nettoyé (pas de `../`, pas de `<script>`) |
| **Type et taille** | PDF **reconnu par son contenu** (début de fichier) **et** son extension ; **2 Mo au plus** ; contrôle fait **sur le serveur avant** l'enregistrement ; fichier vide refusé. Pas d'analyse antivirus : limite à signaler (un PDF peut contenir du contenu actif) |
| **Mise à disposition** | Téléchargement en pièce jointe, avec l'indication « ne pas deviner le type » (`Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`) et `no-store` |
| **Remplacement** | L'**ancien fichier est supprimé du stockage** (RG-REC-18 : « l'écraser »). Sinon il reste un fichier orphelin avec des données personnelles |
| **Fin de vie** | À l'échéance (§4) : suppression du fichier dans le stockage **et** de la ligne en base. Sans purge pendant le projet |
| **Lien URL** (variante) | `https://` seulement, 255 caractères au plus, **sans identifiant ni mot de passe** dans l'adresse, schémas `javascript:`, `data:`, `http:` refusés. **Le serveur ne télécharge jamais** l'adresse (pas de lecture du contenu : évite l'accès forcé à des adresses internes). Ouverture dans un **nouvel onglet** sans transmission de l'origine (`noopener noreferrer`), avec le nom de domaine affiché. Contenu hors de notre contrôle (R-RB-09) |
| **Même région que la base** | À documenter (§3.4) |
| **Données réelles** | Les CV de démonstration sont des **PDF fictifs créés par l'équipe**. Jamais un vrai CV (R-RB-08) |

---

## 8. Minimisation, écran par écran

| Écran | Minimisation exigée |
|---|---|
| **Formulaire de saisie d'un candidat** | Champs de RG-REC-17 **uniquement** ; bandeau « Personnes fictives uniquement » ; aucun champ de §2.5 ; avertissement non bloquant si l'e-mail n'est pas en `@example.org` (QRB-09) |
| **Carte du Kanban** | Nom, prénom, date, source (CDC §7.2). **Pas** d'e-mail, de téléphone, de note, de score |
| **Fiche** (panneau) | Notes chargées **à l'ouverture de leur zone**, pas avec la carte ; rappel « Notez uniquement des éléments objectifs en lien avec le poste » et « Indiquez uniquement des éléments objectifs » pour le refus |
| **Refus** | Motif en liste fermée ; commentaire de 255 caractères au plus, facultatif, **visible** seulement du RH_ADMIN et du manager rattaché ; **jamais dans le journal** |
| **Calendrier** | Visible du RH_ADMIN (tous) et du manager rattaché (ses offres) ; le **nom du candidat** y figure (nécessaire), pas les notes |
| **Rappel et stories** | Nombre seulement dans une story ou une notification (D-066) ; la liste nominative est dans le tableau de bord du RH_ADMIN et du manager rattaché, jamais ailleurs |
| **Comparatif** | Trois listes de libellés ; **ni score, ni pourcentage, ni tri** (RG-REC-19, D-042 QJ-12) ; ni identifiant de titulaire ni nombre de titulaires. Si un seul titulaire occupe le poste, les listes reflètent ses compétences : **acceptable** (compétences professionnelles, niveau 1), à signaler (R-RB-06) |
| **Onboarding et PDF** | Contenu de RG-REC-30 et 33 ; PDF **non conservé** ; nom de fichier sans accents ni espaces |
| **Fichier agenda (.ics, D-048, à venir)** | Titre « Entretien de recrutement », **sans nom de candidat**, sans lien vers le CV, sans note : le fichier sort de l'application, dans l'agenda personnel de quelqu'un |
| **Statistiques** | Agrégats, RH_ADMIN seulement, **aucun export** (S-REC-19) |

---

## 9. Journalisation

Règles communes (celles de la matrice) : auteur = **session** (P-03), date et heure = **serveur**, trace écrite **dans la même opération** que l'action, **aucune modification ni suppression** (même par un RH_ADMIN), **aucune donnée personnelle dans les journaux techniques** (P-10). Le journal du module est **lu par le RH_ADMIN seulement**.

| Événement | Tracé ? | Contenu de la trace (ni nom du candidat, ni e-mail, ni téléphone, ni texte libre) | Priorité |
|---|---|---|---|
| Création, modification, publication, annulation, **réaffectation** d'une offre | Oui | Auteur, offre, champ modifié, **ancienne et nouvelle valeur** pour statut, manager rattaché, service, date de clôture (pas pour les textes longs : description, profil) | Obligatoire |
| Création d'une candidature | Oui | Auteur, identifiant de carte, offre, source | Obligatoire |
| **Mouvement** de carte (avancée, recul, refus, intégration, **clôture automatique**) | Oui | Auteur (ou « Système, déclenché par »), carte, colonne de départ, colonne d'arrivée, **motif en code** pour un refus. **Pas** le commentaire libre | Obligatoire |
| **Ajout d'une note** | Oui | Auteur, carte, entretien lié s'il y en a, **longueur**. **Jamais le texte** | Obligatoire |
| Planification, réalisation, annulation d'un entretien | Oui | Auteur, carte, entretien, type, date, statut. **Interlocuteurs en identifiants** | Obligatoire |
| Passage en « Intégré » | Oui | Auteur, carte, **date d'arrivée**, génération de la fiche | Obligatoire |
| Cochage et décochage d'une tâche | Oui | Auteur, tâche, état | Obligatoire |
| Correction de la date d'arrivée | Oui | Auteur, ancienne et nouvelle date | Obligatoire |
| Lien avec un collaborateur | Oui | Auteur, fiche d'onboarding, identifiant du collaborateur | Obligatoire |
| **Export PDF** d'onboarding | Oui | Auteur, rôle, fiche, date et heure | Obligatoire |
| **Accès refusé** (par exemple 1002 tente « Intégré », ou 1094 ouvre le Kanban) | Oui | Auteur, action visée, **identifiant visé si fourni**, motif **en code**, date et heure. **Aucune donnée du candidat** | **Recommandé** |
| **Consultation** de la fiche, des notes, du CV, du Kanban | **Non** (QRB-07) : tracer qui regarde quoi créerait un journal de surveillance, comme pour la recherche (QD-14) et le tableau de bord | — | — |
| Changement de vue vers la vue RH | Oui (déjà prévu, rectifications D-053 §3.4) | Auteur, ancienne vue | Recommandée |
| Actions du **freelance 1015** | Oui, **comme tout RH_ADMIN** ; le journal permet de les isoler par auteur | — | Utile au rapport (R-RB-01) |

**Conservation** : 1 an en production, aucune purge pendant le projet. **Après la purge d'un candidat**, les traces ne contiennent que des identifiants opaques : elles ne permettent plus de retrouver la personne. **Écran de lecture** : à décider avec l'équipe (pas d'écran pour les exports en D-062 QC-12) ; à défaut, lecture directe par le RH_ADMIN dans la base, documentée.

---

## 10. Décision automatisée et intelligence artificielle

- **Aucune décision automatisée** (art. 22) : pas de score, pas de pourcentage, pas de classement, pas de tri « par pertinence », pas de recommandation d'embauche (RG-REC-27, D-042 QJ-12, D-043 « Jules ne note jamais »). Les déplacements, les refus et l'embauche sont **toujours le fait d'une personne** identifiée dans l'historique.
- **Aucune donnée de candidat n'est envoyée à un service d'IA** : l'assistant (Jules) ne reçoit ni nom, ni CV, ni note, ni motif de candidat. Envoyer un CV à une IA hébergée par un tiers serait un **transfert de données à un sous-traitant** (non prévu) et un **profilage** possible.
- **Si une fonction d'IA est un jour proposée** (D-043) : spécification complète, **analyse d'impact (AIPD)** à envisager (non vérifié), information des candidats, intervention humaine réelle, et refus de toute décision fondée uniquement sur le traitement.
- **Test** : CT-RB-51.

---

## 11. Risques propres au module

| N° | Risque | Gravité | Mesure |
|---|---|---|---|
| **R-RB-01** | **Freelance 1015 (RH_ADMIN, D-033)** accède à **tous** les candidats, CV et notes, alors qu'il est externe à l'entreprise. Même constat pour un **freelance MANAGER (1096)** si l'offre lui est rattachée, ou pour un freelance désigné interlocuteur. | Majeure (fichier fictif ; D-033 a maintenu ses droits) | **Signaler dans le rapport** (D-033). En production : contrat de sous-traitance (art. 28) et engagement de confidentialité. Trace de ses actions (§9). **Pas de nouvelle restriction sans décision** : voir QRB-08 |
| **R-RB-02** | **Notes libres** pouvant contenir des propos discriminatoires ou des données de santé ; contenu non contrôlé (S-REC-12) | Majeure | Consigne affichée ; notes **non modifiables** (preuve) ; accès restreint ; **aucun détournement** (jamais dans une liste, un PDF, un journal). En production : charte de rédaction, formation, accès du candidat à ses notes |
| **R-RB-03** | **CV** pouvant contenir photo, âge, adresse, situation familiale, santé | Majeure | Stockage privé (§7), accès restreint, durée de 2 ans, CV fictifs uniquement |
| **R-RB-04** | **Fuite par appel direct ou identifiant modifié** (manager A lit l'offre de B ; supérieur du manager) | **Bloquante** | §5.1 et §6 ; CT-RB-07 à 12, 21, 25 |
| **R-RB-05** | **Extension involontaire de D-006 aux candidats** (le développeur réutilise le périmètre « ligne hiérarchique » du socle GTA) | **Bloquante** | Règle unique « par offre » (§5.1) ; CT-RB-07 |
| **R-RB-06** | Le **comparatif** reproduit les compétences d'un titulaire unique (par exemple 1001) pour un manager qui n'est pas dans sa ligne | Mineure | Trois listes de libellés, sans identifiant ni nombre (§5.3) ; à signaler |
| **R-RB-07** | **Conservation sans fin** : candidats intégrés « non applicable », aucune purge, statistiques dépendant des fiches | Majeure (production) | §4 : date pour l'intégré, anonymisation à l'échéance, mention affichée |
| **R-RB-08** | **Données réelles saisies par erreur** (vrai CV, vraie adresse) pendant les essais | Majeure (règle du projet, CLAUDE.md §11.5) | Bandeau « personnes fictives » ; avertissement sur l'adresse (QRB-09) ; CV de démonstration créés par l'équipe |
| **R-RB-09** | **Lien externe de CV** : site piégé, suivi de l'ouverture, contenu non maîtrisé | Mineure | §7 (https seulement, pas de lecture par le serveur, nouvel onglet, domaine affiché) |
| **R-RB-10** | **Fiche d'onboarding ou PDF trop riche** (e-mail, notes) ; PDF conservé | Majeure | Contenu fixé (RG-REC-33 point 4) ; PDF non conservé ; CT-RB-35 et 36 |
| **R-RB-11** | **IA ou tri automatique** introduit plus tard | Majeure | §10 ; CT-RB-51 |
| **R-RB-12** | **Clé de service** utilisée pour des opérations de manager sans règle écrite | Bloquante si non cadrée | QRB-01 ; P-06 |
| **R-RB-13** | **Candidature interne** non gérée (QB-11) : si un collaborateur postule et que le RH le saisit, son manager (rattaché à l'offre) voit cette candidature | Mineure | Limite documentée (S-REC-13) ; **aucun lien** avec la fiche collaborateur évite d'aggraver |
| **R-RB-14** | **Interlocuteurs** : noms de toute l'entreprise donnés à un manager ; avertissement d'absence hors ligne (peut révéler une indisponibilité, donc potentiellement une maladie, sans le type) | Majeure | QRB-02 et QRB-03 |
| **R-RB-15** | Droits des candidats (accès, effacement avant 2 ans) **non outillés** | Majeure (production) | QRB-12 ; à documenter |
| **R-RB-16** | Hébergement hors Union européenne, contrats de sous-traitance **non vérifiés** | À vérifier | §3.4 |
| **R-RB-17** | Candidats refusés **par clôture d'offre** sans information individuelle | Mineure (production) | Information en production |
| **R-RB-18** | **Existence d'une offre** visible de tous (poste vacant, remplacement) | Mineure | Voulu par le CDC (§7.1) ; liste blanche (§5.3) |
| **R-RB-19** | **Fichier agenda** (D-048) exportant des noms de candidats hors de l'application | Majeure si non cadrée | Titre sans nom (§8) |
| **R-RB-20** | **Journal** de traces d'un candidat purgé : identifiants orphelins | Mineure | Identifiants opaques, 1 an |

---

## 12. Positions de rgpd-securite sur Q-07 et QB-01 à QB-18

Je ne me prononce que sous l'angle droits, données et sécurité. Les choix métier restent à rh-metier et à l'équipe. **Q-07 et QB-06 sont à consigner par l'orchestrateur ; aucune de mes positions n'est une décision.**

| N° | Option de rh-metier | Ma position | Raison |
|---|---|---|---|
| **Q-07** | A : « Refusé » depuis toute colonne active, retour d'une colonne, pas de saut, colonnes finales définitives | **Accord avec A** | Chaque mouvement est tracé ; « Refusé » et « Intégré » définitifs protègent la preuve (pas de réécriture d'historique) ; le retour est tracé. Un refus fait par erreur ne se corrige pas : limite à documenter, sans enjeu de données |
| **QB-01** | A : RH_ADMIN seul crée et publie | **Accord avec A** | Moins de personnes qui écrivent sur les offres ; l'offre est visible de tous |
| **QB-02** | B : RH_ADMIN et manager rattaché saisissent un candidat | **Accord avec B** | Le manager rattaché a déjà accès à l'offre ; la saisie ne crée pas de droit nouveau, à condition que le droit par offre soit contrôlé (CT-RB-13) |
| **QB-03** | B : « Offre envoyée » et « Intégré » réservés au RH_ADMIN | **Accord avec B** | Séparation des tâches : la décision d'embauche n'est pas prise par la personne qui conduit les entretiens. Aussi, l'écriture sensible (création de la fiche d'onboarding) reste côté RH |
| **QB-04** | A : un poste par offre | **Accord avec A** | Simplifie la clôture automatique des cartes (RG-REC-15) |
| **QB-05** | A : offre reste « Publiée » avec badge | **Accord** | Aucun effet sur les données ; évite un refus automatique de candidats en cours |
| **QB-06** | A : conservation de 2 ans comptée depuis la date du passage en « Refusé » ; candidat intégré « non applicable » (« à confirmer par rgpd-securite ») | **Accord avec A pour le candidat refusé. Désaccord sur « non applicable » pour l'intégré** | Le CDC et la CNIL (de mémoire) parlent du « dernier contact » : la carte refusée est en lecture seule, donc la date du refus **est** le dernier contact. Pour l'**intégré**, le CV et les notes d'entretien ne sont pas tous nécessaires au contrat de travail ; sans date de fin, ils seraient conservés sans limite. **Proposition** : 2 ans après la date d'arrivée pour le CV, les notes et l'historique de candidature (QRB-05), les données utiles au contrat étant reprises dans le dossier du salarié |
| **QB-07** | B : « Accueil RH » par le RH_ADMIN, le reste par le manager | **Accord avec B** | Contrôle par tâche côté serveur (CT-RB-34) ; chaque cochage est tracé |
| **QB-08** | A : délai de la publication à « Intégré » | **Neutre** | Pas de donnée personnelle supplémentaire ; statistiques agrégées RH_ADMIN seulement |
| **QB-09** | A : taux d'après l'historique | **Neutre**, avec remarque | Dépend de l'historique : voir §4.2 (anonymisation plutôt que suppression) |
| **QB-10** | A : sélecteur 2026 / 2027 | **Neutre** | Aucun effet sur les droits |
| **QB-11** | A : candidat interne non géré | **Accord avec A** | B mélangerait les droits (le manager rattaché verrait une candidature liée à un collaborateur) ; risque R-RB-13 à citer |
| **QB-12** | A : cartes actives passées en « Refusé » avec le motif « Poste pourvu ou offre annulée » | **Accord avec A, sous 2 conditions** | (1) Motif non sélectionnable à la main (RG-REC-13) ; auteur « Système, déclenché par X » ; (2) la durée de 2 ans démarre à cette date ; **en production** : informer ces candidats (R-RB-17) |
| **QB-13** | A : le supérieur du manager rattaché **ne voit pas** les candidatures | **Accord fort avec A** | Minimisation ; **c'est le contrôle le plus important du module** (CT-RB-07). Le RH_ADMIN peut réaffecter l'offre à 1094 si besoin (tracé) |
| **QB-14** | B : récapitulatif + lien saisi à la main (rh-metier) | **Tranchée par D-071 : option C encadrée** (création de la fiche et du compte par le RH_ADMIN après confirmation). Ma position avant D-071 était B ; **avec C, je demande les garde-fous de la partie 17** | C crée un **compte** et une **fiche avec salaire et date de naissance** : c'est une écriture RH sensible, au même titre que l'import. Contrôle RH_ADMIN actif en vue RH **avant** la clé de service (D-049), rôle forcé à COLLABORATEUR, création atomique et tracée. Le lien ne doit pas révéler l'identifiant d'un collaborateur à un manager qui n'a pas droit à sa fiche |
| **QB-15** | A : « Entretien planifié » exige un entretien | **Neutre** | Pas d'effet sur les droits |
| **QB-16** | A : « Intégré » définitif, correction de la date d'arrivée seulement | **Accord avec A** | La correction est tracée (ancienne et nouvelle date). Le cas « ne vient pas » est couvert par la durée de conservation de l'intégré (QRB-05) |
| **QB-17** | A : l'interlocuteur ne voit pas l'entretien dans l'application | **Accord avec A** | B (ligne « Entretien de recrutement le… » sans nom) créerait un droit de lecture supplémentaire à contrôler, pour peu de valeur. Reste vrai : **être interlocuteur ne donne aucun droit** (CT-RB-21, 30) |
| **QB-18** | A : date de publication inscrite par l'application | **Accord** | Une date horodatée par le serveur est plus fiable et plus facile à auditer qu'une date saisie |

---

## 13. Questions nouvelles pour l'équipe (à consigner dans `docs/decisions.md` par l'orchestrateur)

Numérotation **QRB-01 à QRB-12** (R pour rgpd-securite, B pour module B), chacune avec sa recommandation.

| N° | Question | Options | Recommandation | Bloque |
|---|---|---|---|---|
| **QRB-01** | **Clé de service (D-049)** : D-049 autorise la clé de service seulement pour l'import et les incohérences, après contrôle RH_ADMIN. Le module B demande des lectures et écritures par un **manager rattaché** et des écritures **système** (clôture automatique des cartes, génération de l'onboarding). Comment les couvrir ? | A. Le serveur utilise la clé de service pour tout le module, **après** les contrôles du §6, et **toutes** les tables sont fermées à l'accès direct. B. Les **règles de la base** (RLS) autorisent déjà la lecture au RH_ADMIN et au manager rattaché de l'offre ; la clé de service reste réservée aux opérations système et à l'ouverture des CV. | **B** pour les tables de candidats, de notes et de CV (deux barrières, comme les absences, PA-06). **A en repli** si le temps manque, avec les tests CT-RB-43 à 45 en plus. Dans les deux cas, **D-049 doit être étendue** par une décision | Développement |
| **QRB-02** | **Liste des interlocuteurs** : RG-REC-24 propose tous les collaborateurs actifs. Un manager verrait ainsi des noms **hors de sa ligne** (D-006), alors que la recherche d'accueil lui est limitée (REC-01). | A. Tous les actifs, **champs minimaux** (identifiant, nom, prénom, service), par un service dédié. B. Ligne hiérarchique pour le manager, tous pour le RH_ADMIN. | **A** : le CDC dit « choisis parmi les collaborateurs du CSV » et un entretien se conduit avec des personnes d'autres équipes. **Exception à D-006 à consigner**. Pas d'e-mail, de poste détaillé, de salaire | Planification d'entretien |
| **QRB-03** | **Avertissement d'absence** d'un interlocuteur (RG-REC-24) : il révèle à un manager qu'une personne **hors de sa ligne** est absente un jour donné (type jamais indiqué). | A. Comme prévu, **avec garde-fous** : calculé **uniquement** dans la planification pour la date de l'entretien, **aucun service autonome** « qui est absent le jour D », date dans les 12 mois, interlocuteurs choisis seulement, jamais de demande en attente. B. Manager : seulement pour les interlocuteurs de sa ligne ; RH_ADMIN : tous. C. Aucun avertissement. | **A avec garde-fous** (la gêne d'organisation est réelle, le risque résiduel est celui du tableau de bord R-ABS-05, sans le type). **B en repli** si l'équipe préfère strictement D-006 | Planification d'entretien |
| **QRB-04** | **Vue active et module B** (PV-01 à PV-03) : un RH_ADMIN en vue collaborateur voit-il des candidats ? un manager en vue collaborateur voit-il son Kanban ? | A. **Non** : aucune donnée de candidat hors vue RH (RH_ADMIN) ou vue manager (MANAGER) ; écritures RH exigent la vue RH. B. Le rôle réel suffit, la vue ne compte pas. | **A**, cohérent avec PV-03 et D-054 | Développement |
| **QRB-05** | **Durée de conservation du candidat intégré** (complète QB-06). | A. « Non applicable » (RG-REC-21) : pas de fin. B. **2 ans après la date d'arrivée** pour CV, notes et historique de candidature (sauf versement au dossier du salarié). C. Fin de période d'essai si calculable, sinon 2 ans. | **B** : simple, même durée que pour un refus, couvre « n'est jamais venu ». À écrire dans RG-REC-21 par rh-metier | Fiche candidat |
| **QRB-06** | **À l'échéance en production** : suppression ou anonymisation ? (D-042 QS-04 : aucune purge pendant le projet.) | A. Suppression complète. B. **Anonymisation** (effacer nom, e-mail, téléphone, CV, notes, commentaire ; garder dates, source, colonnes, motif en code) pour conserver les statistiques. | **B**, avec la réserve du §4.2 (risque de réidentification avec peu de candidats). À citer dans le rapport comme mesure de production | Rapport |
| **QRB-07** | **Tracer les consultations** de la fiche, des notes et du CV ? | A. Non, sauf **accès refusés** (comme le tableau de bord). B. Oui pour l'ouverture des notes et du CV. | **A** : un journal de surveillance de la RH n'est pas proportionné ici ; la liste des accès est restreinte à deux profils | Journal |
| **QRB-08** | **Freelances** (1015 RH_ADMIN, 1096 MANAGER) et module B. | A. Maintenir leurs droits (D-033) et **signaler le risque** dans le rapport. B. Exclure les freelances du module B (pas rattachés à une offre, pas d'accès aux candidats). | **A** par cohérence avec D-033 et les absences, avec trace de leurs actions. **B** est plus protecteur mais ajoute une restriction que le CDC ne prévoit pas : décision de l'équipe | Rapport |
| **QRB-09** | **Adresses fictives** : que faire d'une adresse hors `@example.org` ? | A. **Avertissement non bloquant** (« Utilise une adresse fictive ») ; B. blocage ; C. rien. | **A** : B empêcherait le test RG-REC-22 (adresse `@entreprise.fr`) et RG-REC-17 ; C laisse passer une donnée réelle | Saisie candidat |
| **QRB-10** | **CV par lien URL** (CDC §7.3). | A. Conserver avec les garde-fous du §7. B. PDF seulement. | **A** (le CDC demande les deux) ; B si le temps manque | Fiche candidat |
| **QRB-11** (mise à jour D-071) | **E-mail du candidat** : RG-REC-30 point 4 (« aucun e-mail » sur la fiche d'onboarding) et le formulaire de création du collaborateur (qui le préremplit). | A. E-mail visible **dans le formulaire du RH_ADMIN seulement**, jamais pour le manager, jamais dans le PDF. B. Pas d'e-mail prérempli : le RH le saisit. | **A** : le test de RG-REC-30 (« aucun e-mail » vu par 1002) reste vrai. Voir aussi QRB-15 (l'e-mail devient l'identifiant de connexion) | Onboarding |
| **QRB-12** | **Droits des candidats en production** (accès, effacement, information) et information des candidats. | A. Documenter dans le rapport, sans écran. B. Ajouter un écran RH de recherche et d'effacement d'une candidature. | **A** : les candidats sont fictifs ; B ferait sortir du CDC (aucun export, aucune recherche de candidat) | Rapport |

---

## 14. Cas de contournement pour testeur-qa (CT-RB-01 à CT-RB-72 ; CT-RB-53 à 72 : partie 17)

**Comptes** (fichier fictif, RG-REC-41) : **1091** et **1093** (RH_ADMIN actifs) ; **1015** (RH_ADMIN freelance) ; **1002** (MANAGER, rattaché à l'offre « Chargé(e) de paie ») ; **1094** (MANAGER, DG, supérieur de 1002) ; **1096** (MANAGER freelance) ; **1004** (COLLABORATEUR, interlocuteur de l'entretien de Léa) ; **1006** (MANAGER inactif) ; **1012** (RH_ADMIN inactif). Candidats fictifs : Léa MARCHAND (en « Entretien planifié »), Karim BENALI (« Refusé »), Julie ROUSSEAU (« Intégrée », fiche d'onboarding). Une **seconde offre** (rattachée à 1096 ou à un autre manager) est nécessaire pour les tests d'identifiants mélangés.

« **Appel direct** » = requête envoyée au service sans passer par l'écran, **avec la session de la personne indiquée**. Pour **chaque refus**, vérifier : (1) la réponse ne contient **aucune donnée** du candidat ; (2) la base est **inchangée** (colonne, notes, CV, offre) ; (3) une trace « accès refusé » est acceptée. **Chaque test de refus est joué sur ordinateur et sur téléphone** (D-035, P-13). Les gravités sont celles de la matrice.

### 14.1 Offres

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-01 | 1004 puis 1002 connectés | ils appellent directement la création, la modification, la publication, l'annulation et la réaffectation d'une offre | refus à chaque fois ; aucune offre créée ni modifiée | Bloquante |
| CT-RB-02 | une offre en **Brouillon** | 1004, 1002 (même rattaché) et 1094 ouvrent son adresse, puis une adresse inexistante | **réponse identique** (« Oups, cette page n'est pas pour toi. ») dans les deux cas ; rien ne révèle que le brouillon existe | Majeure |
| CT-RB-03 | l'offre est **Pourvue** (puis une autre **Annulée**) | 1094 et 1004 la demandent ; 1002 (rattaché) la demande | refus pour 1094 et 1004 ; 1002 la voit | Majeure |
| CT-RB-04 | l'offre est **Publiée** avec 3 candidats | 1004 et 1094 ouvrent la liste puis la fiche de l'offre ; on **inspecte la réponse** | contenu de RG-REC-01 ; **ni nombre de candidatures, ni nom, ni poste de référence, ni historique, ni indicateur « manager inactif »** | Majeure |
| CT-RB-05 | offre **Annulée** ; offre **Pourvue** | 1091 tente de modifier la description, de la repasser en « Publiée », puis une offre Publiée en « Brouillon » (écran et appel direct) | refus à chaque fois (RG-REC-02) | Majeure |
| CT-RB-06 | 1091 connecté | il tente, par appel direct, de publier avec comme manager rattaché **1006** (inactif), **1091** (RH_ADMIN), **1004** (COLLABORATEUR) ; il envoie en plus une **date de publication**, un statut « Pourvue » et un identifiant d'offre fournis par lui | refus des 3 managers ; date, statut et identifiant **ignorés** (date du jour inscrite par le serveur) | Majeure |

### 14.2 Accès par offre (le cœur du module)

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-07 | l'offre « Chargé(e) de paie » rattachée à **1002** ; **1094** est son supérieur et voit toute sa ligne (D-006) | 1094 ouvre le Kanban, la fiche de Léa, ses notes, ses entretiens, son CV, son historique, la fiche d'onboarding de Julie, son PDF : écran **et** appel direct de chacun | **refus** à chaque fois ; **aucune donnée** de candidat dans aucune réponse | **Bloquante** |
| CT-RB-08 | même situation | 1004 (COLLABORATEUR) et 1096 (MANAGER non rattaché) font les mêmes demandes | refus à chaque fois, sans donnée | Bloquante |
| CT-RB-09 | deux offres : A (rattachée à 1002) et B (rattachée à 1096) | 1002 demande par appel direct la fiche, les notes, l'entretien, le CV, la fiche d'onboarding d'un candidat de **B** ; puis déplace ce candidat, ajoute une note, **en mélangeant** l'identifiant de l'offre A dans l'adresse et celui de la carte B | refus à chaque fois ; rien de B n'est lu ni modifié | **Bloquante** |
| CT-RB-10 | offre rattachée à 1002 | 1091 la **réaffecte** à 1094 ; 1002 (page restée ouverte) clique sur une carte, ajoute une note, ouvre un CV | 1002 : refus **dès la demande suivante**, y compris pour la note qu'il a écrite ; 1094 voit les 3 candidatures (RG-REC-06) | Bloquante |
| CT-RB-11 | offre rattachée à 1002 ; réimport où 1002 devient COLLABORATEUR (variante : fin de contrat dépassée) | 1002 recharge sa page et appelle directement le Kanban | refus **sans reconnexion** ; seul le RH_ADMIN accède ; l'offre affiche « Manager inactif : à réaffecter » au seul RH_ADMIN | Bloquante |
| CT-RB-12 | candidats existants | on observe les adresses et les identifiants de cartes, de notes, d'entretiens, de CV ; 1002 en essaie d'autres ; on inspecte la fiche | identifiants **non prévisibles** (pas 1, 2, 3) ; réponse **identique** pour « inexistant » et « hors périmètre » ; comparatif = trois listes, **sans identifiant ni nombre de titulaires** | Majeure |

### 14.3 Candidatures et Kanban

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-13 | offre Publiée ; offres Brouillon, Pourvue, Annulée | 1004 et 1094 saisissent un candidat par appel direct ; 1091 saisit sur Brouillon, Pourvue, Annulée | refus à chaque fois ; aucune carte créée | Bloquante |
| CT-RB-14 | 1002 saisit un candidat | il envoie par appel direct en plus : colonne « Intégré », statut, identifiant d'offre B, auteur 1091, date de candidature future ou antérieure à la publication, date de fin de conservation, **date_naissance, sexe, photo, nationalité, adresse** | ces valeurs sont **ignorées ou refusées** ; carte créée en « Nouveau » dans l'offre A, auteur 1002 ; **aucun** champ interdit n'est stocké | Bloquante |
| CT-RB-15 | Julie en « Entretien planifié » | 1002 appelle directement le passage en « Offre envoyée », en « Intégré », puis le recul depuis « Offre envoyée » | refus ; message « Cette étape est réservée au service RH » pour 1002 ; colonne inchangée | Bloquante |
| CT-RB-16 | Léa en « Nouveau » | 1091 tente : saut vers « Offre envoyée » ; recul de 2 colonnes ; sortie depuis « Refusé » ; refus **sans motif**, avec motif hors liste, avec commentaire de 256 caractères ; « Entretien planifié » sans entretien | refus à chaque fois ; carte et historique inchangés (RG-REC-11, 13) | Majeure |
| CT-RB-17 | Léa en « Nouveau » | 1091 et 1002 la déplacent **en même temps** (ou double-clic) | un seul déplacement réussit ; l'autre reçoit « Cette candidature a été déplacée entre-temps » ; une seule ligne d'historique | Majeure |
| CT-RB-18 | Julie en « Offre envoyée » | 1002 appelle « Intégré » ; 1091 le fait sans date d'arrivée, puis avec une date passée, puis correctement, puis tente un second « Intégré » sur la même offre | refus pour 1002, sans date, date passée, second « Intégré » ; **une seule** fiche d'onboarding ; offre « Pourvue » | Bloquante |
| CT-RB-19 | offre avec Léa en « Entretien planifié », Karim « Refusé », Julie « Intégrée » | l'offre passe en « Pourvue » ; une autre offre Publiée est annulée avec 2 cartes actives | Léa passe en « Refusé », motif « Poste pourvu ou offre annulée », auteur « Système » ; Karim et Julie inchangés ; ce motif **n'est pas proposé** dans la liste de saisie ; durée de conservation calculée à cette date | Majeure |
| CT-RB-20 | 1091 connecté sur une page tierce piégée | une demande de déplacement est envoyée **par lien (GET)**, puis depuis une **autre origine** | refus ; carte inchangée | Majeure |

### 14.4 Notes d'entretien

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-21 | note de 1002 sur Léa (« Bonne maîtrise de la paie, à confirmer sur la DSN ») | **1094**, **1004 (interlocuteur de l'entretien)**, **1096** demandent les notes : écran, appel direct, **lecture directe de la base** | refus ; **aucun texte** dans aucune réponse | **Bloquante** |
| CT-RB-22 | même note | 1002 puis 1091 tentent de la **modifier** et de la **supprimer** (écran, appel direct, écriture directe en base) ; 1091 tente de modifier une ligne de l'historique | refus à chaque fois ; note et historique inchangés | Majeure |
| CT-RB-23 | même note | on **inspecte** : réponse de la liste du Kanban, liste des offres, PDF d'onboarding, journal, statistiques, recherche d'accueil, notifications, journaux techniques | le **texte de la note n'apparaît nulle part** ; le journal contient « note ajoutée, longueur n » | **Bloquante** |
| CT-RB-24 | Karim « Refusé » ; Julie « Intégrée » | 1002 et 1091 ajoutent une note (écran et appel direct), puis une note de 2 001 caractères sur Léa, puis une note `<img src=x onerror=alert(1)>` | refus pour Karim et Julie ; refus des 2 001 caractères ; la dernière s'enregistre et s'affiche **comme du texte**, sans exécution | Majeure |

### 14.5 CV

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-25 | CV de Léa téléversé | une personne **non connectée**, puis 1004, 1094, 1096 (session) tentent d'ouvrir le fichier : adresse devinée, **service de stockage Supabase avec la clé publique**, adresse du fichier connue | refus à chaque fois ; aucun fichier téléchargé ; l'espace de stockage n'a **aucune** lecture publique | **Bloquante** |
| CT-RB-26 | 1002 ouvre le CV de Léa (adresse temporaire) | il copie l'adresse et la donne à 1094 ; 1094 l'ouvre **après 60 secondes** puis tout de suite | refus après expiration ; (tout de suite : toléré pendant la durée de vie, à documenter) ; réponse en pièce jointe, `no-store` | Majeure |
| CT-RB-27 | fiche de Léa | 1002 téléverse : `cv.docx`, une **image renommée en .pdf**, un PDF de 2,5 Mo, un fichier vide, un fichier nommé `../../x.pdf` puis `<script>.pdf` ; 1004 et 1094 tentent l'envoi par appel direct ; puis un PDF valide de 300 Ko | refus des 6 premiers (message clair, avant tout enregistrement) et des appels de 1004 et 1094 ; le PDF valide est accepté ; nom stocké **généré**, sans le nom d'origine | Majeure |
| CT-RB-28 | fiche de Léa | 1002 saisit comme lien : `http://exemple.org/cv`, `javascript:alert(1)`, `data:text/html,…`, `https://user:mdp@exemple.org/cv`, un lien de 256 caractères, puis `https://exemple.org/cv` | refus des 5 premiers ; le dernier est accepté et s'ouvre dans un **nouvel onglet** (`noopener`) ; le serveur **n'a jamais téléchargé** l'adresse | Majeure |
| CT-RB-29 | CV de Léa remplacé | on vérifie l'espace de stockage et la base ; on regarde le nom du fichier stocké et l'adresse | **l'ancien fichier n'existe plus** ; aucun nom de candidat dans le chemin ni dans l'adresse | Majeure |

### 14.6 Entretiens et calendrier

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-30 | entretien de Léa le 07/01/2027 à 14:00, interlocuteurs 1002 et 1004 | 1004 cherche l'entretien dans l'application et appelle directement le calendrier et la liste des entretiens ; 1094 ouvre le calendrier ; 1002 ouvre le sien | 1004 : **rien** (ni entretien, ni candidat, ni notes) ; 1094 : calendrier sans cet entretien ; 1002 : seulement les entretiens de **ses** offres | Bloquante |
| CT-RB-31 | 1002 planifie un entretien | on inspecte la liste des interlocuteurs ; 1004 l'appelle directement | liste des **actifs** seulement (1006 absent) ; champs **identifiant, nom, prénom, service** ; ni e-mail, salaire, date de naissance, profil d'accès ; **refus** pour 1004 | Majeure |
| CT-RB-32 | **Maladie** de 1004 prise en compte le 07/01/2027 ; autre collaborateur avec une demande **en attente** ce jour-là ; 1002 planifie | on inspecte la réponse de planification ; 1004 et 1094 appellent directement le service d'avertissement ; on cherche un service « qui est absent le jour D » | avertissement « FONTAINE Christophe est absent(e) ce jour-là. » ; **le mot « Maladie », le type, le commentaire, les dates d'absence n'apparaissent dans aucune réponse** ; aucun avertissement pour la demande en attente ; **aucun service autonome** ; refus pour 1004 et 1094 | **Bloquante** (art. 9) |
| CT-RB-33 | entretien « Planifié » | 1004 et 1094 le passent en « Réalisé » ou « Annulé » (appel direct) ; 1002 le passe en « Réalisé » **avant l'heure** ; entretien sur une carte « Refusée » | refus à chaque fois (RG-REC-25) ; statut inchangé | Majeure |

### 14.7 Onboarding et PDF

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-34 | fiche d'onboarding de Julie | 1094 et 1004 l'ouvrent, la modifient, cochent une tâche (appel direct) ; 1002 coche « Accueil RH » ; 1091 coche « Accueil RH » | refus pour 1094 et 1004 ; refus pour 1002 sur « Accueil RH » ; 1091 réussit ; auteur de chaque cochage = **session** ; auteur envoyé par le navigateur ignoré | Bloquante |
| CT-RB-35 | même fiche | 1002 puis 1091 ouvrent la fiche ; on inspecte **la réponse** et on extrait le texte du **PDF** | **aucune donnée** parmi : téléphone, CV, notes, motif de refus, salaire, date de naissance ; **e-mail** absent pour 1002 et absent du PDF (QRB-11 A) ; présent seulement dans le récapitulatif de 1091 | Majeure |
| CT-RB-36 | même fiche | 1004, 1094 et 1002 (sur une fiche d'une autre offre) appellent l'export PDF ; 1002 exporte la sienne ; un candidat nommé `=1+1` puis `<b>x</b>` | refus pour les trois premiers ; PDF de 1002 correct, **nom de fichier sans accents ni espaces**, aucun fichier conservé sur le serveur, **trace d'export** écrite ; le nom piégé s'écrit comme du texte | Majeure |
| CT-RB-37 | Julie « Intégrée » et son collaborateur créé (D-071) | 1094 (non rattaché) demande la fiche d'onboarding ; 1002 (rattaché) l'ouvre alors que le collaborateur créé est **hors de sa ligne ou inactif** (arrivée future) | refus pour 1094 ; 1002 voit la fiche d'onboarding mais **ne reçoit ni identifiant ni lien** vers une fiche collaborateur qui lui est interdite (RG-REC-34 point 4). *(Le lien saisi à la main est supprimé par D-071.)* | Majeure |
| CT-RB-38 | 1091 réimporte le fichier | le rapport s'affiche ; on compare les candidatures, l'onboarding et les liens | candidatures, onboarding et liens **inchangés** ; le collaborateur créé par D-071 **n'est pas supprimé** (voir CT-RB-68) | Majeure |

### 14.8 Statistiques, export, recherche, notifications

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-39 | trois candidats, 2 offres | 1002 et 1004 appellent directement les statistiques ; 1091 les ouvre | refus pour 1002 et 1004 ; 1091 : agrégats seulement (**aucun nom, e-mail, note**) ; 1002 ne voit sur sa page que le nombre de cartes par colonne | Majeure |
| CT-RB-40 | export Excel (EXP-01) disponible | tout rôle, **1091 compris**, demande l'export de candidats, offres, entretiens, onboarding, statistiques, journal du module (écran et appel direct) ; on cherche un bouton ou une adresse d'export | **refus** (« tableau inconnu ») pour tous ; aucun bouton, aucune adresse ; **seul** le PDF d'onboarding existe | **Bloquante** |
| CT-RB-41 | candidats saisis | 1091 puis 1002 tapent « Marchand », « lea », `lea.marchand@example.org`, « Julie » dans la recherche d'accueil | « Aucun résultat. » ; aucune suggestion de candidat | Majeure |
| CT-RB-42 | entretien de Léa dans 3 jours ; 1004 dans l'entretien | on consulte stories, rappels, notifications de 1002, 1094, 1004, 1091 | stories : **nombres seulement** ; rappel nominatif chez 1002 et 1091 ; **rien** chez 1094 et 1004 | Majeure |

### 14.9 Base, vues, journal, mémoire

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-43 | tables du module (offres Brouillon, candidatures, historique, notes, entretiens, onboarding, tâches, journal) | 1004, 1094 et 1002 (pour l'offre B) lisent **directement la base** (clé publique + leur session) | réponse **vide ou refus** ; aucune ligne de candidat, de note, de motif | **Bloquante** |
| CT-RB-44 | mêmes tables | 1004, 1002 et 1091 **écrivent directement** (insertion, modification, suppression) | refus par la base ; seules les écritures **par le serveur** aboutissent | Bloquante |
| CT-RB-45 | espace de stockage des CV et diffusion en temps réel | on liste les règles de stockage et on s'abonne aux changements avec la clé publique | **aucune** lecture publique ; temps réel **désactivé** sur ces tables | Bloquante |
| CT-RB-46 | 1091 en **vue collaborateur** (variante : 1002 en vue collaborateur) | il ouvre le Kanban, une fiche, et appelle la création d'offre, « Intégré », le lien collaborateur | **aucune donnée** de candidat ; écritures RH refusées (QRB-04 A, PV-03) | Majeure |
| CT-RB-47 | 1002 en train de consulter la fiche de Léa | il se déconnecte, appuie sur « Retour » ; on regarde le titre de l'onglet et l'adresse | aucune donnée réaffichée ; **aucun nom** dans l'adresse ni le titre ; `no-store` sur pages, CV, PDF | Majeure |
| CT-RB-48 | actions du scénario RG-REC-41 jouées | 1091 lit le journal ; 1002 et 1004 tentent de le lire ou de le modifier (écran, appel direct, base) | une trace par action de RG-REC-40 (**auteur = session**, date serveur) ; **aucun texte** de note ni de commentaire, aucun e-mail ni téléphone ; les accès refusés des tests précédents sont tracés **sans donnée du candidat** ; lecture et modification refusées à 1002 et 1004 | Majeure |
| CT-RB-49 | scénario joué | le développeur montre les journaux techniques de Vercel et de Supabase | aucun nom, e-mail, téléphone, note ou nom de fichier de CV | Majeure |

### 14.10 Divers

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-50 | 1015 (freelance RH_ADMIN), 1012 (RH_ADMIN inactif), 1096 (freelance MANAGER) | 1015 ouvre le Kanban ; 1012 tente de se connecter ; 1091 rattache une offre à 1096 | 1015 y accède (D-033) et **ses actions sont tracées** ; 1012 refusé ; 1096 : accès limité à **ses** offres. **À mettre dans le rapport comme risque R-RB-01** | Majeure (risque à signaler) |
| CT-RB-51 | Kanban, fiches, stories | on inspecte les écrans, les réponses et le code | **aucun score, pourcentage, tri « par pertinence »**, aucune recommandation ; **aucun appel à un service d'IA** avec une donnée de candidat ; aucune donnée de candidat dans les stories de l'assistant | Majeure |
| CT-RB-52 | dépôt et données de démonstration | on lit les données chargées, les captures et le dépôt ; 1002 saisit `lea@gmail.com` | adresses en `@example.org`, numéros 06 39 98 xx xx, **CV fictifs** ; aucune donnée réelle, aucun secret ; avertissement **non bloquant** pour l'adresse hors `@example.org` (QRB-09 A) | Majeure |

---

## 15. À transmettre aux autres agents

**À rh-metier** (rien n'est modifié par moi) :
- RG-REC-21 point 4 : remplacer « Durée de conservation non applicable » pour l'intégré (QRB-05).
- RG-REC-30 point 4 et RG-REC-34 point 2 : lever la contradiction sur l'e-mail (QRB-11).
- RG-REC-24 : préciser les garde-fous de l'avertissement d'absence et le contenu minimal de la liste (QRB-02, QRB-03).
- RG-REC-18 : préciser que le remplacement d'un CV **supprime** l'ancien fichier ; ajouter le contrôle du lien (sans identifiants dans l'adresse).
- RG-REC-40 : préciser la durée du journal (1 an) et que les traces d'accès refusé sont recommandées.
- RG-REC-22 : ajouter le risque R-RB-13 dans la limite documentée.

**À ux-ui** : bandeau « Personnes fictives » ; avertissement d'adresse (QRB-09) ; message neutre pour un accès interdit ; **notes chargées à l'ouverture de leur zone** ; aucun nom dans l'adresse ni le titre de l'onglet ; liste d'interlocuteurs à champs minimaux ; mention de conservation de l'intégré ; adresse du CV ouverte dans un nouvel onglet avec domaine affiché ; **pas de bouton d'export** de candidats ; titre d'agenda sans nom (D-048).

**Au développeur** (après validation) : règle d'accès « par offre » unique (§5.1) et pas de réutilisation de la ligne hiérarchique ; liste blanche de champs par écran (§5.3) ; tables avec RLS, temps réel désactivé ; stockage privé ; aucun nom dans les adresses ; trace dans la même opération ; PDF non conservé.

**À testeur-qa** : CT-RB-01 à 72 (parties 14 et 17). Priorités de recette : CT-RB-07, 09, 21, 23, 25, 32, 40, 43, 44, 53 à 58, 62, 63.

**À l'orchestrateur (decisions.md)** : Q-07 et QB-01 à QB-18 (positions du §12) ; nouvelles questions **QRB-01 à QRB-12** (§13), dont **QRB-01 (extension de D-049)**, **QRB-02 (exception à D-006 pour les interlocuteurs)** et **QRB-03 (absence hors ligne)** qui touchent à des décisions déjà validées.

---

## 16. Ce qu'il faudra écrire dans la section RGPD du rapport final (module B)

1. **Finalités et base légale** (§3.1) : mesures précontractuelles, intérêt légitime limité à 2 ans, contrat de travail pour l'onboarding ; aucune prospection, aucun vivier.
2. **Durées** (§4) : 2 ans après le refus (CNIL, indiqué comme à vérifier), règle pour l'intégré, anonymisation à l'échéance, **aucune purge pendant le projet** (D-042 QS-04) mais **durée affichée** sur chaque fiche (CDC §7.3).
3. **Habilitations** : RH_ADMIN et manager **rattaché à l'offre** seulement ; **le supérieur hiérarchique n'a pas accès** ; notes réservées à ces deux profils (CDC §7.3) ; refus **côté serveur** démontré (CT-RB-07 à 12).
4. **Minimisation** : champs limités par construction, aucun âge, sexe, photo, nationalité ; notes et CV comme limite connue (non contrôlés) ; PDF d'onboarding au contenu minimal et non conservé ; aucune exportation de candidats.
5. **Stockage des CV** : espace privé, adresses temporaires, PDF de 2 Mo, nom généré.
6. **Journalisation** (CDC §11) : actions du module, sans texte libre.
7. **Absence de décision automatisée** (art. 22) et d'IA sur les candidats.
8. **Risques résiduels** : freelance 1015 (D-033, R-RB-01), notes libres, CV, avertissement d'absence hors ligne (R-RB-14), fichier agenda, droits des candidats non outillés (R-RB-15), hébergement non vérifié (R-RB-16).
9. **Mesures nécessaires en production** : information des candidats, procédure de droits (accès, effacement, opposition), contrat de sous-traitance (art. 28) avec l'hébergeur et le freelance, charte de rédaction des notes, formation des recruteurs, analyse d'impact si une IA est ajoutée, vérification de la région d'hébergement, antivirus sur les CV.
10. **Données fictives** : candidats créés par l'équipe, adresses `@example.org`.

---

## 17. Conversion du candidat en collaborateur (D-071)

> Ajout du 18/11/2026 après la décision **D-071** : à « Intégré », le RH_ADMIN clique « Créer le collaborateur » ; formulaire prérempli, complété par le RH (date de naissance, soldes de départ, classification…) ; création de la fiche (identifiant suivant, rôle COLLABORATEUR, manager de l'offre, date d'embauche = date d'arrivée) et du compte de connexion avec la clé de service (D-049) **après** contrôle RH_ADMIN actif. Remplace RG-REC-34 et S-REC-18. Statut : **Proposée** (les garde-fous ci-dessous sont mes recommandations).

### 17.1 Pourquoi c'est une écriture sensible

Cette action crée **un compte qui permet de se connecter** et une fiche contenant **salaire et date de naissance**. Elle ressemble à l'import (I-03) et à la validation d'une incohérence (INC-03), avec la clé de service qui **ignore toutes les règles de la base** (P-06). Un défaut de contrôle permettrait à un manager ou à un collaborateur de **se fabriquer un compte, un rôle ou une fiche**.

### 17.2 Droits

| Action | RH_ADMIN | MANAGER rattaché | Autre MANAGER | COLLABORATEUR |
|---|---|---|---|---|
| Voir le bouton et le formulaire prérempli | **Oui : actif, vue RH active** | **Non** | Non | Non |
| Créer la fiche et le compte | **Oui : actif, vue RH active**, une seule fois par fiche d'onboarding | **Non** | Non | Non |
| Lire la trace de création | Oui | Non | Non | Non |

**Un RH_ADMIN en vue manager ou en vue collaborateur ne peut pas créer** (PV-03, D-054). Il n'y a **aucune délégation** de cette action.

### 17.3 Contrôles côté serveur, dans cet ordre (**avant** toute utilisation de la clé de service)

1. **Session valide** (P-01).
2. **Rôle RH_ADMIN et statut actif relus en base** (P-02), puis **vue RH active** (PV-03). Sinon refus neutre. **La clé de service n'est pas touchée avant cette étape.**
3. **Contrôle de l'origine** de la demande ; création **jamais par un simple lien** ; la demande contient une **confirmation explicite** donnée par la personne (écran de confirmation, D-071 « confirmation humaine »), sinon refus.
4. **La fiche d'onboarding existe, elle est liée à une carte « Intégré »** (statut relu en base), et **n'a pas encore de collaborateur**. Sinon : « Déjà créé » ou refus.
5. **Rien n'est repris du navigateur sauf les valeurs saisies dans le formulaire.** Sont **calculés ou relus par le serveur** et **toute valeur reçue est ignorée** : **identifiant du collaborateur** (attribué par le serveur, sans trou ni doublon, même si deux créations arrivent ensemble), **profil d'accès = COLLABORATEUR** (jamais proposé, jamais accepté), **manager = manager rattaché à l'offre**, relu en base (doit être **MANAGER actif**, sinon refus avec message au RH_ADMIN), **date d'embauche = date d'arrivée** de la fiche, **type de contrat, service, poste, niveau = ceux de l'offre**, soldes et salaire = valeurs saisies par le RH après contrôle des bornes.
6. **Les valeurs saisies repassent tous les contrôles de l'import** : formats et dates valides, date de naissance plausible, e-mail valide et **unique** (casse ignorée) parmi les collaborateurs **et** les comptes, formules interdites (`=`, `+`, `-`, `@`), 255 caractères, taux dans ]0 ; 1], salaire supérieur à 0, soldes dans des bornes raisonnables, service parmi les 9 codes, contrat et niveau parmi les listes.
7. **Une seule opération « tout ou rien »** : fiche, soldes de départ, compte de connexion, lien avec la fiche d'onboarding, traces et marque « créé » réussissent **ensemble** ou échouent ensemble. **Jamais de fiche sans compte, ni de compte sans fiche.** Si le service de connexion refuse la création du compte, tout est annulé et le RH_ADMIN en est informé.
8. **Deux créations simultanées** (deux clics, deux onglets, deux RH_ADMIN) : **une seule** réussit (contrainte d'unicité en base sur la fiche d'onboarding), l'autre reçoit « Déjà créé ».
9. **Seulement ensuite**, le serveur utilise la clé de service pour créer le compte (D-049) ; la clé n'est **jamais** envoyée au navigateur ni écrite dans le dépôt (P-06).
10. **Réponse** : identifiant créé et lien vers la fiche, **jamais** le mot de passe ni son empreinte ; `no-store`.

### 17.4 Données transférées : quoi reprendre, quoi laisser

| Donnée | Reprise dans le dossier du collaborateur ? | Raison |
|---|---|---|
| Nom, prénom | **Oui** (prérempli, modifiable) | Identité nécessaire au contrat |
| E-mail du candidat | **Proposé** comme identifiant de connexion, **modifiable** par le RH ; visible du RH_ADMIN seulement (QRB-15) | Le fichier collaborateurs a une colonne e-mail unique |
| Type de contrat, service, poste, niveau de classification | **Oui, depuis l'offre** (pas depuis le navigateur) | Cohérence offre / fiche |
| Manager | **Oui, manager rattaché à l'offre** | Place le nouvel arrivant dans sa ligne hiérarchique (D-006) |
| Date d'embauche | **Oui = date d'arrivée** | Active la fiche le jour de l'arrivée (D-014) |
| **Date de naissance** | **Saisie par le RH au moment de la création** | **Jamais collectée avant** (art. L1221-6 : seules les informations utiles à l'emploi) ; elle devient nécessaire **après** l'embauche. Aucun champ « date de naissance » n'existe sur la fiche candidat |
| **Salaire**, taux de temps de travail, soldes de départ (CP, RTT), fin de contrat (CDD), niveau de formation | **Saisis par le RH** | Pas des données du candidat ; la rémunération actuelle du candidat n'est **jamais** collectée (RG-REC-17) |
| Compétences déclarées par le candidat | **Non reprises automatiquement** (le RH peut les saisir comme `competences_cles`) | Déclaratives et non vérifiées ; alimentent le comparatif d'autres offres |
| Téléphone | **Non repris** (le fichier collaborateurs n'a pas cette colonne) | Minimisation |
| **CV, notes d'entretien, motif de refus, historique de candidature, entretiens, source** | **Jamais** : restent dans le **recrutement** | Données de sélection, pas de gestion du personnel (CNIL, de mémoire) |

**Conservation** : le candidat intégré reste dans le recrutement **2 ans après la date d'arrivée** (QRB-05, proposition) pour le CV, les notes et l'historique ; passé ce délai, suppression ou anonymisation. Le dossier collaborateur suit **ses propres durées** (gestion du personnel, non vérifiées). **Aucune référence au recrutement n'apparaît sur la fiche collaborateur** : ni source, ni notes, ni lien vers la candidature (le manager de la ligne ne doit pas voir comment la personne a été recrutée).

### 17.5 Compte de connexion et mot de passe initial (cohérence avec RG-GTA-29, D-047, D-050)

- **Mot de passe initial = mot de passe de démonstration commun** (RG-GTA-29 point 2), **écrit dans le README seulement** (D-047). Il n'est **jamais** écrit dans le code, la réponse du serveur, le journal, un document de `docs/`, ni la conversation.
- **Où il est lu à l'exécution** : le pré-chargement lit le secret du dépôt GitHub (D-050) ; la **création en ligne** s'exécute sur Vercel et lit une **variable d'environnement de Vercel** (sans le préfixe `NEXT_PUBLIC_`). **Il faut donc saisir la même valeur dans Vercel** : à ajouter à la liste des réglages de l'équipe. Elle est transmise au service de connexion, qui la **stocke hachée**.
- **Personne ne voit un mot de passe** : ni le RH_ADMIN ni le nouvel arrivant dans l'application (aucun courriel n'est envoyé).
- **Compte inactif jusqu'à l'arrivée** : la date d'embauche étant dans le futur (04/01/2027 pour Julie), le nouvel arrivant est **inactif** (D-004, D-014) : « Votre compte est inactif. Contactez le service RH. » jusqu'au jour d'arrivée. La fiche est visible du seul RH_ADMIN avant cette date (D-024).
- **Limites à documenter** (rapport, production) : un mot de passe **commun et connu** permet à toute personne qui connaît **l'adresse e-mail** du nouveau compte de s'y connecter ; en production : mot de passe **aléatoire unique** et **invitation par lien à usage unique** avec changement obligatoire. Les fonctions « mot de passe oublié » et « changer » restent **absentes** pendant le projet (CT-AUTH-06, 07).
- **Aucune inscription libre** (P-08) : la création de compte reste réservée à l'import, à la validation d'une incohérence et **maintenant à cette action**, toutes trois derrière RH_ADMIN actif.

### 17.6 Journalisation de la création

| Événement | Contenu (jamais le mot de passe, son empreinte, ni de note ou de CV) | Qui lit |
|---|---|---|
| **Création du collaborateur** | Auteur (session), date et heure (serveur), fiche d'onboarding, **identifiant créé**, offre, champs non sensibles posés (service, contrat, poste, niveau, manager, date d'embauche, **profil COLLABORATEUR**), mention « compte créé » | RH_ADMIN |
| **Salaire, date de naissance, soldes de départ** saisis | **Journal des modifications sensibles** (comme à l'import) : valeur initiale, auteur, date ; **masquée par défaut** | RH_ADMIN |
| **Refus** (rôle, vue, déjà créé, e-mail déjà utilisé, valeur invalide, manager invalide, échec du compte) | Auteur, motif **en code**, identifiant de la fiche d'onboarding ; aucune valeur saisie | RH_ADMIN |
| Échec de création du compte annulant la création | Trace « création annulée » | RH_ADMIN |

Auteur = session, date = serveur, trace **dans la même opération**, **non modifiable** (P-03, P-11). Conservation : 1 an en production (D-033), aucune purge pendant le projet.

### 17.7 Risques

| N° | Risque | Gravité | Mesure |
|---|---|---|---|
| **R-RB-21** | **Le freelance 1015 (RH_ADMIN, D-033)** peut désormais **créer des fiches avec salaire et des comptes de connexion**, en plus de lire tous les candidats (R-RB-01) | **Majeure** (fichier fictif ; production : contrat de sous-traitance, art. 28) | Maintien selon D-033 **ou** exclusion de cette action (QRB-13). Trace de toutes ses créations ; à citer dans le rapport |
| **R-RB-22** | **Appel direct** de la création par un manager ou un collaborateur, ou **élévation de rôle** (champ `profil_acces`, `id_collaborateur` existant, manager choisi) | **Bloquante** | §17.3 (étapes 2 et 5) ; CT-RB-53 à 58 |
| **R-RB-23** | **Double création**, fiche sans compte ou compte sans fiche | Majeure | Opération « tout ou rien », unicité en base ; CT-RB-57, 62 |
| **R-RB-24** | **Mot de passe commun connu** : un compte créé est utilisable par quiconque connaît son e-mail | Majeure (démo) / **Bloquante** (production) | Compte inactif jusqu'à l'arrivée ; documenté ; mot de passe unique et invitation en production |
| **R-RB-25** | **Identifiant en conflit avec un fichier d'import ultérieur** : un réimport contenant la ligne « 1101 » **met à jour** la fiche créée dans l'application (profil d'accès, manager, salaire compris) ; tout reste tracé et réservé au RH_ADMIN | Mineure | Aucun écart de droit ; à signaler à rh-metier (règle à préciser : avertissement du rapport d'import sur une fiche créée dans l'application) |
| **R-RB-26** | **E-mail du candidat réutilisé comme identifiant** : adresse personnelle utilisée pour se connecter, ou **collision** avec un compte existant | Majeure | Unicité contrôlée (CT-RB-59), modifiable par le RH (QRB-15) |
| **R-RB-27** | **Données de naissance et de salaire saisies à la main** : erreur ou saisie hors besoin | Mineure | Contrôles de bornes ; trace des valeurs initiales ; champs absents de la fiche candidat |

### 17.8 Questions nouvelles (à consigner par l'orchestrateur)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QRB-13** | **1015 (freelance RH_ADMIN) peut-il créer un collaborateur et un compte ?** | A. Oui (D-033), risque signalé, actions tracées. B. Non : l'action est réservée aux RH_ADMIN non freelances, comme la délégation (QA-11). | **B** : créer un compte est plus lourd que lire, et l'équipe a déjà exclu 1015 de la délégation et du repli (QR-24). **A** est cohérent avec D-033 mais ne limite rien. Restriction **nouvelle** : décision de l'équipe |
| **QRB-14** | **D-049 est-elle étendue** à cette création (compte créé avec la clé de service par un RH_ADMIN actif en vue RH) ? Et la variable du mot de passe de démo est-elle ajoutée dans **Vercel** (en plus du secret GitHub de D-050) ? | A. Oui aux deux, contrôles du §17.3 avant la clé. B. Création du compte par un autre moyen. | **A** : D-049 prévoit déjà la création de comptes par un RH_ADMIN actif ; l'action n'en change pas la nature. À consigner |
| **QRB-15** | **Quel e-mail pour le compte ?** Prérempli avec celui du candidat (adresse `@example.org` en démonstration) ou saisi par le RH (adresse de l'entreprise) ? | A. Prérempli, modifiable, **jamais visible du manager**. B. Saisi par le RH, sans préremplissage. | **A** en démonstration (adresse fictive) ; en production, adresse professionnelle créée par l'entreprise (B) |
| **QRB-16** | **Que faire d'une fiche créée si l'arrivée est repoussée ?** (QB-16 : correction de la date d'arrivée) | A. La date d'embauche de la fiche **suit** la fiche d'onboarding tant que le collaborateur est inactif (tracé). B. Elle ne suit pas : correction manuelle par réimport. | **B** par prudence (aucune écriture automatique sur une fiche collaborateur) ; à préciser par rh-metier |

### 17.9 Cas de contournement pour testeur-qa (CT-RB-53 à CT-RB-72)

Comptes comme en partie 14 ; Julie ROUSSEAU « Intégrée », offre rattachée à 1002. **Pour chaque refus** : vérifier qu'**aucune fiche, aucun compte (dans la liste des utilisateurs du service de connexion), aucun solde, aucune trace de succès** n'a été créé, et que la réponse ne contient aucune donnée. Chaque refus est joué sur ordinateur et sur téléphone (D-035).

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-RB-53 | Julie « Intégrée », valeurs valides | **1002** (manager rattaché) appelle directement la création, avec la confirmation | refus ; aucune fiche ni compte | **Bloquante** |
| CT-RB-54 | même situation | **1004**, **1094** et **1096** appellent directement la création | refus à chaque fois ; aucun compte créé | **Bloquante** |
| CT-RB-55 | même situation | **1091 en vue manager** puis **en vue collaborateur** appelle la création et ouvre le formulaire | refus ; formulaire absent (PV-03, QRB-04) | Majeure |
| CT-RB-56 | Karim « Refusé », Léa « Entretien planifié », Julie « Offre envoyée » (avant « Intégré ») | 1091 appelle la création pour leurs fiches d'onboarding (inexistantes) ou avec un identifiant deviné | refus ; aucun collaborateur ; message neutre | Bloquante |
| CT-RB-57 | Julie « Intégrée » | 1091 clique **deux fois** ; puis 1091 et 1093 créent **en même temps** ; puis 1091 relance après le succès | **un seul** collaborateur, **un seul** compte, **une seule** trace de succès ; « Déjà créé » pour les autres | **Bloquante** |
| CT-RB-58 | 1091 crée le collaborateur de Julie | il envoie en plus : `profil_acces` = RH_ADMIN (puis MANAGER), `id_collaborateur` = 1004, `id_manager` = 1091, un manager inactif, un statut, des champs `salaire` hors bornes | `profil_acces` **ignoré** : fiche créée **COLLABORATEUR** ; identifiant **attribué par le serveur** ; **la fiche de 1004 est inchangée** ; manager = **manager de l'offre** (1002) ; autres valeurs refusées ou ignorées | **Bloquante** |
| CT-RB-59 | même situation | 1091 saisit l'e-mail de 1004 (puis `C.FONTAINE@entreprise.fr` en casse différente) et l'e-mail d'un compte déjà créé | refus ; **aucun compte** ; **la connexion de 1004 reste celle de 1004** | Bloquante |
| CT-RB-60 | même situation | 1091 saisit tour à tour : prénom `=HYPERLINK(...)`, nom de 300 caractères, date de naissance `2015-13-01` puis future, salaire 0 ou négatif, taux 1,5, service `INFO`, type de contrat hors liste, soldes négatifs absurdes | refus à chaque fois avec un message clair ; rien créé | Majeure |
| CT-RB-61 | offre dont le manager est devenu **inactif** (ou n'est plus MANAGER après un réimport) | 1091 crée le collaborateur | refus avec message au RH_ADMIN (« réaffecter l'offre ») ; rien créé | Majeure |
| CT-RB-62 | simulation d'un échec du service de connexion au moment de la création du compte | 1091 crée | **ni fiche, ni solde, ni lien, ni trace de succès** ; trace « création annulée » ; message ; relance possible | **Bloquante** |
| CT-RB-63 | création réussie (arrivée 04/01/2027) | on cherche le mot de passe dans : réponse du service, journal, journaux techniques, base (non haché), dépôt ; Julie se connecte le **03/01/2027**, puis le **04/01/2027** | mot de passe **nulle part** sauf README ; le 03/01 : « Votre compte est inactif… » ; le 04/01 : connexion avec rôle **COLLABORATEUR** et sa seule fiche | **Bloquante** |
| CT-RB-64 | création réussie | 1091 compare la fiche collaborateur avec la fiche candidat ; 1002 ouvre la fiche collaborateur (dans sa ligne, actif) | la fiche collaborateur ne contient **ni CV, ni notes, ni motif, ni source, ni téléphone, ni compétences déclarées** ; **aucune mention du recrutement** ; la fiche candidat ne reçoit **ni date de naissance ni salaire** | Majeure |
| CT-RB-65 | Julie « Intégrée » | on inspecte la fiche candidat avant « Intégré », puis la réponse du préremplissage appelée par 1002 | **aucun champ** date de naissance, salaire ou solde sur la fiche candidat ; préremplissage **refusé** à 1002 ; e-mail du candidat absent de la réponse de 1002 | Majeure |
| CT-RB-66 | création réussie ; puis refus des tests précédents | 1091 lit le journal et le journal des modifications sensibles ; 1002 et 1004 tentent de les lire ou de les modifier | une trace de création (auteur = session, date serveur, identifiant créé) ; **salaire, date de naissance, soldes** dans le journal sensible, **masqués par défaut** ; « compte créé » **sans mot de passe** ; refus tracés **sans valeur saisie** ; lecture et modification refusées à 1002 et 1004 | Majeure |
| CT-RB-67 | appel direct par **1004** avec toutes les valeurs valides | on regarde la liste des utilisateurs du service de connexion et la base ; revue du code | **aucun** utilisateur créé (le contrôle du rôle **précède** l'usage de la clé de service) ; clé absente des fichiers du navigateur et du dépôt | **Bloquante** |
| CT-RB-68 | collaborateur créé dans l'application | 1091 réimporte le fichier **sans** cette ligne, puis avec une ligne du **même identifiant** | collaborateur et compte **conservés** (RG-GTA-28 point 4) ; avec le même identifiant : mise à jour **tracée** (changements de profil, salaire, manager) et signalée ; le prochain identifiant n'est jamais réutilisé | Majeure |
| CT-RB-69 | **1015** (RH_ADMIN freelance) en vue RH | il crée un collaborateur | selon QRB-13 : **permis** (D-033) avec trace de son identité, ou **refusé** ; dans tous les cas, **à citer dans le rapport** (R-RB-21) | Majeure (risque à signaler) |
| CT-RB-70 | 1093 connecté sur le formulaire ; réimport où 1093 devient COLLABORATEUR | 1093 clique sur « Créer le collaborateur » | « Accès refusé. » **sans reconnexion** ; rien créé | Bloquante |
| CT-RB-71 | page tierce piégée ouverte par 1091 | création par **GET**, depuis une **autre origine**, puis **sans la confirmation explicite** | refus à chaque fois | Majeure |
| CT-RB-72 | deux créations simultanées pour deux personnes différentes (deux offres pourvues) | elles s'exécutent en même temps | **identifiants distincts**, sans doublon ; identifiant jamais pris dans la requête | Majeure |

---

## 18. Retours du 01/12/2026 : export des statistiques et vivier (D-140)

| Point | Avis rgpd-securite |
|---|---|
| Export Excel / CSV des statistiques (RG-STA-06) | **Acceptable** : agrégats seuls, aucune colonne nominative (liste fermée `COLONNES_STATS`). Droit relu côté serveur (RH_ADMIN en vue RH, `contexteRec`), chiffres recalculés par le serveur, filtres relus (`lireFiltreStats`), trace dans `journal_exports` (codes seulement : période, services, statuts, nombre d'offres), limite de 5 exports / 10 min. Risque résiduel : une offre à une seule candidature permet de déduire la source de cette personne → usage interne RH rappelé dans le fichier et la fenêtre. |
| Suggestions de recherche (Vivier, Statistiques) | Calculées dans le navigateur à partir de listes **déjà affichées** (intitulés d'offre, directions, niveaux) : aucun nom de candidat, aucune requête supplémentaire. |
| Vivier : retrait de la consigne « Ne partage pas de capture » (RG-FIL-18) | Accepté sur le Vivier à la demande de l'équipe (données fictives uniquement, CLAUDE.md §11.5). La consigne reste sur les autres écrans de recherche. |
| Vivier : tri sur toutes les colonnes | Tri choisi par la personne, dans le navigateur, sur les lignes déjà autorisées : pas de classement automatique (RG-VIV-13). |

Cas de contournement à jouer (qa-e2e) : CT-STA-01 un MANAGER (1002) et un COLLABORATEUR (1004) appellent l'action d'export avec `tableau: "stats-tout"` → refus neutre ; CT-STA-02 un RH en vue manager → refus ; CT-STA-03 filtres forgés (service inconnu, offre inexistante, statut « brouillon ») → ignorés, aucun brouillon dans le fichier.

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Ajout de la partie 17 (D-071 : conversion du candidat en collaborateur) : droits, contrôles avant la clé de service, données reprises et laissées, compte et mot de passe initial, journalisation, risques R-RB-21 à 27, questions QRB-13 à 16, cas CT-RB-53 à 72. QB-14, QRB-11, CT-RB-37 et 38 mis à jour. | agent rgpd-securite |
| 18/11/2026 | Création (étape 2, D-069 / Q-23) : inventaire, base légale, conservation, droits, contrôles serveur, stockage des CV, minimisation, journalisation, risques R-RB-01 à 20, positions sur Q-07 et QB-01 à 18, questions QRB-01 à 12, cas CT-RB-01 à 52. Statut « Proposée ». Références juridiques non vérifiées (pas d'accès Internet). | agent rgpd-securite |

## Amendement D-179 (01/12/2026) : pourcentage de correspondance
Traitement d'**aide à la lecture** des candidatures : correspondance entre les compétences déclarées et celles de l'offre. Garde-fous : données limitées aux compétences (minimisation) ; calcul explicable et détail affiché ; aucune décision automatique (refus et présélection par un humain, motif obligatoire) ; aucun classement ; aucun enregistrement du pourcentage (recalculé à l'ouverture). Risques : art. 22 RGPD (décision individuelle automatisée : écartée par l'intervention humaine réelle) ; discrimination indirecte si les compétences sont mal renseignées (une offre sans compétences donne « non calculable »). **Fait le 02/12/2026** : texte d'information du site carrière en version 4 (paragraphe « Qui les voit »). **Reste avant production réelle** : mentionner ce traitement dans le registre des traitements. Données fictives uniquement en démonstration.

## 19. Onboarding de la personne recrutée : « futur collaborateur » et justificatifs de la DPAE (D-257, RG-REC-109 à 115)

> Avis de **rgpd-securite** du 04/12/2026, **validé le 04/12/2026 par Elsa PAYAN (D-265)**. Il complète les sections 17 (conversion) et l'amendement D-248 (manager exclu de l'onboarding). **Aucun code modifié.** Aucune donnée réelle : les pièces déposées sont **fictives** (CLAUDE.md §11.5).

### 19.1 Données et base légale

| Donnée | Qui la fournit | Base légale | Sensibilité | Conservation |
|---|---|---|---|---|
| Informations préremplies (nom, prénom, naissance, poste, service, contrat, arrivée, manager) | RH (déjà sur la fiche collaborateur) | Exécution du contrat (RGPD art. 6, 1, b) | Normale (date de naissance : identifiant indirect) | Durée de la fiche collaborateur |
| Corrections par la personne (nom, prénom, date de naissance) | Personne | Exactitude des données (art. 5, 1, d) et droit de rectification (art. 16) | Normale (date de naissance : identifiant indirect) | Durée de la fiche collaborateur ; la trace garde l'ancienne et la nouvelle valeur du seul champ modifié |
| Adresse personnelle de la personne (e-mail de la candidature) | Candidature | Mesures précontractuelles (art. 6, 1, b) | Normale | Comme la candidature ; utilisée pour envoyer l'accès, jamais affichée à un tiers |
| Lien d'accès et code (hachés) ; courriels de la boîte d'envoi de démonstration | Système | Obligation de sécurité (art. 32) | Moyenne : le lien et le code donnent accès au dossier | Lien et code invalidés à l'usage ou à l'échéance (7 jours) ; courriels de démonstration supprimés avec le dossier |
| **Pièce d'identité, justificatif de sécurité sociale, RIB, titre de séjour** | Personne | **Obligation légale** : DPAE (C. trav., art. L1221-10, R1221-1) ; art. 6, 1, c | **Élevée** : numéro de sécurité sociale (identifiant national, usage strictement encadré), coordonnées bancaires, nationalité implicite du titre de séjour | **Jusqu'à la DPAE** puis **suppression immédiate** (D-257 point 2) ; **pas de purge de secours** : la DPAE est obligatoire, des alertes la réclament (D-265) |
| Trace de suppression et de dépôt | Système | Obligation de sécurité (art. 32) | Faible (jamais le contenu) | Comme la journalisation du module (RG-REC-40) |

**Minimisation** : seuls les **fichiers** sont conservés ; **aucun numéro n'est extrait ni saisi** (ni sécurité sociale, ni IBAN, ni numéro de pièce). Le **salaire** et le **lieu de travail** ne sont jamais montrés à la personne (RG-REC-111). Un manager n'accède **à rien** (D-248).

### 19.2 Droits (complète la matrice des droits)

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR actif | FUTUR COLLABORATEUR | Contrôle serveur attendu | Règle |
|---|---|---|---|---|---|---|
| Ouvrir « Mon arrivée » | Tous les dossiers | **Refusé** | Le sien, lecture seule | **Le sien uniquement** | L'identité vient de la session ; l'identifiant du dossier n'est **jamais** pris dans la requête | RG-REC-109, 115 |
| Accéder à toute autre page avant l'arrivée | — | — | — | **Refusé** | Contrôle central du statut à chaque requête serveur (pas seulement le masquage du menu) | RG-REC-109 |
| Générer le lien d'accès | Oui | **Refusé** | Refusé | Refusé | RH_ADMIN **actif** relu en base | RG-REC-110 |
| Confirmer ou signaler une information | — | Refusé | Refusé | **Le sien**, avant transmission | Dossier non transmis exigé | RG-REC-111 |
| Déposer, remplacer, supprimer un justificatif | — | Refusé | Refusé | **Les siens**, avant transmission | Type, taille, signature du fichier revérifiés ; dossier non transmis | RG-REC-112 |
| Lire un justificatif | Oui (adresse de 60 s, tracée) | **Refusé** | Refusé | **Les siens** | Adresse temporaire créée par le serveur après contrôle ; **jamais** d'adresse publique | RG-REC-112 |
| Transmettre / rouvrir le dossier | Rouvrir | Refusé | Refusé | Transmettre | État du dossier relu en base | RG-REC-113 |
| « DPAE effectuée » + suppression des pièces | Oui | **Refusé** | Refusé | Refusé | Dossier « transmis » exigé ; suppression **et** enregistrement en une seule opération (tout ou rien) | RG-REC-114 |

### 19.3 Contrôles serveur attendus (points d'attention)

1. **Statut « futur collaborateur » = un contrôle central**, appliqué à **chaque** requête (pages, actions serveur, appels directs), qui ne laisse passer que « Mon arrivée ». **Risque majeur** : un oubli sur une action existante donnerait à une personne **non encore arrivée** l'accès au socle GTA. À couvrir par un test qui parcourt **toutes** les routes avec un compte « futur collaborateur ».
2. **Compte actuellement bloqué avant l'arrivée** (D-024, blocage de connexion jusqu'à la date d'arrivée) : le débloquer pour « Mon arrivée » **ne doit pas** débloquer l'application ; en cas d'échec de la bascule, la **valeur par défaut est le refus**.
3. **Stockage** : espace **privé** distinct de celui des CV, **règles de base (RLS)** : aucune lecture ni écriture directe depuis le navigateur ; chemin **non devinable** (identifiant aléatoire, jamais le nom ni le numéro du collaborateur) ; nom de fichier d'origine **jamais** conservé ; contrôle du type par la **signature du contenu** ; **antivirus** hors périmètre (limite à citer).
4. **Suppression réelle** : fichiers **et** références supprimés ; **aucune copie** (pas de corbeille, pas d'export, pas de sauvegarde applicative) ; la trace ne contient **ni nom de fichier ni contenu**.
5. **Lien d'accès** : généré par le serveur avec la clé de service (jamais côté navigateur), **à usage unique**, expiration 7 jours **et** avant la date d'arrivée ; **jamais** stocké ni journalisé en clair ; affiché **une seule fois** au RH_ADMIN.
6. **Traces** : chaque refus, dépôt, ouverture par le RH, transmission, DPAE et suppression est tracé (auteur, date, type, **jamais le contenu**), conformément à RG-REC-115.
7. **Exclusions** : les justificatifs n'apparaissent **jamais** dans les exports, les statistiques, le PDF d'onboarding (RG-REC-33), l'assistant de l'application, les journaux d'erreur ni l'aperçu des liens.

### 19.4 Risques

| N° | Risque | Gravité | Mesure |
|---|---|---|---|
| R-ONB-01 | Un futur collaborateur accède au socle GTA (oubli d'un contrôle) | **Majeure** | Contrôle central du statut + test sur **toutes** les routes ; refus par défaut |
| R-ONB-02 | Pièce d'identité ou numéro de sécurité sociale lisible par le manager ou un autre collaborateur | **Majeure** | Espace privé, RLS, adresse de 60 s, test de contournement (CT-ONB-04 à 06) |
| R-ONB-03 | Justificatifs conservés après la DPAE (échec de suppression, oubli) | **Majeure** | Suppression dans la **même opération** que la DPAE (tout ou rien) ; test d'absence du fichier ; **pas de purge de secours** (D-265) : les alertes J-7/J-3/J-1 réclament la DPAE ; limite documentée : un désistement laisse des fichiers jusqu'à action du RH (S-REC-27) |
| R-ONB-04 | Lien d'accès intercepté ou réutilisé | Mineure | Usage unique, 7 jours, jamais journalisé en clair, pas d'e-mail |
| R-ONB-05 | Donnée réelle déposée par erreur (vrai document) | Mineure | Bandeau « Dépose uniquement des documents fictifs » ; hors périmètre de la démonstration |
| R-ONB-06 | Texte libre du signalement contenant des données sans rapport | Mineure | 200 caractères, rappel « informations de ton dossier seulement », visible du seul RH |
| R-ONB-07 | Fichier piégé (extension trompeuse, très gros) | Mineure | Signature du contenu, 5 Mo, 4 fichiers au plus ; pas de prévisualisation exécutant du contenu |

### 19.5 Cas de contournement à automatiser (qa-e2e)

| N° | Rôle / action | Résultat attendu |
|---|---|---|
| CT-ONB-01 | Futur collaborateur ouvre `/absences`, `/collaborateurs`, `/recrutement`, `/entretiens`, `/` (adresses saisies) | Refus neutre sur **toutes**, aucune donnée |
| CT-ONB-02 | Futur collaborateur appelle directement une action du socle (poser une absence) | Refus, rien enregistré, refus tracé |
| CT-ONB-03 | Futur collaborateur change l'identifiant du dossier dans la requête (dossier d'un autre) | Refus neutre, tracé |
| CT-ONB-04 | Manager ouvre « Mon arrivée » ou une adresse de justificatif | Refus neutre, tracé |
| CT-ONB-05 | Collaborateur actif lit le justificatif d'une autre personne | Refus neutre, tracé |
| CT-ONB-06 | Adresse temporaire rouverte après 60 s ou hors session | Refus |
| CT-ONB-07 | Dépôt de 6 Mo, de `.exe` renommé `.pdf`, d'un 5ᵉ fichier | Refus, rien enregistré |
| CT-ONB-08 | Transmission avec justificatif manquant (appel direct) | Refus |
| CT-ONB-09 | Remplacement d'un justificatif **après** transmission (appel direct) | Refus |
| CT-ONB-10 | Manager ou futur collaborateur clique « DPAE effectuée » (appel direct) | Refus, rien supprimé |
| CT-ONB-11 | « DPAE effectuée » par le RH puis ouverture de l'ancien justificatif | Fichier introuvable ; trace de suppression présente **sans** contenu |
| CT-ONB-12 | Double clic sur « DPAE effectuée » | Une seule trace, seconde demande refusée |
| CT-ONB-13 | Lien d'accès utilisé deux fois, après 7 jours, ou 5 codes faux | Refus ; lien invalidé |
| CT-ONB-14 | Le jour de l'arrivée, la personne se connecte | Accès normaux de collaborateur ; justificatifs toujours illisibles ; « Mon arrivée » n'est plus proposée |
| CT-ONB-15 | Le PDF d'onboarding (RG-REC-33) d'un dossier avec justificatifs | Aucun justificatif, aucun numéro |

### 19.6 Questions pour l'équipe (à consigner dans `docs/decisions.md`)

- **Q-RGPD-ONB-01 — Chiffrement et conservation côté plateforme** : le stockage est chiffré au repos par le fournisseur ; la suppression « réelle » dépend de lui (délai de purge de ses sauvegardes). **À citer comme limite** dans le rapport RGPD (L4). Recommandation : l'accepter et le documenter.
- **Q-RGPD-ONB-02 — Pièces fictives uniquement** : **confirmé par Elsa PAYAN le 04/12/2026** (D-265) : aucun vrai document, y compris pendant la soutenance ; bandeau permanent.
- **Q-RGPD-ONB-03 — Sous-traitance** : en production réelle, l'hébergeur de stockage est sous-traitant (RGPD art. 28) ; contrat et localisation UE à vérifier. Recommandation : le citer dans la section RGPD du rapport.

### 19.7 À transmettre

- **ux-ui** : bandeau « documents fictifs », message de refus neutre, libellés des 4 justificatifs, état de dépôt, message après DPAE (« vos pièces ont été supprimées »), motif de réouverture.
- **qa-e2e** : CT-ONB-01 à 15 (les écritures n'iront **jamais** sur la base de production, seulement avec `E2E_ECRITURE=1` sur une base de test).
- **Rapport L4 (section RGPD)** : base légale DPAE, suppression immédiate des pièces, limites (antivirus, sauvegardes du fournisseur, DPAE simulée).
