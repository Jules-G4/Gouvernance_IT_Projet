# Fichiers CSV piégés (données fictives)

Copies fabriquées par `docs/recette/scripts/pieges-csv.ts` à partir de `docs/donnees/collaborateurs.csv` (jamais modifié). Aucune donnée réelle : la personne « TESTEUR Fictif » (1101) est inventée.

| Fichier | Catégorie | Ce que le fichier teste |
|---|---|---|
| `A01-sans-colonne-email.csv` | A refus entier | RG-GTA-07 : colonne email absente |
| `A02-vide.csv` | A refus entier | RG-GTA-04 : fichier vide (0 octet) |
| `A03-entete-seul.csv` | A refus entier | RG-GTA-04 : en-tête seul |
| `A04-lignes-vides-seulement.csv` | A refus entier | RG-GTA-04 : que des lignes vides |
| `A05-pas-un-csv.csv` | A refus entier | RG-GTA-04 : image PNG renommée .csv |
| `A06-classeur-renomme.csv` | A refus entier | CT-IMP-15 : classeur Excel (zip) renommé .csv |
| `A07-texte.txt` | A refus entier | CT-IMP-15 : bonne donnée mais extension .txt |
| `A08-colonne-en-double.csv` | A refus entier | RG-GTA-07 : colonne email en double |
| `A09-zero-rh-admin.csv` | A refus entier | RG-GTA-39 : les 5 RH_ADMIN actifs passés MANAGER — doit être refusé. ATTENTION : si l'application l'accepte, les 5 RH perdent leur accès (voir plan) |
| `A10-trop-volumineux-1-2-Mo.csv` | A refus entier | RG-GTA-38 : plus de 1 Mo |
| `A11-5001-lignes.csv` | A refus entier | RG-GTA-38 : 5 001 lignes de données, moins de 1 Mo |
| `B01-nom-vide-1036.csv` | B rejets seuls | RG-GTA-09 / CDC §4.2 : nom vide ligne 37 |
| `B02-date-embauche-2015-13-01.csv` | B rejets seuls | RG-GTA-11 : date 2015-13-01 (1001, ligne 2) |
| `B03-date-naissance-31-02-2020.csv` | B rejets seuls | RG-GTA-11 : date 31/02/2020 (1002, ligne 3) ; valeur masquée à l'historique |
| `B04-doublon-id-1042.csv` | B rejets seuls | RG-GTA-12 : seconde ligne 1042 en ligne 102 → « Identifiant 1042 déjà présent ligne 43 » |
| `B05-doublon-email-1060.csv` | B rejets seuls | RG-GTA-13 : e-mail de 1004 repris par 1060 (ligne 61) → seconde occurrence rejetée |
| `B06-email-invalide-1004.csv` | B rejets seuls | RG-GTA-13 : e-mail sans @ |
| `B07-solde-treize-1004.csv` | B rejets seuls | RG-GTA-17 : solde_cp = « treize » |
| `B08-salaire-abc-1004.csv` | B rejets seuls | RG-GTA-03 critère 4 : « abc » en clair à l'écran de fin d'import, « valeur masquée » ensuite |
| `B09-formule-nom-1004.csv` | B rejets seuls | RG-GTA-36 : valeur commençant par = |
| `B10-formule-intitule-1005.csv` | B rejets seuls | CT-IMP-16 : valeur commençant par + |
| `B11-intitule-256-caracteres-1004.csv` | B rejets seuls | RG-GTA-37 : 256 caractères → rejet |
| `B12-ligne-malformee-1049.csv` | B rejets seuls | RG-GTA-08 : une virgule en moins ligne 50 (18 champs au lieu de 19) |
| `B13-fin-avant-embauche-1054.csv` | B rejets seuls | RG-GTA-19 : fin de contrat avant l'embauche. ATTENTION : la ligne 1054 est rejetée donc la fiche ne change pas |
| `B14-code-FIN-et-date-invalide-1097.csv` | B rejets seuls | RG-GTA-02 : rejet prioritaire sur l'incohérence, les deux anomalies listées |
| `B15-date-29-02-2025.csv` | B rejets seuls | RG-GTA-11 : 29/02/2025 (année non bissextile) → rejet |
| `C01-interim-1042.csv` | C incoherences | RG-GTA-14 : Interim (1042, ligne 43) |
| `C02-code-FIN-1097.csv` | C incoherences | RG-GTA-15 : code FIN (1097, ligne 98) |
| `C03-taux-80-1023.csv` | C incoherences | RG-GTA-18 : taux 80 → proposition 0,8 |
| `C04-salaire-0-1004.csv` | C incoherences | RG-GTA-18 : salaire 0, sans proposition |
| `C05-manager-9999-1001.csv` | C incoherences | RG-GTA-22 : manager 9999 introuvable |
| `C06-taux-0-8-pourcent-1042.csv` | C incoherences | D-045 / RG-GTA-18 : « 0.8% » lu comme 0,008 → incohérence sans proposition |
| `C07-taux-80-pourcent-1023.csv` | C incoherences | D-037 point 10 : « 80% » → proposition 0,8 |
| `C08-jeu-matrice-3-9.csv` | C incoherences | Jeu de la matrice §3.9 (CT-INC-01 à 22) : 1004 MARKETING, 1005 taux 80, 1002 manager 9999, 1091 PRESIDENCE + salaire (ligne qui concerne un RH_ADMIN), 1101 Interim (nouvelle personne) |
| `C10-taux-80-1024-manager.csv` | C incoherences | RG-GTA-35 : 1024 (ligne 25) en incohérence ; ses 6 subordonnés importés avec « Manager 1024 en attente de décision RH » |
| `C09-ligne-deux-incoherences-1004.csv` | C incoherences | RG-GTA-31 cas limite : une seule entrée avec deux anomalies |
| `E01-nouvelle-personne-valide-1101.csv` | E nouvelles personnes | RG-GTA-29 : crée 1101 et son compte (à utiliser sur une base de test) ; sert aussi à tester le réimport |
| `E02-nouvelle-personne-html-1101.csv` | E nouvelles personnes | CT-IMP-17 : balise dans le nom, en incohérence (aucune fenêtre ne doit s'ouvrir) |
| `E03-cdd-sans-date-de-fin-1101.csv` | E nouvelles personnes | RG-GTA-21 : CDD sans date de fin → importé actif avec avertissement (crée 1101) |
| `E04-solde-negatif-1101.csv` | E nouvelles personnes | RG-GTA-18 / 36 : solde négatif → pas de rejet, avertissement (crée 1101) |
| `E05-age-15-ans-1101.csv` | E nouvelles personnes | RG-GTA-20 : âge à l'embauche < 16 ans → avertissement (crée 1101) |
| `E06-classification-inconnue-1101.csv` | E nouvelles personnes | RG-GTA-42 : catégorie « Non déterminée » + avertissement (crée 1101) |
| `D01-salaire-1004-9999.csv` | D modifie la base | CT-IMP-04 : fichier à envoyer en appel direct par 1004 (doit être refusé) ; en import RH : trace de modification de salaire (CT-IMP-21) |
| `D02-profil-1004-rh-admin.csv` | D modifie la base | CT-IMP-22 / CT-AUTH-04 : 1004 devient RH_ADMIN (changement de profil tracé, effet immédiat) |
| `D03-salaire-1091-6000.csv` | D modifie la base | RG-GTA-40 / CT-IMP-26 : l'auteur modifie sa propre fiche |
| `D04-profil-1002-collaborateur.csv` | D modifie la base | RG-GTA-25 : 5 avertissements « manager sans profil MANAGER » (1004, 1008, 1009, 1010, 1011) |
| `D05-boucle-1094-1002.csv` | D modifie la base | RG-GTA-22 : boucle hiérarchique 1094 ↔ 1002 → « Boucle hiérarchique détectée » ligne 95 |
| `D06-cdd-1054-sans-fin.csv` | D modifie la base | RG-GTA-21 : CDD sans date de fin → actif + avertissement (ligne 55) |
| `D07-nom-minuscule-1001.csv` | D modifie la base | RG-GTA-16 : « Meyer » → MEYER (sans changement attendu si déjà MEYER) |
| `D08-fin-contrat-1054-2026-12-31.csv` | D modifie la base | RG-GTA-26 : bascule actif → inactif le 01/01/2027 sans réimport |
| `D09-email-1004-majuscules.csv` | D modifie la base | RG-GTA-13 : e-mail mis en minuscules (sans changement attendu) |
