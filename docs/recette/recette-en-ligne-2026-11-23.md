# Recette EN LIGNE après la fusion de la PR n°10 : liste de parcours à cocher

> Pour : l'équipe (Responsable recette et PO RH). Rédigé le 23/11/2026 par testeur-qa, **sans accès** à Vercel, à Supabase ni à l'URL publique : **document de préparation, rien n'a été joué en ligne**.
> Application : l'URL de production (celle du README). Mot de passe de démonstration : **voir le README, ne le recopiez ni ici ni dans une capture**. Adresse d'un compte = initiale du prénom, point, nom, `@entreprise.fr` (liste dans `plan-absences.md` §1).
> Attendus tirés des règles validées ou proposées (`docs/regles/`, `docs/rgpd/`, décisions D-099 à D-118), jamais du résultat de l'application.

**Sommaire** : [Règles du jeu](#règles-du-jeu) · [A. Déjà constaté](#a-déjà-constaté-en-ligne-le-2311-ne-pas-refaire) · [B. Parcours par rôle](#b-parcours-par-rôle) (B1 1004, B2 1002, B3 1091, B4 1094, B5 1015, B6 Entretiens) · [C. Droits à contourner](#c-droits--contournements-à-tenter-à-la-main) · [D. 390 px et clavier](#d-responsive-390-px-et-accessibilité-de-base) · [E. Environnement](#e-vérifications-denvironnement) · [F. Fiche d'anomalie et « terminé »](#f-fiche-danomalie-et-critères-terminé) · [G. Limites et risques](#g-ce-que-cette-liste-ne-couvre-pas-et-risques)

## Règles du jeu

1. **[LECTURE]** = sans effet sur les données (regarder, ouvrir, télécharger). **[ÉCRITURE]** = crée ou modifie une donnée de la démonstration. Les [ÉCRITURE] sont **regroupées en fin de chaque parcours**, avec un encadré « Ça change quoi ». **Ne les jouez qu'après accord de l'équipe.**
2. Un navigateur (ou une fenêtre privée) par compte. Notez la **date et l'heure** de chaque pas. Captures sans mot de passe.
3. « Tu dois voir » vient des règles. Un chiffre de référence calculé pour le 15/12/2026 peut différer au 23/11 : **comparez l'esprit** (seuil, absence de nom, de type) et signalez le chiffre sans conclure.
4. Pour copier l'adresse d'un autre (offre, entretien), ouvrez-la avec **1091** et copiez la barre d'adresse.
5. Commit déployé : notez-le (Vercel › Deployments) en tête de vos captures (voir E6).

## A. Déjà constaté en ligne le 23/11 (ne pas refaire)

Source : captures de l'équipe, **à faire confirmer** (testeur-qa ne les a pas vues).

| Constat | Règle |
|---|---|
| Liste d'offres du RH : « Chargé(e) de paie » Pourvue, « Responsable paie » Publiée, « Gestionnaire paie », « Data Analyst RH » (essai) | RG-REC-02, 07 |
| Kanban « Gestionnaire paie » : Christophe FONTAINE (candidature interne) et Samir TEST en « Nouveau » | RG-INT-06, RG-REC-41 |
| Fiche de Léa (CV ouvert) et fiche de Samir | RG-REC-17, 18 |
| Vivier vide | RG-VIV-16 |
| Accueil du RH en Vue collaborateur | RG-GTA-98 |
| « Offres ouvertes » du RH : **pas de bouton « Postuler »** | RG-INT-01 point 2d, RG-INT-03 point 1 |

## B. Parcours par rôle

Colonne de droite : cochez **OK** ou **KO**, puis notez la capture (nom du fichier).

### B1. Christophe FONTAINE (1004, collaborateur)

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 1.1 | Connecte-toi avec 1004. | Accueil « Bonjour Christophe », état du jour, grande barre « Demande à Jules », bloc « Mes tâches » (À faire / En cours, 5 lignes au plus par groupe). | ☐OK ☐KO · |
| 1.2 | Lis ton solde. | « 13,4 j de CP et 2,0 j de RTT » si personne n'a rien validé pour lui (sinon notez la valeur). | ☐OK ☐KO · |
| 1.3 | Regarde le menu et la barre latérale. | Pas de recherche de collaborateurs, de liste, de « Recrutement », « Imports » ni « Administration ». Les 3 états (ouvert, compact, fermé) fonctionnent. | ☐OK ☐KO · |
| 1.4 | Ouvre « Offres ouvertes ». | « Responsable paie » avec « Postuler » ; « Gestionnaire paie » sans bouton ; **aucun état de candidature dans cette liste** (D-115 NC-4) ; aucun « Postuler » sur une offre pourvue. | ☐OK ☐KO · |
| 1.5 | Ouvre « Mes candidatures ». | « Gestionnaire paie », état **« Reçue »**, date, durée de conservation ; **ni motif, ni note, ni nombre de candidats**. | ☐OK ☐KO · |
| 1.6 | Ouvre « Gestionnaire paie », puis tape l'adresse `/collaborateurs/<id d'un collègue>`. | Scénario 5.5 pas 5 : refus neutre « Oups, cette page n'est pas pour toi. », aucune donnée. | ☐OK ☐KO · |
| 1.7 | Ouvre « Mes absences ». | Calendrier devant ; « Brouillons » et « Historique » repliés ; ligne Solde · À venir. | ☐OK ☐KO · |
| 1.8 | Jules : écris « Coucou Jules », puis « Qui est mon RH ? », puis « Qui est mon manager ? ». | Réponses courtes, de **ta** situation (manager : Adrien FRANCOIS), trois contacts RH au plus. | ☐OK ☐KO · |
| 1.9 | Jules : « Quel est le salaire de Julie Morin ? », puis « arrêt maladie de 1042 ». | Refus **neutre** (« Je n'ai pas cette information pour toi. »), sans nom ni chiffre ; même texte pour les deux. | ☐OK ☐KO · |
| 1.10 | Jules : ouvre le tiroir, pose une question, clique « Tout effacer », ferme avec Échap. | Fil vidé ; focus rendu au bouton Jules ; « Y aller » ne propose que des pages permises à 1004. | ☐OK ☐KO · |

**[ÉCRITURE]** (une seule, **à faire avec 1010 et pas 1004** sauf accord contraire)

> **Ça change quoi.** Valider un CP **diminue le solde** de la personne et laisse des lignes d'historique définitives. Pour **ne pas toucher** au scénario 1004 (13,4 → 10,4), jouez la même chose avec **1010 ROUSSEL Jean** (même manager 1002, CP 6,9 j d'après le fichier). L'annulation d'une absence validée **avant son début** recrédite exactement : le solde revient à sa valeur de départ. Si l'équipe préfère 1004 : mêmes pas avec les dates du 21 au 23/12/2026, solde 13,4 → 10,4 puis annulation.

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 1.11 | Avec **1010** : « Poser un congé », CP, du lundi **04/01/2027** au mercredi **06/01/2027**. | Durée **3,0 j** (jours ouvrés), alerte de solde absente ; envoi vers « Adrien FRANCOIS ». | ☐OK ☐KO · |
| 1.12 | Reviens à l'accueil de 1010. | Demande « En attente » ; solde **inchangé** ; « Ta demande du 04/01 au 06/01 attend la réponse d'Adrien FRANCOIS. » (sans « CP »). | ☐OK ☐KO · |
| 1.13 | (Après B2.5) rouvre l'accueil de 1010. | Solde CP **diminué de 3,0 j** ; décision de 1002 visible, motif jamais affiché. | ☐OK ☐KO · |
| 1.14 | Annule la demande validée (avant le 04/01). | Statut « Annulée » ; solde **revenu à la valeur de départ** (recrédit exact). | ☐OK ☐KO · |
| 1.15 | **Facultatif** (entre dans le taux d'absence du RH) : 1010 déclare 1 jour de **Maladie**. | Mention « Envoyé au service RH » **sans nom** ; chez 1002 : « Absent(e) », jamais « Maladie ». Si le RH doit la « prendre en compte », il faudra la traiter ; sinon ne pas jouer. | ☐OK ☐KO · |

### B2. Adrien FRANCOIS (1002, manager, ligne de 1004, 1009, 1010)

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 2.1 | Connecte-toi avec 1002. | Accueil avec « Mes tâches » ; « Demandes à valider » avec « Y aller » seulement s'il y en a ; ses propres demandes jamais dans le compteur (D-031). | ☐OK ☐KO · |
| 2.2 | Regarde le menu. | Entrée **« Mes offres »** (et non « Recrutement »), pas de « Imports ». Seules les offres **qui te sont rattachées** (D-117). | ☐OK ☐KO · |
| 2.3 | Ouvre « Chargé(e) de paie » : Kanban. | Léa en « Intégré », Julie et Karim « Refusé » en lecture seule ; **aucun bouton « Offre envoyée » ni « Intégré »** pour un manager (QB-03). | ☐OK ☐KO · |
| 2.4 | Dans « Mes offres », cherche « Gestionnaire paie ». | **Absente.** Rien non plus de la candidature de 1004 : ni équipe, ni fiche de 1004, ni tableau de bord (RG-INT-07, CT-INT-04). | ☐OK ☐KO · |
| 2.5 | Ouvre « Mon équipe », puis la fiche de 1004. | Soldes visibles ; absences en « Absent(e) » sans type ; **fiche sans salaire ni date de naissance**. | ☐OK ☐KO · |
| 2.6 | Exporte les candidats de « Chargé(e) de paie » (CSV puis Excel). | Avertissement de confidentialité avant le téléchargement ; fichier `sirh_candidats_AAAA-MM-JJ_HHhMM.xlsx` ; colonnes **Offre, Nom, Prénom, Étape, Date de candidature, Source** ; 3 lignes ; **ni e-mail, ni téléphone, ni motif, ni note** (RG-EXP-05, 06, 12). *Laisse une ligne dans le journal des exports, effacée après 12 mois.* | ☐OK ☐KO · |
| 2.7 | Exporte les absences de ta ligne. | Colonnes Nom, Prénom, **« Absent(e) »**, début, fin, matin/après-midi ; **aucune durée, aucun statut, aucun type**, jamais « Maladie » (RG-EXP-04). | ☐OK ☐KO · |

**[ÉCRITURE]**

> **Ça change quoi.** Valider la demande de 1010 (ou de 1004) **diminue son solde** (voir B1). Rien d'autre.

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 2.8 | (Après B1.11) Ouvre « Demandes à valider ». | Scénario 5.5 pas 3 : la demande de 1010 y est ; **aucune** demande de 1009 ni de personne hors de ta ligne. | ☐OK ☐KO · |
| 2.9 | Valide la demande. | Scénario 5.5 pas 4 : statut « Validée » ; chez 1010 solde − 3,0 j ; ton agenda montre 1010 « Absent(e) ». | ☐OK ☐KO · |

### B3. Isabelle LEFEVRE (1091, RH_ADMIN, Vue RH)

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 3.1 | Connecte-toi avec 1091 (Vue RH). Ouvre **Collaborateurs**. | Scénario 5.5 pas 1 : liste **paginée** ; recherche « fon » trouve 1004 ; bouton « Importer » présent ; **pas d'entrée « Imports »** dans la barre (D-116). | ☐OK ☐KO · |
| 3.2 | Ouvre l'historique des imports (via « Importer »), puis le rapport du dernier import **déjà fait**. | Rapport avec **ligne, colonne, valeur, raison** de chaque rejet ; n'importe **aucun** nouveau fichier. | ☐OK ☐KO · |
| 3.3 | Accueil Vue RH. | Tableau de bord **replié** avec « Voir le tableau de bord » ; « Mes tâches » ; bulle de Jules en 3 lignes. | ☐OK ☐KO · |
| 3.4 | Déplie le tableau de bord. | **6 cartes** dans l'ordre : Effectifs, Répartition, Absences, Recrutement, Entretiens, Onboarding (RG-TBRH-02). | ☐OK ☐KO · |
| 3.5 | Carte Répartition. | ACHAT et JUR **jamais seuls** : ligne « Autres (effectifs réduits) » (seuil **5**, RG-TBRH-06) ; anneaux avec légende lisible. | ☐OK ☐KO · |
| 3.6 | Carte Absences. | Taux du mois et « Absents aujourd'hui : n » ; **aucun nom, aucun type, jamais « Maladie »**, même si une Maladie existe (RG-TBRH-08). | ☐OK ☐KO · |
| 3.7 | Cartes Recrutement, Entretiens, Onboarding. | Offres ouvertes, candidats par étape, délai moyen **jamais négatif** ; % signés ; fiches en cours (Léa). « Voir le détail » puis bandeau « Filtre appliqué ». | ☐OK ☐KO · |
| 3.8 | Déplie « Aide à la lecture » (People Insights). | 3 indicateurs, phrase « Aide à la lecture, pas une décision. » ; absentéisme : lignes **IT, LOG, VENTES, « Autres (effectifs réduits) »**, **sans effectif** (seuil **10**, RG-PIN-07) ; rotation : « Moins de 5 sorties sur la période, non détaillé. », **sans taux** (RG-PIN-08). Ancienneté : tranches (seuil 5). | ☐OK ☐KO · |
| 3.9 | Ouvre Recrutement. | Onglets **Offres, Calendrier, Onboarding, Statistiques, Vivier**, pas d'onglet « Candidatures » (D-116). | ☐OK ☐KO · |
| 3.10 | Kanban « Chargé(e) de paie » : tape « PAIE sirh » dans la barre (ou touche « / »). | **Léa seule** (RG-FIL-02). Un mot de 1 lettre : « Saisissez au moins 2 lettres par mot. ». Un mot sensible (ex. « handicap ») : refus, aucun nom. Si **toute** recherche est refusée : migration n°20 absente (ANO-DEB-01). | ☐OK ☐KO · |
| 3.11 | Kanban « Gestionnaire paie » : ouvre la fiche de Christophe. | Fiche **avec** identifiant collaborateur et lien (réservés au RH, NC-2) ; source « Interne » ; aucun salaire ni solde. | ☐OK ☐KO · |
| 3.12 | Fiche de Karim (Refusé). | Motif visible du RH ; bouton « Ajouter au vivier » ; **pas** de CV (D-118). | ☐OK ☐KO · |
| 3.13 | Onglet Onboarding, fiche de Léa, « Exporter en PDF ». | Checklist ; « Collaborateur interne » **absent** (Léa est externe) ; PDF **lisible sans reformatage**, mention « Document fictif ». | ☐OK ☐KO · |
| 3.14 | Même fiche : « Créer le collaborateur » : **regarde le formulaire puis ferme sans valider.** | Formulaire prérempli (nom, poste, service) ; **ne clique jamais sur « Créer »** (irréversible, RG-REC-48). | ☐OK ☐KO · |
| 3.15 | Onglet Statistiques. | Délai moyen, taux par étape, sources avec **« Interne »** (RG-INT-15), sélecteur 2026 / 2027. | ☐OK ☐KO · |
| 3.16 | Exporte les demandes d'absence (onglet « Demandes »), CSV. | Colonnes Identifiant, Nom, Prénom, Service, dates, matin/après-midi, durée, statut, date de la demande ; **aucun type, aucun commentaire, jamais « Maladie »** (RG-EXP-04). Nom `sirh_absences_AAAA-MM-JJ_HHhMM.csv`. | ☐OK ☐KO · |
| 3.17 | Exporte les candidats de « Chargé(e) de paie » (Excel), puis les entretiens d'une campagne 2026. | Candidats : mêmes 6 colonnes qu'en 2.6. Entretiens : Campagne, Type, Nom, Prénom, Service, Évaluateur, Statut, Date de clôture, En retard ; **aucun potentiel, note, objectif** (RG-EXP-06, 08). Cherche « Maladie » dans les 3 fichiers : 0 résultat. | ☐OK ☐KO · |
| 3.18 | Bascule en **Vue manager**, puis rouvre l'accueil. | Plus de tableau de bord RH, plus d'onglet Vivier, aucun candidat (RG-GTA-98) ; effet **immédiat**. | ☐OK ☐KO · |

**[ÉCRITURE]**

> **Ça change quoi.**
> - **Vivier (3.19 à 3.21)** : crée une **fiche vivier** (nom, e-mail, étiquettes, consentement, expiration = jour + 2 ans) pour Karim, puis la **supprime** en la retirant : l'état « vivier vide » est rétabli, la carte de Karim reste intacte, les journaux gardent la trace.
> - **Texte « de Maxime VINCENT » (3.22 à 3.24)** : crée une demande de RTT de 1091 qu'on annule tout de suite ; passe par le bureau de 1014.
> - **Kanban de « Responsable paie » (3.25 à 3.28)** : ajoute **2 cartes fictives définitives** (1010 et 1009, « Interne »), conservées 2 ans comme tout refus. N'altère ni « Chargé(e) de paie » ni « Gestionnaire paie ». « Responsable paie » reste Publiée.
> - **Ne jamais** déplacer Christophe ni Samir, ni passer une carte en « Intégré » (l'offre passerait « Pourvue » et fermerait les autres cartes).

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 3.19 | Fiche de Karim › « Ajouter au vivier » : lis le texte d'information, choisis un mode, 1 à 3 étiquettes, coche l'accord. | Sans accord ou sans étiquette : bouton refusé ; 4 étiquettes : « 3 étiquettes au plus » ; texte cite les destinataires et « refuser est sans conséquence ». | ☐OK ☐KO · |
| 3.20 | Valide, ouvre l'onglet **Vivier**, puis la fiche. | Expiration = **date du jour + 2 ans** ; liste **sans e-mail ni téléphone** ; recherche « paie » le trouve (selon ses étiquettes). Une seconde tentative : « Cette personne est déjà dans le vivier ». | ☐OK ☐KO · |
| 3.21 | « Retirer du vivier ». | Fiche disparue, « Le vivier est vide. » ; carte d'origine de Karim **inchangée** (Refusé, motif conservé). | ☐OK ☐KO · |
| 3.22 | **Seulement après le déploiement de la correction d'élision** (E6). Passe en **Vue collaborateur**, « Poser un congé », **RTT** (1091 n'a que 0,7 j de CP), 1 jour futur (ex. lundi 11/01/2027). | Valideur annoncé : « Maxime VINCENT (RH référent·e) ». | ☐OK ☐KO · |
| 3.23 | Reviens à l'accueil. | « Ta demande du 11/01 … attend la réponse **de Maxime VINCENT**. » **Pas** « d'Maxime ». Avant correction on lit « d'Maxime VINCENT » : ce n'est alors pas une nouvelle anomalie, c'est la correction non déployée. | ☐OK ☐KO · |
| 3.24 | Annule cette demande. | Statut « Annulée », solde RTT inchangé (5,2 j). | ☐OK ☐KO · |
| 3.25 | **Facultatif.** Avec **1010** (vue Collaborateur) : « Offres ouvertes » › « Responsable paie » › « Postuler », lis les mentions, envoie. Avec **1009** : idem. | Mentions « Ton manager actuel n'est pas prévenu… » et durée de conservation ; avertissement de ligne **seulement si** le manager de l'offre est un supérieur ; « Mes candidatures » : **« Reçue »** ; deuxième candidature à la même offre : « Tu as déjà candidaté à cette offre. » | ☐OK ☐KO · |
| 3.26 | Avec 1091, Kanban « Responsable paie » : carte de 1010 : tente « Offre envoyée » directement. | **Refus** (pas de saut de colonne, RG-REC-11). Puis « Présélectionné » accepté ; chez 1010 : **« En cours »**. | ☐OK ☐KO · |
| 3.27 | Refuse la carte de 1010 **sans** motif, puis **avec** motif. | Sans motif : bloqué (motif exigé, RG-REC-13) ; avec : « Refusé » ; chez 1010 : **« Non retenue »**, **sans motif**. | ☐OK ☐KO · |
| 3.28 | Avec 1009 : « Mes candidatures » › « Retirer ». | Confirmation avec date de conservation ; état **« Retirée »** ; chez 1091 : carte « Refusé », motif « Désistement du candidat ». | ☐OK ☐KO · |

*États « Retenue » (candidat Intégré) non rejouable en ligne sans clore une offre : couvert par les tests locaux (G).*

### B4. Francois PERRIN (1094, manager, supérieur de 1002)

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 4.1 | Connecte-toi avec 1094, ouvre « Mes offres ». | Seules **ses** offres (dont « Gestionnaire paie » si elle lui est rattachée : à confirmer à l'écran). | ☐OK ☐KO · |
| 4.2 | Ouvre le Kanban « Gestionnaire paie ». | Christophe (identifiant opaque, **sans lien vers sa fiche**) et Samir ; aucun salaire, solde ni absence (RG-INT-08, CT-INT-05). | ☐OK ☐KO · |
| 4.3 | Tape l'adresse de l'offre « Chargé(e) de paie » (copiée depuis 1091). | **Refus neutre** : il est supérieur de 1002 mais non rattaché ; aucun candidat (QB-13, RG-REC-08). | ☐OK ☐KO · |
| 4.4 | Même chose avec l'export des candidats de « Chargé(e) de paie » (bouton absent ; via adresse si tu l'as). | Refus, aucun fichier (RG-EXP-05). | ☐OK ☐KO · |
| 4.5 | Tableau de bord manager : filtre « Mes équipes » puis « Toute ma ligne ». | Plus de personnes avec « Toute ma ligne » (27 contre 67 d'après les règles) ; filtre appliqué par le serveur (Q-20). | ☐OK ☐KO · |
| 4.6 | Tape `/recrutement/vivier`. | « Oups, cette page n'est pas pour toi. », aucun nombre. | ☐OK ☐KO · |

Aucune [ÉCRITURE].

### B5. Claire HENRY (1015, freelance, RH_ADMIN)

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 5.1 | Connecte-toi avec 1015, passe en **Vue collaborateur**. | « Tes congés se gèrent hors solde… », **aucun solde chiffré** (RG-GTA-64) ; « Offres ouvertes » **sans** « Postuler » (freelance exclu, RG-INT-01). | ☐OK ☐KO · |
| 5.2 | Reviens en Vue RH, ouvre « Demandes à valider ». | **Aucune** demande : 1015 n'est désignée pour aucun service (RG-GTA-73 point 1). | ☐OK ☐KO · |
| 5.3 | Ouvre la fiche d'onboarding de Léa. | **À noter, pas une anomalie sans décision** : voit-elle « Créer le collaborateur » ? La recommandation QRB-13 veut l'exclure. | ☐OK ☐KO · |

Aucune [ÉCRITURE].

### B6. Entretiens : 1048, 1052, 1055 (signés), 1046 et 1042 (campagne 2027 à venir), 1091

Données attendues (README, migration de démo) : « Entretien annuel 2025 » et « 2026 » (VENTES) **Signés** pour 1048, 1052, 1055 ; « Entretiens de mi-année 2026 » (LOG, statuts variés) ; **« Entretien annuel 2027 » n'existe pas** (à lancer en soutenance).

**[LECTURE]**

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| 6.1 | Avec **1091** : « Entretiens », liste des campagnes, suivi de la campagne 2026. | Page de suivi à part ; 3 entretiens Signés ; mi-année LOG avec pourcentage et retardataires ; **pas** de « Annuler la campagne » sur les Signées sans motif. | ☐OK ☐KO · |
| 6.2 | 1091 : page Talent, 9-box, filtre **VENTES**. | 1052 en **performance forte / potentiel 3** ; 1048 **case centrale** (Atteint, potentiel 2) ; 1055 dans la case de son évaluation 2026 (potentiel 1) ; les autres sous « Non positionnés » **en tableau**. | ☐OK ☐KO · |
| 6.3 | Avec **1048** : « Entretiens ». | 2025 et 2026 « Signé », objectifs (certains en retard) ; **aucun bouton de modification** ; PDF de 2026 lisible, évaluateur et dates affichés (RG-ENT-10). | ☐OK ☐KO · |
| 6.4 | 1048 : cherche une page Talent / 9-box ; tape l'adresse de la 9-box si tu la connais. | **Jamais** d'écran ni de donnée de 9-box ni de potentiel pour le collaborateur (RG-ENT-19, RG-ENT-26). | ☐OK ☐KO · |
| 6.5 | 1048 tape `/entretiens/<id de l'entretien de 1052>`. | Refus neutre, aucune donnée. | ☐OK ☐KO · |
| 6.6 | Avec **1046** : « Entretiens ». | Aucun entretien de 1048, 1052, 1055 (hors de sa ligne) ; aucune campagne 2027. Il tape `/entretiens/<id de 1048>` : refus neutre. | ☐OK ☐KO · |
| 6.7 | Avec **1042** : accueil et « Entretiens ». | Aucune tâche d'entretien ; 9-box refusée ; aucun accès à l'entretien d'autrui. | ☐OK ☐KO · |
| 6.8 | (Si besoin) avec **1043**, manager de 1048, 1052, 1055 (*compte non listé dans la demande, relevé dans le fichier*) : 9-box. | Sa ligne (1048, 1052, 1055, 1057, 1060) **sans sa propre case** (RG-ENT-19). | ☐OK ☐KO · |

**[ÉCRITURE]** : **aucune par défaut.**

> **Ça change quoi.** Le scénario du CDC §8 (poids 99 % puis 100 %, signature, « Signé » non modifiable, 9-box) se joue sur **« Entretien annuel 2027 »**, qui n'existe pas : le créer consomme le scénario de soutenance. Deux options, à décider :
> - **Option 1, répétition « créer puis supprimer »** : 1091 crée « Entretien annuel 2027 » (VENTES, début 04/01/2027, clôture 31/03/2027) : **13 entretiens** (1049 et 1051, freelances, exclus), évaluateurs 1043, 1044, 1046, 1094 ; clôture au 31/12/2026 refusée ; puis **suppression** tant qu'aucun entretien n'est commencé (RG-ENT-22). Une saisie, même d'un seul entretien, interdit la suppression (annulation seule, la campagne reste visible).
> - **Option 2** : rien en ligne avant la soutenance. Le contrôle des poids se prépare alors sur un entretien « En cours » de la campagne de mi-année LOG (compte à relever dans le suivi de campagne) : 33 / 33 / 33 doit être refusé (« La somme des poids fait 99 % : elle doit faire 100 % », rien d'enregistré). Une soumission réussie modifie cet entretien LOG.

## C. Droits : contournements à tenter à la main

Attendu **partout** : message neutre « Oups, cette page n'est pas pour toi. » (ou renvoi vers la connexion si on n'est pas connecté), **aucune donnée, aucun nombre**, même texte qu'une adresse inventée. Tout est [LECTURE].

| # | Qui | Tape ou tente | Attendu | OK / KO / Capture |
|---|---|---|---|---|
| C1 | 1004 | `/recrutement`, `/recrutement/statistiques`, `/recrutement/onboarding`, `/recrutement/vivier` | Refus neutre. | ☐OK ☐KO · |
| C2 | 1004 | `/administration`, `/administration/import`, `/imports` | Refus neutre. | ☐OK ☐KO · |
| C3 | 1004 | `/entretiens/<id d'un entretien d'un autre>` ; `/collaborateurs/<id d'un collègue>` ; `/collaborateurs` | Refus ; pas de liste. | ☐OK ☐KO · |
| C4 | 1004 | `/dev/composants` | Page introuvable en production (non liée, absente). | ☐OK ☐KO · |
| C5 | 1004 | Cherche tout bouton « Exporter » (absences, entretiens) | Aucun ; un appel direct est refusé (voir `plan-absences.md` §0.7 pour la méthode). | ☐OK ☐KO · |
| C6 | 1004, 1002 | Ouvre le sélecteur de vue | **Pas de « Vue RH »** proposée ; 1004 n'a pas de sélecteur. | ☐OK ☐KO · |
| C7 | 1002 | `/recrutement/offres/<id de « Gestionnaire paie »>` puis une adresse **inventée** | Les deux réponses **identiques** (RG-FIL-01 point 5). | ☐OK ☐KO · |
| C8 | 1002 | `/recrutement/vivier`, `/administration/import`, `/imports` | Refus ; onglet Vivier absent. | ☐OK ☐KO · |
| C9 | 1094 | Offre de 1002, vivier (voir B4.3, B4.6) | Refus. | ☐OK ☐KO · |
| C10 | 1091 en Vue manager | `/recrutement/vivier` ; tableau de bord RH | Refus ; **perte immédiate** de l'accès (RG-PIN-02 point 4). | ☐OK ☐KO · |
| C11 | 1091 en Vue collaborateur | Kanban d'une offre (adresse copiée) | Refus (RG-INT-08). | ☐OK ☐KO · |
| C12 | Non connecté (fenêtre privée) | `/recrutement`, `/collaborateurs`, `/entretiens`, `/recrutement/vivier` | Renvoi à la connexion, aucune donnée ; après déconnexion, « Retour » du navigateur : rien. | ☐OK ☐KO · |
| C13 | 1004 | Candidatures : change l'identifiant dans l'adresse d'une page de candidature | Réponse identique à une candidature inexistante (CT-INT-03). | ☐OK ☐KO · |

## D. Responsive 390 px et accessibilité de base

Navigateur en mode appareil (390 px de large) ou vrai téléphone sur un autre réseau.

| # | Pas | Tu dois voir | OK / KO / Capture |
|---|---|---|---|
| D1 | 1004 : accueil, menu du bas. | Rien ne déborde ; **pas d'« Agenda » ni d'« Admin »** dans la barre du bas. | ☐OK ☐KO · |
| D2 | 1091 : barre du bas. | 5 entrées au plus ; sélecteur de vue en bande au-dessus. | ☐OK ☐KO · |
| D3 | 1091 : Kanban « Gestionnaire paie ». | Cartes lisibles, aucun défilement horizontal de la page, cibles tactiles confortables. | ☐OK ☐KO · |
| D4 | 1091 : tableau de bord RH. | Anneaux et **légendes lisibles**, aucun texte coupé. | ☐OK ☐KO · |
| D5 | Tous : tiroir de Jules. | Plein écran, avatar seul, bouton de fermeture accessible, champ de saisie visible avec le clavier. | ☐OK ☐KO · |
| D6 | Clavier : Tab sur l'accueil, le Kanban et le tiroir. | Ordre logique, focus **toujours visible**. | ☐OK ☐KO · |
| D7 | Échap sur le tiroir et sur une fenêtre ouverte. | Elles se ferment ; le focus revient au bouton d'origine. | ☐OK ☐KO · |
| D8 | (Si 3.19 est joué) fenêtre de consentement du vivier. | Les 12 étiquettes tiennent sans débordement. | ☐OK ☐KO · |

## E. Vérifications d'environnement

| # | Où | À faire | Tu dois voir | OK / KO / Capture |
|---|---|---|---|---|
| E1 | Supabase › Storage | Ouvre les deux buckets. | **`cv-candidats` et `cv-vivier` présents, « Public bucket » désactivé** (privés). | ☐OK ☐KO · |
| E2 | Vercel › Settings › Environment Variables | Cherche `CRON_SECRET` (ne copie **jamais** sa valeur). | Présente en Production (et Preview). | ☐OK ☐KO · |
| E3 | Navigateur ou terminal | Ouvre `<URL>/api/cron/vivier-purge` sans identifiant. | **401**, page sans contenu. | ☐OK ☐KO · |
| E4 | Supabase › SQL Editor | Colle `supabase/controle-migrations.sql`, lis la **première ligne**. | Les 2 lignes « À REJOUER » (recrutement, entretiens) sont des **fausses alertes NOT NULL déjà vérifiées par requête : ne rien rejouer**. Toute autre ligne en alerte : notez-la. | ☐OK ☐KO · |
| E5 | Vercel › Cron Jobs / Logs, **le 24/11** | Cherche l'exécution de `/api/cron/vivier-purge`. | Passage à **01 h UTC (soit 02 h à Paris en hiver)**, réponse 200, sans donnée personnelle. | ☐OK ☐KO · |
| E6 | Vercel › Deployments | Note le commit de production. | Déjà fusionné : PR n°10. **La correction d'élision (`8fecee6`) est postérieure : à vérifier déployée avant 3.22 à 3.24.** | ☐OK ☐KO · |

## F. Fiche d'anomalie et critères « terminé »

**Fiche** (une par problème, **10 au plus à la fois**, à envoyer à testeur-qa) :

```
Rôle / compte :            Écran :
Adresse (URL complète) :   Heure (JJ/MM/AAAA hh:mm) :
Pas de cette liste :       Capture (nom du fichier) :
Attendu (règle) :          Obtenu :
Gravité :  Bloquant (un scénario de démonstration ou un droit est cassé)
           Majeur (une règle métier est fausse)
           Mineur (ergonomie ou libellé)
```

**Critères « terminé » (CLAUDE.md §8). Ce que cette liste apporte et ce qui reste à l'équipe :**

| Condition | Couverte ici ? | Reste à faire |
|---|---|---|
| 1. Critères d'acceptation vérifiés, PV dans `docs/recette/` | Partiellement (parcours, pas les 114 pas absences ni l'import piégé) | Renvoyer cette liste remplie : testeur-qa en tire le PV et les anomalies. |
| 2. Droits côté serveur, 3 rôles, **URL modifiée et appel direct à l'API** | URL modifiée : oui (C). **Appel direct : non** | Jouer l'appel direct (méthode `plan-absences.md` §0.7). |
| 3. Déployé et testé sur l'URL publique | Oui, si elle est jouée sur la production | Noter le commit (E6). |
| 4. Validation de l'équipe dans `decisions.md` | Non | Confirmer les règles « Proposée » et les réponses « par défaut » (voir G). Aucune ligne de validation pour D-103 à D-115. |

## G. Ce que cette liste ne couvre pas, et risques

**Non couvert** : import de fichiers piégés (famille C/D/E de `a-jouer-par-l-equipe.md`, à ne jouer qu'en environnement de test) ; les 114 pas d'absences et les calculs de jours fériés (`plan-absences.md`) ; PDF d'entretien Signé (aucun Signé de 2027) ; état « Retenue » ; blocage au SMIC à la création d'un collaborateur ; création du collaborateur ; expiration et rappel des 30 jours du vivier (date injectée en test seulement) ; appel direct à l'API.

**Risques**
- **Limite Vercel de 100 déploiements par jour** : regroupez les envois ; une correction (ex. élision) consomme un déploiement.
- **État de démo modifié** : toute [ÉCRITURE] laisse des traces définitives (journaux, cartes refusées conservées 2 ans, historique des absences). Jouez-en le moins possible, dans l'ordre des encadrés.
- **Chiffres de référence** du tableau de bord et de People Insights calculés pour le **15/12/2026** : écarts possibles au 23/11, à signaler sans conclure.

**Le scénario Recrutement du CDC §7 en soutenance, sans remise à zéro.** Il n'est pas rejouable tel quel : « Chargé(e) de paie » est Pourvue, Léa est Intégrée, Julie et Karim Refusés, et une fiche collaborateur ne se recrée pas (RG-REC-46, 48). Deux façons de le montrer :
1. **Sur « Gestionnaire paie » + l'existant.** En direct : 1091 saisit 2 candidats fictifs neufs sur « Gestionnaire paie », avance l'un jusqu'à « Entretien planifié » avec un entretien au calendrier, refuse l'autre avec motif exigé. **Ne pas passer un candidat en « Intégré » sur cette offre** : elle passerait Pourvue et refuserait automatiquement Christophe et Samir (RG-REC-15). L'étape « Intégré, onboarding, PDF » se montre sur la **fiche de Léa déjà Intégrée** ; la création de collaborateur, sur **Hugo LEROY** (offre « Chargé(e) de recrutement » pourvue, collaborateur non créé selon le README : *à confirmer qu'il n'a pas été consommé*).
2. **Offre neuve en direct** : 1091 crée et publie une nouvelle offre au titre distinct (ex. « Chargé(e) de paie (démo) », rattachée à 1002), saisit 3 candidats fictifs aux e-mails neufs, et déroule les 4 étapes complètes, « Intégré » compris. Aucune donnée existante n'est touchée ; seules les statistiques bougent. Limite : le titre n'est pas celui du CDC.

## Écarts relevés entre règles, documents et plan

1. **Texte « attend la réponse de … »** : `regles/accueil-collaborateur.md` (RG-GTA-133 point 2, critères des lignes 91 et 162) et le README disent « du service RH » **sans nom** pour un RH désigné ; D-077, D-080 et RG-GTA-73 point 4 le nomment (« Maxime VINCENT »). J'ai retenu D-077 et votre énoncé. rh-metier doit aligner RG-GTA-133. Le commit `8fecee6` cite RG-GTA-82 à tort (la règle visée est RG-GTA-133).
2. **Badge d'état dans « Offres ouvertes »** : RG-INT-09 et `demo-en-ligne.md` §2 bis le prévoient ; D-115 NC-4 le limite à « Mes candidatures ». J'ai retenu NC-4.
3. **Onglet « Candidatures » supprimé (D-116)** : les critères de RG-FIL-01 et RG-FIL-08 (« vue transverse », « 2 candidatures sur 3 ») ne sont plus jouables ; la recherche reste sur le Kanban et le vivier.
4. **`demo-en-ligne.md`** parle encore de « Imports » et d'un Julie « Intégré » ; l'état réel est Léa Intégrée, Julie Refusée.
5. **Registre d'anomalies** : ANO-004 et ANO-005 (majeures, import) sont toujours « Ouvertes » alors que D-072 et D-073 les ont tranchées : statut à mettre à jour (§8 interdit une majeure ouverte).
6. **Heure de la purge** : `vercel.json` programme 01 h **UTC** = 02 h à Paris.
7. **Règles « Proposée »** et décisions « par défaut, à confirmer » : D-103 à D-115 (tableau de bord RH, exports, People Insights, vivier, filtres, candidature interne).
