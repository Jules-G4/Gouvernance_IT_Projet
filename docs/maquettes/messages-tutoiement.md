# Lot de réécriture au tutoiement — import CSV et connexion

> **Auteur** : agent ux-ui — **Création** : 18/11/2026
> **Statut** : **Proposé** — à relire et valider par l'équipe (QJ-01, tranchée « oui » par D-042 sur le principe ; le **texte** de ce lot reste à valider). Tant que le lot n'est pas validé, le développeur garde les textes validés de `docs/maquettes/import-csv.md` (D-039).
> **Périmètre** : tous les messages et libellés **déjà validés** de l'import et de la connexion (`docs/maquettes/import-csv.md` : connexion §10, accès refusé §11, bannières §9, écran d'import §3, fenêtres de confirmation §3.3 et §6.9, rapport §4, catalogue M-IMP-xx §13, écran « Incohérences à traiter » §6 et M-INC-xx §6.10, historiques §7 et §8, badges §12, libellés §13.7), plus la **correction D-045** (taux « 0,8% »).
> **Sources** : `docs/maquettes/import-csv.md` (validée, D-039) ; `docs/charte-graphique.md` §6 (ton) ; `docs/maquettes/plan-refonte-jules.md` (validé, D-042) ; `docs/decisions.md` (D-037, D-042, D-045) ; `docs/regles/import-csv.md` (RG-GTA-17, 18).

---

## 1. Règles de réécriture appliquées

1. **Sens inchangé, mêmes informations** : chaque message garde ce qui s'est passé, pourquoi, quoi faire et la conséquence. Aucune information retirée, aucune ajoutée (sauf D-045, section 13).
2. **Tutoiement** : vous → tu, votre → ton / ta, impératifs à la 2e personne du singulier (vérifiez → vérifie, choisissez → choisis, réimportez-le → réimporte-le).
3. **Phrases courtes**, « ce qui s'est passé + quoi faire » (charte §6).
4. **Pas d'humour sur un sujet sensible** : refus d'import, données d'une personne, connexion, accès refusé, rejet d'une ligne. Les formules légères de Jules (« C'est fait ! ») sont réservées aux réussites.
5. **Connexion neutre** : le **même message** pour un e-mail inconnu, un mauvais mot de passe et une personne sans compte (ligne rejetée ou en incohérence). Il ne dit jamais lequel des deux est faux.
6. **Codes inchangés** : M-IMP-xx et M-INC-xx gardent leur numéro. Les textes du §13.7 et des écrans qui n'avaient pas de code reçoivent ici un code de lot (M-CNX, M-ACC, M-BAN, M-ECR, M-CONF, M-RAP, M-ILS, M-DEC, M-HIS, M-JUL) pour faciliter la relecture et la recette ; ces codes ne s'affichent pas.
7. **Textes sans vouvoiement** (raisons impersonnelles, compteurs, statuts, badges) : **inchangés**. Ils sont listés pour que le lot soit complet et que testeur-qa puisse tout cocher.
8. **Vocabulaire et statuts du CDC et de §13.7 inchangés** (Terminé / Refusé / Interrompu ; Rejet / Incohérence / Avertissement / Conversion ; En attente / Validée / Rejetée / Remplacée ; Actif / Inactif ; « collaborateur »).
9. Les valeurs entre `<…>` sont remplacées par les vraies valeurs, comme dans la maquette validée.

**Légende de la colonne « Changement »** : **T** = tutoiement seulement ; **T+** = tutoiement et phrase raccourcie ou réordonnée, sans perte d'information ; **=** = inchangé ; **H** = habillage « jules. » (titre de Jules ou marque) décidé par D-041/D-042, sans information nouvelle ; **N** = nouveau message (D-045).

---

## 2. Connexion (`import-csv.md` §10 ; plan R-01)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement, ton de la charte §6) | Changement |
|---|---|---|---|
| M-CNX-01 | E-mail inconnu **ou** mot de passe faux : « Identifiant ou mot de passe incorrect. Vérifiez votre e-mail professionnel et votre mot de passe. » | « Identifiant ou mot de passe incorrect. Vérifie ton e-mail professionnel et ton mot de passe. » | T — **neutre**, identique dans les deux cas |
| M-CNX-02 | Personne dont la ligne est en incohérence ou rejetée : même message que M-CNX-01 | Même message que M-CNX-01 (aucun compte n'existe ; rien ne laisse deviner pourquoi) | T |
| M-CNX-03 | Compte inactif : « Votre compte est inactif. Contactez le service RH. » | « Ton compte est inactif. Contacte le service RH. » | T |
| M-CNX-04 | Champ vide : « Saisissez votre e-mail professionnel. » | « Saisis ton e-mail professionnel. » | T |
| M-CNX-05 | Champ vide : « Saisissez votre mot de passe. » | « Saisis ton mot de passe. » | T |
| M-CNX-06 | Session coupée (personne devenue inactive) : « Votre session a été fermée car votre compte n'est plus actif. Contactez le service RH. » | « Ta session a été fermée car ton compte n'est plus actif. Contacte le service RH. » | T |
| M-CNX-07 | Session expirée : « Votre session a expiré. Reconnectez-vous pour continuer. » | « Ta session a expiré. Reconnecte-toi pour continuer. » | T (la durée de 30 min n'est pas ajoutée : même information qu'avant) |
| M-CNX-08 | « Mot de passe oublié ? Contactez le service RH. » (texte sans lien) | « Mot de passe oublié ? Demande à ton service RH. » (texte **sans lien**, QJ-03) | T |
| M-CNX-09 | Titre du cadre : « Connexion » ; sous-titre de l'application : « Gestion des temps et des talents » | Titre : « Content de te revoir » ; sous-titre : « Connecte-toi pour voir ce que Jules t'a préparé. » | H (plan R-01) |
| M-CNX-10 | Libellés : « E-mail professionnel », « Mot de passe », bouton « Afficher », bouton « Se connecter » | **Inchangés** ; libellé accessible du bouton « Afficher » : « Afficher le mot de passe » | = |
| M-CNX-11 | — (pas d'encart dans la maquette validée) | Encart : « Comptes de démo : RH, manager et collaborateur. Les adresses et le mot de passe sont indiqués dans le README. » — ni mot de passe ni adresse affichés (RJ-13) | H (plan R-01) |
| M-CNX-12 | — | Bulle de Jules (panneau d'accueil) : « Salut ! Moi c'est Jules. On se connecte ? » | H (plan R-01) |

---

## 3. Page « Accès refusé » (`import-csv.md` §11 ; plan R-09, QJ-02)

Même page et même texte pour **toutes** les adresses refusées (existantes ou non) et pour une **action** refusée par le serveur (P-07). Aucune mention de « 403 », d'import, d'incohérence, de rapport, ni « cette page n'existe pas ».

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-ACC-01 | Titre : « Accès refusé » | Titre : « Oups, cette page n'est pas pour toi. » (texte retenu par QJ-02, D-042 ; « page », jamais « fiche ») | H |
| M-ACC-02 | « Vous n'avez pas les droits nécessaires pour afficher cette page. Si vous pensez qu'il s'agit d'une erreur, contactez le service RH. » | « Tu n'as pas les droits pour afficher cette page. Si tu penses que c'est une erreur, contacte le service RH. » | T |
| M-ACC-03 | Bouton : « Retour à mon accueil » | « Retour à mon accueil » | = |
| M-ACC-04 | — | Mention en petit sous le bouton : « Accès refusé » (le mot exact de §13.7 reste présent) | H |
| M-ACC-05 | Action refusée par le serveur : même texte que M-ACC-02 | Toast d'erreur (ne se ferme pas seul) : « Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH. » | T+ — **à confirmer** (Q-TU-02) |
| M-ACC-06 | Titre de l'onglet : — | « Accès refusé — jules. » (sans nom ni identifiant) | H |

---

## 4. Bannières d'accueil du RH_ADMIN (`import-csv.md` §9 ; plan R-02, E-02)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-BAN-01 | Titre d'accueil : « Bonjour Isabelle » | « Salut Isabelle ! » (JulesHero) | H |
| M-BAN-02 | « 6 lignes d'import attendent une décision (incohérences). Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et les fiches concernées ne sont pas mises à jour. » | « 6 lignes d'import attendent une décision (incohérences). Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et leurs fiches ne sont pas mises à jour. » | T+ (aucun vouvoiement ; seulement « les fiches concernées » → « leurs fiches ») |
| M-BAN-03 | Singulier : « 1 ligne d'import attend une décision (incohérence). … » | « 1 ligne d'import attend une décision (incohérence). … » | = |
| M-BAN-04 | « Dont 1 ligne qui concerne votre propre fiche : une autre personne RH_ADMIN doit la traiter. » | « Dont 1 qui concerne ta propre fiche : une autre personne RH_ADMIN doit la traiter. » | T |
| M-BAN-05 | Toutes les lignes restantes concernent la personne : « 1 ligne d'import concerne votre propre fiche et attend la décision d'une autre personne RH_ADMIN. ▸ Consulter » | « 1 ligne d'import concerne ta propre fiche et attend la décision d'une autre personne RH_ADMIN. ▸ Consulter » | T |
| M-BAN-06 | Lien : « ▸ Traiter les incohérences » | « Traiter les incohérences » (bouton) | = |
| M-BAN-07 | « Dernier import (02/12/2026 à 14:30) : 2 lignes rejetées. Corrigez-les dans votre fichier, puis réimportez-le. ▸ Voir le rapport » | « Dernier import (02/12/2026 à 14:30) : 2 lignes rejetées. Corrige-les dans ton fichier, puis réimporte-le. ▸ Voir le rapport » | T |
| M-BAN-08 | Bouton « Fermer × », libellé accessible « Fermer l'alerte sur le dernier import » | Inchangé | = |
| M-BAN-09 | Téléphone : « Sans décision : pas de compte, fiche non mise à jour. Dont 1 qui vous concerne : une autre personne RH_ADMIN doit la traiter. » | « Sans décision : pas de compte, fiche non mise à jour. Dont 1 qui te concerne : une autre personne RH_ADMIN doit la traiter. » | T |
| M-BAN-10 | Menu téléphone : libellé accessible « Menu, 6 incohérences à traiter » | Barre du bas (QJ-04) : « Admin, 6 incohérences à traiter » | H (voir Q-TU-01) |

---

## 5. Écran d'import (`import-csv.md` §3)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-ECR-01 | Titre de l'onglet : « Import des collaborateurs — SIRH » | « Import des collaborateurs — jules. » | H |
| M-ECR-02 | « Importez le fichier CSV des collaborateurs. Les collaborateurs déjà présents sont mis à jour à partir de leur identifiant ; personne n'est supprimé. » | « Importe le fichier CSV des collaborateurs. Ceux qui sont déjà présents sont mis à jour à partir de leur identifiant ; personne n'est supprimé. » | T |
| M-ECR-03 | « Déposez votre fichier .csv ici ou [ Choisir un fichier ] » | « Dépose ton fichier .csv ici ou [ Choisir un fichier ] » | T |
| M-ECR-04 | « Fichier .csv · 1 Mo maximum · 5 000 lignes maximum » | Inchangé | = |
| M-ECR-05 | « ▸ Format attendu (cliquer pour afficher) » | « ▸ Format attendu (clique pour l'afficher) » | T |
| M-ECR-06 | Contenu du bloc « Format attendu » (colonnes, séparateur, dates, accents, valeurs autorisées, taux, caractères interdits, soldes) | **Inchangé** (texte impersonnel) — sauf la ligne du taux, voir M-ECR-07 | = |
| M-ECR-07 | « Taux de temps de travail : entre 0 et 1 (0.8 = 80 %). » | « Taux de temps de travail : entre 0 et 1 (0.8 = 80 %), sans symbole %. » — **à confirmer** avec D-045 (Q-TU-03) | T+ |
| M-ECR-08 | « Dernier import : 30/11/2026 à 10:15 par Isabelle LEFEVRE — Terminé — 98 importées, 2 rejetées, 0 en incohérence. ▸ Voir le rapport » | Inchangé | = |
| M-ECR-09 | « [OK] Fichier prêt : `<nom>` · Taille : `<taille>` · [ Changer de fichier ] » ; boutons « Annuler » / « Lancer l'import » | Inchangé | = |
| M-ECR-10 | Bouton « Choisir un autre fichier » (après refus) | Inchangé | = |
| M-ECR-11 | Import en cours : « Cela prend en général quelques secondes. Ne relancez pas l'import. » | Titre de Jules : « Je m'en occupe… » ; texte : « Ça prend en général quelques secondes. Ne relance pas l'import. » | T + H |
| M-ECR-12 | Étapes : « 1. Lecture du fichier · 2. Contrôle des lignes · 3. Enregistrement » ; bouton « Import en cours… » (inactif) | Inchangé | = |
| M-ECR-13 | Bouton du refus en entier : « [ Importer un fichier corrigé ] » | Inchangé | = |

---

## 6. Fenêtre de confirmation de l'import (`import-csv.md` §3.3, §3.6)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-CONF-01 | Titre : « Confirmer l'import » | Inchangé | = |
| M-CONF-02 | « Vous allez importer « `<nom>` ». » | « Tu vas importer « `<nom>` ». » | T |
| M-CONF-03 | « Les nouveaux identifiants seront créés, avec un compte de connexion. » | Inchangé | = |
| M-CONF-04 | « Les identifiants déjà présents seront mis à jour. Leurs soldes CP et RTT ne seront pas modifiés. » | Inchangé | = |
| M-CONF-05 | « Aucun collaborateur ne sera supprimé. » | Inchangé | = |
| M-CONF-06 | « Les lignes en erreur seront rejetées ; les lignes avec une valeur inconnue attendront votre décision (incohérences). Tout le reste sera importé. Le rapport vous dira tout. » | « Les lignes en erreur seront rejetées ; celles avec une valeur inconnue attendront ta décision (incohérences). Tout le reste sera importé. Le rapport te dira tout. » | T |
| M-CONF-07 | Téléphone : « Lignes en erreur rejetées ; valeurs inconnues : votre décision (incohérences). » | « Lignes en erreur rejetées ; valeurs inconnues : ta décision (incohérences). » | T |
| M-CONF-08 | Boutons « Annuler » / « Confirmer l'import » (focus sur « Annuler ») | Inchangés | = |

---

## 7. Rapport d'import (`import-csv.md` §4)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-RAP-01 | Bilan : « 98 collaborateurs sur 100 ont été importés (73 actifs, 25 inactifs). » | Titre de Jules (statut Terminé) : « C'est fait ! 98 collaborateurs sur 100 sont importés. » ; ligne : « 73 actifs, 25 inactifs. » | H (aucune valeur sensible citée, RJ-06) |
| M-RAP-02 | « 2 lignes ont été rejetées : corrigez-les dans votre fichier, puis réimportez-le. Les collaborateurs déjà importés ne seront pas dupliqués. » | « 2 lignes rejetées : corrige-les dans ton fichier, puis réimporte-le. Les collaborateurs déjà importés ne seront pas dupliqués. » | T+ |
| M-RAP-03 | « Aucune ligne en incohérence : aucune décision à prendre. » | Inchangé | = |
| M-RAP-04 | « 6 lignes sont en incohérence : elles attendent la décision d'un RH_ADMIN. Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et les fiches concernées ne sont pas modifiées. ▸ Traiter les incohérences » | Inchangé | = |
| M-RAP-05 | « 61 avertissements sur 48 lignes : ces collaborateurs sont importés ; vérifiez-les. » | « 61 avertissements sur 48 lignes : ces collaborateurs sont importés ; vérifie-les. » | T |
| M-RAP-06 | Bloc 1 : « Votre fichier n'était pas exactement au format attendu ; il a été converti sans perte. » | « Ton fichier n'était pas exactement au format attendu : il a été converti sans perte. » | T |
| M-RAP-07 | « Seuls ces 14 intitulés sont corrigés ; tout autre intitulé est importé tel quel. » | Inchangé | = |
| M-RAP-08 | Filtre vide : « Aucune anomalie ne correspond à ce filtre. ▸ Afficher toutes les anomalies » | Inchangé | = |
| M-RAP-09 | « [OK] Aucune anomalie : toutes les lignes ont été importées sans avertissement. » | Inchangé | = |
| M-RAP-10 | Rapport rouvert : « Rapport consulté depuis l'historique. Les salaires et dates de naissance fautifs sont masqués : consultez votre fichier source si besoin. » | « Rapport consulté depuis l'historique. Les salaires et dates de naissance fautifs sont masqués : consulte ton fichier source si besoin. » | T |
| M-RAP-11 | Rapport refusé : « Import refusé : colonne obligatoire absente : email. Aucun collaborateur n'a été importé ni modifié. À corriger : ajoutez la colonne « email » dans la ligne 1 de votre fichier (le nom doit être écrit exactement ainsi), remplissez-la pour chaque collaborateur, puis relancez l'import. » | « Import refusé : colonne obligatoire absente : email. Aucun collaborateur n'a été importé ni modifié. À corriger : ajoute la colonne « email » dans la ligne 1 de ton fichier (le nom doit être écrit exactement ainsi), remplis-la pour chaque collaborateur, puis relance l'import. » | T |
| M-RAP-12 | Téléphone : « 2 lignes rejetées : à corriger puis réimporter » ; « 98 sur 100 importés (73 actifs, 25 inactifs) » | Inchangés | = |
| M-RAP-13 | Compteurs, colonnes du tableau, niveaux, liens (« ▸ Voir les rejets », « ▸ Incohérences à traiter », « ▸ Voir les avertissements », « ▸ Voir les collaborateurs importés », « Importer un fichier corrigé », « Afficher 25 de plus ») | Inchangés | = |
| M-RAP-14 | — | Statut Refusé ou Interrompu : **pas** de formule légère ; titre neutre = le message de refus (M-IMP-01 à 11) | Règle de ton |

---

## 8. Catalogue M-IMP (`import-csv.md` §13)

### 8.1 Fichier refusé (rien n'est importé)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-IMP-01 | « Seuls les fichiers .csv sont acceptés. « `<nom>` » n'est pas un fichier .csv. Dans Excel, choisissez Fichier › Enregistrer sous › « CSV UTF-8 » ou « CSV (séparateur : point-virgule) », puis déposez le nouveau fichier. » | « Seuls les fichiers .csv sont acceptés. « `<nom>` » n'est pas un fichier .csv. Dans Excel, choisis Fichier › Enregistrer sous › « CSV UTF-8 » ou « CSV (séparateur : point-virgule) », puis dépose le nouveau fichier. » | T (les deux formats Excel sont conservés) |
| M-IMP-02 | « Fichier trop volumineux : `<taille>` pour 1 Mo maximum. Vérifiez qu'il s'agit bien du fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistrez-le de nouveau au format CSV. » | « Fichier trop volumineux : `<taille>` pour 1 Mo maximum. Vérifie que c'est bien le fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistre-le de nouveau au format CSV. » | T |
| M-IMP-03 | « Fichier trop long : `<n>` lignes pour 5 000 maximum. Découpez-le en plusieurs fichiers et importez-les l'un après l'autre. » | « Fichier trop long : `<n>` lignes pour 5 000 maximum. Découpe-le en plusieurs fichiers et importe-les l'un après l'autre. » | T |
| M-IMP-04 | « Le fichier n'est pas un CSV lisible. Il s'agit peut-être d'un classeur Excel ou d'un PDF renommé en .csv. Ouvrez-le dans Excel et enregistrez-le au format CSV, puis déposez-le de nouveau. » | « Le fichier n'est pas un CSV lisible. C'est peut-être un classeur Excel ou un PDF renommé en .csv. Ouvre-le dans Excel, enregistre-le au format CSV, puis dépose-le de nouveau. » | T |
| M-IMP-05 | « Le fichier ne contient aucun collaborateur : seule la ligne d'en-tête est présente. Vérifiez que vous avez déposé le bon fichier. » / « Le fichier est vide. Vérifiez que vous avez déposé le bon fichier. » | « Le fichier ne contient aucun collaborateur : seule la ligne d'en-tête est présente. Vérifie que tu as déposé le bon fichier. » / « Le fichier est vide. Vérifie que tu as déposé le bon fichier. » | T |
| M-IMP-06 | « Import refusé : colonne obligatoire absente : `email`. Aucun collaborateur n'a été importé ni modifié. Ajoutez cette colonne dans la ligne 1 de votre fichier (le nom doit être écrit exactement ainsi), puis relancez l'import. » (pluriel : « colonnes obligatoires absentes : … ») | « Import refusé : colonne obligatoire absente : `email`. Aucun collaborateur n'a été importé ni modifié. Ajoute cette colonne dans la ligne 1 de ton fichier (le nom doit être écrit exactement ainsi), puis relance l'import. » (pluriel inchangé) | T |
| M-IMP-07 | « Import refusé : aucune colonne n'a été reconnue dans la ligne 1. Le séparateur doit être la virgule ou le point-virgule. Dans Excel, enregistrez le fichier au format « CSV UTF-8 » ou « CSV (séparateur : point-virgule) ». » | « Import refusé : aucune colonne n'a été reconnue dans la ligne 1. Le séparateur doit être la virgule ou le point-virgule. Dans Excel, enregistre le fichier au format « CSV UTF-8 » ou « CSV (séparateur : point-virgule) ». » | T |
| M-IMP-08 | « Import refusé : la colonne `<nom>` apparaît deux fois dans la ligne 1. Supprimez l'une des deux colonnes, puis relancez l'import. » | « Import refusé : la colonne `<nom>` apparaît deux fois dans la ligne 1. Supprime l'une des deux, puis relance l'import. » | T |
| M-IMP-09 | « Un import est déjà en cours. Réessayez dans quelques instants. Le résultat apparaîtra dans l'historique des imports. » | « Un import est déjà en cours. Réessaie dans quelques instants. Le résultat apparaîtra dans l'historique des imports. » | T |
| M-IMP-10 | « Import interrompu : aucune donnée n'a été enregistrée. Votre base est restée dans l'état d'avant l'import. Relancez l'import ; si le problème se reproduit, signalez-le à l'équipe projet. » | « Import interrompu : aucune donnée n'a été enregistrée. La base est restée dans l'état d'avant l'import. Relance l'import ; si le problème se reproduit, signale-le à l'équipe projet. » | T |
| M-IMP-11 | « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Aucun collaborateur n'a été importé ni modifié. Vérifiez les colonnes `profil_acces` et `date_fin_contrat`, puis relancez l'import. » | « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Aucun collaborateur n'a été importé ni modifié. Vérifie les colonnes `profil_acces` et `date_fin_contrat`, puis relance l'import. » | T |
| M-IMP-12 | « Choisissez d'abord un fichier .csv. » | « Choisis d'abord un fichier .csv. » | T |

### 8.2 Ligne rejetée automatiquement — « Ce qui a été fait » : « Ligne non importée, aucun compte créé. » (inchangé)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-IMP-20 | « Valeur obligatoire manquante. À corriger : renseignez `<colonne>`. » | « Valeur obligatoire manquante. À corriger : renseigne `<colonne>`. » | T |
| M-IMP-21 | « Ligne malformée : `<n>` champs trouvés, 19 attendus. Il manque ou il y a en trop un séparateur ; une valeur contenant une virgule doit être entre guillemets. » | Inchangé | = |
| M-IMP-22 | « Date invalide : `<valeur>` n'existe pas dans le calendrier. À corriger : saisissez une date réelle au format AAAA-MM-JJ ou JJ/MM/AAAA. » | « Date invalide : `<valeur>` n'existe pas dans le calendrier. À corriger : saisis une date réelle au format AAAA-MM-JJ ou JJ/MM/AAAA. » | T |
| M-IMP-23 | « Date non reconnue : `<valeur>`. Formats acceptés : AAAA-MM-JJ (ex. 2015-09-01) ou JJ/MM/AAAA (ex. 01/09/2015). » | Inchangé | = |
| M-IMP-24 | « Identifiant invalide : `<valeur>`. L'identifiant doit être un nombre entier (ex. 1042). » | Inchangé | = |
| M-IMP-25 | « Identifiant `<id>` déjà présent ligne `<n>`. À corriger : attribuez un identifiant unique ou supprimez la ligne en double. » | « Identifiant `<id>` déjà présent ligne `<n>`. À corriger : attribue un identifiant unique ou supprime la ligne en double. » | T |
| M-IMP-26 | « Adresse e-mail invalide : `<valeur>`. Forme attendue : prenom.nom@entreprise.fr. » | Inchangé | = |
| M-IMP-27 | « Adresse déjà utilisée ligne `<n>` (`<id>`). L'e-mail sert d'identifiant de connexion et doit être unique. À corriger : donnez une adresse différente à l'un des deux. » | « Adresse déjà utilisée ligne `<n>` (`<id>`). L'e-mail sert d'identifiant de connexion et doit être unique. À corriger : donne une adresse différente à l'un des deux. » | T |
| M-IMP-28 | « Adresse déjà utilisée par le collaborateur `<id>` dans l'application. À corriger : choisissez une autre adresse. » | « Adresse déjà utilisée par le collaborateur `<id>` dans l'application. À corriger : choisis une autre adresse. » | T |
| M-IMP-32 | « Nombre attendu, valeur reçue « `<valeur>` ». À corriger : chiffres uniquement, avec un point décimal (ex. 3200.00 ; 12.5), sans espace ni symbole € ou %. » | Inchangé (voir Q-TU-03 pour le « % ») | = |
| M-IMP-35 | « La date de fin de contrat (`<date>`) est antérieure à la date d'embauche (`<date>`). À corriger : vérifiez les deux dates. » | « La date de fin de contrat (`<date>`) est antérieure à la date d'embauche (`<date>`). À corriger : vérifie les deux dates. » | T |
| M-IMP-36 | « Valeur trop longue (`<n>` caractères, maximum 255). À corriger : raccourcissez la valeur. » | « Valeur trop longue (`<n>` caractères, maximum 255). À corriger : raccourcis la valeur. » | T |
| M-IMP-37 | « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ (protection contre les formules de tableur). À corriger : retirez ce caractère en début de cellule. » | « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ (protection contre les formules de tableur). À corriger : retire ce caractère en début de cellule. » | T |

### 8.3 Ligne en incohérence — « Ce qui a été fait » : « En attente de décision RH (pas de compte ; fiche existante non modifiée). ▸ Traiter » (inchangé)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-IMP-29 | « Type de contrat « `<valeur>` » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance. » | Inchangé | = |
| M-IMP-30 | « Profil d'accès « `<valeur>` » non autorisé. Valeurs autorisées : RH_ADMIN, MANAGER, COLLABORATEUR. » | Inchangé | = |
| M-IMP-31 | « Code service « `<valeur>` » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT. » | Inchangé | = |
| M-IMP-33 | « Taux de temps de travail hors limites : `<valeur>`. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein). » ; proposition si entre 1 et 100 : « `<valeur>` → `<valeur ÷ 100>` ? » | Inchangé (concerne « 80 », « 80% », « 150 », « 0 », « −0,5 ») | = |
| **M-IMP-33b** | **Nouveau (D-045)** — voir section 13 | Voir section 13 | N |
| M-IMP-34 | « Salaire brut mensuel nul ou négatif : `<valeur>` » (valeur masquée hors écran de fin d'import et dans la liste des incohérences) | Inchangé | = |
| M-IMP-44 | « Manager `<id>` introuvable (aucun collaborateur ne porte cet identifiant). » | Inchangé | = |

### 8.4 Ligne importée avec avertissement

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-IMP-40 à 45 | Raisons et « Ce qui a été fait » (contrat échu, embauche à venir, manager inactif, aucun manager, propre manager) | Inchangés (aucun vouvoiement) | = |
| M-IMP-46 | « Boucle hiérarchique détectée : `<id A>` → `<id B>` → `<id A>`. » / « Lien vers le manager supprimé pour cette ligne. À corriger : vérifiez la colonne id_manager. » | « … » / « Lien vers le manager supprimé pour cette ligne. À corriger : vérifie la colonne id_manager. » | T |
| M-IMP-47 à 50 | (manager sans profil MANAGER, freelance, CDD ou stage sans date de fin, date de fin pour un CDI…) | Inchangés | = |
| M-IMP-51 | « Âge à l'embauche inférieur à 16 ans : vérifiez la date de naissance et la date d'embauche. » | « Âge à l'embauche inférieur à 16 ans : vérifie la date de naissance et la date d'embauche. » | T |
| M-IMP-52 à 55 | (solde négatif, solde différent au réimport, profil modifié, salaire modifié) | Inchangés | = |
| M-IMP-56 | « Cet import modifie votre propre fiche (`<id>`) : `<champs modifiés>`. » | « Cet import modifie ta propre fiche (`<id>`) : `<champs modifiés>`. » | T |
| M-IMP-57 à 59, 66 à 68 | (colonne facultative absente, colonne ignorée, collaborateurs absents du fichier, stagiaire, classification, manager en attente) | Inchangés | = |

### 8.5 Conversions

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-IMP-60 à 64 | (accents, séparateur, dates, nombres, intitulés de poste) | Inchangés | = |
| M-IMP-65 | « Aucune conversion : votre fichier était déjà au format attendu. » | « Aucune conversion : ton fichier était déjà au format attendu. » | T |

---

## 9. Écran « Incohérences à traiter » (`import-csv.md` §6)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-ILS-01 | Titre de l'onglet : « Incohérences à traiter — SIRH » | « Incohérences à traiter — jules. » | H |
| M-ILS-02 | Intro : « Ces lignes d'import contiennent une valeur inconnue ou impossible. Elles ne sont ni importées ni rejetées : un RH_ADMIN doit corriger puis valider, ou rejeter. Tant qu'elles attendent, la personne n'a pas de compte (nouvelle personne) ou sa fiche reste inchangée. » | Inchangé | = |
| M-ILS-03 | « 6 lignes en attente, dont 1 qui concerne votre propre fiche. » | « 6 lignes en attente, dont 1 qui concerne ta propre fiche. » | T |
| M-ILS-04 | Mention de liste : « [i] Concerne votre propre fiche » ; bouton « Consulter » | Badge : « Concerne ta propre fiche » ; bouton « Consulter » | T |
| M-ILS-05 | Téléphone : « Concerne votre propre fiche : une autre personne RH_ADMIN doit la traiter. » | « Concerne ta propre fiche : une autre personne RH_ADMIN doit la traiter. » | T |
| M-ILS-06 | Téléphone : « Ces lignes attendent la décision d'un RH_ADMIN. 6 en attente, dont 1 qui concerne votre propre fiche. » | « Ces lignes attendent la décision d'un RH_ADMIN. 6 en attente, dont 1 qui concerne ta propre fiche. » | T |
| M-ILS-07 | Liste vide : « Aucune incohérence à traiter. Toutes les lignes des imports ont été importées ou rejetées. ▸ Voir l'historique des rejets » | Inchangé (JulesState, pose `jules-ordi`) | = / H |
| M-ILS-08 | Chargement : « Chargement des incohérences… » | Inchangé | = |
| M-ILS-09 | Erreur : « La liste n'a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page. Aucune décision n'a été perdue. [ Recharger ] » | « La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue. [ Recharger ] » (pas de « Oups » : message d'erreur sur des données de personnes, ton neutre) | T |
| M-ILS-10 | Nouvelle personne : « Nouvelle personne : aucune fiche n'existe. Si vous validez, la fiche et le compte de connexion seront créés. Si vous rejetez, rien ne sera créé. » | « Nouvelle personne : aucune fiche n'existe. Si tu valides, la fiche et le compte de connexion seront créés. Si tu rejettes, rien ne sera créé. » | T |
| M-ILS-11 | Déjà en base : « Collaborateur déjà présent : sa fiche n'a pas été modifiée par cet import. Si vous validez, toutes les colonnes ci-dessous qui changent seront mises à jour en une fois. Ses soldes CP et RTT ne seront pas modifiés. Si vous rejetez, la fiche reste inchangée. » | « Collaborateur déjà présent : sa fiche n'a pas été modifiée par cet import. Si tu valides, toutes les colonnes ci-dessous qui changent seront mises à jour en une fois. Ses soldes CP et RTT ne seront pas modifiés. Si tu rejettes, la fiche reste inchangée. » | T |
| M-ILS-12 | Téléphone : « Collaborateur déjà présent : fiche non modifiée. Si vous validez, tout ce qui change est appliqué ; soldes CP et RTT inchangés. » | « Collaborateur déjà présent : fiche non modifiée. Si tu valides, tout ce qui change est appliqué ; soldes CP et RTT inchangés. » | T |
| M-ILS-13 | Titre de bloc : « AVERTISSEMENTS QUI S'APPLIQUERONT SI VOUS VALIDEZ » | « Avertissements qui s'appliqueront si tu valides » | T |
| M-ILS-14 | Titre de bloc : « AUTRES COLONNES QUI CHANGENT — lecture seule, appliquées si vous validez » | « Autres colonnes qui changent — lecture seule, appliquées si tu valides » | T |
| M-ILS-15 | Listes : « Choisissez un type de contrat » ; « Choisissez un code » ; « Choisissez un profil : RH_ADMIN, MANAGER ou COLLABORATEUR » | « Choisis un type de contrat » ; « Choisis un code » ; « Choisis un profil : RH_ADMIN, MANAGER ou COLLABORATEUR » | T |
| M-ILS-16 | Taux : « Proposition : 80 a sans doute été saisi en pourcentage. Convertir 80 en 0,8 ? » ; « [OK] Conversion acceptée : 0,8 · ▸ Changer » ; « Il ne reste plus qu'à valider la ligne. » | Inchangés | = |
| M-ILS-17 | « Conversion refusée. Saisissez le taux : » | « Conversion refusée. Saisis le taux : » | T |
| M-ILS-18 | « Sans manager » : « Ses absences et entretiens seront traités par le RH_ADMIN désigné pour son service. » ; « Le profil d'accès détermine ce que la personne pourra voir et faire. » ; « Rechercher par nom ou identifiant… » | Inchangés | = |
| M-ILS-19 | Ligne qui concerne la personne connectée : « Cette ligne concerne votre propre fiche : elle doit être traitée par une autre personne RH_ADMIN. Vous pouvez la consulter, mais pas la corriger, la valider ni la rejeter. » | « Cette ligne concerne ta propre fiche : une autre personne RH_ADMIN doit la traiter. Tu peux la consulter, mais pas la corriger, la valider ni la rejeter. » | T |
| M-ILS-20 | Boutons : « Rejeter la ligne », « Corriger et valider », « Accepter la conversion », « Refuser la conversion », « Afficher » / « Masquer », « ▸ Retour à la liste », « (non modifiable) », « valeur masquée (salaire) » | Inchangés (§13.7) | = |

### 9.1 Fenêtres de décision (`import-csv.md` §6.9)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-DEC-01 | Titres : « Valider la ligne 102 (1101) ? » ; « Rejeter la ligne 102 (1101) ? » | Inchangés | = |
| M-DEC-02 | Puces de validation (fiche créée avec…, compte ouvert pour…, « Cette décision est définitive. Pour la modifier ensuite, il faudra réimporter une ligne corrigée. ») ; variante en base (« La fiche de 1004 … sera mise à jour … Ses soldes CP et RTT ne seront pas modifiés. ») | Inchangées | = |
| M-DEC-03 | Puces de rejet : « La ligne ne sera pas importée et son contenu sera effacé. » ; « Aucune fiche ni aucun compte ne sera créé pour 1101. » ; « Seule une trace minimale (identifiant, colonne, raison, motif) sera conservée dans l'historique des rejets. » | Inchangées | = |
| M-DEC-04 | « Cette décision est définitive. Pour importer cette personne plus tard, corrigez votre fichier et réimportez-le. » | « Cette décision est définitive. Pour importer cette personne plus tard, corrige ton fichier et réimporte-le. » | T |
| M-DEC-05 | Variante en base : « La fiche de 1004 reste inchangée : elle garde toutes ses valeurs actuelles. Les autres changements de cette ligne (salaire) ne sont pas appliqués. » | Inchangé | = |
| M-DEC-06 | « Motif du rejet * » ; liste : « Choisissez un motif » (Erreur de saisie dans le fichier / Personne inconnue / Doublon / Autre) | « Motif du rejet * » ; liste : « Choisis un motif » (4 motifs inchangés) | T |
| M-DEC-07 | « Commentaire (facultatif) » ; compteur « 0 / 255 » ; « N'indiquez aucune information personnelle (santé, situation familiale…). » | « Commentaire (facultatif) » ; « 0 / 255 » ; « N'indique aucune information personnelle (santé, situation familiale…). » | T |
| M-DEC-08 | Encadré : « Attention : ce rejet laisse 6 collaborateurs sans manager : 1018, 1020, 1022, 1023, 1025, 1027. Ils restent importés. Leurs absences et entretiens seront traités par le RH_ADMIN désigné pour leur service. » | Inchangé | = |
| M-DEC-09 | Boutons : « Annuler » / « Valider la ligne » / « Rejeter la ligne » | Inchangés | = |
| M-DEC-10 | Après décision : « Ligne 102 (1101) validée : la fiche de GIRAUD Inès a été créée et son compte ouvert. ▸ Voir la fiche » ; « Ligne 5 (1004) validée : la fiche de FONTAINE Christophe a été mise à jour. ▸ Voir la fiche » ; « Ligne 102 (1101) rejetée. Elle figure dans l'historique des rejets. » ; « Aucune incohérence à traiter. » | Inchangés (toast de succès ; pas de formule légère sur un **rejet**) | = |

### 9.2 Messages d'erreur M-INC (`import-csv.md` §6.10)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-INC-01 | « Cette ligne a déjà été traitée par `<Prénom NOM (id)>` le `<JJ/MM/AAAA à HH:MM>`. Votre décision n'a pas été enregistrée. ▸ Retour à la liste » | « Cette ligne a déjà été traitée par `<Prénom NOM (id)>` le `<JJ/MM/AAAA à HH:MM>`. Ta décision n'a pas été enregistrée. ▸ Retour à la liste » | T |
| M-INC-02 | « Ce choix de manager crée une boucle hiérarchique : `<id choisi>` a déjà `<id ligne>` au-dessus de lui (directement ou non). Choisissez un autre manager ou « Sans manager ». » | « Ce choix de manager crée une boucle hiérarchique : `<id choisi>` a déjà `<id ligne>` au-dessus de lui (directement ou non). Choisis un autre manager ou « Sans manager ». » | T |
| M-INC-03 | « Ce manager n'existe pas : aucun collaborateur ne porte l'identifiant `<id>`. Choisissez un collaborateur dans la liste ou « Sans manager ». » | « Ce manager n'existe pas : aucun collaborateur ne porte l'identifiant `<id>`. Choisis un collaborateur dans la liste ou « Sans manager ». » | T |
| M-INC-04 | « Profil d'accès inconnu : choisissez RH_ADMIN, MANAGER ou COLLABORATEUR. » | « Profil d'accès inconnu : choisis RH_ADMIN, MANAGER ou COLLABORATEUR. » | T |
| M-INC-05 | « Validation refusée : plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Choisissez un autre profil d'accès, ou rejetez la ligne. » | « Validation refusée : plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Choisis un autre profil d'accès, ou rejette la ligne. » | T |
| M-INC-06 | « Cette ligne concerne votre propre fiche : elle doit être traitée par une autre personne RH_ADMIN. » | « Cette ligne concerne ta propre fiche : une autre personne RH_ADMIN doit la traiter. » | T |
| M-INC-07 | « Choisissez une valeur pour `<libellé de la colonne>`. » | « Choisis une valeur pour `<libellé de la colonne>`. » | T |
| M-INC-08 | « Le taux de temps de travail doit être supérieur à 0 et au plus égal à 1 (ex. 0.8 pour 80 %). » | Inchangé | = |
| M-INC-09 | « Le salaire doit être supérieur à 0. Saisissez le salaire brut mensuel en euros (ex. 2150.00). » | « Le salaire doit être supérieur à 0. Saisis le salaire brut mensuel en euros (ex. 2150.00). » | T |
| M-INC-10 | « Nombre attendu : chiffres uniquement, avec un point décimal (ex. 2150.00), sans espace ni symbole € ou %. » | Inchangé | = |
| M-INC-11 | « Choisissez un motif de rejet. » | « Choisis un motif de rejet. » | T |
| M-INC-12 | « Commentaire trop long : `<n>` caractères pour 255 au maximum. » | Inchangé | = |
| M-INC-13 | « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @. » | Inchangé | = |
| M-INC-14 | « La ligne n'a pas pu être validée et a été rejetée : l'adresse `<email>` est maintenant utilisée par le collaborateur `<id>`. Elle figure dans l'historique des rejets. Pour l'importer, corrigez l'adresse dans votre fichier et réimportez-le. » | « La ligne n'a pas pu être validée et a été rejetée : l'adresse `<email>` est maintenant utilisée par le collaborateur `<id>`. Elle figure dans l'historique des rejets. Pour l'importer, corrige l'adresse dans ton fichier et réimporte-le. » | T |
| M-INC-15 | « Votre décision n'a pas pu être enregistrée (connexion interrompue). La ligne est toujours en attente. Réessayez. » | « Ta décision n'a pas pu être enregistrée (connexion interrompue). La ligne est toujours en attente. Réessaie. » | T |
| M-INC-16 | Page « Accès refusé » (§11) | Page « Accès refusé » au tutoiement (M-ACC-01 à 04) | T |

---

## 10. Historiques (`import-csv.md` §7, §8)

| Code | Texte validé (vouvoiement) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|
| M-HIS-01 | Rejets : « Toutes les lignes rejetées automatiquement ou par un RH_ADMIN, et les décisions prises sur les incohérences. Cet historique ne peut être ni modifié ni supprimé. Les noms ne sont pas affichés ; les salaires et dates de naissance sont masqués. » | Inchangé | = |
| M-HIS-02 | Téléphone : « Lecture seule. Noms non affichés ; salaires et dates de naissance masqués. » | Inchangé | = |
| M-HIS-03 | « Aucun rejet pour le moment. » | Inchangé (JulesState, pose `jules-ordi`) | = / H |
| M-HIS-04 | Imports : « Tous les imports, y compris le chargement initial. Le fichier déposé n'est pas conservé ; seuls son nom, sa taille et une empreinte le sont. Cet historique ne peut être ni modifié ni supprimé. » | Inchangé | = |
| M-HIS-05 | Statuts, types, colonnes, « Interrompu — aucune donnée enregistrée », « ▸ Voir le rapport », « ▸ Voir le motif », « Commentaire : — » | Inchangés | = |

---

## 11. Badges et mentions (`import-csv.md` §12)

| Code | Texte validé | Nouveau texte | Changement |
|---|---|---|---|
| M-BDG-01 | « Inactif » ; « Inactif — contrat échu le `<date>` » ; « Inactif — embauche à venir le `<date>` » | Inchangés (seul le rendu du badge change, QJ-06) | = |
| M-BDG-02 | « Non applicable (freelance) » ; « Non applicable (stagiaire) » ; « (négatif) » ; « Manager : … — inactif » ; « Équipe suivie par : … » ; « Manager : aucun » ; « Absences et entretiens traités par le RH_ADMIN désigné pour le service `<code>`. » ; « (hors freelances et stagiaires) » | Inchangés | = |

---

## 12. Textes de Jules ajoutés par l'habillage (plan validé, D-042)

Aucune information nouvelle : ce sont des titres ou des astuces qui accompagnent les messages ci-dessus.

| Code | Où | Texte | Remarque |
|---|---|---|---|
| M-JUL-01 | E-03, carte de barre latérale | « Jules vérifie — Chaque import est contrôlé : formats, doublons, managers inconnus. » | Astuce, aucune donnée |
| M-JUL-02 | E-10 / E-11, carte de barre latérale | « Cet historique ne peut être ni modifié ni supprimé. » | Rappel d'une règle validée |
| M-JUL-03 | E-05 | « Je m'en occupe… » | Voir M-ECR-11 |
| M-JUL-04 | E-06 (Terminé) | « C'est fait ! 98 collaborateurs sur 100 sont importés. » | Voir M-RAP-01 ; jamais sur Refusé / Interrompu |

---

## 13. Correction D-045 : taux saisi « 0,8% »

**Ce qui change** : D-045 décide qu'une valeur comme « 0,8% » se lit comme un **pourcentage** (0,8 % = 0,008 d'un temps plein), donc une valeur impossible, et que la ligne va **en incohérence**. Le message M-IMP-33 actuel dirait « hors limites : attendu entre 0 et 1 », ce qui serait **faux** : 0,008 est bien entre 0 et 1. Il faut donc un message qui explique **pourquoi** la valeur est impossible. Aucune **proposition de conversion** n'est faite : D-028 ne la prévoit que pour une valeur entre 1 et 100, et proposer « 0,8% → 0,8 » serait une nouvelle règle (question Q-TU-04).

| Code | Où | Texte au vouvoiement (si le lot n'est pas validé) | Nouveau texte (tutoiement) | Changement |
|---|---|---|---|---|
| **M-IMP-33b** | Rapport, colonne « Raison » (niveau Incohérence) | « Taux de temps de travail impossible : « `<valeur>` » se lit `<valeur>` %, soit `<valeur ÷ 100>` d'un temps plein. Attendu : un nombre entre 0 et 1, sans symbole % (ex. 0.8 pour 80 %, 1.0 pour un temps plein). » | Identique (aucun pronom) : « Taux de temps de travail impossible : « 0,8% » se lit 0,8 %, soit 0,008 d'un temps plein. Attendu : un nombre entre 0 et 1, sans symbole % (ex. 0.8 pour 80 %, 1.0 pour un temps plein). » | N |
| M-IMP-33b | Rapport, « Ce qui a été fait » | « En attente de décision RH (pas de compte ; fiche existante non modifiée). ▸ Traiter » | Inchangé | = |
| M-IMP-33b | Filtre « Raison » du rapport | « Taux impossible (lu comme un pourcentage) (`<n>`) » | Identique | N |
| M-ILS-21 | Liste des incohérences, colonne « Raison » | « Taux impossible (0,8 % = 0,008). » | Identique | N |
| M-ILS-22 | Détail, bloc « À corriger » | « Valeur du fichier : 0,8% · Raison : taux impossible : 0,8 % correspond à 0,008 d'un temps plein. Attendu : entre 0 et 1 (0.8 = 80 %). » puis champ « Nouveau taux * » (ex. 0.8 pour 80 %, 1.0 pour un temps plein), **sans** proposition de conversion | Identique (aucun pronom) | N |
| M-ILS-23 | Champ « Nouveau taux » vide à la validation | M-INC-07 : « Choisissez une valeur pour Taux de temps de travail. » | M-INC-07 : « Choisis une valeur pour Taux de temps de travail. » — **à confirmer** : pour un champ de saisie, « Saisis le taux de temps de travail. » serait plus juste (Q-TU-05) | T |

Lecture à voix haute (lecteurs d'écran) : écrire « 0,8 % » avec une espace insécable dans le texte explicatif, et garder « 0,8% » tel que saisi dans « Valeur du fichier ».

Cas de recette proposé pour testeur-qa (à relier à la correction du moteur par le développeur) : **Étant donné** une copie du fichier conforme où le `taux_temps_travail` de 1005 vaut `0,8%`, **quand** le RH_ADMIN l'importe, **alors** la ligne 6 est **en incohérence** (pas importée, pas rejetée), la raison affichée est M-IMP-33b avec « 0,008 », et **aucune** proposition de conversion n'apparaît dans le détail.

---

## 14. Questions pour l'équipe

| N° | Question | Recommandation ux-ui |
|---|---|---|
| **Q-TU-01** | Le §13.7 validé classe « **Admin** » parmi les libellés **à éviter**, mais la barre du bas retenue (QJ-04) a une entrée « Admin ». Garde-t-on « Admin » **uniquement** dans la barre du bas (place limitée), et « Administration » partout ailleurs ? | **Oui** : « Admin » dans la barre du bas seulement, avec le libellé accessible complet « Administration, 6 incohérences à traiter ». |
| **Q-TU-02** | Action refusée par le serveur (M-ACC-05) : même titre « Oups, cette page n'est pas pour toi. » que la page, ou un toast qui parle d'**action** ? | Toast : « Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH. », sans « Oups » (le mot « page » serait inexact). |
| **Q-TU-03** | Après D-045, le « % » est accepté dans le taux (« 80% » → proposition 0,8 ; « 0,8% » → incohérence). Faut-il (a) ajouter « sans symbole % » dans le bloc « Format attendu » (M-ECR-07) et (b) garder « sans symbole € ou % » dans M-IMP-32 pour **toutes** les colonnes, alors que le taux accepte le signe ? | (a) Oui, pour inciter à saisir 0.8. (b) À préciser avec rh-metier lors de la mise à jour de RG-GTA-17 et 18. |
| **Q-TU-04** (pour rh-metier) | D-045 : quelles valeurs suivies de « % » sont « impossibles » ? « 0,8% » (0,008) oui ; et « 0,5% », « 1% » (0,01), « 50% » ? Faut-il un seuil ? Une proposition de conversion « 0,8% → 0,8 » est-elle souhaitée ? | ux-ui n'invente pas la règle : RG-GTA-18 est à préciser (D-045 le prévoit). Le message M-IMP-33b est écrit avec des valeurs variables et s'adapte au seuil retenu. Sans décision, **pas** de proposition de conversion. |
| **Q-TU-05** | Champ de saisie vide (nouveau taux, nouveau salaire) : garder M-INC-07 « Choisis une valeur pour … » ou utiliser « Saisis … » ? | « Saisis le taux de temps de travail. » / « Saisis le salaire brut mensuel. » pour les champs de saisie ; « Choisis une valeur pour … » pour les listes. Simple précision de verbe, même information. |

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : lot complet de réécriture au tutoiement (connexion, accès refusé, bannières, écran d'import, fenêtres de confirmation, rapport, M-IMP-01 à 68, écran des incohérences, fenêtres de décision, M-INC-01 à 16, historiques, badges, textes de Jules) ; message M-IMP-33b pour D-045 ; questions Q-TU-01 à 05. Statut « Proposé ». | agent ux-ui |
