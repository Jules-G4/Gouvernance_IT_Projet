# Analyse métier des demandes 6 à 11, 12 à 16 et 20 (rh-metier)

> **Auteur** : agent rh-metier — **Date** : 18/11/2026 — **Statut** : analyse, rien n'est codé ni modifié dans les règles (D-075). Les règles citées gardent leur statut ; les modifications proposées passeront en « Proposée » après arbitrage de l'équipe.
> **Sources lues** : `docs/produit/demandes-equipe.md`, `docs/decisions.md` (D-051 à D-075), `docs/regles/gta.md` (RG-GTA-50 à 87), `docs/regles/rectifications-d053.md` (RG-GTA-88 à 113), `docs/maquettes/absences.md`, `docs/rgpd/absences.md`, et le code `src/lib/absences/`, `src/app/(app)/absences/`, `src/app/(app)/administration/`, `src/components/coquille/`, `src/lib/export/`.
> **Légende effort** : S = moins de 2 h ; M = 2 à 6 h ; L = plus de 6 h (développement + tests + mise à jour des documents). **« Vérifié dans le code »** = lu dans le dépôt ; je n'ai **pas** pu vérifier l'application en ligne (recette en ligne à faire par testeur-qa).

---

## Module Absences

### Point 6 — « Commentaire (facultatif) » : on peut l'ouvrir, pas le refermer

- **État actuel** : **non corrigé**. `src/app/(app)/absences/nouvelle/FormulairePose.tsx` : l'état `commentaireOuvert` (l. 35) passe à `true` au clic sur « ▸ Ajouter un commentaire (facultatif) » (l. 247) et rien ne le remet à `false` (l. 240-245).
- **Règles impactées** : aucune règle de fond. RG-GTA-65 (point 1) et RG-GTA-70 restent vraies ; c'est un défaut d'écran. Point de vigilance RGPD : un texte replié mais conservé serait envoyé sans que la personne le voie.
- **Correction proposée** : un bouton **« Retirer le commentaire »** sous la zone de saisie. Il **efface** le texte et referme la zone. Si la zone est vide, elle se referme aussi sans confirmation. Libellé du bouton d'ouverture inchangé.
- **Effort** : **S (0,5 h)**.
- **Risques métier / RGPD** : faible. En effaçant au lieu de plier, on évite qu'une information médicale écrite par erreur parte cachée (RG-GTA-70 : « N'indique aucune information médicale »).
- **Cas limites** : brouillon repris avec un commentaire (la zone s'ouvre déjà, l. 35) ; changement de type vers Maladie (le commentaire est déjà effacé, l. 71-75) ; lecteur d'écran (le bouton doit annoncer « zone repliée / dépliée »).
- **Question** : Q1 ci-dessous.

### Point 7 — « La RH risque de refuser » : formulation neutre

- **État actuel** : **non corrigé**. La phrase exacte « La RH risque de refuser » n'existe pas dans le code ; les deux messages concernés sont :
  - `src/lib/absences/messages.ts` l. 63 (`alerteSolde`, M-ABS-11) : « … Elle risque d'être refusée. … » (côté collaborateur, à la saisie) ;
  - `src/lib/absences/ecrans.ts` l. 199 (`alerteInsuffisant`) : « … la validation sera refusée. … » (côté valideur).
  Copies à aligner : `docs/regles/gta.md` RG-GTA-69 point 3 (l. 402), `docs/maquettes/absences.md` (l. 383 et M-ABS-11 l. 1253), `docs/recette/plan-absences.md` TC-ABS-D01 (l. 102). Aucun test automatique ne cite le texte (recherche faite).
- **Règle impactée** : **RG-GTA-69 point 3** (texte du message) ; RG-GTA-86 pour le message du valideur. Le fond ne change pas : alerte non bloquante à la saisie, **blocage automatique à la validation** (RG-GTA-75 point 3).
- **Correction proposée (tutoiement)** :
  - Saisie : « Attention : ton solde CP prévisionnel (1,7 j) est inférieur à la durée demandée (2 j). Tu peux envoyer ta demande quand même : elle ne pourra être validée que si ton solde le permet. Tu peux aussi réduire la période ou choisir un autre type. »
  - Valideur : « Solde insuffisant (1,7 j pour 2 j) : la demande ne peut pas être validée en l'état. Tu peux la refuser avec le motif « Solde insuffisant ». »
  - Le motif de refus « Solde insuffisant » (RG-GTA-76) est conservé : il parle du solde, pas d'une personne.
- **Effort** : **S (1 h)**, dont 3 textes dans le code et 4 copies de documents.
- **Risques** : aucun RGPD. Métier : le nouveau texte est **plus exact** (le blocage vient de la règle de solde, pas d'une appréciation humaine) ; il évite de laisser croire que « la RH » décide, alors que le valideur est en général le manager.
- **Cas limites** : durée = solde (pas d'alerte, RG-GTA-69) ; solde négatif importé (D-017) : le message affiche « −0,3 j » ; type sans solde (ANR, Autre, Maladie) : aucun message.
- **Question** : Q2.

### Point 8 — Afficher « Prénom Nom + rôle » du valideur

- **État actuel** : **en partie**. `src/lib/absences/services.ts` `libelleValideur` (l. 166-172) ne donne un nom que si le valideur est le **manager** ; sinon « le service RH ». Affichages : bouton « Envoyer à Adrien » (prénom seul, `ecrans.ts` l. 153), « chez Adrien FRANCOIS » (nom complet sans rôle, `MesAbsencesClient.tsx` l. 21, `DetailClient.tsx` l. 52), « chez le service RH » (`ecrans.ts` l. 93), textes d'annulation et de succès. Le rôle n'est affiché nulle part.
- **Règles impactées** : **RG-GTA-72** (ajouter un point 8 : « nom et fonction du valideur affichés au demandeur ») ; RG-GTA-81 (le valideur est recalculé, l'affichage suit) ; RG-GTA-85 (inchangée : jamais le valideur dans les vues partagées). Maquette absences A-02, A-03, A-04.
- **Correction proposée** : le serveur renvoie `prénom, NOM, fonction` du valideur ; **fonction = rôle dans l'application**, pas le poste du CSV :
  - manager : « Adrien FRANCOIS (manager) » ;
  - RH désigné : « Isabelle LEFEVRE (RH référente) ».
  Libellés (tutoiement) : bouton « Envoyer à Adrien FRANCOIS » ; bulle « Ton solde ne bouge pas tant qu'Adrien FRANCOIS (manager) n'a pas validé. » ; confirmation « C'est envoyé à Adrien FRANCOIS ! » ; liste « chez Adrien FRANCOIS (manager) ». Le **poste** du CSV (« Responsable formation ») s'affiche seulement dans le détail d'une demande.
  *Pourquoi pas le poste partout* : dans le fichier, les RH désignés sont des PDG et des DSI (1091, 1093, 1095, 1014) ; « Isabelle LEFEVRE, PDG » pour un arrêt maladie serait déroutant.
  *Bug repéré au passage* : « tant que Adrien n'a pas validé » (`ecrans.ts` l. 165 et 175) manque l'élision (« qu'Adrien ») ; à corriger dans le même lot.
- **Effort** : **M (4 à 6 h)** avec le point 9 (le même code) ; 8 endroits d'affichage, tests sur les cas du fichier (1004 → 1002 ; 1001 → 1094).
- **Risques métier / RGPD** :
  - **Qui voit le nom du valideur** : le **demandeur** pour ses propres demandes (il voit déjà le nom de son manager, D-032 et RG-GTA-47) ; le **valideur** et les **RH_ADMIN** (déjà autorisés). **Jamais** un manager qui n'est pas valideur, ni les vues partagées, ni agenda, stories, rappels, `.ics` (RG-GTA-85 : « jamais le valideur » ; QTR-02 : nombres seulement). Donnée **professionnelle**, sensibilité faible.
  - **Valideur inactif** : le valideur est recalculé à chaque affichage (RG-GTA-72/81) ; un manager inactif est traversé et **n'est jamais nommé** (D-032 : pas de lien, aucun détail). On affiche le nouveau valideur, sans rappeler l'ancien.
  - **Délégation** (RG-GTA-80) : on affiche le **désigné** ; le délégataire n'est nommé qu'au moment où il décide (« prise en compte par Sébastien DURAND pour le compte d'Isabelle LEFEVRE », RG-GTA-83).
  - **Repli** (plusieurs RH possibles, QA-12) ou aucun valideur : « le service RH » (on ne choisit pas un nom au hasard) ; message QM-01 inchangé.
- **Cas limites** : valideur qui change pendant l'attente (réimport, RG-GTA-81 : le nom affiché change à l'actualisation) ; nom très long sur 390 px (retour à la ligne, pas de troncature du nom) ; homonymes (le NOM seul ne suffit pas, d'où prénom + NOM) ; la fonction « manager » pour une personne RH_ADMIN qui est le manager direct (1091 avec la copie où 1004 a pour manager 1091) → « manager » (rôle exercé pour cette demande).
- **Questions** : Q3.

### Point 9 — « Envoyé à Marie Dupont (RH référente) » ou la personne réellement affectée

- **État actuel** : **non corrigé, et contraire à une décision** : D-051 a retenu **QM-02 : afficher « le service RH » sans nommer la personne** (la maquette recommandait le nom, l'équipe a choisi l'inverse). Code : `libelleValideur` renvoie `null` pour tout valideur autre que le manager (« chez le service RH » ; « Envoyer au service RH » ; « C'est envoyé au service RH ! »).
- **Règles impactées** : **RG-GTA-73** (point 4 : la table des désignés peut être citée) et **RG-GTA-72** (point 8 ci-dessus) ; RG-GTA-62 (message Maladie) **inchangée** ; nouvelle décision D-xxx qui lève QM-02.
- **Correction proposée** : nommer **uniquement le RH désigné** quand c'est lui le valideur (Maladie, collaborateur sans manager, chaîne sans manager valide) : « Envoyé à Isabelle LEFEVRE (RH référente) ». Le RH **n'est pas nommé** quand le valideur est un repli multiple : « le service RH ».
  - Libellés : bouton Maladie inchangé (« Déclarer mon arrêt ») ; encart « Il sera pris en compte par Isabelle LEFEVRE (RH référente). Ton manager verra seulement « Absent(e) ». » ; liste « chez Isabelle LEFEVRE (RH référente) » ; **RG-GTA-62 reste « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. »** (le justificatif part hors application vers le service RH, pas forcément vers la personne désignée).
  - Exemple de démonstration : 1004 déclare une Maladie → « Isabelle LEFEVRE (RH référente) » (table : service RH → 1091, RG-GTA-73). 1094 envoie un CP → « Maxime VINCENT (RH référent) » (DIR → 1014).
- **Effort** : **S à M (2 à 3 h)** en plus du point 8 (mêmes fonctions) ; total 8 + 9 = **M, 6 à 8 h**.
- **Risques métier / RGPD** :
  - **Maladie** : le nom du RH qui reçoit l'arrêt n'est montré qu'à **l'intéressé** ; il ne révèle rien de nouveau (tous les RH_ADMIN actifs lisent déjà les types, QR-19). Le risque est inverse : **ne jamais** afficher ce nom, ni le type, à un manager. À faire tester (CT-ABS).
  - **Désigné devenu inactif** → repli → « le service RH » (jamais le nom d'un inactif). **1015** (freelance RH_ADMIN) n'est jamais désigné ni nommé (QR-24).
  - **Étiquette « RH référente »** : fonction applicative (table fixe S-ABS-15), pas un titre ; dans le fichier fictif ce sont des PDG et des DSI (risque R-ABS-03, à citer dans le rapport). Accord de la personne à être nommée : sans objet (donnée professionnelle, fichier fictif).
  - **Féminin / masculin** : « RH référente » est féminin pour Isabelle ; utiliser **« RH référent·e »** pour éviter une accord par personne (aucune donnée de genre dans le CSV).
- **Cas limites** : le désigné est en délégation (les deux peuvent agir : on affiche le désigné) ; le désigné est le demandeur (1091 pour son CP : valideur 1014, jamais elle) ; collaborateur dont le désigné change par réimport.
- **Question** : Q4.

### Point 10 — Délégations déplacées dans « Gestion des absences »

- **État actuel** : **non corrigé**. La délégation est dans l'espace Administration : `navigation.ts` l. 43 (entrée latérale, groupe Administration) et `administration/page.tsx` l. 26 (tuile), page `/administration/delegation` (réservée au RH désigné, en vue RH). Il n'existe **aucune rubrique « Gestion des absences »** : le menu s'appelle « Absences et congés » (`NAVIGATION.absences`) avec les onglets Mes absences / À traiter / Mes décisions (`OngletsAbsences.tsx`).
- **Règles impactées** : **RG-GTA-80** (aucun changement de fond : qui, à qui, durée, effet, trace) ; RG-GTA-96 (vue RH) ; RG-GTA-98 (contrôle serveur déjà fait : `services.ts` l. 1022, 1045, 1074 exigent RH_ADMIN + vue RH + désigné). Maquette A-13 et §18 (adresses).
- **Conflit avec la demande telle qu'écrite** : la liste « Poser un congé, Mes demandes, Solde, Délégations, Vue RH » mélange des écrans de **vue collaborateur** (poser, demandes, solde) et de **vue RH** (délégation, à traiter). Or le point 11 et RG-GTA-96/98 veulent que chaque vue ne montre que ses écrans.
- **Options** :
  - **A (recommandée)** : **pas de nouvelle rubrique** ; un **4e onglet « Délégation »** dans « Absences et congés », visible **seulement** par un RH désigné en vue RH (4 personnes : 1014, 1091, 1093, 1095). L'entrée du menu Administration et la tuile disparaissent ; l'ancienne adresse redirige (comme D-052 point 4). −1 entrée de menu, −1 écran visible dans Administration (cohérent avec D-075).
  - B : créer une rubrique « Gestion des absences » regroupant tout, onglets contextuels selon la vue. Plus lisible pour la RH, mais renomme un menu existant et ajoute un niveau.
  - C : ne rien changer.
- **Effort** : A = **S à M (3 h)** (onglet, redirection, retrait de 2 entrées, titres de page `Coquille.tsx` l. 36 et 54, tests de navigation) ; B = **M (5 à 6 h)**.
- **Risques** : droits **inchangés** (la page garde son contrôle serveur) ; un onglet affiché à tort ne donnerait pas d'accès. Seuls 4 comptes voient l'onglet : à dire dans la démonstration. Délégué : il voit la bannière « Tu remplaces … » sur l'accueil (RG-GTA-80, déjà codée).
- **Cas limites** : RH désigné en **vue collaborateur** (l'onglet n'existe pas : message d'aide « Passe en Vue RH pour gérer ta délégation » plutôt qu'une page d'erreur) ; délégation créée par 1095 pour 1015 → refusée (RG-GTA-80, inchangé) ; adresse enregistrée dans les favoris.
- **Question** : Q5.

### Point 11 — Une personne RH pose ses congés depuis sa vue Collaborateur

- **État actuel** : **non corrigé**. Les règles le **prévoient déjà** (RG-GTA-96 : « poser un congé » est dans la colonne **Vue collaborateur** ; RG-GTA-98 : la vue plafonne les droits), mais le **code ne le contrôle pas** : `preparerPose`, `envoyerDemande` et `mesAbsences` (`services.ts` l. 236, 286, 438) ne regardent pas la vue (les contrôles de vue sont dans `peutValider`, `voitLaMaladie`, la délégation, la liste). Les boutons « Poser un congé » sont affichés dans toutes les vues (`app/(app)/page.tsx` l. 138 ; `MesAbsencesClient.tsx` l. 96 et 117).
- **Règles à modifier** : **RG-GTA-65 point 5** (ajouter « uniquement en vue collaborateur ») ; **RG-GTA-96** (clarifier la ligne « Absences » de la vue RH) ; **RG-GTA-98** (nouveau critère d'acceptation) ; RG-GTA-97 (aide et bascule).
- **Qui valide quand un RH pose un congé ? (RG-GTA-72/73, inchangé)** : le valideur dépend de la **personne**, pas de la vue. 1091 → 1014 ; 1093 → 1014 ; 1095 → 1014 (service DIR, sans manager) ; 1014 → 1093 (service IT) ; 1015 (freelance) → pas de valideur (indisponibilité déclarée, RG-GTA-64). Jamais soi-même (RG-GTA-74). **Point à signaler** : 1014 et 1093 se valident mutuellement ; c'est voulu par la table (RG-GTA-73 point 2), à dire au jury.
- **Correction proposée (périmètre minimal, recommandé avant le 15/12)** : en vue RH ou manager, **plus de bouton « Poser un congé »** ; le serveur **refuse** de préparer, d'enregistrer en brouillon ou d'envoyer une demande hors vue collaborateur (« Oups, cette page n'est pas pour toi. »). À la place, une ligne d'aide : « Pour poser ton propre congé, passe en Vue collaborateur. » avec un lien qui bascule (un clic, RG-GTA-97, formulaire non enregistré signalé).
  Périmètre complet (plus tard) : « Mes absences » (soldes, historique, annulation) aussi réservé à la vue collaborateur ; la vue RH ne garde que « À traiter », « Mes décisions », « Délégation ».
- **Effort** : minimal **M (3 à 4 h)** ; complet **L (+5 à 8 h)** (navigation, accueil, tests, plan de recette).
- **Risques métier / RGPD** : réduit le risque de confusion (un RH qui pose un congé « en tant que RH » avec les droits de la vue RH) ; aucune donnée nouvelle. Risque de démonstration : des cas de recette où 1002 ou 1091 posent un congé doivent préciser la vue (2 cas repérés dans `plan-absences.md`).
- **Cas limites** : personne avec une seule vue (COLLABORATEUR) : aucun changement ; **MANAGER** en vue manager : même traitement (cohérence RG-GTA-96, à confirmer) ; brouillon commencé puis bascule de vue (conservé, RG-GTA-65) ; appel direct à l'adresse `/absences/nouvelle` en vue RH (refus) ; freelance 1015 en vue RH.
- **Questions** : Q6.

---

## Import des collaborateurs

### Point 12 — Recherche : identifiant, nom, prénom, poste, e-mail ; plus de numéro de ligne ; recherche partielle

- **État actuel** : **en partie (D-052 point 1)**. `src/lib/recherche.ts` : chaque mot tapé doit commencer un mot du champ, sans majuscules ni accents (« mar » trouve Martin et Martinez, pas Lamarre ; « 1 » trouve les identifiants qui commencent par 1). Numéro de ligne retiré (`AnomaliesClient.tsx` l. 101-102). Liste des collaborateurs : identifiant, nom, prénom, poste, e-mail avant le @ pour le RH (`ListeClient.tsx` l. 49) ✔. Incohérences : les 5 champs ✔ (`ListeIncoherencesClient.tsx` l. 51). **Rapport d'import et historique des rejets** : **identifiant seulement**, par décision **D-055** (ces écrans n'affichent aucune donnée personnelle, D-026).
- **Écart** : l'e-mail est cherché en entier dans les incohérences (« fr » ou « ent » trouverait tout le monde à cause du domaine) alors que la liste ne cherche que la partie avant le @ (RG-GTA-101).
- **Règles impactées** : aucune modification ; RG-GTA-101 et RG-GTA-45 déjà conformes. D-055 reste valable.
- **Correction proposée** : aligner l'incohérence sur la liste (chercher avant le @). Ne **pas** étendre nom/prénom aux rapports (voir Q7).
- **Effort** : **S (0,5 h)**.
- **Risques** : RGPD — étendre aux rapports ferait réapparaître des données personnelles dans un écran conçu pour ne pas en contenir (D-026, QR-02).
- **Cas limites** : mot de 1 caractère (autorisé dans les listes, 2 minimum sur l'accueil) ; accents (« éléonore ») ; deux mots (« jean mar », tous doivent être trouvés).
- **Question** : Q7. **Sur le sens de « partielle »** : si l'équipe veut que « art » trouve aussi « Martin » (contient), il faut un arbitrage ; je recommande de garder « début de mot » (moins de faux résultats).

### Point 13 — Avertissements corrigeables par les RH

- **État actuel** : **oui (code présent)**. D-053 (a), D-059, D-062, D-063 ; règles RG-GTA-88 à 94 et 110 à 113. Le rapport propose « Corriger » et « Confirmer sans modifier » (`AnomaliesClient.tsx` l. 42-61), avec les pages `rapports/[id]/corriger/[anomalieId]`. Ce n'est pas en lecture seule. **Recette en ligne non vérifiée.**
- **Limite perçue** : seuls **5 avertissements** sur ~61 sont corrigeables (âge, CDD/Stage sans fin, CDI avec fin, manager = soi-même, boucle) ; les autres sont « Information » (« Rien à corriger »). L'équipe peut donc avoir l'impression d'un tableau figé.
- **Règle impactée** : aucune. Option d'amélioration sans règle nouvelle : pour chaque « Information », afficher **pourquoi** (« Normal : le DG n'a pas de manager », « Contrat échu : la personne est importée comme inactive »).
- **Effort** : **S (1 à 2 h)** pour les phrases d'explication ; sinon 0.
- **Risques** : ne pas ajouter d'autres corrections (RG-GTA-88 point 2 : changer le profil du manager ou un solde relève d'un autre acte). Rappel : au réimport, le fichier l'emporte (RG-GTA-93).
- **Question** : Q8.

### Point 14 — Supprimer le bloc « dernier rapport »

- **État actuel** : **oui, fait (D-052 point 2)**. Aucune occurrence de « Dernier rapport » dans `src/` ; la page `administration/import/page.tsx` ne montre que le dépôt et l'aide au format. Le rapport reste accessible depuis la fin d'import et l'onglet « Historique des imports ».
- **Règle / effort** : aucune / **0**.

### Point 15 — Aide au format : question puis tableau « Donnée | Format attendu | Exemple »

- **État actuel** : **en partie (D-052 point 3)**. La question « Tu te demandes comment avoir des données fiables ? » est un bloc repliable (`ImportClient.tsx` l. 150) avec un tableau (`libelles.ts` l. 220-232). **Écart** : 4 colonnes « Colonne | Obligatoire ? | Format | Exemple », dont la première affiche le nom technique (`id_collaborateur`).
- **Règles impactées** : aucune règle ; D-027 Q-UX-03 impose « libellé RH + nom technique ».
- **Correction proposée** : titres « **Donnée | Format attendu | Exemple** » ; la colonne Donnée affiche « Date d'embauche (date_embauche) » et la mention « obligatoire » est reportée dans la même cellule (3 colonnes comme demandé, sans perdre l'information).
- **Effort** : **S (1 h)**.
- **Risques** : aucun. Garder les exemples fictifs (1001, MEYER, s.meyer@entreprise.fr).
- **Cas limites** : écran 390 px (le tableau se transforme en cartes, déjà géré par `TableauInteractif`) ; colonnes facultatives (RG-GTA-07).
- **Question** : Q9.

### Point 16 — Fusion historique des imports + rejets + incohérences

- **État actuel** : **oui, fait (D-052 point 4)**. `administration/suivi-imports/page.tsx` : une page à 3 onglets (Incohérences / Imports / Rejets). Les anciennes adresses `/administration/import/historique` et `/administration/incoherences` redirigent.
- **Reste** : le menu garde deux entrées voisines (« Import des collaborateurs » et « Suivi des imports ») : c'est le point 3 (menu), à traiter avec lui.
- **Règle / effort** : aucune / **0**.

---

## Export

### Point 20 — Export Excel **et CSV** de tous les grands tableaux

- **État actuel** : **en partie**. **Excel (.xlsx)** existe sur **6 tableaux** (`src/lib/export/moteur.ts` l. 16-26 ; boutons dans la liste des collaborateurs, le rapport d'avertissements, les rejets, l'historique des imports, le tableau de bord). **CSV : absent** (aucune trace dans `src/lib/export/`). **« Tous les grands tableaux » : non**, par règle : **RG-GTA-104 point 2** exclut les demandes d'absence, le journal, les candidats et les entretiens ; elle a été validée (D-059).
- **Règles à modifier** : **RG-GTA-104** (ajouter le format CSV ; liste des tableaux), **RG-GTA-107** (formats et neutralisation en CSV), **RG-GTA-108** (extension `.csv`), **RG-GTA-109** (tracer le format) ; simplification S-RX-06 à compléter.
- **Correction proposée** :
  1. **CSV sur les 6 tableaux existants** : mêmes colonnes affichées, mêmes filtres, mêmes droits (la matrice RG-GTA-106 s'applique **à l'identique**), même limite de 5 000 lignes, même trace, même limite de débit. Choix « Excel (.xlsx) » ou « CSV » dans la fenêtre de confirmation actuelle (pas de second bouton). Format : **UTF-8 avec BOM**, séparateur **point-virgule**, dates JJ/MM/AAAA, nombres avec virgule décimale (ouverture directe dans Excel français). Nom : `sirh_collaborateurs_2026-12-15_14h30.csv`.
  2. **Neutralisation des formules** : en CSV on ne peut pas marquer une cellule comme « texte ». Règle proposée : tout **texte** commençant par `=`, `+`, `-`, `@` est précédé d'une apostrophe ; les **nombres** (soldes négatifs, D-017, D-037) ne sont pas touchés. Écart à RG-GTA-107 (« reste lisible tel quel ») à documenter.
  3. **Autres tableaux** : **ne pas les ouvrir avant le gel** (voir Q10) ; chaque module écrira sa règle d'export (candidats : conservation 2 ans CNIL ; entretiens : notes interdites, RG-GTA-106 point 2).
- **Effort** : CSV sur les 6 tableaux **M (4 à 6 h)** (moteur, sérialisation, choix de format, trace, tests d'injection et d'encodage, documents). Extension à d'autres tableaux : **L**, par tableau, avec nouvelle règle et avis de rgpd-securite.
- **Risques métier / RGPD** :
  - Un CSV se rouvre, se modifie et se rediffuse plus facilement qu'un .xlsx : **mêmes colonnes, même avertissement de confidentialité** (« Document confidentiel — données personnelles. Ne pas diffuser. » en première ligne ? impossible sans casser le tableau ; l'avertissement reste dans la fenêtre de confirmation et dans le nom du fichier).
  - **Salaire, date de naissance, types d'absence, motifs, notes, candidats : toujours exclus** (RG-GTA-106 point 2) ; ne pas confondre avec l'import (même sens inverse : un CSV exporté avec `;` n'est **pas** le format d'import `,`).
  - Un export par un manager ne contient jamais d'inactif (D-024) ni d'e-mail (D-060).
- **Cas limites** : tableau vide (bouton inactif, serveur refuse) ; plus de 5 000 lignes (refus) ; valeur contenant `;`, un guillemet ou un retour à la ligne (échappement) ; `=1+1` dans une valeur du rapport (texte neutralisé) ; solde `-2,0` (nombre, non touché) ; « Non applicable (freelance) » ; accents (BOM) ; colonne masquée à l'écran (non exportée, RG-GTA-105).
- **Questions** : Q10.

---

## Questions à arbitrer (avec recommandation)

| N° | Point | Question fermée | Options | Recommandation |
|---|---|---|---|---|
| Q1 | 6 | Que fait « Retirer le commentaire » ? | A. efface et referme ; B. replie en gardant le texte | **A** (aucun texte caché envoyé, RGPD) |
| Q2 | 7 | Valides-tu les deux nouvelles phrases (saisie et valideur) ? | A. oui ; B. autre formulation de l'équipe | **A** (fond identique, neutre, plus exact) |
| Q3 | 8 | Que met-on après le nom du valideur ? | A. rôle dans l'application (manager / RH référent·e) ; B. poste du CSV ; C. A sur les listes, B dans le détail | **C** (le poste des désignés du fichier est trompeur : PDG, DSI) |
| Q4 | 9 | Lève-t-on QM-02 (D-051) pour nommer le RH désigné au demandeur ? | A. oui, au demandeur seulement ; B. non, « service RH » partout | **A** ; RG-GTA-62 garde « service RH » ; repli = « service RH » |
| Q5 | 10 | Où va la délégation ? | A. 4e onglet de « Absences et congés » (RH désigné, vue RH) ; B. nouvelle rubrique « Gestion des absences » ; C. statu quo | **A** (−1 entrée de menu, D-075) |
| Q6 | 11 | Périmètre de « poser depuis la vue Collaborateur » ? | A. poser, brouillon, envoyer seulement, RH **et** manager ; B. A + tout « Mes absences » ; C. RH seulement | **A avant le 15/12**, puis **B** si le temps le permet |
| Q7 | 12 | Étendre nom/prénom/poste/e-mail à la recherche du rapport et des rejets ? | A. oui ; B. non (D-055 maintenu) | **B** (D-026 : pas de donnée personnelle dans ces écrans) |
| Q8 | 13 | Ajoute-t-on une explication aux avertissements « Information » ? | A. oui, une phrase ; B. non | **A** (règle inchangée) |
| Q9 | 15 | Le tableau passe-t-il à 3 colonnes (obligatoire dans « Donnée ») ? | A. oui ; B. 4 colonnes, titres renommés | **A** |
| Q10 | 20 | Quel périmètre pour le CSV ? | A. CSV sur les 6 tableaux Excel ; B. A + autres tableaux ; C. pas de CSV | **A** ; autres tableaux **non** avant le gel (règle propre par module, avis rgpd-securite) |
| Q11 | 20 | Format du CSV ? | A. `;`, UTF-8 BOM, dates JJ/MM/AAAA ; B. `,` et AAAA-MM-JJ (comme l'import) | **A** (ouvre directement dans Excel français) |

**Décisions à consigner si l'équipe valide** (propositions pour l'orchestrateur) : D-xxx « Levée de QM-02 : RH désigné nommé au demandeur » ; D-xxx « Poser un congé = vue collaborateur » (RG-GTA-65 point 5, 96, 98) ; D-xxx « Délégation dans l'onglet Absences et congés » ; D-xxx « Export CSV sur les 6 tableaux, extension non retenue ».

---

## Tableau récapitulatif

| Point | Déjà fait ? | Effort | Règle à modifier | Arbitrage requis |
|---|---|---|---|---|
| 6 Commentaire qui ne se referme pas | Non | S (0,5 h) | Aucune (écran) | Q1 |
| 7 Message « risque de refuser » neutre | Non | S (1 h) | RG-GTA-69 pt 3 ; RG-GTA-86 | Q2 |
| 8 Prénom Nom + rôle du valideur | En partie (nom du manager seul) | M (4-6 h, avec 9) | RG-GTA-72 (+ pt 8) ; RG-GTA-85 inchangée | Q3 |
| 9 « Envoyé à X (RH référent·e) » | Non, contraire à D-051 / QM-02 | S-M (2-3 h, en plus de 8) | RG-GTA-72/73 ; RG-GTA-62 inchangée | Q4 (lève une décision) |
| 10 Délégation dans les absences | Non | S-M (3 h) ; B : M (5-6 h) | RG-GTA-80 inchangée ; RG-GTA-96 | Q5 |
| 11 RH pose depuis la vue Collaborateur | Non (prévu par RG-GTA-96, pas contrôlé) | M (3-4 h) ; complet L | RG-GTA-65 pt 5 ; RG-GTA-96 ; RG-GTA-98 ; RG-GTA-97 | Q6 |
| 12 Recherche partielle, sans n° de ligne | En partie (rapport et rejets : identifiant seul, D-055) | S (0,5 h) | Aucune | Q7 |
| 13 Avertissements corrigeables | Oui (code présent, recette en ligne à faire) | S (1-2 h, explications) | Aucune | Q8 |
| 14 Supprimer « dernier rapport » | Oui | 0 | Aucune | — |
| 15 Aide au format en tableau | En partie (4 colonnes) | S (1 h) | Aucune | Q9 |
| 16 Fusion historiques + incohérences | Oui (suite au point 3 pour le menu) | 0 | Aucune | — |
| 20 Export Excel et CSV de tous les grands tableaux | En partie (Excel sur 6 tableaux, pas de CSV) | M (4-6 h) ; extension L | RG-GTA-104, 107, 108, 109 ; S-RX-06 | Q10, Q11 |

**Total estimé** : environ **20 à 28 h** pour tout (hors extension de l'export à d'autres tableaux et hors « Mes absences » complet du point 11). Lot le plus urgent avant le 15/12 : points 7, 11 (minimal), 8 + 9 et 6 (≈ 12 h). Rien n'est codé tant que l'équipe n'a pas validé (D-075).

---

## À transmettre

- **rgpd-securite** : (1) nom du valideur et du RH désigné affichés au seul demandeur, jamais en vue partagée ; (2) lever QM-02 sans exposer un manager inactif ni 1015 ; (3) CSV : neutralisation par apostrophe, BOM, mêmes colonnes, trace du format ; (4) contrôle serveur de la vue pour poser un congé (CT à ajouter : RH en vue RH, manager en vue manager, appel direct) ; (5) rappel du risque R-ABS-03 (RH désignés = PDG/DSI).
- **ux-ui** : messages des points 6, 7, 8, 9, 11 (bouton « Retirer le commentaire », phrases d'alerte, « Envoyer à Adrien FRANCOIS », « Passe en Vue collaborateur »), 4e onglet « Délégation », tableau d'aide au format à 3 colonnes, choix Excel / CSV dans la fenêtre d'export, élision « qu'Adrien ».
- **testeur-qa** : cas de recette de `plan-absences.md` où 1002 ou 1091 posent un congé (préciser la vue) ; recette en ligne des corrections d'avertissements (point 13).
