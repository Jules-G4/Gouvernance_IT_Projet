# Analyse rh-metier des demandes de recadrage du 19/11/2026 (points 6, 7, 8)

> **Auteur** : agent rh-metier — **Version** : 19/11/2026. **Statut** : **Proposée**. Rien n'est codé, rien n'est décidé : l'équipe arbitre (CLAUDE.md §7).
> **Source des demandes** : `docs/product-owner/demandes-recadrage-2026-11-19.md`.
> **Ce qui a été lu** : `decisions.md` (D-001 à D-078), `gta.md` (RG-GTA-50 à 87), `import-csv.md` (RG-GTA-30 à 35), `rectifications-d053.md` (RG-GTA-44 à 49, 88 à 113), `accueil-collaborateur.md` et `accueil-collaborateur-enrichi.md`, et dans le code `src/lib/libelles.ts`, `src/lib/absences/ecrans.ts`, `messages.ts`, `services.ts`, `src/components/coquille/navigation.ts`, `src/components/ui/TableauInteractif.tsx`, `src/app/(app)/export/actions.ts`, `FormulairePose.tsx`.
> **Limite honnête** : je n'ai pas lancé l'application. « Existe dans le code » signifie « le texte ou le composant est présent », pas « la recette l'a validé ». Les maquettes `absences.md`, `corrections-vues-export.md`, `recherche-collaborateurs.md`, la matrice des droits et `docs/rgpd/absences.md` n'ont été consultés que par recherche ciblée (QM-02, texte « risque d'être refusée »), pas relus en entier.

## Vue d'ensemble

| # | Point | Déjà couvert ? | Conflit avec une décision validée ? | Effort règle / test |
|---|---|---|---|---|
| 6a | Commentaire facultatif : pouvoir le refermer | **Non** (défaut constaté dans le code) | Non | S / S |
| 6b | Reformulation du message « risque d'être refusée » | **Non** (4 emplacements) | Non (texte validé à réécrire) | S / S |
| 6c | Valideur : « Prénom Nom + rôle » | **Partiellement** (prénom du manager seulement) | **Oui : QM-02 / D-051, QR-18 à 26** | M / M |
| 6d | « Envoyé à Marie Dupont (RH référente) » | **Partiellement** | **Oui : QM-02 / D-051** | M / M |
| 6e | Délégations dans « Gestion des absences » | **Non** (rubrique distincte dans Administration) | Pas de conflit de règle ; touche la navigation | S / S |
| 6f | RH : poser son congé depuis la vue collaborateur | **Partiellement** (RG-GTA-96 le laisse entendre) | **Non** (à écrire noir sur blanc) ; tension à lever | S / S |
| 7a | Recherche partielle sans numéro de ligne | **Oui** pour la liste (D-052 point 1, RG-GTA-101) | Risque de confusion avec D-055 | S / S |
| 7b | Avertissements corrigeables par les RH | **Oui** pour 5 avertissements (RG-GTA-88 à 94, 110 à 113) | **Oui si « tous » les avertissements** | S à L / M |
| 7c | Suppression du bloc « Dernier rapport » | **Oui** (D-052 point 2) | Non | S / S |
| 7d | Fusion historiques / rejets / incohérences | **Oui** (D-052 point 4, page à onglets) ; fusion plus poussée possible | Non (libellés de règles à aligner) | S / S |
| 8a | Recherche globale depuis l'accueil (RH, manager) | **Oui** (RG-GTA-100 à 103, D-056 à D-060) | Non | S / S |
| 8b | Export Excel **et CSV** de tous les grands tableaux | **Partiellement** (Excel, 6 tableaux) | **Oui : RG-GTA-104 (S-RX-06), D-067, D-026 QR-05** | M à L / L |
| 8c | Tableaux personnalisables | **Oui** (D-052 point 8, `TableauInteractif`) | Non | S / S |
| — | Bascule de vue (RG-GTA-95 à 99) | Spécifiée et codée (`SelecteurVue.tsx`) | Voir 6f, 8a, 8b | — |

---

# Point 6 — Module Absences

## 6a. Commentaire facultatif : on peut l'ouvrir mais pas le refermer

1. **Déjà corrigé ?** **Non.** Preuve : dans `FormulairePose.tsx`, le bouton « Ajouter un commentaire (facultatif) » fait passer l'état `commentaireOuvert` à vrai ; une fois ouvert, le code n'affiche que le champ et son compteur, **sans aucun bouton pour le refermer**. L'équipe a raison. Aucune règle ne le dit, car RG-GTA-70 ne traite que du contenu.
2. **Règle actuelle** : RG-GTA-70 — commentaire facultatif, 255 caractères, aide « N'indique aucune information médicale. », jamais dans les vues partagées.
3. **Évolution proposée** : ajouter un point 5 à RG-GTA-70.
   > **RG-GTA-70, point 5 (Proposée)** : le champ « Commentaire (facultatif) » est un volet que l'on peut **ouvrir et refermer** à volonté. Refermer un volet **vide** ne perd rien. Refermer un volet **rempli** ne supprime **pas** le texte : il est conservé et le volet se rouvre tel quel ; le texte est envoyé avec la demande même volet refermé. Un libellé indique qu'un commentaire est présent (« Commentaire ajouté »). Pour effacer un commentaire, on vide le champ.
   > *Pourquoi* : éviter qu'un texte saisi soit envoyé sans que la personne le voie (risque de donnée personnelle transmise par erreur).
   > **Critère** : **Étant donné** 1004 qui ouvre le volet, écrit « Voyage prévu » puis le referme, **quand** il le rouvre, **alors** « Voyage prévu » est toujours là ; **quand** il envoie un CP du 21/12/2026 au 23/12/2026 volet fermé, **alors** la demande contient le commentaire et le résumé affiche « Commentaire ajouté ». **Cas limite** : Maladie (aucun commentaire, RG-GTA-70 / QR-26) : le volet n'existe pas ; si l'on passe de CP à Maladie avec un commentaire écrit, le commentaire est **supprimé** (pas envoyé).
4. **Impacts** : le brouillon (RG-GTA-65) doit conserver le commentaire ; le changement de type vers Maladie doit vider le champ (à tester, point sensible RGPD).
5. **Conflit** : aucun.
6. **Vigilance RGPD (rgpd-securite)** : vérifier qu'un commentaire saisi puis « caché » ne part pas vers une Maladie, et que le changement de type le supprime.
7. **Effort** : règle S, test S.
8. **Arbitrage** : *Q-RC-01 — refermer un volet rempli : (A) conserve le texte [recommandé : rien n'est perdu, aucune surprise] ; (B) efface le texte après confirmation.*

## 6b. Message « La RH risque de refuser »

1. **Déjà corrigé ?** **Non.** Le texte exact « La RH risque de refuser » n'existe nulle part, mais **la même idée est écrite à 4 endroits** (recherche par « risque de refuser / d'être refusée ») :
   - `docs/regles/gta.md`, RG-GTA-69 point 3 et son critère : « …insuffisant pour cette demande (2 j). **Elle risque d'être refusée.** » ;
   - `src/lib/absences/messages.ts` ligne 63 (alerte de saisie, valeur M-ABS-11) : « …Elle risque d'être refusée. Tu peux réduire la période, choisir un autre type, ou l'envoyer quand même. » ;
   - `docs/regles/accueil-collaborateur-enrichi.md` point 4 (solde prévisionnel négatif) et `docs/maquettes/accueil-collaborateur.md` (M-ACC-07) : « Une demande **risque d'être refusée**. » ;
   - `docs/recette/plan-absences.md` (TC-ABS-D01) répète le texte attendu.
   `src/lib/libelles.ts` ne contient **pas** ce texte (il est dans `src/lib/absences/messages.ts`).
2. **Règle actuelle** : RG-GTA-69, alerte non bloquante ; blocage à la validation (RG-GTA-75 point 3). Aucune règle ne prédit un refus : c'est une **alerte factuelle** que le texte transforme en **pronostic sur la décision d'une personne**. L'équipe a raison sur le fond : le valideur garde sa liberté de décision, et le blocage est une règle de solde, pas une opinion.
3. **Évolution proposée** : remplacer la dernière phrase par un constat neutre sur le solde et une action possible. **Trois formulations** (même contenu de chiffres, valeurs de 1009 : CP 1,7 j, demande de 2 j) :
   - **F1 (constat + conséquence sur le solde)** : « Ton solde CP prévisionnel (1,7 j) est inférieur à la durée demandée (2 j). Il passerait à −0,3 j si la demande est validée. Tu peux ajuster la période ou l'envoyer telle quelle. »
   - **F2 (factuel, courte)** : « Ta demande (2 j) dépasse ton solde CP prévisionnel (1,7 j). Elle sera examinée avec ce solde. Tu peux réduire la période ou choisir un autre type. »
   - **F3 (orientée action)** : « Ton solde CP prévisionnel est de 1,7 j pour une demande de 2 j. Pour que ta demande puisse être validée, réduis la période ou choisis un autre type d'absence. Tu peux aussi l'envoyer telle quelle. »
   **Ma recommandation : F1** : elle dit uniquement ce qui est vrai (le calcul), n'anticipe aucune décision, et explique le « −0,3 j » déjà montré à l'écran. F3 est correcte mais insiste sur un « pour que ta demande puisse être validée » qui reste un peu un pronostic. Attention : **F2 contient « sera examinée avec ce solde »**, à éviter si l'on veut rester strictement neutre.
   Version « bannière d'accueil » (M-ACC-07) : « Attention : si tout est validé, ton solde sera négatif (−0,3 j). »  (supprimer simplement la 2e phrase).
   Côté valideur (RG-GTA-69 point 4) : même texte à la 3e personne : « Solde CP prévisionnel de 1,7 j pour 2 j demandés. »
   > **Texte de règle modifié (RG-GTA-69, point 3)** : « …alerte non bloquante, **formulée sans prédire la décision du valideur** : elle donne le solde prévisionnel, la durée demandée et le solde qui en résulterait. Les mots « risque », « refusée » et « refus » n'y figurent pas. L'envoi reste possible. »
   > **Critère** : **Étant donné** 1009 (CP 1,7 j), **quand** elle saisit un CP du lundi 04/01/2027 au mardi 05/01/2027, **alors** l'alerte contient « 1,7 j », « 2 j » et « −0,3 j » **et** ne contient ni « risque » ni « refus » ; elle peut quand même envoyer.
4. **Impacts** : RG-GTA-69 (point 3 et critère 1), `accueil-collaborateur-enrichi.md` point 4, maquettes M-ABS-11 et M-ACC-07, plan de recette TC-ABS-D01, constante dans `messages.ts` (travail du développeur après validation). Un bloc de messages au tutoiement avait été validé en lot (D-042 QJ-01) : le **motif de refus « Solde insuffisant »** (RG-GTA-76) et le message de refus à la validation (RG-GTA-75 point 3 : « Solde insuffisant… ») restent, car ce sont des messages **au valideur** décrivant une règle.
5. **Conflit** : aucun avec une décision de fond ; il faut juste que l'équipe valide le nouveau texte (les anciens textes étaient dans des règles et maquettes validées par D-051 et D-078).
6. **Vigilance RGPD** : aucune (pas de donnée nouvelle).
7. **Effort** : règle S, test S (4 chaînes à changer, 1 critère).
8. **Arbitrage** : *Q-RM-01 — formulation : (A) F1 [recommandé] ; (B) F2 ; (C) F3.*

## 6c. Valideur affiché en « Prénom Nom + rôle »

1. **Déjà corrigé ?** **Partiellement.**
   - Pour un **manager** : le nom est déjà affiché. Preuves : `services.ts` ligne 375 « chez Adrien FRANCOIS » (en attente) ; `ecrans.ts` ligne 155 « Envoyer à ${prénom} » ; ligne 293 « attend la réponse d'Adrien ». Mais c'est le **prénom** seul dans les boutons et les rappels, et **aucun rôle** n'est affiché.
   - Pour une personne **RH** (désigné, délégataire, repli) : le code affiche **« le service RH » sans nom**. Preuves : `services.ts` ligne 165 (« prénom du manager, sinon « le service RH » sans nommer la personne (QM-02) »), lignes 1139 à 1181 (« Décision du service RH … jamais le nom de la personne (QM-02) »), `ecrans.ts` lignes 95, 100, 155, 167, 175, 293 à 296.
2. **Règle actuelle** : RG-GTA-72 (calcul du valideur, sans dire comment l'afficher) ; `accueil-collaborateur.md` point 2 : « un manager : son prénom NOM ; le RH désigné, son délégataire ou le repli RH : **« le service RH », sans nom** (QM-02) ». **Décision D-051** : « QM-02 (afficher « le service RH » sans nommer la personne) ».
3. **Évolution proposée** : définir le **libellé de personne** une fois pour toutes (nouvelle règle **RG-GTA-160**, numéro libre après RG-GTA-159) :
   > **RG-GTA-160 — Libellé d'une personne qui doit valider ou qui a décidé (Proposée)** : partout où l'application nomme le valideur ou le décideur d'une demande (carte, détail, rappel, message de confirmation, historique), elle écrit **Prénom NOM + intitulé de rôle**.
   > - **Intitulé de rôle** : on affiche l'**intitulé de poste** de la fiche (colonne `poste`, déjà corrigé à l'import, D-034), par ex. « Directeur ou directrice général(e) », **et non** le profil technique (MANAGER, RH_ADMIN) qui n'est pas un titre que l'équipe veut lire. Le `poste` est une donnée **déjà visible** de toute personne qui voit la fiche (RG-GTA-47). Si le poste est vide : on affiche seulement « Prénom NOM ».
   > - **Exemple du fichier** : « Adrien FRANCOIS, Directeur ou directrice commercial(e) » pour une demande de 1004 ou d'un commercial dont il est valideur ; pour le RH désigné du service RH : « Isabelle LEFEVRE, [poste de 1091 dans le CSV] ».
   > - **Important** : les exemples « Marie Dupont, Responsable RH » et « Thomas Martin, Manager Commercial » de la demande sont **fictifs** ; dans le fichier de démo les valideurs réels sont ceux de RG-GTA-72 et RG-GTA-73 (1002, 1094, 1014, 1091, 1093, 1095, 1096…).
   > - Le **format abrégé** (boutons : « Envoyer à Adrien ») peut rester court si l'équipe le veut : voir question.
   > **Critère** : **Étant donné** 1004 qui envoie un CP, **quand** la demande est En attente, **alors** la carte indique « Chez Adrien FRANCOIS (poste de 1002) » ; **étant donné** 1001 (valideur 1094), **alors** « Chez Francois FRANCOIS… » n'est **pas** affiché : on lit le nom et le poste **de 1094**. *(à compléter avec les vrais postes du CSV au moment de la rédaction finale.)*
   **Traitement de la Maladie** : voir le conflit ci-dessous ; **la RH n'est pas nommée pour une Maladie dans ma recommandation**.
4. **Impacts** : RG-GTA-72 (ajout d'un renvoi), RG-GTA-80 (délégation : « par délégation de [Prénom NOM] » existe déjà, `ecrans.ts` ligne 204), `accueil-collaborateur.md` (rappels A-06 §7.1), `accueil-collaborateur-enrichi.md`, maquette `absences.md` (M-ABS), `messages.ts`, `ecrans.ts`, `services.ts` (une dizaine d'endroits « service RH »), tests de recette sur les libellés.
5. **CONFLIT AVEC UNE DÉCISION VALIDÉE** — à signaler explicitement :
   **« Prénom Nom du RH » contre QM-02 / D-051 pour une Maladie.**
   - D-051 retient QM-02 : « afficher **le service RH** sans nommer la personne ». Origine : la maquette recommandait le nom, **mais D-051 a retenu le contraire** (confidentialité) ; la phrase du collaborateur « Il sera pris en compte par le service RH. Ton manager verra seulement « Absent(e) » » en découle.
   - Raison de fond : une demande **Maladie** est une donnée de **santé** (art. 9 RGPD). Nommer le RH désigné **dans l'écran du collaborateur** n'expose pas le type à un tiers, mais (a) l'écran peut être vu par-dessus l'épaule ou capturé, (b) le message à un **manager** (« Absent(e) ») ne doit jamais citer qui l'a traitée (cela révélerait qu'un RH — et non le manager — a pris en compte, donc une Maladie : risque de **déduction**, déjà identifié R-ABS-05 et QR-18 à 26), (c) le critère de test « aucun Jules sur un écran Maladie » et le principe « type jamais déduit » (D-076, D-077).
   - **Mon analyse** : le nom d'un RH désigné **vu par le collaborateur concerné lui-même** est peu sensible (c'est sa propre demande). Le **vrai risque** est dans les **vues partagées** et les **historiques vus d'un manager**. Une règle fine est donc possible : nommer pour le demandeur, **jamais** dans une vue partagée.
   Autre point de conflit : **le même conflit existe pour les non-Maladie traités par le RH désigné ou délégué** (ex. 1094 → 1014) : D-051 / QM-02 impose aussi « le service RH ». L'équipe devra dire si sa demande lève **tout** QM-02 ou seulement hors Maladie.
6. **Vigilance RGPD (rgpd-securite, avant maquette)** : (i) afficher nom + poste d'un valideur pour une demande Maladie ; (ii) un **manager** ne doit jamais voir qui a pris en compte une absence Maladie d'un subordonné (historique « Mes décisions », RG-GTA-86, RG-GTA-85) ; (iii) le rôle « poste » d'un RH est-il une donnée à minimiser dans les rappels et stories (D-042 : nombres seulement, QTR-02) ; (iv) délégataire : afficher le nom du délégataire expose-t-il l'absence du désigné ?
7. **Effort** : règle M (une règle d'affichage + cas Maladie), test M (3 rôles × types × vues partagées).
8. **Arbitrage** — *Q-RV-01 — nom du valideur RH :*
   - **A.** Nom + poste pour **tous les types sauf Maladie** ; pour la Maladie : « le service RH » (conserve QM-02 pour la santé) **[recommandé : répond à la demande de l'équipe sans rouvrir la question santé]** ;
   - **B.** Nom + poste **partout, Maladie comprise, mais seulement dans l'écran du demandeur** (jamais dans une vue partagée ni un historique de manager) — lève partiellement QM-02/D-051, **décision à valider par rgpd-securite** ;
   - **C.** Statu quo : « le service RH » partout, seul le manager est nommé.
   *Q-RV-02 — « rôle » affiché : (A) le poste de la fiche [recommandé] ; (B) un libellé fixe par profil (« Manager », « Responsable RH ») ; (C) rien.*

## 6d. « Envoyé à la RH » → « envoyé à Marie Dupont (RH référente) »

1. **Déjà corrigé ?** **Partiellement.** Le texte « Envoyer au service RH » / « C'est envoyé au service RH ! » existe (`ecrans.ts` lignes 155 et 175) et n'affiche aucun nom. Le mot **« RH référente »** n'existe nulle part dans le code ni dans les règles ; la table RG-GTA-73 parle de « RH_ADMIN désigné pour le service ».
2. **Règle actuelle** : RG-GTA-73 (table fixe code service → désigné : DIR→1014, IT et MKT→1093, RH, COMPTA, JUR, LOG→1091, VENTES et ACHAT→1095) ; D-051 (QM-02).
3. **Évolution proposée** : intégrer au libellé RG-GTA-160 : « Envoyé à **Isabelle LEFEVRE (RH référente)** » où la personne est **réellement affectée** par RG-GTA-72 / 73 / 80 (désigné, ou délégataire pendant une délégation, ou repli). Vocabulaire : on adopte « **RH référente** / **RH référent** » comme intitulé de rôle **du circuit** (distinct du poste), accordé selon la personne ; la « délégation » s'écrit « Prénom NOM (RH référente, par délégation de Prénom NOM) ».
   Cas limites : (a) pendant une délégation de 1091 à 1093 : la demande peut être traitée par les deux ; l'écran affiche le **désigné** (« Isabelle LEFEVRE (RH référente) ») et, en détail, « ou Sebastien DURAND par délégation jusqu'au 03/01/2027 » ; (b) repli QA-12 (aucun désigné actif) : « envoyé au service RH » (aucune personne n'est **affectée**) ; (c) aucun valideur trouvable (QM-01) : message inchangé (« Elle n'a pas été envoyée »).
   > **Critère** : **Étant donné** 1094 (sans manager, service DIR), **quand** il envoie un CP, **alors** l'écran dit « C'est envoyé à Maxime VINCENT (RH référent) ! » (1014 est le désigné DIR, RG-GTA-73).
4. **Impacts** : mêmes que 6c ; plus le message d'import RG-GTA-23 (INC-RH-13) qui cite déjà « Maxime VINCENT, 1014 » — **cohérent**.
5. **Conflit** : **QM-02 / D-051** (même analyse qu'en 6c). Pour les **non-Maladie**, la demande est facile à satisfaire : le nom du désigné figure déjà dans RG-GTA-73 point 4.
6. **Vigilance RGPD** : un collaborateur apprend quel RH instruit sa demande — pas de problème pour les congés ; pour la Maladie, voir 6c. Vérifier aussi que « RH référente » n'est jamais montré à un manager sur une Maladie.
7. **Effort** : M (inclus avec 6c), test M.
8. **Arbitrage** : **couvert par Q-RV-01** (même réponse).

## 6e. Délégations déplacées dans « Gestion des absences »

1. **Déjà corrigé ?** **Non.** Preuve : `navigation.ts` ligne 43 : la rubrique « Délégation (absences) » est un lien `/administration/delegation` dans le **groupe Administration**, réservé aux RH_ADMIN désignés (`extras.delegation`). Il n'existe **pas** de « Gestion des absences » dans la navigation actuelle : l'entrée s'appelle « Absences » (`/absences`, libellé `NAVIGATION.absences`) ; la demande suppose un écran à 4 volets « Poser un congé / Mes demandes / Solde / Délégations ».
2. **Règle actuelle** : RG-GTA-80 — la délégation est créée **par le RH_ADMIN désigné pour lui-même** (point 1). Aucune règle ne fixe l'emplacement à l'écran (c'est de la maquette A-13).
3. **Évolution proposée** : **aucune modification de règle métier**, à une précision près (nouveau point 8 de RG-GTA-80) :
   > « La création et la révocation de la délégation sont accessibles depuis l'espace **Absences** de la personne (volet « Délégation »), **uniquement si elle est RH_ADMIN désignée** (RG-GTA-73) **et en vue RH**. Pour toute autre personne, le volet n'existe pas et l'adresse directe est refusée. »
   Attention au mot « vue » : la délégation couvre les demandes **dont le désigné est valideur**, qui sont dans la **vue RH** (RG-GTA-96). Si le volet est dans l'espace « Absences » commun à toutes les vues, il doit être **masqué en vue collaborateur** (RG-GTA-98 : la vue plafonne les droits).
4. **Impacts** : RG-GTA-80, RG-GTA-98 (cas limite), maquette A-13 et navigation (travail ux-ui) ; critère de test CT-ABS-28 (le délégant n'est jamais lu dans la saisie) **inchangé**. Un RH_ADMIN non désigné (1015) n'y voit pas le volet.
5. **Conflit** : aucun avec une décision. **Point de vigilance** : le **tableau « contenu »** de la demande (Poser un congé, Mes demandes, Solde, Délégations) mélange des éléments de la **vue collaborateur** (poser, mes demandes, solde) et un élément de la **vue RH** (délégation). Si l'équipe veut un seul écran, il faut décider comment la vue active le restreint (voir 6f).
6. **Vigilance RGPD** : la délégation donne accès aux demandes (dont Maladie) du désigné : l'emplacement ne doit pas la rendre visible ou activable par un non-désigné.
7. **Effort** : règle S, test S (la règle ne change pas).
8. **Arbitrage** : *Q-RD-01 — volet « Délégation » : (A) dans l'espace Absences, visible seulement du RH désigné en vue RH [recommandé] ; (B) dans l'espace Absences, visible du RH désigné quelle que soit la vue ; (C) laisser dans Administration.*

## 6f. Un RH pose son congé depuis la vue collaborateur, pas depuis la vue RH

1. **Déjà corrigé ?** **Partiellement.**
   - RG-GTA-96, ligne « Absences », attribue « **ses** demandes, **ses** soldes, **poser un congé** » à la **vue collaborateur** et « consultation selon RG-GTA-84 et 85 » à la **vue RH** ; point 1 : en vue collaborateur, un RH_ADMIN voit « exactement ce que verrait un COLLABORATEUR ».
   - RG-GTA-97 point 5 / `FormulairePose.tsx` ligne 41 : le formulaire sait déjà gérer un **changement de vue** (confirmation si saisies non enregistrées).
   - **Mais aucune règle n'interdit explicitement** à un RH_ADMIN en vue RH d'ouvrir « Poser un congé » ; et `navigation.ts` montre l'entrée « Absences » (`/absences`) à tous les rôles sans condition de vue. Je ne peux pas affirmer, sans exécuter l'application, ce que fait la vue RH quand on ouvre `/absences/nouvelle` : **à tester par testeur-qa**.
2. **Règle actuelle** : RG-GTA-96 (tableau), RG-GTA-98 point 3 (en vue collaborateur le serveur refuse l'accès aux autres personnes, aux validations…), RG-GTA-74 (auto-validation interdite).
3. **Évolution proposée** : ajouter un point 6 à RG-GTA-98 :
   > « **Poser, modifier ou annuler SA propre absence** n'est possible qu'en **vue collaborateur**. En vue RH ou manager, le bouton « Poser un congé » est absent et le serveur refuse l'appel direct avec « Pour poser ton congé, passe en vue collaborateur. » Un lien « Passer en vue collaborateur » est proposé au même endroit. Les **décisions** sur les demandes des autres (valider, refuser, annuler au titre de RG-GTA-78) restent en vue RH ou manager. »
   > **Critère** : **Étant donné** 1091 en « Vue RH », **quand** elle appelle directement la création d'une absence pour elle-même, **alors** le serveur la refuse et rien n'est enregistré ; **quand** elle passe en « Vue collaborateur » et pose un CP du lundi 21/12/2026 au mercredi 23/12/2026, **alors** la demande est créée et envoyée à **1014** (valideur de 1091, RG-GTA-73).
   > **Même règle pour un MANAGER** en vue manager (1002) : cohérent avec RG-GTA-96 (la demande de 1002 va à 1094).
4. **Impacts** : RG-GTA-96 (ligne « Absences »), RG-GTA-98, RG-GTA-65 (brouillon : conservé au changement de vue), `accueil-collaborateur*.md` (raccourci « Poser un congé » à ne montrer qu'en vue collaborateur ; il l'est déjà, D-075 : « en Vue collaborateur ils ne voient que leurs propres données »).
5. **CONFLITS potentiels** à signaler :
   - **RG-GTA-95 à 99 / D-059** (« la vue plafonne les droits », décision confirmée en D-070 ANO-A-04) : la demande **va dans le même sens** (elle restreint davantage), **pas de conflit de principe**.
   - **Tension à lever** : « un RH_ADMIN en vue RH qui ne peut pas poser ses propres congés » — un RH_ADMIN qui est **désigné** (1091) et qui reçoit des alertes en vue RH **doit-il quitter la vue RH** pour poser une absence, avec un risque de perdre la saisie d'un autre écran ? RG-GTA-97 point 5 couvre déjà la confirmation. Pas de conflit avec une décision validée, mais **effet d'usage** à connaître.
   - **D-075** (« raccourcis : Poser un congé… »; en vue collaborateur ils ne voient que leurs propres données) : **cohérent**.
   - **Délégation (6e)** : si le volet « Délégation » est dans le même espace que « Poser un congé », il faut deux vues dans un seul écran : voir Q-RD-01.
6. **Vigilance RGPD** : un contrôle côté serveur est impératif (appel direct) ; pas de donnée nouvelle.
7. **Effort** : règle S, test S (3 cas : RH vue RH, RH vue manager, manager vue manager).
8. **Arbitrage** : *Q-RP-01 — (A) bouton absent en vues RH/manager + refus serveur + lien de bascule [recommandé] ; (B) bouton présent qui **bascule automatiquement** en vue collaborateur (un geste de moins) ; (C) statu quo.*

---

# Point 7 — Import collaborateurs

## 7a. Barre de recherche : identifiant, nom, prénom, poste, e-mail ; sans numéro de ligne ; partielle

1. **Déjà corrigé ?** **Oui pour les listes.** Preuve : **D-052 point 1** (« recherche des listes par nom, prénom, poste, e-mail et identifiant, sur le début des mots (« 1 » trouve tout ce qui commence par 1), la recherche par numéro de ligne est retirée ») ; **RG-GTA-101** (mode « début de mot », « 1 » → identifiants commençant par 1, « mar » → Martin, Martinez par le même mécanisme) ; composant `TableauInteractif.tsx` (filtre « début de mot, sans casse ni accents ») ; `BarreRecherche.tsx` dans `src/app/(app)/collaborateurs/`.
   **Cas particulier de l'écran d'import** : D-055 précise que **le rapport d'import et l'historique des rejets cherchent sur l'identifiant seulement** (pas de nom, prénom, poste, e-mail, car ces écrans ne montrent aucune donnée personnelle, D-026). **Seule la liste des incohérences** affiche et cherche sur ces champs (RH_ADMIN).
2. **Règle actuelle** : RG-GTA-101 (recherche), D-055 (périmètre limité aux écrans d'import).
3. **Évolution proposée** : **aucune**, mais **clarifier l'ambiguïté** : la demande du 19/11 est classée sous « Import collaborateurs », or la recherche par nom, prénom, poste et e-mail **existe déjà** sur la liste des collaborateurs. Deux lectures :
   - (i) l'équipe parle de la **recherche de l'écran d'import / du suivi** : alors elle contredit D-055 pour les écrans de rapport et de rejets (voir conflit) ;
   - (ii) l'équipe a constaté une recherche **insuffisante** sur l'écran qu'elle regarde : à vérifier en recette (une recherche « mar » doit renvoyer Martin et Martinez ; « 1 » doit renvoyer tous les identifiants commençant par 1).
   > **Critère de test à ajouter si l'équipe confirme (ii)** : **Étant donné** 1091 en vue RH, **quand** elle saisit « mar » dans la liste, **alors** les collaborateurs dont un mot commence par « mar » apparaissent ; **quand** elle saisit « 1 », **alors** tous les identifiants commençant par 1 ; **et** aucun filtre « Numéro de ligne » n'existe sur la liste.
4. **Impacts** : aucun si (ii). Si (i) : RG-GTA-33 et D-055 à amender.
5. **CONFLIT possible** : **D-055 et D-026 (minimisation)** si la recherche par nom, prénom, poste, e-mail est étendue au **rapport d'import** et à l'**historique des rejets**. Le rapport de rejets ne montre volontairement que l'identifiant. Étendre la recherche par nom obligerait à stocker ou croiser le nom dans ces écrans.
6. **Vigilance RGPD** : l'e-mail reste cherchable et visible **par le RH_ADMIN seulement** (D-060, QF-01) ; vérifier que la recherche sur un écran d'import ne le révèle pas à un autre rôle (l'écran est RH_ADMIN seul).
7. **Effort** : règle S (aucune règle nouvelle), test S.
8. **Arbitrage** : *Q-RR-01 — sur les écrans « Suivi des imports » : (A) recherche limitée à l'identifiant (D-055 maintenu) **[recommandé]** ; (B) étendre au nom et prénom dans l'onglet Incohérences seulement (c'est déjà le cas) ; (C) étendre à tous les onglets, au prix d'écrire le nom dans l'historique.*

## 7b. Avertissements du rapport d'import corrigeables par les RH

1. **Déjà spécifié ?** **Oui, partiellement.** Et **déjà codé** dans une large mesure : `src/app/(app)/administration/import/rapports/[id]/corriger/[anomalieId]/FormulaireCorrection.tsx` existe ; `libelles.ts` ligne 825 (M-COR-29) ; `AnomaliesClient.tsx` contient le circuit « Corriger ». **Ce que le recadrage appelle « lecture seule » correspond donc probablement aux avertissements de type « Information »**, pas corrigeables **par règle** (RG-GTA-88 point 2). C'est un **malentendu probable** à lever avant tout codage.
   Preuves : **RG-GTA-88 à 94** (corriger un avertissement), **RG-GTA-110 à 113** (confirmer sans modifier, rapport de plus de 6 mois, fiche modifiée depuis, motif), D-053 (a), D-054, **D-059** (règles validées), D-062 (maquette C-31 à C-44 validée), D-063.
2. **Règle actuelle** (rappel) : 5 avertissements corrigeables seulement (âge à l'embauche < 16 ans, CDD/Stage sans fin, CDI/Alternance/Freelance avec fin, manager = soi-même, boucle) ; tous les autres sont de l'**information** (manager inactif, aucun manager, soldes d'un freelance ignorés, solde négatif…) sans action ; le rapport **n'est jamais réécrit** (RG-GTA-92) ; au réimport « le fichier l'emporte » (RG-GTA-93).
3. **Évolution proposée** : **ne rien faire** sur le principe. Deux améliorations possibles, **à arbitrer**, à ne pas confondre :
   - **Option 1 — Rendre l'information lisible** (pas de nouvelle règle de fond) : pour chaque avertissement « Information », afficher **pourquoi il n'y a rien à corriger** et **où agir** (« Manager inactif : à régler en changeant le manager du collaborateur, hors de cet écran »). Texte à ajouter à RG-GTA-88 point 2 :
     > « Chaque ligne « Information » affiche la raison pour laquelle elle n'est pas corrigeable ici et, quand il existe, le chemin pour agir (corriger le fichier source, réimporter, ou demander à un autre RH_ADMIN). »
   - **Option 2 — Élargir la liste corrigeable** : ajouter, par exemple, la **correction de l'`id_manager` pour « Manager inactif »** (RG-GTA-24) qui concerne **12 personnes** (1001, 1003, 1005, 1069, 1071, 1072, 1074, 1031, 1034, 1036, 1088, 1090) remontées à 1094. Mais cela **change l'organisation**, alors que D-024 a décidé la **remontée automatique** sans modifier `id_manager`, et la liste de RG-GTA-89 point 3 limite aux managers actifs de profil MANAGER ou RH_ADMIN. **Non recommandé** : cela réécrirait une décision (D-024) et ouvrirait la correction de **soldes** (RG-GTA-88 interdit toute correction de solde : D-015).
4. **Impacts** : Option 1 : RG-GTA-88 point 2, maquette C-31 à C-44 ; Option 2 : RG-GTA-88, 89, 90, 24, 72, 81 + tests de remontée de valideur.
5. **CONFLIT** : **si l'équipe veut « tous les avertissements corrigeables », elle contredit RG-GTA-88 point 2 (liste fermée de 5) et RG-GTA-89 point 4 (type de contrat jamais modifiable), validés par D-059.** Elle contredirait aussi D-015 (soldes jamais écrasés) pour l'avertissement « solde négatif » (D-017). Un **solde** n'est pas une erreur de saisie du fichier : c'est une valeur de gestion (absences validées, D-051).
6. **Vigilance RGPD** : toute extension de champs modifiables est une modification de **donnée personnelle** tracée (RG-GTA-91) ; vérifier que date de naissance et salaire restent masqués (D-038) ; contrôle serveur et motif obligatoire pour `id_manager` (RG-GTA-113) à reconduire.
7. **Effort** : Option 1 : règle S, test S ; Option 2 : règle L, test M à L.
8. **Arbitrage** : *Q-RA-01 — (A) maintenir les 5 corrigeables et rendre les « Information » explicites (Option 1) **[recommandé]** ; (B) ajouter « Manager inactif » aux corrigeables (Option 2) ; (C) statu quo.* **Et** *Q-RA-02 — l'équipe peut-elle préciser quel avertissement elle voulait corriger (donner un exemple de ligne vue en lecture seule) ?*

## 7c. Bloc « Dernier rapport » supprimé

1. **Déjà corrigé ?** **Oui.** Preuve : **D-052 point 2** (« suppression du bloc « Dernier rapport » de l'écran Import (déjà dans l'historique) ») ; dans `libelles.ts`, la recherche du texte « Dernier rapport » ne donne **aucune ligne** ; le lien `voirHistorique: "Historique des imports"` (ligne 285) est présent.
2. **Règle actuelle** : RG-GTA-30 (le RH_ADMIN peut reconsulter le rapport d'un import passé) — **sans** exiger un bloc « dernier rapport ».
3. **Évolution proposée** : **aucune règle**. À confirmer en recette que l'écran en ligne ne l'affiche plus.
4. **Impacts** : RG-GTA-03 et le critère de RG-GTA-30 parlent de rouvrir le rapport **depuis l'historique** : cohérents. Vérifier qu'**à la fin d'un import**, le rapport reste affiché immédiatement (RG-GTA-03) : ce n'est pas le bloc « dernier rapport ».
5. **Conflit** : aucun.
6. **Vigilance RGPD** : aucune.
7. **Effort** : néant.
8. **Arbitrage** : aucun (point déjà traité).

## 7d. Fusion historique des imports / historique des rejets / incohérences à traiter

1. **Déjà corrigé ?** **Oui, en grande partie.** Preuve : **D-052 point 4** (« fusion … en une seule page à onglets ») ; `libelles.ts` lignes 145 à 153 : page « Suivi des imports » avec onglets « Incohérences à traiter (n) », « Historique des imports », « Historique des rejets » ; `navigation.ts` ligne 41 (une seule entrée « Suivi » avec pastille du nombre d'incohérences).
2. **Règle actuelle** : RG-GTA-30 (traçabilité des imports), RG-GTA-31 à 35 (incohérences et rejets), RG-GTA-94 point 4 (« La trace d'une correction est dans la **même page à onglets** »). Les règles **gardent** des intitulés d'« écran » séparés (« écran « Incohérences à traiter » ») dans RG-GTA-31 et 35.
3. **Évolution proposée** :
   - **Alignement de vocabulaire** (sans changement de règle) : remplacer « écran « Incohérences à traiter » » par « onglet « Incohérences à traiter » de la page « Suivi des imports » » dans RG-GTA-31 (points 3), RG-GTA-33, RG-GTA-34, RG-GTA-35.
   - **Fusion plus poussée (optionnelle)** : un seul tableau « Suivi » avec filtre « Type » (Import, Rejet automatique, Rejet manuel, Incohérence, Correction, Vérifié). **Conséquences** : RG-GTA-33 est déjà construite sur une liste de « types » (« Rejet automatique », « Rejet manuel », « Validée après correction », « Remplacée par un réimport », et « Avertissement corrigé / vérifié » en RG-GTA-91 et 110), donc **faisable sans nouvelle règle de fond** ; en revanche une **incohérence à traiter** est une **tâche** (action à faire, pastille, bannière non fermable D-040) alors qu'un rejet est une **trace** : les mélanger dans le même tableau affaiblit le signal « il reste N lignes à traiter ». **Non recommandé** de supprimer l'onglet « À traiter ».
4. **Impacts** : RG-GTA-30 (aucun), RG-GTA-31 à 35 (vocabulaire), RG-GTA-88 à 94 (RG-GTA-92 point 2 : filtre « État » du rapport), RG-GTA-104 (export des **3** tableaux d'import : voir 8b), recette de l'import (plan-recette) et maquette `import-csv.md` (E-01 à E-13) à réaligner.
5. **Conflit** : aucun avec une décision (D-052 point 4 l'a déjà demandé et appliqué).
6. **Vigilance RGPD** : la fusion ne doit pas élargir les droits : les 3 onglets restent **RH_ADMIN seul**, et le salaire et la date de naissance restent « valeur masquée » (D-026, D-074).
7. **Effort** : vocabulaire S ; fusion poussée M/M.
8. **Arbitrage** : *Q-RF-01 — (A) garder la page à 3 onglets (déjà livrée) et aligner le vocabulaire des règles [recommandé] ; (B) un seul tableau avec filtre « Type » et pastille « n à traiter » ; (C) 2 onglets : « À traiter » et « Historique » (imports + rejets + corrections).*

---

# Point 8 — Navigation générale

## 8a. Recherche globale depuis l'accueil (RH et manager)

1. **Déjà spécifié ?** **Oui.** Preuve : **D-053 (c)**, **D-056** (priorité), **D-057** (la recherche mène **uniquement au Profil** : pas de « Dossier » ni « Poste »), **D-058** (validation), **D-060** (maquette validée : 2 caractères minimum, 8 suggestions, lien « Voir tous les résultats », message « Aucun résultat. »), **RG-GTA-100 à 103** ; composant `BarreRecherche.tsx` dans le code, et libellé « Voir tous les résultats » présent dans `libelles.ts`. Dans la demande, « accéder à son profil, à son dossier, à son poste » : **D-057 a tranché** (Profil seul) ; il faut simplement que l'équipe garde cette décision.
2. **Règle actuelle** : RG-GTA-100 (périmètre : RH en vue RH = toute l'entreprise, manager en vue manager = sa ligne ; **pas de recherche en vue collaborateur**), RG-GTA-101 (champs ; **e-mail pour le RH_ADMIN seulement**), RG-GTA-102, RG-GTA-103.
3. **Évolution proposée** : **aucune**. Seule clarification utile (liée à la bascule de vue) : **un RH_ADMIN en vue collaborateur ou un manager en vue collaborateur n'a pas la recherche sur son accueil** (RG-GTA-100 point 3, RG-GTA-98 point 3). Cela doit être **dit** à l'équipe : la barre « disparaît » en changeant de vue.
4. **Impacts** : maquette de l'accueil (barre à afficher selon la vue) ; critères de recette déjà écrits (RG-GTA-100 à 103).
5. **Conflit** : aucun. **Attention** : l'idée « chercher un poste » (D-057) est abandonnée ; la demande de « son poste » n'est pas reprise.
6. **Vigilance RGPD** : minimisation (résultats = nom, prénom, poste, service, identifiant) ; « Aucun résultat. » identique pour hors-périmètre / absent / inactif (pas d'énumération) ; texte tapé jamais journalisé (RG-GTA-102 point 5).
7. **Effort** : néant côté règle ; test déjà couvert (CT-RS).
8. **Arbitrage** : aucun, sauf *Q-RS-01 — confirmer que la recherche reste cachée en vue collaborateur (A, recommandé) ou l'autoriser sur la fiche propre seulement (inutile).*

## 8b. Export Excel **ET CSV** de tous les grands tableaux

1. **Déjà spécifié ?** **Partiellement.** **Excel** : oui, **RG-GTA-104 à 109**, D-059 (validé), `src/app/(app)/export/actions.ts` (« Export Excel : action serveur appelée par le bouton « Exporter en Excel » des 6 tableaux »), `BoutonExport.tsx`, `src/lib/export/xlsx.ts` ; présent sur 4 écrans (`ListeClient`, `HistoriqueRejetsClient`, `HistoriqueImportsClient`, `AnomaliesClient`) + tableau de bord manager. **CSV : non spécifié.**
2. **Règle actuelle** : RG-GTA-104 : « Le bouton « Exporter en Excel » (fichier `.xlsx`) existe sur les tableaux suivants **seulement** » (6 tableaux) ; **S-RX-06 : « pas d'export PDF ni CSV via ce bouton »** ; point 2 : **aucun autre tableau** (demandes d'absence, journal, candidats, entretiens) n'est exportable.
3. **Évolution proposée** (si l'équipe veut le CSV) — nouvelle règle **RG-GTA-161** et amendements :
   > **RG-GTA-161 — Export CSV (Proposée)** : sur chacun des 6 tableaux de RG-GTA-104, un menu « Exporter » propose **Excel (.xlsx)** et **CSV (.csv)**. Le CSV reprend **exactement** la même sélection (filtres, colonnes affichées, tri, toutes les pages), les mêmes colonnes autorisées (RG-GTA-106), la même limite de 5 000 lignes (RG-GTA-105), la même trace (RG-GTA-109 avec un champ « format »). Il ne contient **pas** la feuille « Informations » : la mention « Document confidentiel — données personnelles. Ne pas diffuser. » est donnée par un message affiché avant le téléchargement (à confirmer par rgpd-securite). Format : **UTF-8 avec marque BOM, séparateur point-virgule, dates JJ/MM/AAAA, décimale à virgule**, pour que l'ouverture dans Excel français soit correcte (le CSV d'import du CDC est UTF-8 avec virgule : l'export **n'a pas** à reprendre ce format). **Neutralisation des formules** (QR-05, D-026, RG-GTA-107) : toute cellule de texte commençant par `=`, `+`, `-` ou `@` est préfixée d'une apostrophe, sans toucher aux nombres (solde négatif conservé, D-037 point 9).
   > **Nom du fichier** : `sirh_<tableau>_<AAAA-MM-JJ>_<HH>h<MM>.csv` (RG-GTA-108).
   > **Critère** : **Étant donné** 1091 en vue RH qui exporte en CSV la liste des collaborateurs le mardi 15/12/2026 à 14 h 30 avec le filtre « Statut : Actifs », **alors** le fichier `sirh_collaborateurs_2026-12-15_14h30.csv` contient 1 ligne d'en-têtes + 73 lignes, **aucune** colonne salaire ni date de naissance, le solde de 1004 « 13,4 », et la ligne de 1062 « Non applicable (freelance) » ; **quand** 1002 (manager) l'exporte, **alors** aucune colonne e-mail ; **quand** 1004 appelle directement l'export, **alors** il est refusé.
   **« Tous les grands tableaux »** : la demande dépasse les 6 tableaux de RG-GTA-104. Les autres tableaux **ne sont pas exportables aujourd'hui par règle** : demandes d'absence, journal des absences, candidats (module B), entretiens (module C). Je recommande de **ne pas les ouvrir** : ils contiennent des données plus sensibles (motifs, **Maladie**, évaluations, données de candidats soumises à une durée de conservation de 2 ans).
4. **Impacts** : RG-GTA-104 (retrait de la restriction S-RX-06 pour le CSV), RG-GTA-105, 107, 108, 109, `simplifications.md` (S-RX-06), maquette C-4x (menu d'export), recette (CT-EXP), `export/actions.ts`, `xlsx.ts` et un nouveau générateur CSV (développeur). **Journal des exports** : ajouter la colonne format.
5. **CONFLITS avec des décisions validées** :
   - **RG-GTA-104 / S-RX-06 (validée D-059)** : « pas d'export … CSV via ce bouton » → à lever explicitement.
   - **D-067 (ANO-002 / S-LST-01), condition 5** : « export Excel **toujours calculé par le serveur** » → l'export CSV doit respecter la **même** condition ; un CSV fabriqué par le navigateur à partir des lignes déjà chargées (le tableau filtre côté navigateur, `TableauInteractif.tsx`) **est refusé**. Donc le CSV doit passer par l'action serveur comme l'Excel.
   - **D-026 QR-05 / D-037 point 9** : neutralisation des formules : **plus délicate en CSV** (pas de type « texte » comme dans xlsx) ; l'apostrophe modifie la valeur lue par d'autres outils.
   - **D-027 Q-UX-04** (pas de téléchargement du rapport en S3) : déjà levée pour Excel par D-059 ; **à lever aussi pour le CSV** (même condition : RH_ADMIN seul, valeurs sensibles masquées).
   - **D-002** (le CSV du CDC est en virgule, UTF-8) : pas de conflit, c'est l'import ; mais les équipes pourraient attendre qu'un CSV exporté se **réimporte**. Ce n'est **pas** le cas (colonnes limitées, e-mail absent pour le manager) : à dire clairement.
6. **Vigilance RGPD (rgpd-securite)** : (i) le CSV est le format **le plus exportable hors de l'application** (aucune protection, lisible par n'importe quel outil) : la mention de confidentialité n'a plus de feuille « Informations » où se loger ; (ii) **injection de formules** dans un CSV ouvert dans Excel : critère de test avec `=1+1` ; (iii) trace de l'export (format, colonnes, nombre de lignes) ; (iv) limite de débit existante (`consommer_debit_tranche`) à reconduire ; (v) droit pour un manager d'exporter la liste de sa ligne (déjà admis pour Excel).
7. **Effort** : règle **M** (1 règle + 5 amendements), test **L** (6 tableaux × 2 formats × 3 rôles + formules + encodage).
8. **Arbitrage** : *Q-RE-01 — (A) ajouter le CSV aux **6 tableaux déjà exportables** seulement, avec les mêmes droits et colonnes **[recommandé]** ; (B) ajouter le CSV **seulement à la liste des collaborateurs et au tableau de bord** (les 3 tableaux d'import restent en Excel) ; (C) étendre aussi à d'autres tableaux (absences, candidats, entretiens) : **déconseillé tant que rgpd-securite n'a pas qualifié les données**.* **Et** *Q-RE-02 — format CSV : (A) UTF-8 BOM, `;`, dates JJ/MM/AAAA [recommandé : s'ouvre bien dans Excel français] ; (B) UTF-8, `,`, dates AAAA-MM-JJ (comme l'import).*

## 8c. Tableaux personnalisables (colonnes masquées/affichées, redimensionnées)

1. **Déjà corrigé ?** **Oui.** Preuve : **D-052 point 8** ; **D-060 (QF-08 : largeurs et colonnes mémorisées dans le navigateur seulement)** ; `TableauInteractif.tsx` : redimensionnement à la souris, au doigt et au clavier, choix des colonnes, filtres, tri, bouton « Rétablir », mémoire locale par `cleStockage`. Utilisé sur la liste, l'historique des imports, l'historique des rejets et les avertissements du rapport.
2. **Règle actuelle** : RG-GTA-44 (colonnes autorisées selon le rôle), RG-GTA-45 (tri A→Z, 25 lignes/page), RG-GTA-105 (l'export suit les colonnes affichées).
3. **Évolution proposée** : **aucune règle nouvelle.** Deux précisions à ajouter si l'équipe veut « comme Airtable ou Notion » : (a) **réordonner les colonnes** (glisser-déposer) n'existe pas ; (b) **enregistrer des vues** nommées n'existe pas. Ces deux évolutions ne sont **pas** dans le CDC et reviennent à stocker des préférences : **non recommandées** (D-042 : aucun état mémorisé par personne en base).
4. **Impacts** : l'export Excel/CSV doit suivre l'**ordre** des colonnes affichées (RG-GTA-105 point 2) ; si on ajoutait le glisser-déposer, il faudrait le préciser.
5. **Conflit** : aucun ; **tension** : « personnaliser l'affichage » vs D-042/QJ-10 (rien n'est mémorisé par personne) → **résolu** par le stockage local du navigateur (D-060).
6. **Vigilance RGPD** : colonnes masquées = affichage seulement ; une colonne **interdite** ne doit jamais être proposée dans le sélecteur (RG-GTA-44) ; les filtres (qui peuvent contenir un nom) ne sont jamais mémorisés (commentaire du code).
7. **Effort** : néant (déjà livré) ; test : CT-LST déjà prévus.
8. **Arbitrage** : *Q-RT-01 — réordonner les colonnes et enregistrer des vues : (A) pas maintenant [recommandé] ; (B) réordonner seulement, mémorisé dans le navigateur ; (C) les deux.*

---

# Liens avec la bascule de vue (RG-GTA-95 à 99)

| Demande | Lien avec la vue | Règle à relire |
|---|---|---|
| 6f Poser son congé | Seulement en **vue collaborateur** | RG-GTA-96, 98 (nouveau point 6) |
| 6e Délégation | Volet à rattacher à la **vue RH** d'un RH désigné | RG-GTA-80, 96, 98 |
| 6c/6d Nom du valideur | Un RH en **vue manager** voit « Absent(e) » (jamais le type, ANO-A-04 / D-070) : le nom du RH ne doit pas fuiter par une vue partagée | RG-GTA-85, 96 |
| 8a Recherche globale | Présente en vue RH et vue manager, **absente** en vue collaborateur | RG-GTA-100 point 3, RG-GTA-98 |
| 8b Export | Suit la **vue active** ; un RH en vue manager n'exporte que sa ligne ; pas de bouton en vue collaborateur | RG-GTA-104 point 3 |
| 7b Corriger un avertissement | **Vue RH uniquement** (RG-GTA-110 point 4 : « RH_ADMIN actif en vue RH uniquement ») | RG-GTA-98 |
| Bascule en cours de saisie | Saisie non enregistrée : confirmation ; brouillon conservé | RG-GTA-97 point 5 |

**Cohérence d'ensemble** : le principe « la vue plafonne les droits » (D-059, D-070) est **respecté** par toutes les demandes. La phrase à supprimer côté navigation (« Une vue ne te donne jamais plus de droits… ») relève du **texte d'interface**, pas d'une règle : la règle RG-GTA-98 reste en vigueur même si le texte disparaît ; **point à signaler à ux-ui**.

---

# Simplifications et textes à mettre à jour (si l'équipe valide)

| Élément | Où | Action |
|---|---|---|
| S-RX-06 (« pas d'export CSV ») | `docs/regles/simplifications.md` | Retirer ou reformuler si Q-RE-01 = A ou B |
| Texte « risque d'être refusée » | RG-GTA-69, accueil enrichi, M-ABS-11, M-ACC-07, TC-ABS-D01, `messages.ts` | Remplacer par la formulation choisie |
| « Le service RH » sans nom | RG-GTA-72, `accueil-collaborateur.md`, maquette A-06 | Selon Q-RV-01 |
| Vocabulaire « écran » → « onglet » | RG-GTA-31, 33, 34, 35 | Alignement (Q-RF-01) |

# Numéros de règles proposés (continuité, aucun numéro existant modifié sauf amendements cités)

- **Amendements** : RG-GTA-69 point 3 ; RG-GTA-70 point 5 ; RG-GTA-80 point 8 ; RG-GTA-88 point 2 ; RG-GTA-98 point 6 ; RG-GTA-104 ; RG-GTA-105 ; RG-GTA-107 à 109 (format).
- **Nouvelles** (libres après RG-GTA-159, dernière règle de `accueil-collaborateur-enrichi.md`) : **RG-GTA-160** (libellé d'une personne qui valide) ; **RG-GTA-161** (export CSV). *Vérification à faire par l'orchestrateur : aucune autre règle ne doit avoir pris 160 et 161 entre-temps.*

# Questions à trancher par l'équipe (récapitulatif)

| N° | Sujet | Options | Recommandation |
|---|---|---|---|
| Q-RC-01 | Commentaire refermé mais rempli | A conserve le texte / B efface | **A** |
| Q-RM-01 | Message « risque d'être refusée » | A F1 / B F2 / C F3 | **A (F1)** |
| Q-RV-01 | Nom du RH valideur | A sauf Maladie / B partout dans l'écran du demandeur / C statu quo | **A** |
| Q-RV-02 | « Rôle » affiché | A poste / B libellé fixe / C rien | **A** |
| Q-RD-01 | Emplacement de la délégation | A Absences, RH désigné en vue RH / B toute vue / C Administration | **A** |
| Q-RP-01 | RH qui pose son congé | A bouton absent + lien / B bascule auto / C statu quo | **A** |
| Q-RR-01 | Recherche sur les écrans d'import | A identifiant / B Incohérences seulement / C tous | **A** |
| Q-RA-01 | Avertissements corrigeables | A garder 5 + « Information » explicite / B ajouter « Manager inactif » / C statu quo | **A** |
| Q-RA-02 | Exemple d'avertissement vu « en lecture seule » | à fournir | — |
| Q-RF-01 | Fusion des écrans d'import | A 3 onglets / B un tableau / C 2 onglets | **A** |
| Q-RS-01 | Recherche en vue collaborateur | A cachée / B autorisée | **A** |
| Q-RE-01 | Export CSV : étendue | A les 6 tableaux / B liste et tableau de bord / C plus large | **A** |
| Q-RE-02 | Format du CSV | A UTF-8 BOM `;` / B UTF-8 `,` | **A** |
| Q-RT-01 | Réordonner / enregistrer des vues | A non / B réordonner / C les deux | **A** |

# Points à transmettre

- **rgpd-securite** : (1) nom et poste d'un RH valideur, surtout pour une **Maladie** (conflit QM-02 / D-051, R-ABS-05, QR-18 à 26) ; (2) un manager ne doit jamais voir qui a pris en compte un arrêt ; (3) export **CSV** : injection de formules, absence de mention de confidentialité, trace, débit ; (4) commentaire refermé sur une Maladie ; (5) volet « Délégation » et accès du délégataire ; (6) extension éventuelle des champs corrigeables.
- **ux-ui** : (1) reformulation du message d'alerte de solde (3 variantes ci-dessus) et du texte « Une vue ne te donne jamais plus de droits » à retirer ; (2) volet de commentaire repliable avec indicateur « Commentaire ajouté » ; (3) libellés « Prénom NOM + poste » et « RH référente » ; (4) emplacement de la délégation et lien « Passer en vue collaborateur » ; (5) menu « Exporter » à deux formats ; (6) vocabulaire « onglet » pour la page de suivi des imports ; (7) lignes « Information » avec leur raison.
- **developpeur / testeur-qa** : confirmer en recette ce que fait la vue RH sur `/absences/nouvelle` (6f), et que « Dernier rapport » n'apparaît plus en ligne (7c).
- **Décisions à consigner par l'orchestrateur après arbitrage** : une ligne D-xxx par question tranchée ; un amendement explicite de **QM-02 / D-051** si Q-RV-01 ≠ C ; la levée de **S-RX-06** si Q-RE-01 = A ou B.
