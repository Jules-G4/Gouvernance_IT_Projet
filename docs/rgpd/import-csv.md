# Import CSV — Protection des données et sécurité

> **Auteur** : agent rgpd-securite — **Créé le** : 17/11/2026 — **Mis à jour le** : 17/11/2026 (arbitrage du PO RH, Équipe 4, décisions D-012 à D-040)
> **Statut** : **document validé par l'équipe** avec la spécification complète de l'import (**D-039**). Les recommandations QR-01 à QR-12 ont été retenues (D-026, D-031, D-032, D-033), QR-13 à QR-17 aussi (D-036, D-038), ainsi que « tout RH_ADMIN actif traite toutes les incohérences » (D-036). Seule reste « Proposée » la conservation des données des collaborateurs en production (§4.2), qui relève de la section RGPD du rapport final.
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §11 (encadré « Protection des données »), §15.2 ; décisions D-002 à D-008, D-012 à D-040 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30) ; RGPD (art. 5, 6, 9, 25, 28, 30, 32) ; CNIL, référentiel « gestion du personnel » et recommandation sur la journalisation.
> **Documents liés** : `docs/rgpd/matrice-droits.md` (droits par rôle, INC-01 à INC-11 et cas de contournement CT-IMP, CT-AUTH, CT-INC).
> **Rappel** : les données du projet sont **fictives**. Elles ont cependant la forme de vraies données personnelles : on les protège comme si elles étaient réelles (CDC §11).

---

## 1. Ce que fait l'import, du point de vue des données

L'import fait entrer **d'un coup** dans l'application toutes les données personnelles de l'entreprise : identité, âge, salaire, contrat, soldes, rôle dans l'application. C'est **l'opération la plus sensible du socle GTA**. Trois conséquences :

1. L'import, et le traitement des **lignes en incohérence**, sont **réservés au RH_ADMIN actif**, contrôlés sur le serveur et en base (matrice, parties 3.2 et 3.6).
2. On n'en montre et on n'en garde **que le strict nécessaire** (minimisation, RGPD art. 5.1.c).
3. Chaque import, chaque modification sensible qu'il entraîne et chaque décision sur une ligne en incohérence laissent une **trace** (CDC §11, RG-GTA-30).

Depuis D-016, D-022, D-025 et D-028, une ligne d'import peut connaître **trois** sorts : **importée**, **rejetée automatiquement** (dates invalides, e-mails en double, formules, valeurs trop longues), ou **mise en incohérence** en attendant la décision d'un RH_ADMIN (§12).

---

## 2. Inventaire des données du CSV

Niveaux de sensibilité :
- **Très sensible** : sa divulgation peut causer un préjudice direct (rémunération, critère de discrimination) ou donner des droits (rôle d'accès).
- **Sensible** : donnée personnelle dont l'accès doit être limité au besoin.
- **Courante** : donnée professionnelle d'usage interne.

Aucune colonne du CSV n'est une **donnée de santé** (RGPD art. 9). Les données de santé arriveront avec les absences (motif « Maladie », question Q-06).

| Colonne | Nature | Sensibilité | Pourquoi | Remarque |
|---|---|---|---|---|
| `id_collaborateur` | Identifiant interne | Courante | Relie toutes les données | **Prévisible** (1001, 1002…) : le contrôle d'accès par fiche est obligatoire. **Jamais modifiable** lors de la correction d'une ligne en incohérence. |
| `nom`, `prenom` | Identité | Courante | Visibles dans l'entreprise | — |
| `email` | Identité **et identifiant de connexion** | Sensible | Sa modification change qui entre dans quel compte | Modification **tracée** (§5.2), y compris lors d'une correction manuelle (§12.4). |
| `date_naissance` | Identité | **Très sensible** | Révèle l'âge (C. trav., art. L1132-1) | Masquée dans l'historique (D-026) ; masquée par défaut dans le détail d'une incohérence (D-038, QR-14). Visibilité par le MANAGER : à trancher avec la fiche. |
| `date_embauche` | Contrat | Courante | Ancienneté | — |
| `type_contrat` | Contrat | Sensible | Statut précaire visible | Valeur inconnue → incohérence (D-025). |
| `date_fin_contrat` | Contrat | Sensible | Révèle un départ prévu | Détermine le statut actif/inactif (D-014), donc le droit de se connecter. |
| `code_service` | Poste | Courante | Organisation | Valeur inconnue → incohérence (D-016). |
| `intitule_poste` | Poste | Courante | Organisation | Corrigé à l'import par une liste fermée (D-034, §13). |
| `niveau_classification` | Poste | Courante | Organisation ; sert à calculer la catégorie (D-020) | — |
| `salaire_brut_mensuel` | Rémunération | **Très sensible** | Confidentialité de la rémunération | Toute modification est une **action sensible** tracée (CDC §11), y compris par correction manuelle. Salaire ≤ 0 → incohérence (D-022). |
| `taux_temps_travail` | Contrat | Sensible | Un temps partiel peut révéler une situation personnelle | Hors ]0 ; 1] → incohérence (D-022) ; « 80 » → proposition 0,8 (D-028). |
| `solde_cp`, `solde_rtt` | Temps | Sensible | Données individuelles de gestion | Non écrasés au réimport (D-015) ; ignorés pour freelances et stagiaires (D-008, D-021) ; solde négatif visible des personnes concernées (D-017). |
| `id_manager` | Organisation | Sensible (indirectement) | Détermine **qui voit qui** (D-006) | Manager inexistant → incohérence (D-025) ; modification tracée. |
| `profil_acces` | Habilitation | **Très sensible** | Détermine les droits | Valeur inconnue → incohérence (D-025) ; ne peut être validée **que** parmi les 3 rôles ; modification tracée et signalée. |
| `niveau_formation`, `competences_cles` | Parcours | Courante | Usage RH et recrutement interne | — |

---

## 3. Minimisation : ce que montre le rapport d'import — **Validée (D-026 QR-02, D-027 Q-UX-04)**

| Élément | Écran de fin d'import (RH_ADMIN) | Rapport conservé dans l'historique | Rapport téléchargé (**reporté**, D-027) |
|---|---|---|---|
| Numéro de ligne, identifiant, colonne, raison, niveau (Rejet / Avertissement / **Incohérence** / **Conversion**) | Oui | Oui | Oui |
| Valeur fautive d'une colonne courante | Oui | Oui | Oui |
| Valeur fautive de `salaire_brut_mensuel` | Oui | **Masquée** : « valeur masquée (salaire) » | **Masquée** |
| Valeur fautive de `date_naissance` | Oui | **Masquée** : « valeur masquée (date de naissance) » | **Masquée** |
| Nom et prénom de la personne | **Non** (l'identifiant suffit) | Non | Non |
| Contenu **complet** de la ligne du CSV | **Jamais** | **Jamais** | **Jamais** |
| Soldes ignorés d'un freelance ou d'un stagiaire | Oui | Oui | Oui |
| Écart de solde au réimport | Oui | Oui | Oui |
| Changement de salaire au réimport | « Salaire modifié » **sans les montants** | Idem | Idem |
| Changement de profil d'accès au réimport | « Profil modifié : COLLABORATEUR → RH_ADMIN » | Oui | Oui |
| « Cet import modifie votre propre fiche » (D-026 QR-06) | Oui | Oui | Oui |
| Intitulé de poste corrigé (D-034) : « Directeurtrice général → Directeur ou directrice général(e) » | Oui | Oui | Oui (donnée courante) |
| Ligne mise en incohérence : renvoi vers l'écran « Incohérences à traiter » | Oui | Oui (sans valeur sensible) | Oui |
| **Mot de passe** de démonstration | **Jamais** | **Jamais** | **Jamais** |

**Seule exception** à « contenu complet jamais conservé » : la **ligne en attente** d'une incohérence, qui doit être gardée entière **jusqu'à la décision** pour pouvoir créer ou mettre à jour la fiche. Elle est stockée dans une table réservée aux RH_ADMIN, puis **effacée** dès la décision (§12.3).

Le critère de RG-GTA-03 sur l'affichage de la valeur fautive d'un salaire est à aligner par rh-metier sur D-026 (en clair à l'écran de fin d'import, masqué ailleurs).

---

## 4. Stockage du fichier et durées de conservation

### 4.1 Le fichier déposé — **Validée (D-026 QR-10)**

Le fichier est lu **en mémoire**, traité, puis **supprimé**. On garde seulement son **nom**, sa **taille** et une **empreinte** (un « code-barres » calculé à partir du contenu, qui prouve plus tard quel fichier a été importé sans le garder).

### 4.2 Durées de conservation

| Élément | Pendant le projet | En production | Statut |
|---|---|---|---|
| Fichier déposé | Non conservé | Non conservé | **Validée (D-026 QR-10)** |
| Ligne d'historique d'un import | Aucune purge avant la soutenance | **1 an** | **Validée (D-033 QR-11)** |
| Rapport détaillé (anomalies) | Aucune purge | **6 mois** | **Validée (D-033 QR-11)** |
| Journal des modifications sensibles (salaire, profil, e-mail, manager), y compris les corrections manuelles | Aucune purge | **1 an** pour la trace | **Validée (D-033 QR-11)** |
| **Ligne en incohérence en attente** (contenu complet) | Jusqu'à la décision ; aucune purge automatique | Jusqu'à la décision, **au plus 6 mois** ; au-delà, **rejet automatique** tracé « délai dépassé » | **Validée (D-038, QR-15)** |
| **Historique des rejets** (entrée minimisée) | Aucune purge | **1 an** (aligné sur l'historique des imports) | **Validée (D-038, QR-15)** |
| Données des collaborateurs | Toute la durée du projet | Durée du contrat, puis archivage limité (§9) | Proposée (rapport final) |

---

## 5. Journalisation (RG-GTA-30 et CDC §11)

### 5.1 Une ligne par import

Chaque import est tracé, **qu'il réussisse ou non**, y compris le pré-chargement initial.

| Information | Contenu | Origine |
|---|---|---|
| Date et heure | Heure du **serveur**, affichée en heure de Paris | Serveur |
| Auteur | RH_ADMIN **de la session** ; « Système — pré-chargement » pour le chargement initial | Session (P-03) |
| Fichier | Nom (raccourci à 100 caractères, affiché comme du texte), taille, empreinte | Serveur |
| Conversions | Encodage et séparateur d'origine, nombre de dates converties (D-002), **nombre d'intitulés de poste corrigés** (D-034) | Traitement |
| Résultat | **Terminé**, **Refusé** (motif, ex. « plus aucun RH_ADMIN ne serait actif »), **Interrompu** | Traitement |
| Compteurs | Lues, créées, mises à jour, sans changement, rejetées, **en incohérence**, avertissements | Traitement |
| Lien vers le rapport | Rapport détaillé, minimisé selon §3 | Traitement |

La trace est écrite **par le serveur** ; **personne** ne peut la modifier ni la supprimer (matrice, I-08) ; elle est lisible par les seuls RH_ADMIN.

### 5.2 Une trace par modification sensible

| Champ modifié | Trace attendue | Pourquoi |
|---|---|---|
| `salaire_brut_mensuel` | Collaborateur, **ancienne et nouvelle valeur**, auteur, date et heure, origine (« import n° X » ou « correction manuelle de l'incohérence n° Y ») | CDC §11 |
| `profil_acces` | Idem | Changement de droits |
| `email` | Idem | Change l'identifiant de connexion |
| `id_manager` | Idem | Change qui voit qui (D-006) |
| Création de compte, désactivation d'un compte devenu inactif | Collaborateur, événement, date, origine | RG-GTA-29 |
| Import qui modifie la fiche de son auteur | Avertissement + traces ci-dessus, auteur = personne concernée | **Validée (D-026 QR-06)** |

Ce journal contient des montants de salaire : lisible par les **seuls RH_ADMIN**, jamais exporté en clair.

### 5.3 Tentatives refusées (recommandé, priorité basse)

Une tentative d'accès à l'import ou aux incohérences par un MANAGER ou un COLLABORATEUR (adresse saisie à la main, appel direct du service) est **refusée** et, de préférence, **tracée** : qui, quand, quelle action.

### 5.4 Ce qui ne doit **pas** être journalisé

- Le mot de passe (ni en clair, ni haché) ;
- Le contenu complet des lignes du CSV ;
- Les salaires et dates de naissance dans les **journaux techniques** de Vercel ou de Supabase (matrice, P-10, CT-IMP-24).

---

## 6. Comptes de connexion et mot de passe de démonstration (RG-GTA-29)

1. Mot de passe de démo fourni par une **variable d'environnement** ; **jamais** dans le code, les scripts, les tests, les commits ni le rapport d'import. Il figure **uniquement dans le README** (CDC §4). — **Validée (D-026 QR-03)** ; le critère de RG-GTA-29 est à reformuler par rh-metier en « … dans le **code** de l'application ».
2. Stocké **haché** par Supabase Auth (bonus du CDC §11).
3. Aucune variable secrète avec le préfixe `NEXT_PUBLIC_`.
4. Un `.env.example` liste les **noms** des variables, valeurs vides ; le vrai `.env` est exclu du dépôt.
5. Le rôle est lu dans la table des collaborateurs, **pas** dans les « métadonnées utilisateur » Supabase (CT-IMP-10).
6. Inscription libre désactivée (P-08).
7. « Mot de passe oublié » et changement de mot de passe **désactivés** ; phrase « Mot de passe oublié ? Contactez le service RH. » sans lien. — **Validée (D-026 QR-04, D-027 Q-UX-08)**
8. Une nouvelle personne dont la ligne est **en incohérence** n'a **pas** de compte tant que la ligne n'est pas validée (CT-INC-20).

**Risque à connaître** (pour le rapport final) : mot de passe **commun** + URL **publique** + README qui le donne = **n'importe qui** ayant lu le README peut se connecter en RH_ADMIN. Accepté par le CDC pour une démo sur données fictives ; **inacceptable en production** (§9).

---

## 7. Sécurité du dépôt de fichier — **Validée (D-026 QR-05, QR-12)**

### 7.1 Taille et type

| Contrôle | Règle | Message (pour ux-ui) | Moment |
|---|---|---|---|
| Taille maximale | **1 Mo** | « Fichier trop volumineux (1 Mo maximum). » | **Avant** toute lecture |
| Nombre de lignes maximal | **5 000** | « Fichier trop long (5 000 lignes maximum). » | Début de lecture |
| Extension | `.csv` uniquement | « Seuls les fichiers .csv sont acceptés. » | Navigateur (confort) **et** serveur |
| Contenu réel | Texte lisible en UTF-8 ou Windows-1252 ; le type annoncé par le navigateur **n'est pas cru** | « Le fichier n'est pas un CSV lisible. » | Serveur |
| Un seul import en cours | Second import refusé | « Un import est déjà en cours. Réessayez dans quelques instants. » | Serveur |
| Longueur maximale d'une valeur | **255 caractères** ; au-delà, ligne rejetée. **S'applique aussi aux corrections manuelles** d'une incohérence et au motif de rejet. | « Valeur trop longue (255 caractères maximum). » | Serveur — règle à rédiger par rh-metier |

Le dépôt depuis un **téléphone** (D-035) passe par le même service et les mêmes contrôles.

### 7.2 Valeurs piégées : injection de formules

1. **À l'import** : dans les colonnes de texte libre (`nom`, `prenom`, `intitule_poste`, `niveau_classification`, `niveau_formation`, `competences_cles`), une valeur qui **commence** par `=`, `+`, `-`, `@`, une tabulation ou un retour chariot entraîne le **rejet de la ligne** (rejet **automatique**, pas une incohérence). **La même règle s'applique aux valeurs saisies lors de la correction manuelle d'une incohérence** (la validation est refusée). Les colonnes numériques ne sont pas concernées.
2. **À chaque export de type tableur** : toute cellule de texte commençant par l'un de ces caractères est précédée d'une apostrophe `'`.

### 7.3 Valeurs piégées : code dans les pages ou les PDF

Tout texte issu des données (nom, intitulé, nom de fichier, **motif de rejet**) est affiché **comme du texte** (P-09 ; CT-IMP-17, CT-IMP-18, CT-INC-18).

### 7.4 Action déclenchée à l'insu du RH_ADMIN

Une page piégée ouverte par un RH_ADMIN connecté ne doit pas pouvoir lancer un import, **valider ou rejeter une incohérence** à sa place (attaque « CSRF ») : le serveur vérifie l'origine de la demande (CT-INC-22, revue de code lors de l'audit).

---

## 8. Personnes inactives et personnes rejetées

### 8.1 Personnes inactives — **Validée (D-004, D-014, D-024, D-032)**

| Question | Décision |
|---|---|
| Leurs données sont-elles importées ? | **Oui**, comme historique (D-004). |
| Peuvent-elles se connecter ? | **Non** : compte désactivé, vérifié à chaque demande (D-024). |
| Statut actif / inactif | **Recalculé chaque jour** à partir des dates (D-014). |
| Qui voit leurs fiches ? | Le **RH_ADMIN** uniquement, avec un filtre (D-024). |
| Le MANAGER les voit-il ? | **Non**. Seul le **nom** du manager inactif apparaît sur la fiche du subordonné, avec « inactif », **sans lien** ; la ligne hiérarchique **traverse** les inactifs (D-032). |
| Leurs équipes ? | Remontent au premier manager actif au-dessus, sans modifier `id_manager` (D-024). |
| Statistiques, tableaux de bord, campagnes ? | **Exclus** (D-024). |

### 8.2 Personnes rejetées automatiquement (ex. 1038 et 1100, e-mails en double, D-013)

- **Rien** n'est enregistré à leur sujet, ni fiche ni compte.
- Seule subsiste la ligne du rapport (ligne, identifiant, colonne, valeur, raison).

### 8.3 Personnes dont la ligne est en incohérence

Voir §12. Tant que la ligne est en attente : pas de fiche (nouvelle personne) ou fiche **inchangée** (collaborateur existant), pas de compte, aucune information visible pour la personne ou son manager.

---

## 9. Ce qu'il faudrait en production (matière pour la section RGPD du rapport final)

À reprendre dans `docs/rgpd/section-rgpd-rapport.md` (à créer).

| Thème | Mesure nécessaire en production |
|---|---|
| **Base légale** | Exécution du contrat de travail (RGPD art. 6.1.b) et obligations légales de l'employeur (art. 6.1.c). |
| **Registre** | Traitement « gestion du personnel » inscrit au registre (art. 30). |
| **Information** | Information des salariés (art. 13). |
| **Habilitations** | Accès au strict besoin, revus régulièrement ; comptes désactivés au départ ; **mot de passe individuel** au lieu d'un mot de passe commun ; **double authentification** pour les RH_ADMIN ; séparation des tâches (personne ne valide sa propre demande, D-031 ; ni sa propre ligne en incohérence, D-036). |
| **Prestataires externes** | Le freelance 1015 a le rôle RH_ADMIN et accède à tous les salaires : **risque signalé** (D-033). En production : contrat de sous-traitance (art. 28) et limitation de ses droits, ou pas de rôle RH_ADMIN. |
| **Durées de conservation** | Historique des imports 1 an, rapport détaillé 6 mois, traces 1 an (D-033) ; fichiers d'import non conservés (D-026) ; lignes en attente 6 mois maximum et historique des rejets 1 an (D-038) ; données du collaborateur : durée du contrat puis archivage limité selon les délais légaux (par exemple 5 ans après le départ pour le registre unique du personnel, C. trav. art. R1221-26 ; 3 ans pour les éléments de salaire, art. L3245-1 — **à vérifier sur Légifrance**). |
| **Hébergement** | Base Supabase et fonctions Vercel en **Union européenne** ; encadrement des transferts vers des sociétés américaines (clauses contractuelles types ou « Data Privacy Framework ») ; sauvegardes chiffrées. |
| **Sécurité** | HTTPS ; RLS sur toutes les tables ; clé de service hors du code ; journalisation des actions sensibles ; analyse d'impact (AIPD) si le traitement s'étend aux données de santé ou à l'évaluation des salariés (module C). |
| **Téléphones** (D-035) | Politique d'usage des appareils (verrouillage de l'écran, pas de consultation des salaires en public) ; expiration de session après 30 minutes (D-038) ; idéalement, accès aux fonctions RH_ADMIN réservé aux appareils de l'entreprise. |

---

## 10. Questions pour l'équipe

### 10.1 Questions tranchées le 17/11/2026 (pour mémoire)

| N° | Sujet | Décision |
|---|---|---|
| QR-01 | Ce qu'un MANAGER voit des inactifs | Option A — **Validée (D-032)** |
| QR-02 | Salaire et date de naissance fautifs | En clair à l'écran de fin d'import, masqués ailleurs — **Validée (D-026)** |
| QR-03 | Mot de passe de démo | README seulement, jamais dans le code — **Validée (D-026)** |
| QR-04 | Mot de passe oublié / changement | Désactivés — **Validée (D-026)** |
| QR-05 | Valeurs commençant par `=`, `+`, `-`, `@` | Rejet + neutralisation à l'export — **Validée (D-026)** |
| QR-06 | Import qui modifie la fiche de son auteur | Permis, signalé, tracé — **Validée (D-026)** |
| QR-07 | Zéro RH_ADMIN actif | Import refusé en entier — **Validée (D-026)** |
| QR-08 | Freelance RH_ADMIN 1015 | Gardé, signalé comme risque — **Validée (D-033)** |
| QR-09 | Auto-validation | Interdite pour tous, côté serveur — **Validée (D-031)** |
| QR-10 | Conservation du fichier déposé | Non conservé — **Validée (D-026)** |
| QR-11 | Durées de conservation | Validées — **Validée (D-033)** |
| QR-12 | Limites de taille | 255 caractères, 1 Mo, 5 000 lignes — **Validée (D-026)** |
| QR-13 | Traitement de sa propre ligne en incohérence | Option A (interdit, un autre RH_ADMIN la traite) — **Validée (D-036)** |
| QR-14 | Salaire et date de naissance dans le détail d'une incohérence | Option A (masqués par défaut, bouton « Afficher ») — **Validée (D-038)** |
| QR-15 | Conservation des lignes en attente et des rejets | Option A (6 mois puis rejet automatique ; historique 1 an ; aucune purge pendant le projet) — **Validée (D-038)** |
| QR-16 | Expiration de session | Option A (30 minutes sans action) — **Validée (D-038)** |
| QR-17 | Motif du rejet | Option A (liste courte obligatoire + commentaire facultatif de 255 caractères) — **Validée (D-036)** |
| D-029 / import | Qui traite les incohérences | Option A (tout RH_ADMIN actif ; D-029 ne s'applique pas à l'import) — **Validée (D-036)** |

### 10.2 Questions tranchées (D-036, D-038) — texte d'origine conservé pour mémoire

> Recommandations de rgpd-securite, **toutes retenues** par l'équipe (voir §10.1).

| N° | Question | Options | Recommandation | Bloque |
|---|---|---|---|---|
| **QR-13** | Un RH_ADMIN peut-il **traiter une ligne en incohérence qui concerne sa propre fiche** (ex. 1091 et une ligne qui change son code service et son salaire) ? | **A.** Non : un **autre** RH_ADMIN actif doit la traiter (bouton masqué + refus serveur). **B.** Oui, signalé et tracé, comme pour l'import (D-026 QR-06). | **A**. Contrairement à l'import, qui est une opération globale, la correction d'une ligne est une **saisie manuelle individuelle** : le RH_ADMIN choisirait lui-même son salaire ou son profil. C'est le même principe de séparation des tâches que D-031. Il y a 5 RH_ADMIN actifs : il y a toujours quelqu'un d'autre. Cas limite : s'il ne restait qu'un RH_ADMIN actif, la ligne le concernant resterait en attente (sa fiche reste inchangée, ce qui est sans danger) ; il pourrait réimporter un fichier corrigé. | Écran « Incohérences à traiter » |
| **QR-14** | **Salaire et date de naissance dans le détail** d'une ligne en incohérence (y compris sur téléphone). | **A.** Masqués par défaut, bouton « Afficher » (partout). **B.** En clair dans le détail, masqués dans la liste. **C.** Masqués sur téléphone seulement. | **A** : une seule règle, simple à coder et à tester ; protège contre les regards par-dessus l'épaule (open space, téléphone dans les transports) ; le RH_ADMIN peut toujours vérifier avant de valider. | Écran « Incohérences à traiter », maquettes |
| **QR-15** | **Conservation** des lignes en attente et de l'historique des rejets. | **A.** Projet : aucune purge. Production : ligne en attente **6 mois maximum** puis rejet automatique tracé ; historique des rejets **1 an**. **B.** Autres durées. | **A** : alignée sur D-033 (rapport détaillé 6 mois, historique 1 an) ; une ligne en attente contient une ligne complète (salaire, date de naissance) d'une personne qui n'est peut-être pas embauchée. | Rapport final |
| **QR-16** | **Expiration de session** après inactivité (impact de D-035 : téléphone oublié ou prêté). | **A.** Déconnexion automatique après **30 minutes** sans action, pour tous les rôles. **B.** Rien de plus que le réglage par défaut de Supabase. | **A** : faible coût, réduit le risque d'un téléphone resté ouvert sur une fiche ou sur une incohérence. À vérifier : ne pas gêner la démo de soutenance (30 min suffit à un scénario). | Connexion, toutes les pages |
| **QR-17** | **Motif du rejet** d'une incohérence. | **A.** Obligatoire : liste courte (« Erreur de saisie dans le fichier », « Personne inconnue », « Doublon », « Autre ») + commentaire **facultatif** (255 caractères). **B.** Texte libre obligatoire. **C.** Pas de motif. | **A** : l'historique est utile sans inciter à écrire des informations personnelles en texte libre ; sous le commentaire, rappel « N'indiquez aucune information personnelle (santé, situation familiale…). » | Écran « Incohérences à traiter » |
| **Point à confirmer** | **Qui traite les incohérences** tant que la table « code service → RH_ADMIN désigné » (D-029) n'est pas fournie ? | **A.** Tout RH_ADMIN actif traite toutes les incohérences. **B.** Seul le RH_ADMIN désigné pour le code service de la ligne. | **A**, et ne pas étendre D-029 à l'import : une ligne au code service **inconnu** n'a, par définition, pas de RH_ADMIN désigné ; D-029 vise les absences et entretiens des collaborateurs sans manager. | Écran « Incohérences à traiter » |

**Questions ouvertes ailleurs, qui me concernent** (pour mémoire, non dupliquées ici) : **Q-06** (motif « Maladie » visible du manager — traitée avec la spécification des absences) ; visibilité du **salaire** et de la **date de naissance** par le MANAGER (traitée avec la spécification de la fiche collaborateur) ; table « code service → RH_ADMIN désigné » (D-029, à fournir par l'équipe).

---

## 11. Ce que ux-ui doit prendre en compte (import)

**Peut s'afficher**
- Écran d'import, rapport, historique, **incohérences à traiter** : **uniquement** pour un RH_ADMIN. Liens absents du menu des autres rôles (le serveur refuse de toute façon).
- **Fenêtre de confirmation** avant chaque import (D-027 Q-UX-01).
- Rapport à l'écran : ligne, identifiant (pas le nom), colonne (libellé RH et nom technique, D-027 Q-UX-03), valeur fautive (salaire et date de naissance **sur l'écran de fin d'import seulement**), raison, niveau ; filtre « Raison » (Q-UX-05) ; 25 anomalies par page (Q-UX-07).
- Historique : date et heure, auteur, nom du fichier (raccourci, affiché comme du texte), statut, compteurs (dont « en incohérence » et « intitulés corrigés »), lien vers le rapport.
- Avertissements « Profil modifié : X → Y », « Cet import modifie votre propre fiche », « Intitulé corrigé : A → B ».
- Bannière fermable pour le RH_ADMIN après un import avec rejets ou incohérences (Q-UX-06).
- Avant le dépôt : « Fichier .csv, 1 Mo maximum ».

**Ne peut pas s'afficher**
- Le **mot de passe** de démonstration, nulle part dans l'application.
- Le **contenu complet** d'une ligne du CSV sous forme brute.
- Le nom et le prénom dans le rapport et dans l'historique des rejets.
- Les montants de salaire **modifiés** par un réimport dans le rapport (seulement « Salaire modifié »).
- Salaire et date de naissance fautifs dans l'**historique** (« valeur masquée »).
- Bouton de **téléchargement** du rapport en S3 (D-027 Q-UX-04).
- Liens « Mot de passe oublié » ou « Créer un compte ».

**Messages**
- « Accès refusé. » (neutre).
- « Identifiant ou mot de passe incorrect. » ; « Votre compte est inactif. Contactez le service RH. » ; « Mot de passe oublié ? Contactez le service RH. » (sans lien).
- « Fichier trop volumineux (1 Mo maximum). » ; « Fichier trop long (5 000 lignes maximum). » ; « Seuls les fichiers .csv sont acceptés. » ; « Le fichier n'est pas un CSV lisible. » ; « Un import est déjà en cours. Réessayez dans quelques instants. » ; « Valeur trop longue (255 caractères maximum). »
- « Valeur commençant par un caractère de formule (=, +, -, @) : refusée pour des raisons de sécurité. »
- « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif. »

Pour l'écran « Incohérences à traiter », voir §12.8 ; pour le téléphone, §14.

---

## 12. Écran « Incohérences à traiter » (D-016, D-022, D-025, D-028)

### 12.1 Ce qui est concerné

Lignes mises en incohérence (D-025) : **code service** inconnu, **type de contrat** inconnu, **profil d'accès** inconnu, **manager inexistant**, **valeurs impossibles** (taux hors de ]0 ; 1], salaire ≤ 0 ; D-022), **taux en pourcentage** avec proposition de conversion (D-028). Restent **rejetées automatiquement** : dates invalides (D-002), e-mails en double (D-013), formules et valeurs trop longues (D-026). Le fichier remis ne produit **aucune** incohérence (à confirmer par rh-metier sur les manager inexistants) : l'écran se teste avec la copie fictive décrite dans la matrice (partie 3.9).

### 12.2 Droits

Voir la matrice, partie 3.6 (INC-01 à INC-11). En résumé : **RH_ADMIN actif uniquement**, toutes les lignes (**Validée, D-036**), **sauf** les lignes qui le concernent (**Validée, D-036**, QR-13) ; MANAGER et COLLABORATEUR : aucun accès, ni par l'écran, ni par le service, ni par la base.

### 12.3 Données conservées à chaque étape (minimisation)

| Étape | Ce qui est conservé | Où | Qui peut lire |
|---|---|---|---|
| **En attente** | Ligne **complète** (nécessaire pour créer ou mettre à jour la fiche), colonne(s) en cause, raison, proposition de conversion, import d'origine | Table des lignes en attente | RH_ADMIN actifs (RLS) |
| **Validée** | La ligne en attente est **effacée** ; les données vivent désormais dans la fiche ; une **trace** de la décision et des corrections est écrite (§12.4) | Fiche + journal | Fiche : selon les droits habituels ; journal : RH_ADMIN |
| **Rejetée** | La ligne en attente est **effacée** ; une entrée **minimisée** est versée à l'historique des rejets : import, n° de ligne, identifiant (**pas** le nom), colonne(s), raison, valeur en cause (**masquée** si salaire ou date de naissance, D-026), auteur, date, motif | Historique des rejets | RH_ADMIN actifs (RLS) |
| **Remplacée** (réimport plus récent, **Validée D-036**) | Comme « Rejetée », avec l'auteur « Système — remplacée par l'import n° X » | Historique des rejets | RH_ADMIN actifs |

### 12.4 Traçabilité (qui, quoi, quand, ancienne et nouvelle valeur)

| Événement | Contenu de la trace | Remarque |
|---|---|---|
| Mise en incohérence | Import n° X, ligne, identifiant, colonne(s), raison | Écrite par l'import (auteur de l'import) |
| Correction d'une valeur | Ligne, colonne, **ancienne valeur** (celle du fichier) et **nouvelle valeur**, auteur, date et heure | Pour **salaire** et **date de naissance** : les deux valeurs vont dans le **journal des modifications sensibles** (RH_ADMIN seulement), jamais dans l'historique des rejets |
| Conversion acceptée / refusée | « 80 → 0,8 acceptée » ou « refusée », auteur, date | Valeur appliquée = proposition du serveur (INC-04) |
| Conversion **annulée avant validation** (lien « Changer », D-040 Q-UX-12) | « Conversion annulée : 0,8 → 80 (valeur du fichier) », ligne, identifiant, auteur (session), date et heure (serveur) | Possible **seulement** tant que la ligne est « En attente » ; la trace d'acceptation précédente est **conservée** ; la valeur restaurée est relue en base, jamais envoyée par le navigateur (matrice, INC-04 bis) — **Validée (D-040)** |
| Validation | Ligne, identifiant, auteur, date ; « fiche créée » ou « fiche mise à jour » ; compte créé le cas échéant | Si la validation change **salaire, profil, e-mail ou manager** d'un collaborateur existant : une trace par champ, comme §5.2, origine « correction manuelle de l'incohérence n° Y » |
| Rejet | Ligne, identifiant, auteur, date, motif | Versé à l'historique des rejets |
| Tentative refusée (recommandé) | Qui, quand, quelle action, quelle ligne | Utile pour montrer au jury que le contrôle fonctionne |

Toutes ces traces sont **écrites par le serveur**, horodatées **par le serveur**, **non modifiables et non supprimables** (matrice, INC-08).

### 12.5 Contrôles à la validation

Les valeurs finales (corrigées ou non) repassent **tous** les contrôles de l'import, sans exception (liste dans la matrice, INC-03) : un RH_ADMIN ne doit pas pouvoir faire entrer par la correction manuelle une valeur que l'import aurait rejetée (formule, valeur trop longue, date invalide, e-mail en double). En plus : **identifiant non modifiable**, **profil d'accès obligatoirement parmi les 3 rôles**, **manager existant et sans boucle**, **jamais zéro RH_ADMIN actif** (D-026 QR-07), décision **atomique** (une seule décision possible par ligne, même en cas de clics simultanés).

### 12.6 Pourquoi l'auto-traitement est traité différemment de l'auto-import (QR-13)

D-026 QR-06 permet qu'un **import** modifie la fiche de son auteur : l'import est une opération **globale** sur un fichier préparé à l'avance. Le traitement d'une incohérence est une **saisie individuelle** : le RH_ADMIN décide lui-même, champ par champ, de son propre salaire, de son profil ou de son manager. C'est le cas que la séparation des tâches (D-031) cherche à éviter. D'où l'interdiction retenue par l'équipe (QR-13, **Validée D-036**), sans remettre en cause D-026.

### 12.7 Points à transmettre à rh-metier (règles métier, pas des droits)

Ces points ne relèvent pas de rgpd-securite mais conditionnent les contrôles ci-dessus. **Points 1 à 5 tranchés par D-036** (valeur inconnue jamais validée telle quelle ; toute la ligne attend ; la nouvelle ligne remplace l'ancienne ; seules les colonnes en cause sont corrigeables) :
1. **Valider « tel quel »** une valeur inconnue est-il permis (ex. créer un 10e code service) ? Recommandation sécurité : **jamais** pour le **profil d'accès** (un rôle inconnu laisserait les droits indéfinis) ni pour le **manager** (doit exister ou être vidé) ; **jamais** pour les valeurs impossibles (taux, salaire) : correction obligatoire. Code service et type de contrat : à trancher par rh-metier.
2. Pour un **collaborateur existant** (réimport), toute la ligne est-elle mise en attente (aucun champ mis à jour, y compris un salaire modifié dans la même ligne) ? Hypothèse retenue ici (CT-INC-21) : **oui**, fiche inchangée jusqu'à la décision.
3. **Réimport** alors qu'une ligne du même identifiant est déjà en attente : la nouvelle ligne remplace-t-elle l'ancienne (« Remplacée ») ? Recommandation : oui, pour ne jamais valider une ligne périmée.
4. Quelles **colonnes** le RH_ADMIN peut-il corriger : seulement celles en incohérence, ou toutes ? (Sécurité : dans les deux cas, chaque changement sensible est tracé ; l'identifiant n'est jamais modifiable.)
5. **Soldes** à la validation d'une ligne d'un collaborateur existant : non écrasés (D-015).
6. Le critère de RG-GTA-03 et celui de RG-GTA-29 à aligner sur D-026 (voir §3 et §6).

### 12.8 Consignes pour ux-ui

**Peut s'afficher (RH_ADMIN uniquement)**
- Entrée de menu « Incohérences à traiter » avec un **compteur** ; bannière après un import qui en a produit.
- **Liste** : référence et date de l'import, n° de ligne, identifiant, nom et prénom, colonne(s) en cause (libellé RH + nom technique), raison, valeur en cause — **sauf** salaire et date de naissance (« valeur masquée »), proposition de conversion. Sur téléphone : **cartes** avec ces mêmes informations, sans salaire ni date de naissance.
- **Détail** : toutes les colonnes de la ligne, affichées une par une comme du texte, colonne(s) en cause mises en évidence ; pour un collaborateur existant, « valeur actuelle / valeur du fichier » côte à côte ; **salaire et date de naissance masqués par défaut** avec un bouton « Afficher » (D-038) ; intitulé corrigé par D-034 signalé (« corrigé à l'import »).
- Boutons : « Accepter la conversion » / « Refuser la conversion », « Corriger et valider », « Rejeter ». **Fenêtre de confirmation** pour « Valider » et « Rejeter » (décisions définitives ; indispensable sur téléphone contre les appuis involontaires), rappelant l'effet : « La fiche de 1101 sera créée et un compte ouvert. » / « La ligne sera rejetée et son contenu effacé. »
- Rejet : liste de motifs + commentaire facultatif, 255 caractères, avec la phrase « N'indiquez aucune information personnelle (santé, situation familiale…). » (D-036).
- **Historique des rejets** : date de la décision, auteur, import, n° de ligne, identifiant, colonne, raison, valeur en cause (masquée si salaire ou date de naissance), motif.

**Ne peut pas s'afficher**
- Aucun lien, compteur ou bannière d'incohérences pour un MANAGER ou un COLLABORATEUR.
- Le **champ identifiant** n'est **pas** modifiable dans le formulaire de correction.
- Pour une ligne qui **concerne le RH_ADMIN connecté** : boutons d'action **masqués**, remplacés par « Cette ligne concerne votre propre fiche : elle doit être traitée par une autre personne RH_ADMIN. » (D-036).
- Le nom de la personne et les valeurs de salaire et de date de naissance dans l'historique des rejets.
- Aucune donnée sensible dans l'adresse de la page ni dans le titre de l'onglet (ex. pas « Incohérence — 1091 — 6 099,90 € »).

**Messages**
- « Cette ligne a déjà été traitée. » (décision simultanée ou en double).
- « Ce choix de manager crée une boucle hiérarchique. » ; « Ce manager n'existe pas. »
- « Profil d'accès inconnu : choisissez RH_ADMIN, MANAGER ou COLLABORATEUR. »
- « Validation refusée : plus aucun RH_ADMIN ne serait actif. »
- Les messages de contrôle de l'import (§11) s'appliquent aussi aux corrections.

---

## 13. Impacts de D-034 (correction des intitulés de poste à l'import)

| Point | Analyse | Mesure |
|---|---|---|
| Sensibilité | L'intitulé de poste est une donnée **courante** : la correction n'est pas une « modification sensible » au sens du CDC §11. | Pas de trace individuelle dans le journal des modifications sensibles ; la conversion est **signalée dans le rapport** (ligne, identifiant, ancien → nouvel intitulé) et **comptée** dans l'historique de l'import (§5.1). Affichée en clair (pas de masquage). |
| Intégrité de la liste | La liste des 14 correspondances doit rester **fermée** et maîtrisée. | Liste **écrite dans le code** (modifiable seulement par un commit, donc tracée par GitHub) ; **aucun** écran ni service ne permet de l'ajouter ou de la modifier ; un intitulé hors liste n'est jamais modifié (CT-IMP-29). |
| Lieu de la correction | Une correction faite dans le navigateur pourrait être contournée ou falsifiée. | Correction faite **sur le serveur**, pendant l'import ; la valeur corrigée repasse les contrôles (255 caractères, formules) ; affichée comme du texte (P-09). |
| Valeur d'origine | Faut-il garder l'intitulé mal formé ? | **Non** dans la fiche (minimisation : aucune utilité) ; il reste visible dans le rapport de l'import qui l'a corrigé. Le fichier conforme du dépôt reste inchangé (écart à D-003 documenté par l'équipe). |
| Lignes en incohérence | Une ligne peut à la fois avoir un intitulé corrigé et une incohérence. | Le détail affiche l'intitulé **déjà corrigé**, avec la mention « corrigé à l'import ». |
| Réimport | La correction se répète à chaque réimport. | Rien de spécifique côté droits ; comportement « sans changement » à préciser par rh-metier. |

---

## 14. Impacts de D-035 (écrans adaptés au téléphone)

Afficher des données RH sur un téléphone augmente surtout trois risques : **regard par-dessus l'épaule** (transports, open space), **téléphone perdu, prêté ou resté déverrouillé**, **captures d'écran** (qu'on ne peut pas empêcher techniquement sur le web).

| Risque | Mesure | Statut |
|---|---|---|
| Une version mobile avec des contrôles plus faibles | **Mêmes services serveur, mêmes contrôles** sur ordinateur et téléphone ; tous les cas de contournement joués sur les deux (matrice, P-13) | **Validée (D-035, D-039)** |
| Données sensibles lisibles par un tiers | Liste des incohérences : **jamais** de salaire ni de date de naissance ; détail : **masqués par défaut** (QR-14). Même logique à reprendre pour la fiche collaborateur (à traiter avec sa spécification) | **Validée (D-038)** pour l'écran « Incohérences à traiter » ; fiche collaborateur : à traiter avec sa spécification |
| Une colonne coupée qui fait disparaître la mention « valeur masquée » ou « inactif » | Sur écran étroit, les tableaux deviennent des **cartes** ; les mentions de statut (« inactif », « valeur masquée », « solde négatif ») ne doivent **jamais** être supprimées pour gagner de la place | Consigne ux-ui |
| Appui involontaire sur « Valider » ou « Rejeter » | **Fenêtre de confirmation** pour toute décision définitive (import, validation, rejet) | Consigne ux-ui (cohérent avec D-027 Q-UX-01) |
| Téléphone resté ouvert | **Expiration de session** après 30 min sans action (QR-16) ; bouton « Se déconnecter » toujours accessible dans le menu mobile | **Validée (D-038, QR-16)** |
| Pages réaffichées après déconnexion (« Retour ») | Pages de données personnelles **non gardées en mémoire** par le navigateur (CT-INC-19) | **Validée (D-039)** |
| Données dans l'adresse ou l'onglet (historique du navigateur, partage de lien) | Aucune valeur sensible dans les adresses ni dans le titre des onglets ; seuls des identifiants techniques | **Validée (D-039)** |
| Dépôt de fichier depuis un téléphone | Même service et mêmes contrôles (§7.1) ; le fichier n'est pas conservé | **Validée (D-026)** |

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création. Statut « Proposée ». | agent rgpd-securite |
| 17/11/2026 | Arbitrage du PO RH (D-012 à D-035) : QR-01 à QR-12 passées en « Validée » ; durées de conservation validées (D-033) ; nouvelle section §12 « Incohérences à traiter » (données, traçabilité, conservation, contrôles, consignes ux-ui) ; §13 impacts de D-034 ; §14 impacts de D-035 ; nouvelles questions QR-13 à QR-17 et point à confirmer sur D-029. | agent rgpd-securite |
| 17/11/2026 | Validation humaine de la spécification de l'import (D-039) : QR-13 à QR-17 et « qui traite les incohérences » passés en « Validée » (D-036, D-038) ; durées de conservation des lignes en attente et des rejets validées (D-038) ; §14 aligné ; ajout de la trace « conversion annulée avant validation » (§12.4, D-040 Q-UX-12). Aucun autre changement de fond. | agent rgpd-securite |
