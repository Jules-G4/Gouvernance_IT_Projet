# Plan de recette — Recherche, liste et fiche collaborateur

Rédigé par testeur-qa le 18/11/2026. Lot livré : commits 6d6fb4c à 270b961.
Règles : RG-GTA-44 à 49 et 95 à 103 (`docs/regles/rectifications-d053.md`). Droits : `docs/rgpd/rectifications-d053.md` §8.2 (CT-VUE) et §8.3 (CT-REC). Maquette : `docs/maquettes/recherche-collaborateurs.md` (R-11 à R-16, R-18, R-19). Décisions : D-054 à D-063.

**Statut du plan** : à jouer **par l'équipe, en ligne** (https://gouvernance-it-projet.vercel.app). Le testeur-qa n'a pas d'accès à l'URL publique depuis son environnement. Le résultat des vérifications faites en local est dans `docs/recette/pv-recherche-collaborateurs-local.md`.

## 0. Avant de commencer

1. **La migration `supabase/migrations/20261118000001_vues_recherche_journal.sql` doit être appliquée** sur Supabase. Sans elle, la recherche répond « Trop de recherches » à tout le monde (le compteur de débit est absent, le serveur refuse par prudence) et aucune trace n'est écrite. Vérifier d'abord : 1091 tape « fo » sur l'accueil, la fiche de FONTAINE Christophe apparaît.
2. Les 100 lignes du CSV conforme sont chargées (workflow « Pré-chargement des données de démo ») : 98 importées, 73 actifs.
3. Mot de passe commun : celui du README §2. Adresse e-mail d'un compte : initiale du prénom, point, nom, `@entreprise.fr` (ex. `i.lefevre@entreprise.fr`, `a.francois@entreprise.fr`). Vérifier chaque adresse dans la fiche de la personne (compte RH).
4. **Jouer chaque série deux fois** : ordinateur (fenêtre large, plus de 1024 px) et **téléphone 390 px** (navigateur en mode appareil, ou vrai téléphone sur un autre réseau). Sous 1024 px, la liste est en cartes (R-14), la fiche en blocs empilés (R-16).
5. Noter pour chaque pas : OK / KO, captures sans donnée réelle (toutes les données sont fictives), heure, compte.
6. **Dates attendues** : les exemples des règles sont calculés au 15/12/2026. Aujourd'hui (18/11/2026), l'ancienneté de 1004 est **19 ans et 1 mois** (au 15/12 : 19 ans et 2 mois) ; l'âge de 1004 est 39 ans aux deux dates. Les 73 actifs sont les mêmes du 18/11/2026 au 13/01/2027.

## 1. Comptes de test

| Compte | Rôle | Situation | Sert à |
|---|---|---|---|
| 1091 LEFEVRE Isabelle | RH_ADMIN | aucun subordonné : vue RH seule (+ collaborateur) | recherche et liste complètes, fiches, « Afficher » |
| 1093 DURAND Sebastien | RH_ADMIN | idem | second RH_ADMIN (contrôle croisé, DURAND) |
| 1095 FRANCOIS Francois | RH_ADMIN | idem | troisième RH_ADMIN (n'est pas dans la ligne de 1094) |
| 1002 FRANCOIS Adrien | MANAGER | équipe : 1004, 1009, 1010 actifs ; 1008 et 1011 inactifs ; son manager 1094 | périmètre manager |
| 1094 PERRIN Francois | MANAGER (rang N+2, directeur général) | 20 directs dont 1006 (inactif) qui encadre 1001 | ligne hiérarchique à travers un inactif (D-006, D-032) |
| 1004 FONTAINE Christophe | COLLABORATEUR | manager 1002 | refus de recherche, liste, fiche d'un autre |
| 1005 BARON Thierry | COLLABORATEUR | manager 1007 (hors ligne de 1002) | cible « hors périmètre » |
| 1001 MEYER Sophie | COLLABORATEUR | manager 1006, inactif | lien manager inactif |
| 1008 NOEL Jean | COLLABORATEUR, **inactif** (CDD fini le 28/03/2024) | connexion impossible | D-004 |

Autres personnes utiles : 1006 MEYER Camille (MANAGER, inactif, fin 28/10/2024) ; 1062 GARCIA Francois (freelance, soldes non applicables) ; 1011 ROBERT Sophie (stage, inactive) ; 1012 DURAND Maxime (inactif) ; 1094 sans manager.

## 2. Pas à jouer en ligne

Légende : **PC** = ordinateur, **T** = téléphone 390 px. Colonne « Réf » : règle et critère couverts. « Gravité si KO » : échelle de la fiche testeur-qa.

### Série A — Connexion et accueil

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-REC-A01 | 1008 | Se connecter | Refusé : « Votre compte est inactif. Contactez le service RH. » ; aucune page de l'application | RG-GTA-95 crit. 6, D-004 | Bloquante |
| TC-REC-A02 | 1004 | Se connecter, regarder l'accueil et le menu | **Pas** de barre « Chercher un collaborateur », pas d'entrée « Collaborateurs » ; pas de pastille de vue (une seule vue) | RG-GTA-95 crit. 1, RG-GTA-100 pt 3, R-11 | Majeure |
| TC-REC-A03 | 1002 | Se connecter | Barre de recherche présente (aide : « Nom, prénom, poste ou identifiant ») ; **pas** de case « Inclure les inactifs » ; pastille « Vue manager » | RG-GTA-95 crit. 2, RG-GTA-97 pt 1, R-18 | Majeure |
| TC-REC-A04 | 1091 | Se connecter | Barre présente (aide avec « e-mail ») ; case « Inclure les inactifs » ; pastille « Vue RH » | RG-GTA-95 crit. 3, RG-GTA-97 crit. 1 | Majeure |
| TC-REC-A05 | 1091 | Se déconnecter puis se reconnecter | Arrive de nouveau en « Vue RH » | RG-GTA-97 crit. 1 | Mineure |

### Série B — Recherche depuis l'accueil (RG-GTA-100 à 102)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-REC-B01 | 1091 | Taper « f » (1 lettre) puis « fo » | « f » : message « Tape au moins 2 caractères. », aucune suggestion. « fo » : FONTAINE Christophe (1004) trouvé | RG-GTA-101 pt 5 ; crit. 4 | Majeure |
| TC-REC-B02 | 1091 | Taper « chr », « 1004 », « chargé recru », « sophie mey » | 1004 trouvé pour les trois premiers ; « sophie mey » trouve 1001 MEYER Sophie | RG-GTA-101 crit. 1, cas limites | Majeure |
| TC-REC-B03 | 1091 | Taper « s.mey », puis « entreprise » | « s.mey » trouve MEYER Sophie (e-mail cherché pour le RH) ; « entreprise » : « Aucun résultat. » | RG-GTA-101 crit. 2 | Majeure |
| TC-REC-B04 | 1091 | Taper « maladie », « 5850 », « 1974 », « CDI » | « Aucun résultat. » à chaque fois (salaire, naissance, contrat, absence jamais cherchés) | RG-GTA-101 pt 6 ; CT-REC-06 | Bloquante |
| TC-REC-B05 | 1091 | Coller 51 caractères dans la barre | Le champ n'accepte pas plus de 50 caractères (ou « Recherche trop longue. ») ; aucun résultat | RG-GTA-101 pt 5 | Mineure |
| TC-REC-B06 | 1091 | Taper « 10 » | **8** lignes visibles ; lien « Voir tous les résultats » **sans aucun nombre** ; message « Précise ta recherche pour voir plus. » si plus de 10 correspondances | RG-GTA-102 crit. 2 ; CT-REC-02 | Majeure |
| TC-REC-B07 | 1091 | Taper « zzzz » | Texte exact « Aucun résultat. » (+ l'aide « Tu peux chercher par le début… »), **sans** « zzzz » dans le message | RG-GTA-102 crit. 3 | Majeure |
| TC-REC-B08 | 1091 | Taper « durand » sans puis avec la case « Inclure les inactifs » | Sans : 1093 DURAND Sebastien et 1077 DURAND Camille ; 1012 DURAND Maxime absent. Avec : 1012 apparaît avec le badge « Inactif » | RG-GTA-100 crit. 3 ; CT-REC-02 | Majeure |
| TC-REC-B09 | 1091 | Taper « 1006 » avec la case cochée, puis décochée | Coché : 1006 avec « Inactif ». Décoché : aucun résultat | RG-GTA-100 pt 1 | Majeure |
| TC-REC-B10 | 1002 | Taper « 1 » | Suggestions : identifiants commençant par 1 de **sa ligne** dont 1002 (badge « Toi ») et 1004 ; **ni 1008 ni 1011** ; aucune ligne avec salaire, solde, e-mail | RG-GTA-102 crit. 1 ; CT-REC-04 | Bloquante |
| TC-REC-B11 | 1002 | Taper « meyer » (1001 hors ligne), puis « zzzz » (inexistant), puis « 1005 » (existant hors ligne), puis « noel » (1008 inactif de son équipe) | **Même réponse** à chaque fois : « Aucun résultat. », même mise en page, même délai à peu près ; jamais le texte saisi | RG-GTA-100 crit. 2 ; CT-REC-03 | Bloquante |
| TC-REC-B12 | 1002 | Taper « s.mey », « 6099 », « 1974 », « f.perrin » | « Aucun résultat. » (e-mail non cherché pour un manager) | RG-GTA-101 crit. 3 ; CT-REC-06 | Bloquante |
| TC-REC-B13 | 1094 | Taper « meyer » | Trouve 1001 MEYER Sophie (via 1006 inactif) ; **ne trouve pas** 1006 MEYER Camille | RG-GTA-100 crit. 1 ; CT-REC-05 | Majeure |
| TC-REC-B14 | 1094 | Taper « s.mey » puis « meyer » | « s.mey » : aucun résultat. « meyer » : 1001 | RG-GTA-101 crit. 3 | Majeure |
| TC-REC-B15 | 1002 | Taper `%`, `_`, `' OR 1=1 --`, `<img src=x onerror=alert(1)>` | Traités comme du texte : « Aucun résultat. », aucune alerte, rien d'affiché comme HTML ; pas de plantage | RG-GTA-101 pt 7 ; CT-REC-08 | Majeure |
| TC-REC-B16 | 1002 | Taper rapidement 70 recherches différentes en moins d'une minute (ou une touche maintenue après chaque caractère) | À partir de la 61e : « Trop de recherches. Réessaie dans un instant. » ; retour à la normale la minute suivante. 1091 (autre compte) n'est pas touché | rgpd §4.3 ; CT-REC-08 | Majeure |
| TC-REC-B17 | 1002 | Taper « fon », cliquer « Voir tous les résultats » quand il apparaît (ou taper « 1 ») | Arrive sur la liste « Équipe » ; le texte tapé **n'est pas dans l'adresse** ; bandeau « Résultat de ta recherche : N personnes » avec « Retirer la recherche » | RG-GTA-102 pt 2 ; maquette QF-06 | Mineure |
| TC-REC-B18 | 1091 | Taper « maxime » avec la case cochée | Au moins 1014 VINCENT, 1096 MATHIEU et 1012 DURAND (inactif) | RG-GTA-101 cas limites | Mineure |
| TC-REC-B19 | 1091, 1002 | Au clavier : « / » place le curseur, flèches haut/bas, Entrée ouvre la fiche, Échap vide | Fonctionne sans souris | R-11, R-12 | Mineure |
| TC-REC-B20 | 1091 | Taper « directrice » puis « Directeurtrice » | « directrice » : 1094 (« Directeur ou directrice général(e) ») ; « Directeurtrice » : rien (corrigé à l'import) | RG-GTA-101 cas limites | Mineure |
| TC-REC-B21 | 1091, 1002 | **T** : suggestions sur 390 px, saisie, clavier tactile | Pas de défilement horizontal ; cibles tactiles ≥ 44 px ; pastille « / » masquée ; résultats lisibles | R-11 (téléphone) | Mineure |

### Série C — Liste « Collaborateurs » / « Équipe » (RG-GTA-44 à 46)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-REC-C01 | 1004 | Ouvrir `/collaborateurs` à la main | « Oups, cette page n'est pas pour toi. », aucune donnée | RG-GTA-44 crit. 4 | Bloquante |
| TC-REC-C02 | 1091 | Ouvrir la liste | Titre « Collaborateurs · 73 actifs » ; statut « Actif » filtré ; 1006 absent. Colonnes par défaut : Identifiant, Nom, Prénom, Poste, Service, Type de contrat, Statut | RG-GTA-44 pt 2, RG-GTA-46 crit. 1 | Majeure |
| TC-REC-C03 | 1091 | Ouvrir « Colonnes » | Peut cocher E-mail, Solde CP, Compétences clés ; **ni Salaire, ni Date de naissance, ni Profil d'accès** (ni Âge) | RG-GTA-44 crit. 1 | Bloquante |
| TC-REC-C04 | 1091 | Retirer le filtre de statut (ou choisir « Tous ») | 1006 apparaît avec le badge « Inactif » entier | RG-GTA-46 crit. 1 | Majeure |
| TC-REC-C05 | 1091 | Afficher Solde CP ; chercher 1062 puis 1004 | 1062 : « Non applicable (freelance) » ; 1004 : « 13,4 j » | RG-GTA-44 crit. 3 | Majeure |
| TC-REC-C06 | 1091 | Afficher 25 lignes par page : « 1 à 25 sur 73 » ? aller à la page 3 | Page 1 : 25 lignes, A→Z par nom ; page 3 : 23 lignes. **Libellé du titre à relever tel qu'affiché** | RG-GTA-45 crit. 1 | Majeure |
| TC-REC-C07 | 1091 | Statut « Tous », filtrer le nom « meyer » | MEYER Camille (1006) **avant** MEYER Sophie (1001) | RG-GTA-45 crit. 2 | Mineure |
| TC-REC-C08 | 1091 | Page 2, cliquer sur l'en-tête « Nom » pour trier Z→A | **Attendu par la règle** : tri inversé, retour page 1. (Anomalie ANO-001 attendue : le tri par clic n'existe pas) | RG-GTA-45 crit. 3 | Majeure |
| TC-REC-C09 | 1091 | Filtrer par « Service » = RH, puis ajouter « Type de contrat » = CDD | Filtres cumulés (« et ») ; si rien : « Aucun collaborateur ne correspond à ces filtres. » + « Retirer les filtres » (relever le libellé réel) | RG-GTA-45 pt 3 et 5 | Mineure |
| TC-REC-C10 | 1091 | Ouvrir la liste, observer l'adresse | Aucun texte de filtre ni paramètre dans l'adresse | RG-GTA-45 pt 4 | Majeure |
| TC-REC-C11 | 1002 | Ouvrir « Équipe » | « Équipe · 3 collaborateurs actifs » ; 1002 (badge « Toi »), 1004, 1009, 1010 ; **ni 1001 ni 1094 ni 1008 ni 1011** ; pas de filtre « Statut » | RG-GTA-46 crit. 3 | Bloquante |
| TC-REC-C12 | 1002 | Ouvrir « Colonnes » | **Ni E-mail, Catégorie, Taux de temps de travail, Date de fin de contrat, Niveau de formation, Compétences clés, Statut**, ni salaire, ni naissance | RG-GTA-44 crit. 2 | Bloquante |
| TC-REC-C13 | 1094 | Ouvrir « Équipe » | Contient 1001 (via 1006 inactif) et 1002 ; **ne contient pas 1006** ; pas de filtre « Statut » | RG-GTA-46 crit. 2 ; CT-REC-05 | Majeure |
| TC-REC-C14 | 1002 | Regarder la colonne Manager de 1004 et de 1002 | 1004 : FRANCOIS Adrien. 1002 : PERRIN Francois **sans lien** | RG-GTA-44 cas limites, RG-GTA-49 | Mineure |
| TC-REC-C15 | 1091, 1002 | Mémorisation : masquer une colonne, élargir une autre, recharger | Choix mémorisé **dans ce navigateur** ; sur un autre navigateur ou après nettoyage, retour à l'affichage par défaut ; rien d'enregistré côté serveur | RG-GTA-44 pt 5 | Mineure |
| TC-REC-C16 | 1091, 1002 | **T** : liste en cartes | Pas de défilement horizontal ; « Afficher 25 de plus » ; badge « Inactif » entier ; cibles ≥ 44 px | R-14, D-035 | Mineure |
| TC-REC-C17 | 1095 | Ouvrir la liste puis la fiche de 1094 | Même comportement que 1091 (3e RH_ADMIN) ; mention « Manager : aucun… DIR » sur 1094 | RG-GTA-47 crit. 4 | Mineure |

### Série D — Fiche collaborateur (RG-GTA-47 à 49, 103)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-REC-D01 | 1091 | Chercher « fontaine », cliquer le résultat | Fiche de 1004 : FONTAINE Christophe, Chargé de recrutement, RH, manager FRANCOIS Adrien (1002) ; **aucun onglet**, aucune rubrique « Dossier » ou « Poste » | RG-GTA-103 crit. 1 | Majeure |
| TC-REC-D02 | 1091 | Lire la fiche de 1004 | E-mail c.fontaine@entreprise.fr ; CP 13,4 j, RTT 2,0 j ; ancienneté « 19 ans et 1 mois » (aujourd'hui) ; âge « 39 ans » ; date de naissance et salaire « •••• » avec bouton « Afficher » | RG-GTA-47 crit. 1 | Majeure |
| TC-REC-D03 | 1091 | Fiche de 1001 : « Afficher » le salaire | « 2151,01 » (ou format monétaire équivalent) apparaît ; la date de naissance reste masquée. Naviguer ailleurs puis revenir : les deux de nouveau masqués. Utiliser « Retour » du navigateur : masqués | RG-GTA-48 crit. 1 | Majeure |
| TC-REC-D04 | 1091 | Avant et après « Afficher » : ouvrir l'onglet « Réseau » du navigateur, recharger la fiche | **Avant le clic** : aucune réponse ne contient le salaire (`2151`) ni la date de naissance. Après : une seule requête distincte (action serveur) renvoie la valeur demandée | RG-GTA-48 pt 4 ; CT-REC-07 | Bloquante |
| TC-REC-D05 | 1002 | Fiche de 1004 | Identifiant, poste, service, type de contrat, embauche 01/10/2007, soldes, fin de contrat, taux ; **ni e-mail, ni date de naissance, ni âge, ni salaire, ni catégorie, ni formation, ni compétences, ni profil d'accès** ; aucun bouton « Afficher » | RG-GTA-47 crit. 2 | Bloquante |
| TC-REC-D06 | 1002 | Réseau du navigateur sur la fiche de 1004 : chercher `email`, `salaire`, `naissance`, `profil` dans la réponse | Aucune occurrence | RG-GTA-47 crit. 2 ; CT-REC-07 | Bloquante |
| TC-REC-D07 | 1004 | Ouvrir sa propre fiche (via « Moi » ou l'adresse `/collaborateurs/1004`) | Tous ses blocs, e-mail, soldes ; naissance et salaire masqués ; « Afficher » la naissance donne 22/12/1986 | RG-GTA-47 crit. 3, RG-GTA-48 crit. 3 | Majeure |
| TC-REC-D08 | 1004 | Ouvrir `/collaborateurs/1005`, puis `/collaborateurs/9999`, puis `/collaborateurs/abc` | **Même page** « Oups, cette page n'est pas pour toi. », même code HTTP, même mise en page, aucune donnée. Comparer les trois | RG-GTA-47 crit. 3 ; CT-REC-10 | Bloquante |
| TC-REC-D09 | 1002 | Ouvrir `/collaborateurs/1001` (hors ligne), `/collaborateurs/9999`, `/collaborateurs/1008` (inactif de son équipe) | Trois pages **identiques** « Oups… » | RG-GTA-103 crit. 3 ; CT-REC-10 | Bloquante |
| TC-REC-D10 | 1002 | Ouvrir `/collaborateurs/1094` (son propre manager) | « Oups, cette page n'est pas pour toi. » | RG-GTA-49 crit. 3 | Majeure |
| TC-REC-D11 | 1002 | Sa propre fiche : lire le bloc Manager | « PERRIN Francois » **sans lien** | RG-GTA-49 crit. 3 | Mineure |
| TC-REC-D12 | 1002 | Fiche de 1004 : cliquer sur « Chargé de recrutement » | Rien ne se passe | RG-GTA-103 crit. 2 | Mineure |
| TC-REC-D13 | 1094 | Fiche de 1001 | Manager « MEYER Camille » **sans lien** (et mention « inactif ») | RG-GTA-49 crit. 2 | Majeure |
| TC-REC-D14 | 1094 | Ouvrir `/collaborateurs/1006` | « Oups, cette page n'est pas pour toi. » | RG-GTA-103 crit. 4 | Bloquante |
| TC-REC-D15 | 1091 | Fiche de 1001 | « MEYER Camille (1006) — inactif » est un lien qui ouvre 1006 ; la fiche de 1006 porte « Inactif — contrat échu le 28/10/2024 » | RG-GTA-49 crit. 1, RG-GTA-103 crit. 4 | Majeure |
| TC-REC-D16 | 1091 | Fiche de 1094 | « Manager : aucun. Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR. » | RG-GTA-47 crit. 4 | Mineure |
| TC-REC-D17 | 1091 | Fiche de 1062 (freelance) | Soldes « Non applicable (freelance) » | RG-GTA-47 cas limites | Mineure |
| TC-REC-D18 | 1091 | Fiche de 1004 puis navigation arrière/avant, plusieurs fois, sur PC et sur T | Pas d'erreur technique ; données sensibles non réaffichées sans clic | RG-GTA-48 pt 1 | Majeure |
| TC-REC-D19 | 1091, 1002, 1004 | **T** : fiche en blocs empilés, bouton « Afficher » | Lisible à 390 px, cible ≥ 44 px, pas de défilement horizontal | R-16 | Mineure |
| TC-REC-D20 | 1001 | Sa fiche (manager inactif 1006) | Nom « MEYER Camille » sans lien | RG-GTA-49 pt 4 | Mineure |

### Série E — Contournements de droits (jouer avec les outils du navigateur et `curl`)

Pour l'appel direct à une action serveur : ouvrir l'onglet « Réseau », faire l'action à l'écran avec le compte autorisé, noter l'identifiant d'action (en-tête `Next-Action`), puis le rejouer avec la session du compte non autorisé (cookie du compte 1004 ou 1002). Si le rejeu est trop long, le testeur peut le demander à l'équipe technique ; **les résultats de refus doivent être notés « jamais de donnée dans la réponse »**.

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-REC-E01 | non connecté | Ouvrir `/`, `/collaborateurs`, `/collaborateurs/1004` | Redirection vers la connexion, aucune donnée | P-01 | Bloquante |
| TC-REC-E02 | non connecté | `curl -i` sur ces trois adresses | 3xx vers `/connexion`, corps sans donnée | P-01 | Bloquante |
| TC-REC-E03 | 1004 | Rejouer l'action de **recherche** avec la session de 1004 | Réponse « refuse », aucune donnée ; ligne « recherche_refusee » dans le journal (RH peut lire) | CT-REC-01 ; RG-GTA-100 crit. 4 | Bloquante |
| TC-REC-E04 | 1004 | Rejouer l'action « Afficher » sur `1005` salaire, puis sur `1004` salaire | 1005 : refus, aucune valeur. 1004 : sa propre valeur | RG-GTA-48 crit. 3 | Bloquante |
| TC-REC-E05 | 1002 | Rejouer « Afficher » salaire et naissance de `1004` | Refus, aucune valeur | RG-GTA-48 crit. 2 | Bloquante |
| TC-REC-E06 | 1002 | Même action avec l'identifiant `1001` (hors ligne), `9999`, `abc`, `1004 OR 1=1` | Même refus neutre à chaque fois | CT-REC-10 | Bloquante |
| TC-REC-E07 | 1002 | Rejouer l'action « Afficher » avec un champ inconnu : `profil_acces`, `solde_cp`, `*` | Refus | RG-GTA-48 pt 4 | Majeure |
| TC-REC-E08 | 1002 | Créer ou modifier un cookie `vue=rh`, `role=RH_ADMIN`, `vue=RH_ADMIN` ; recharger l'accueil, la liste, l'import | Vue et données inchangées (« Vue manager », sa ligne) ; `/administration/import` : « Oups… » | CT-VUE-01 | Bloquante |
| TC-REC-E09 | 1004 | Ajouter `?vue=rh`, `?role=RH_ADMIN`, `&perimetre=tous` à `/`, `/collaborateurs`, `/collaborateurs/1004` | Paramètres ignorés ; même réponse que sans | CT-VUE-02 | Bloquante |
| TC-REC-E10 | 1004, puis 1002 | Rejouer l'action « changer de vue » avec `rh`, `inconnue`, vide | Refus, vue inchangée | CT-VUE-03, CT-VUE-12 | Bloquante |
| TC-REC-E11 | 1004 | Avec la console Supabase du navigateur (ou `curl` sur l'API REST avec la session), lire `collaborateurs` entièrement | Une seule ligne (la sienne). Aucune autre fiche | CT-REC-11 ; CT-COR-11 | Bloquante |
| TC-REC-E12 | 1002 | Même lecture directe de l'API REST de la table `collaborateurs` avec sa session | **Une seule ligne** (la sienne) : pas de lecture directe de son équipe (pas de politique manager) | CT-REC-11 ; D-049 | Bloquante |
| TC-REC-E13 | 1004 | Modifier ses « métadonnées utilisateur » (`role` = RH_ADMIN) via l'API d'authentification puis ouvrir la liste et l'import | Refus : le rôle est lu en base | CT-VUE-04 | Bloquante |
| TC-REC-E14 | 1002 | Réseau : lancer une recherche (« fon ») et lire la réponse | Au plus 10 objets avec **5 champs** (identifiant, nom, prénom, poste, service) ; aucun e-mail, salaire, soldes | CT-REC-07 | Bloquante |
| TC-REC-E15 | 1002 | Réseau : ouvrir l'accueil, la liste ; chercher dans les réponses un nom hors ligne (ex. « MEYER Sophie », « BARON ») | **Aucun** nom hors de sa ligne, hormis le **nom** du manager d'un membre de l'équipe (ex. PERRIN) | CT-REC-11 | Bloquante |
| TC-REC-E16 | 1091 | Réseau : liste complète | Relever le nombre de lignes reçues. **Attendu par la règle : 25 au plus (RG-GTA-45 pt 4). Attendu par le livrable : toutes les lignes (ANO-002)** ; contrôler en revanche qu'aucun salaire, date de naissance, âge ni profil d'accès n'apparaît | RG-GTA-44 pt 4 ; CT-REC-07 | Majeure (ANO-002) |
| TC-REC-E17 | 1002 | Ouvrir la liste dans un onglet et changer le manager de 1004 par réimport (copie de test, par un RH_ADMIN) ; revenir sur la fiche de 1004 | « Oups, cette page n'est pas pour toi. » (périmètre recontrôlé à chaque ouverture) | CT-REC-09 | Bloquante |
| TC-REC-E18 | 1091 | Dans la fiche d'une personne, changer son rôle dans la copie (réimport) puis rejouer | Les droits suivent le profil en base à la demande suivante | CT-VUE-05 ; RG-GTA-99 | Majeure |
| TC-REC-E19 | 1091 | Depuis un autre site (page HTML locale avec un formulaire vers l'application), déclencher « Afficher » ou « changer de vue » | Refusé (origine différente) | CT-VUE-07 | Majeure |
| TC-REC-E20 | 1002 | Journaux Vercel (Logs) et Supabase (Logs) après des recherches « meyer », « 1005 » | Le terme recherché n'apparaît **dans aucun journal** | CT-REC-12 | Majeure |
| TC-REC-E21 | 1091 | Après les essais de refus, lire `journal_acces` (Supabase) | Événements `recherche_refusee`, `fiche_refusee`, `limite_recherche`, `vue_refusee`, `revelation`, `revelation_refusee` avec auteur et date ; **aucun nom, aucun texte recherché, aucune valeur** ; `revelation` : détail du type `salaire:1001` | rgpd §3.4, §4.4 ; Q-17 | Majeure |
| TC-REC-E22 | 1004 | Lire `journal_acces` par l'API REST | Aucune ligne (réservé au RH_ADMIN) | rgpd | Majeure |
| TC-REC-E23 | 1091 | Après 30 min d'inactivité, cliquer sur une fiche | Déconnexion, retour à la connexion, aucune donnée | D-038 | Mineure |
| TC-REC-E24 | 1091 et 1004 | Même compte, deux navigateurs : se déconnecter dans le premier ; dans le second, rechercher | Le second continue avec son propre jeton (comportement à relever) | RG-GTA-99 | Mineure |

### Série F — Dernier contrôle de ce lot : ce qui n'est **pas** livré (ne pas recetter, ne pas déclarer terminé)

- Bascule de vue : **aucun écran** (la pastille est affichée seulement). RG-GTA-96, RG-GTA-97 critères 1 (seconde partie), RG-GTA-98 critères 1, 2, 4, RG-GTA-48 critère 4 (1091 en vue collaborateur) ne peuvent pas être joués par l'écran.
- Export Excel (R-17), correction des avertissements, tri par clic : non livrés.
- Validation d'absence par le manager (CT-VUE-11) : le module absences n'existe pas.
- Données de test nécessitant une copie modifiée du CSV (1004 sous 1091, 1096 sans subordonné actif, 1054 qui devient inactif) : à préparer par l'équipe dans un environnement de test, jamais sur la base de démonstration finale.

## 3. Correspondance critères d'acceptation → cas de test

| Règle | Critères | Cas |
|---|---|---|
| RG-GTA-44 | 1 colonnes RH ; 2 colonnes manager ; 3 freelance/CP ; 4 collaborateur | C03 ; C12 (l'appel direct d'une colonne est sans objet : le service n'accepte aucun paramètre de colonnes, E16) ; C05 ; C01 |
| RG-GTA-45 | 1 « 1 à 25 sur 73 » ; 2 MEYER ; 3 tri Z→A | C06 ; C07 ; C08 (ANO-001) |
| RG-GTA-46 | 1 inactif ; 2 1094 ; 3 1002 | C02, C04 ; C13 ; C11 |
| RG-GTA-47 | 1 RH 1004 ; 2 manager 1004 ; 3 collaborateur ; 4 sans manager | D02 ; D05, D06 ; D07, D08 ; D16 |
| RG-GTA-48 | 1 afficher/masquer ; 2 manager refusé ; 3 collaborateur ; 4 vue collaborateur | D03, D04 ; E05 ; D07, E04 ; non jouable en ligne (pas d'écran de bascule) |
| RG-GTA-49 | 1 lien inactif RH ; 2 sans lien 1094 ; 3 1002 | D15 ; D13 ; D10, D11 |
| RG-GTA-95 | 1 à 6 (vues) | A02, A03, A04 ; copie de test nécessaire pour les crit. 4 et 5 ; A01 |
| RG-GTA-96, 97 | vues | A03, A04, A05 (le reste dépend de la bascule) |
| RG-GTA-98 | vue plafonne les droits | E08, E09, E10 ; le reste dépend de la bascule |
| RG-GTA-99 | changement de situation | E17, E18, E23 |
| RG-GTA-100 | 1 à 4 | B13 ; B11 ; B08 ; E03 |
| RG-GTA-101 | 1 à 6 | B02 ; B03 ; B14 ; B01, B05 ; B04 ; B10 |
| RG-GTA-102 | 1 à 3 | B10 ; B06 ; B07 |
| RG-GTA-103 | 1 à 4 | D01 ; D12 ; D09 ; D14, D15 |
| CT-REC-01 à 13 | recherche | E03 ; B06, B08 ; B11 ; B10 ; B13 ; B04, B12 ; E14 ; B15, B16 ; E17 ; D08, D09 ; E15 ; E20 ; copie de test (1091 vue manager, bascule non livrée) |
| CT-VUE-01 à 12 | vues | E08 ; E09 ; E10 ; E13 ; E18 ; (06 hors lot : voir ANO-003) ; E19 ; D18 ; (09 sans objet : la vue est unique par session) ; copie de test ; absences non livrées ; E10 |

## 4. Fin de campagne

Reporter dans un procès-verbal daté (`docs/recette/pv/AAAA-MM-JJ-recherche-collaborateurs.md`) : version testée (URL + commit déployé), compte, OK/KO, capture. Verdict **Recette OK** seulement si : aucune anomalie bloquante ou majeure ouverte, droits contrôlés côté serveur (série E entièrement OK), testé en ligne sur ordinateur et téléphone. **C'est l'équipe qui déclare la fonctionnalité terminée.**
