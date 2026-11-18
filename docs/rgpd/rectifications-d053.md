# Rectifications D-053 : droits et protection des données

> **Auteur** : agent rgpd-securite. **Créé le** 18/11/2026.
> **Statut** : **Proposée** (étape 2 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification et consigné son accord dans `docs/decisions.md`. **Aucun code avant cet accord** (D-053).
> **Objet** : les 4 rectifications de la décision D-053 / question Q-16 qui touchent aux droits ou aux données personnelles : (a) correction des avertissements d'un rapport d'import, (b) vues multiples, (c) recherche d'un collaborateur depuis l'accueil, (d) export Excel des tableaux.
> **Sources** : CDC §5.1, §11 ; décisions D-006, D-022, D-024, D-029, D-031, D-032, D-033, D-035, D-036, D-038, D-044, D-049, D-052, D-053 ; `docs/rgpd/matrice-droits.md` (P-01 à P-13, INC-01 à INC-11, PA-01 à PA-08) ; `docs/rgpd/import-csv.md` (§3, §5, §7.2, §12) ; `docs/rgpd/absences.md` ; RGPD art. 5, 25, 32 ; CNIL, recommandations sur la journalisation.
> **Document lié** : `docs/rgpd/matrice-droits.md`, partie 10 (droits par action et cas de contournement CT-COR, CT-VUE, CT-REC, CT-EXP).
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`. Comptes de test : 1091 et 1093 (RH_ADMIN actifs), 1002 (MANAGER), 1094 (MANAGER, DG), 1004 et 1005 (COLLABORATEUR), 1001 (hors de la ligne de 1002), 1008 (inactif), 1006 (MANAGER inactif).

---

## 0. L'essentiel en 8 points

1. **Une vue n'est jamais un droit.** Choisir la « vue RH », « vue manager » ou « vue collaborateur » change ce que l'on **affiche**. Les droits viennent de la base, relue à **chaque** requête. La vue ne peut que **réduire** ce que la personne peut faire, jamais l'élargir.
2. **La vue active est conservée côté serveur** (jamais dans l'adresse, jamais dans un champ du navigateur). Le serveur vérifie à chaque requête que la vue demandée fait bien partie de celles auxquelles la personne a droit **aujourd'hui**.
3. **Corriger un avertissement = modifier une fiche à la main.** C'est donc traité comme la correction d'une incohérence (INC-03) : RH_ADMIN actif seulement, jamais sa propre fiche, contrôles complets de l'import, trace avant/après, rapport d'origine **jamais modifié**.
4. **La recherche ne renvoie que des personnes de votre périmètre**, calculé par le serveur, **dans la requête elle-même** (pas après coup). Une personne hors périmètre et une personne qui n'existe pas donnent **exactement la même réponse** : « Aucun résultat ».
5. **Pas de recherche pour un COLLABORATEUR** : ni champ, ni service.
6. **On ne cherche que sur ce que l'on peut voir** (nom, prénom, identifiant, poste). Jamais de recherche ou de filtre sur salaire, date de naissance, motif d'absence : ce serait une façon de les deviner.
7. **Un export contient seulement ce que l'écran montre au rôle**, moins une liste d'exclusions : **salaire et date de naissance ne sortent jamais**, le type « Maladie » non plus. Chaque cellule de texte est protégée contre les formules (`=`, `+`, `-`, `@`).
8. **Chaque export laisse une trace** (qui, quand, quel tableau, quelles colonnes, combien de lignes). Le fichier lui-même n'est **jamais conservé** sur le serveur.

---

## 1. Principes communs, rappel

Ces principes s'appliquent aux 4 rectifications, **sur ordinateur comme sur téléphone** (P-13) :

| Principe | Application ici |
|---|---|
| P-01 | Tout service exige une personne connectée |
| P-02 | Rôle et statut actif relus en base **à chaque** requête ; jamais lus dans un cookie, un paramètre ou les « métadonnées utilisateur » |
| P-03 | Auteur = session |
| P-04 | Périmètre calculé sur le serveur |
| P-05, P-06 | RLS sur toutes les tables (y compris les nouvelles : corrections, vue active, journal des exports) ; clé de service seulement après contrôle du rôle (D-049) |
| P-07 | Refus neutre, sans dire si la ressource existe |
| P-09 | Texte affiché comme du texte |
| P-10 | Aucune donnée personnelle dans les journaux techniques (y compris **les termes recherchés** et **les valeurs corrigées**) |
| P-11 | Trace non modifiable des actions sensibles |

---

## 2. (a) Correction des avertissements d'un rapport d'import par le RH_ADMIN

### 2.1 De quoi parle-t-on ?

Un **avertissement** n'est ni un rejet ni une incohérence : la ligne a été importée, mais l'import signale quelque chose (par exemple « Profil modifié : COLLABORATEUR → RH_ADMIN », « Cet import modifie votre propre fiche », « Salaire modifié », « Intitulé corrigé », « Solde ignoré »). L'équipe veut que le RH_ADMIN puisse **corriger la fiche** depuis le rapport.

**Pourquoi c'est sensible** : la correction revient à **modifier une fiche à la main** (salaire, profil d'accès, e-mail, manager). C'est une saisie RH au même titre que la validation d'une incohérence (CDC §11 : modification de salaire à journaliser). Un avertissement peut aussi concerner la propre fiche de l'auteur.

**Distinction avec ce qui existe** : le rapport est un **historique non modifiable** (I-08). La correction **ne modifie donc pas le rapport** : elle modifie la **fiche** et ajoute une **trace de correction rattachée à l'avertissement** (l'avertissement affiche alors « Corrigé par 10xx le JJ/MM/AAAA »). Le texte et les valeurs d'origine du rapport restent intacts.

### 2.2 Qui, quoi, sur quelle donnée

| Question | Règle proposée |
|---|---|
| Qui peut corriger | **RH_ADMIN actif**, relu en base à la demande. MANAGER et COLLABORATEUR : aucun accès, ni à l'écran, ni au service, ni à la base. |
| Sa propre fiche | **Non** (comme INC-09, D-036, D-031) : un autre RH_ADMIN actif doit le faire. Bouton masqué **et** refus du serveur. Message : « Cet avertissement concerne votre propre fiche : il doit être traité par une autre personne RH_ADMIN. » (QD-02) |
| Quels champs | **Uniquement la ou les colonnes visées par l'avertissement**, parmi une liste fermée : colonnes du CSV **sauf** `id_collaborateur` (jamais modifiable) et **sauf** `solde_cp`, `solde_rtt` (D-015 : un solde ne se corrige pas depuis un rapport ; question à rh-metier, QD-01). Tout autre champ envoyé est **ignoré ou refusé**. |
| Quelles valeurs | Les nouvelles valeurs repassent **tous** les contrôles de l'import (formats, dates valides, e-mail unique, formules `=` `+` `-` `@`, 255 caractères, taux dans ]0 ; 1], salaire > 0, profil parmi les 3 rôles, manager existant et sans boucle, **jamais zéro RH_ADMIN actif**). Un RH_ADMIN ne doit pas pouvoir faire entrer par la correction une valeur que l'import aurait refusée. |
| Quand | Tant que le **rapport est conservé** (6 mois en production, D-033). Après : on corrige par un **réimport**. Un avertissement ne peut être corrigé qu'**une fois** (ensuite : nouvelle correction = nouveau rapport ou fiche de l'avertissement déjà « Corrigé »). |
| Motif | **Obligatoire** pour `salaire_brut_mensuel`, `profil_acces`, `email`, `id_manager` : liste courte (« Erreur de saisie dans le fichier », « Régularisation demandée par la direction », « Autre ») + commentaire facultatif de 255 caractères, avec le rappel « N'indiquez aucune information personnelle (santé, situation familiale…). » (QD-03) |
| Confirmation | Fenêtre de confirmation rappelant l'effet : « Le profil de 1004 passera à COLLABORATEUR : ses droits changent immédiatement. » |

### 2.3 Contrôles côté serveur, dans cet ordre

1. Rôle RH_ADMIN et statut actif relus **en base** (P-02). Sinon « Accès refusé. ».
2. L'avertissement existe, appartient à un rapport **encore conservé**, et n'est **pas déjà corrigé**. Sinon refus neutre.
3. La fiche concernée **n'est pas celle de l'auteur** (identifiant de la fiche relu **dans l'avertissement en base**, jamais pris dans la requête). Sinon refus.
4. La requête ne contient que : l'identifiant de l'avertissement, les **nouvelles valeurs des colonnes visées** et le motif. **Fiche visée, auteur, date, ancienne valeur** : calculés par le serveur. Toute autre valeur est ignorée.
5. **Contrôle d'actualité** : la valeur actuelle en base doit être **celle qui était affichée** à l'écran lors de l'ouverture. Si la fiche a changé entre-temps (autre correction, réimport), refus : « Cette fiche a été modifiée depuis. Actualisez la page. » Cela évite d'écraser une modification plus récente sans le savoir. La valeur actuelle est relue **en base**, jamais envoyée par le navigateur.
6. Contrôles des valeurs finales (§2.2, ligne « Quelles valeurs »).
7. Écriture de la fiche, de la marque « Corrigé » sur l'avertissement et des traces **en une seule opération** (tout ou rien) ; passage « à corriger → corrigé » **atomique** : si deux RH_ADMIN corrigent en même temps, une seule correction réussit (« Cet avertissement a déjà été traité. »).
8. Une correction du **profil d'accès** s'applique **immédiatement** (P-02) : la personne concernée obtient ou perd ses droits dès sa demande suivante.
9. **Base** : aucune écriture directe sur les fiches, les avertissements, les traces ; seul le serveur écrit, après contrôle (D-049).

### 2.4 Journalisation (qui, quoi, quand, avant, après)

Une trace **par champ modifié**, écrite par le serveur, non modifiable ni supprimable, lisible par les **seuls RH_ADMIN** :

| Information | Contenu |
|---|---|
| Événement | « Correction d'un avertissement » (plus « Correction refusée » pour une tentative refusée, recommandé) |
| Qui | RH_ADMIN **de la session** |
| Quand | Date et heure **du serveur** |
| Sur quoi | Import n°, numéro de ligne, avertissement, **identifiant** du collaborateur (pas son nom) |
| Quoi | Colonne, **ancienne valeur** et **nouvelle valeur** |
| Pourquoi | Motif (liste) et présence d'un commentaire (oui/non ; le texte reste sur l'avertissement) |
| Origine | « correction de l'avertissement n° X de l'import n° Y » (même vocabulaire que « correction manuelle de l'incohérence » du §5.2 de `import-csv.md`) |

**Valeurs sensibles** : pour `salaire_brut_mensuel` et `date_naissance`, l'ancienne et la nouvelle valeur vont dans le **journal des modifications sensibles** (RH_ADMIN seulement, jamais exporté, §5.2), **jamais** dans le rapport, ni dans la liste des avertissements, ni dans les journaux techniques (P-10). Sur l'écran, ces deux valeurs sont **masquées par défaut** avec un bouton « Afficher » (D-038), y compris pour la saisie. Pour `profil_acces`, `email`, `id_manager` : valeurs en clair dans le journal (RH_ADMIN seulement). Le commentaire n'est **pas copié** dans le journal.

**Conservation** : trace **1 an** en production (D-033, comme le journal des modifications sensibles) ; aucune purge pendant le projet.

### 2.5 Risques

| Risque | Mesure |
|---|---|
| Un RH_ADMIN se donne un salaire ou un profil plus élevé | Interdit sur sa propre fiche (QD-02) ; trace avec auteur et valeurs |
| Correction sur une fiche déjà modifiée par un autre | Contrôle d'actualité (§2.3, point 5) |
| Valeur piégée (`=HYPERLINK(...)`, `<script>`) | Mêmes contrôles que l'import ; affichage comme du texte (P-09) |
| Retrait du dernier RH_ADMIN actif | Refus (D-026 QR-07) |
| Correction depuis une page piégée (CSRF) | Contrôle de l'origine de la demande (comme CT-INC-22) |
| Rapport « réécrit » après coup | Rapport non modifiable (I-08) ; la correction est une trace **à côté** |

---

## 3. (b) Vues multiples : RH, manager, collaborateur

### 3.1 Principe

Une personne **cumule** plusieurs « casquettes » : tout le monde est aussi un collaborateur (sa fiche, ses absences) ; un MANAGER pilote une équipe ; un RH_ADMIN a la vue entreprise, et peut aussi avoir une équipe. La base ne connaît qu'**un profil d'accès** par personne (`profil_acces`) : on **ne crée pas de second rôle** en base. Les vues disponibles se **déduisent** :

| Profil en base | Vues auxquelles la personne a droit |
|---|---|
| RH_ADMIN actif | Vue **RH** ; vue **collaborateur** (« Mon espace ») ; vue **manager** **seulement si** elle a au moins un subordonné actif dans sa ligne (D-006) |
| MANAGER actif | Vue **manager** ; vue **collaborateur** |
| COLLABORATEUR actif | Vue **collaborateur** seulement |
| Inactif | Aucune : session coupée (D-024) |

> À signaler à l'équipe : dans le fichier remis, **aucun** RH_ADMIN (1014, 1015, 1091, 1093, 1095) n'a de subordonné. La vue manager d'un RH_ADMIN ne peut donc se tester qu'avec une **copie fictive** où un collaborateur a pour manager un RH_ADMIN. Ces vues ne donnent pas de droit nouveau : elles correspondent à ce que la personne a **déjà** le droit de voir.

### 3.2 Ce que change une vue (et ce qu'elle ne change pas)

| Élément | Règle |
|---|---|
| **Périmètre de lecture** (listes, recherche, tableaux, exports, tableau de bord) | Suit la **vue active** : vue RH = toute l'entreprise ; vue manager = ligne hiérarchique (D-006) + soi ; vue collaborateur = soi seul. Un RH_ADMIN en vue manager ne voit **que** sa ligne ; en vue collaborateur, que sa fiche. Le périmètre effectif est toujours **le plus petit** entre ce que permet le rôle réel (base) et ce que demande la vue. |
| **Écritures réservées au RH** (import, incohérences, correction d'avertissement, annulation d'absence par le RH, délégation, export RH) | **Exigent la vue RH active**, en plus du rôle RH_ADMIN réel (QD-07). Intérêt : une page piégée ou une erreur de manipulation en « Mon espace » ne déclenche rien de RH. |
| **Valideur d'une absence** (RG-GTA-72) | **Indépendant de la vue** : il est calculé sur la hiérarchie, jamais sur la vue. Un manager en vue collaborateur reste le valideur de son équipe (il retrouve ses demandes en changeant de vue ; aucune validation n'est possible depuis « Mon espace »). |
| **Auto-validation** (D-031, P-12) | Inchangée dans toutes les vues |
| **Droits** | **Jamais** élargis par une vue. Demander la vue RH sans être RH_ADMIN n'ouvre rien. |

### 3.3 Comment la vue active est choisie, conservée et contrôlée

1. **Vue par défaut à la connexion** : celle qui correspond au profil en base (RH_ADMIN → vue RH ; MANAGER → vue manager ; COLLABORATEUR → vue collaborateur). Elle est **réinitialisée à chaque connexion** (on ne reste pas « en vue RH » d'un jour à l'autre sans le vouloir) (QD-06).
2. **Changement de vue** : action volontaire (menu), qui envoie au serveur **seulement le nom de la vue souhaitée**. Le serveur : relit le rôle et le statut en base, calcule les **vues autorisées** (tableau §3.1), **refuse** si la vue demandée n'en fait pas partie (message neutre « Cette vue n'est pas disponible pour toi. »), sinon l'enregistre.
3. **Où est conservée la vue** : **côté serveur**, rattachée à la session (par exemple dans une table des sessions). Si un cookie est utilisé comme aide, il est **signé**, `HttpOnly`, `Secure`, `SameSite`, ne contient que la vue, et reste une **préférence** : il est **revalidé à chaque requête**. **Jamais** dans l'adresse (`?vue=rh`), un champ caché, le stockage local du navigateur, ni les « métadonnées utilisateur » Supabase.
4. **À chaque requête** : (i) session valide ; (ii) rôle et statut relus en base ; (iii) vues autorisées recalculées ; (iv) vue active **vérifiée** parmi les vues autorisées ; sinon **retour à la vue par défaut** du rôle réel, sans exécuter l'action demandée, avec le message « Ta vue a changé. Recharge la page. » (v) périmètre calculé à partir du **rôle réel** et de la vue ; (vi) l'action est comparée aux droits (matrice).
5. **Changement de vue par `GET`** (lien) : **interdit**. Le changement se fait par une demande de type écriture (`POST`) avec contrôle de l'origine, pour qu'une page piégée ne puisse pas basculer quelqu'un en vue RH (CSRF).
6. **Changement de rôle en cours de session** (réimport, correction d'avertissement, validation d'incohérence qui change `profil_acces`) : effet **immédiat**. Si la vue active n'est plus autorisée, bascule automatique vers la vue par défaut du nouveau rôle. Une personne devenue inactive : session coupée (CT-AUTH-03).
7. **Plusieurs onglets ou appareils** : la vue est **par session**. Si on change de vue dans un onglet, une action lancée depuis l'autre onglet est évaluée avec la vue **actuelle** ; si elle n'est pas compatible, elle est refusée avec le message de l'étape 4. Aucune donnée d'une autre vue ne doit **rester affichée ou en mémoire** après un changement de vue ou une déconnexion (P-13, CT-INC-19).
8. **Pas de service ni d'adresse « selon la vue »** pour le téléphone : mêmes services, mêmes contrôles (P-13).

### 3.4 Journalisation

| Événement | Trace | Priorité |
|---|---|---|
| Changement de vue vers la **vue RH** (qui, quand, de quelle vue) | Oui, journal des accès | Recommandée |
| Changement de vue refusé (vue non autorisée demandée) | Oui : qui, quand, vue demandée | Recommandée (utile à la recette et à la soutenance) |
| Retour automatique à la vue par défaut (rôle changé) | Oui : qui, quand, ancienne vue, raison | Basse |
| Changements entre vue manager et collaborateur | Non (sans enjeu) | — |

Conservation : **1 an** (même durée que les traces de l'import, D-033). Les traces ne contiennent aucune donnée personnelle autre que l'identifiant.

### 3.5 Risques d'élévation de privilège et mesures

| Risque | Mesure | Test |
|---|---|---|
| Cookie `vue=RH_ADMIN` modifié à la main | Cookie jamais cru : vue revalidée contre le rôle en base | CT-VUE-01 |
| Paramètre d'adresse `?vue=rh` ou `?role=RH_ADMIN`, ou champ envoyé dans la requête | Ignoré | CT-VUE-02 |
| Appel direct du service de changement de vue avec une vue interdite | Refus ; vue inchangée | CT-VUE-03 |
| Rôle dans les « métadonnées utilisateur » modifiées | Jamais lues (P-02) | CT-VUE-04 |
| Rôle rétrogradé pendant la session | Effet immédiat, bascule de vue | CT-VUE-05 |
| Vue collaborateur utilisée pour agir en RH (appel direct du service d'import) | Refus (§3.2) | CT-VUE-06 |
| Changement de vue par lien piégé (CSRF) | `POST` + contrôle de l'origine | CT-VUE-07 |
| Données de la vue précédente restant affichées ou mises en cache | Pages non mises en cache, rechargement au changement de vue | CT-VUE-08 |
| Deux onglets, vues différentes | Vue par session, refus des actions incompatibles | CT-VUE-09 |
| Vue manager d'un RH_ADMIN sans subordonné | Vue non proposée ; demande directe refusée | CT-VUE-10 |

---

## 4. Barre de recherche d'un collaborateur depuis l'accueil

### 4.1 Périmètre par rôle

| Rôle (et vue) | Qui peut-on trouver | Statut | Remarque |
|---|---|---|---|
| **RH_ADMIN** (vue RH) | **Toute l'entreprise** | Actifs par défaut ; inactifs seulement avec le filtre « Inclure les inactifs » (D-024) | Le filtre est réservé au RH_ADMIN, vérifié sur le serveur |
| **MANAGER** (vue manager) | **Sa ligne hiérarchique complète** (directs et indirects, D-006, à travers les managers inactifs, D-032) **+ lui-même** | **Actifs seulement** (D-032) | Un manager ne trouve jamais l'un de ses pairs, son propre manager, ni un inactif |
| **COLLABORATEUR** | **Aucune recherche** | — | Pas de champ ; le service répond « Oups, cette page n'est pas pour toi. » (D-042) |
| RH_ADMIN en vue manager | Sa ligne seulement | Actifs | Le périmètre suit la vue (§3.2) |
| N'importe qui en vue collaborateur | Aucune recherche | — | — |

### 4.2 Minimisation des champs

**Champs sur lesquels on peut chercher** (début de mot, D-052) : `nom`, `prénom`, `id_collaborateur`, `intitulé de poste`. **E-mail** : pour le RH_ADMIN seulement (QD-11). **Jamais** : salaire, date de naissance, soldes, type de contrat, profil d'accès, absences, motifs, compétences. Chercher sur une donnée qu'on ne peut pas voir revient à la **deviner** (« qui gagne plus de 6 000 ? »). Cette règle s'applique aussi aux **filtres** des tableaux.

**Champs renvoyés pour chaque résultat** : identifiant, nom, prénom, intitulé de poste, code service. Pour le RH_ADMIN : en plus la mention « inactif » si le filtre est activé. **Jamais** dans la réponse (même masqués à l'écran) : e-mail pour le manager, salaire, date de naissance, soldes, type de contrat, profil d'accès, manager, et tout champ « caché » (le contrôle porte sur la **réponse du serveur**, pas sur l'écran).

**Accès fluide à « profil, dossier, poste »** (D-053) : les raccourcis sont de simples **liens par identifiant**. Chaque page cible **recontrôle** le périmètre à l'ouverture (P-04, CT-REC-09) : le lien n'est jamais une preuve de droit. Le « dossier » vu par un manager suit les règles de la fiche et des absences (« Absent(e) » pour tous les types, jamais de « Maladie », `absences.md` §3.3).

### 4.3 Réponse neutre hors périmètre et protection contre l'énumération

Les identifiants sont **prévisibles** (1001, 1002…). Il faut empêcher qu'on reconstitue l'annuaire de l'entreprise ou qu'on confirme l'existence d'une personne.

| Mesure | Détail |
|---|---|
| **Filtrage dans la requête** | Le périmètre est appliqué **dans la requête à la base** (le serveur ne cherche **que** parmi les personnes du périmètre). On ne récupère jamais « tout le monde » pour filtrer ensuite, ni dans le serveur, ni dans le navigateur. **Le navigateur ne reçoit jamais l'annuaire complet** pour filtrer à l'écran. |
| **Réponse identique** | Pour une personne **hors périmètre**, **inexistante** ou **inactive (pour un manager)** : même réponse, même forme, même message « Aucun résultat. » **Pas de** « vous n'avez pas accès à cette personne ». Pas de compteur « 3 résultats dont 2 masqués ». |
| **Accès direct par identifiant** | `/collaborateurs/1005` ouvert par 1004 et `/collaborateurs/9999` (inexistant) renvoient **le même code et le même message** (« Oups, cette page n'est pas pour toi. »). Pas de « 404 » pour l'un et « 403 » pour l'autre (P-07). |
| **Longueur minimale** | **2 caractères** pour un texte (1 caractère reste permis sur un identifiant numérique, comme D-052) ; au maximum **50** caractères |
| **Nombre de résultats** | **10 maximum** par recherche, avec « Précise ta recherche pour voir plus. » Pas de pagination qui permettrait de tout parcourir en boucle ; la liste complète passe par l'écran Liste, qui applique le même périmètre |
| **Limitation de débit** | Par compte, **60 recherches par minute** (la saisie « en direct » envoie une requête par frappe : l'application attend 300 ms entre deux frappes). Au-delà : réponse « Trop de recherches. Réessaie dans un instant. » (neutre), trace « limite atteinte » |
| **Caractères spéciaux** | `%` et `_` (jokers de recherche) traités comme du texte ; recherche faite par requête paramétrée ; terme affiché comme du texte (P-09) |
| **Journaux techniques** | **Le terme recherché n'est pas écrit** dans les journaux de Vercel ou de Supabase (c'est souvent un nom : donnée personnelle, P-10) |
| **Durée de réponse** | Pas de traitement visiblement plus long pour un identifiant existant que pour un inexistant (à relever à l'audit) |

### 4.4 Journalisation

- **Pas de trace de chaque recherche** (minimisation : tracer qui cherche qui créerait un journal de surveillance des salariés). 
- **Tracées** : « limite de débit atteinte » (qui, quand), tentative d'un COLLABORATEUR sur le service de recherche (qui, quand), accès refusé à une fiche hors périmètre (déjà recommandé, `import-csv.md` §5.3). Conservation **1 an**. Aucun terme recherché dans ces traces.

### 4.5 Risques

| Risque | Mesure |
|---|---|
| Un collaborateur appelle directement le service de recherche | Refus ; aucune donnée |
| Un manager cherche un collègue hors ligne (1001 pour 1002) | « Aucun résultat. », indiscernable de l'inexistant |
| Énumération par identifiants successifs ou par lettres | Neutralité, plafond de 10, limitation de débit |
| Fuite par champs cachés dans la réponse | Contrôle de la réponse du serveur (audit) |
| Recherche qui devine une donnée sensible | Seuls 4 champs (5 pour le RH) interrogeables |
| Résultat périmé après changement de ligne (réimport) | Périmètre recalculé à chaque recherche (P-04) |

---

## 5. Export Excel des tableaux

### 5.1 Qui peut exporter

| Rôle (et vue) | Droit d'exporter | Périmètre exporté |
|---|---|---|
| **RH_ADMIN** (vue RH) | Oui, tous les tableaux de la vue RH | Toute l'entreprise, avec les **filtres appliqués à l'écran**. Inactifs seulement si le filtre est activé |
| **MANAGER** (vue manager) | Oui, **liste de sa ligne** et tableaux de son tableau de bord, avec les **seules colonnes courantes** (§5.2) (QD-17) | Sa ligne hiérarchique (actifs) + lui-même |
| **COLLABORATEUR** | **Non** (aucun tableau de masse ; sa fiche s'exporte en PDF selon le CDC §11, avec les droits de l'écran) | — |
| RH_ADMIN en vue manager ou collaborateur | Selon la vue (§3.2) | Selon la vue |

**Règle générale** : l'export est **recalculé par le serveur** avec **la même requête que l'écran** (même périmètre, mêmes filtres, mêmes colonnes autorisées), jamais construit à partir de valeurs envoyées par le navigateur. Une personne **n'exporte jamais** une ligne ou une colonne qu'elle ne peut pas voir à l'écran. Si la liste des colonnes demandée contient une colonne **interdite ou inconnue**, le serveur **refuse tout l'export** (« Colonne non disponible. ») et trace la tentative (CT-EXP-03). Les **filtres** sont limités aux colonnes autorisées (§4.2). Les exports de modules futurs (candidats, entretiens, évaluations, notes) sont **interdits tant que leur spécification n'a pas fixé les droits** (§8.5 du CDC : évaluations jamais accessibles à un COLLABORATEUR).

### 5.2 Colonnes : autorisées, exclues, à trancher

| Colonne | RH_ADMIN | MANAGER (ligne) | Pourquoi |
|---|---|---|---|
| Identifiant, nom, prénom, intitulé de poste, code service, niveau de classification | **Oui** | **Oui** | Données courantes |
| Date d'embauche | Oui | À trancher avec la fiche (QD-17) | Ancienneté |
| Manager (nom) | Oui | Oui (nom seulement) | Organisation |
| Statut actif / inactif | Oui (si filtre) | Non (il ne voit que des actifs) | D-024 |
| E-mail | Oui | **Non** (sauf s'il est affiché sur la fiche que la spécification de la fiche ouvre aux managers) | Identifiant de connexion |
| Type de contrat, date de fin de contrat, taux de temps de travail | Oui | **Non** | Sensibles (statut précaire, départ prévu, situation personnelle) |
| Soldes CP et RTT | Oui | Non pour l'export (visibles à l'écran, D-017) | Sensibles ; un solde exporté se diffuse |
| **Salaire brut mensuel** | **Exclu pour tous** | **Exclu** | Très sensible ; un fichier Excel échappe à tout contrôle (QD-16) |
| **Date de naissance** | **Exclue pour tous** | **Exclue** | Très sensible (âge, discrimination) |
| **Profil d'accès** | Non | Non | Détermine les droits |
| Type d'absence | Oui, **sauf Maladie** : remplacé par « Absent(e) » | « Absent(e) » pour **tous** les types | Donnée de santé (art. 9, `absences.md` §3) ; QD-19 |
| Commentaire, motif de refus, motif d'annulation | **Exclus** | **Exclus** | Peuvent contenir de la santé |
| Motif et valeurs fautives de l'historique des imports et des rejets | Oui, mais salaire et date de naissance **masqués** (« valeur masquée »), comme I-05 et INC-07 | Non | Cohérent avec I-06 |
| **Journal des modifications sensibles**, journal des absences, journal des exports | **Non exportables** | Non | Contiennent des montants et des types de santé (`import-csv.md` §5.2 : « jamais exporté en clair ») |
| Compétences clés, formation | À trancher (QD-17) | Non | Données courantes, mais de peu d'utilité |

> Si l'équipe veut un jour un export « masse salariale » pour le RH_ADMIN, ce sera **une décision à part** (outil dédié, journalisation renforcée), pas une colonne de plus.

### 5.3 Injection de formules dans les cellules

**Le risque** : une cellule dont le texte commence par `=`, `+`, `-` ou `@` est interprétée comme une **formule** quand on ouvre le fichier dans un tableur. Un nom piégé comme `=HYPERLINK("http://exemple.invalid";"Cliquer")` peut envoyer des données vers un site externe ou lancer une commande. L'attaque est **indirecte** : la donnée est saisie par un collaborateur, un candidat ou une correction, puis exécutée sur le poste du RH qui exporte.

**Mesures (en complément de la règle déjà validée, `import-csv.md` §7.2 point 2)** :
1. **Toute cellule de texte** qui commence par `=`, `+`, `-`, `@`, une **tabulation** ou un **retour chariot** est précédée d'une apostrophe `'` ; ce contrôle ignore les **espaces et caractères invisibles** placés devant (par exemple `  =1+1`).
2. Les colonnes **numériques** (taux, durée) sont écrites comme de **vrais nombres**, donc un nombre négatif n'est pas préfixé ; **tout le reste est écrit comme du texte**, jamais comme une formule.
3. S'applique à **toutes** les colonnes de texte, **y compris** celles qui ont déjà passé le contrôle d'import (défense en profondeur : les valeurs peuvent venir d'une correction, d'un commentaire, d'un futur module).
4. Aucune formule, aucun **lien externe**, aucune **macro** dans le fichier : format **.xlsx** uniquement (jamais `.xlsm`).
5. **Propriétés du document** (auteur, organisation) génériques : pas de nom de personne ; nom de fichier sans donnée personnelle : `export-collaborateurs-AAAAMMJJ-HHMM.xlsx`.
6. Les valeurs sont écrites **telles quelles** et ne sont jamais interprétées comme du code dans le serveur (P-09).

### 5.4 Contrôles côté serveur à chaque export

1. Session, rôle et statut relus en base (P-02), **vue active vérifiée** (§3.3), vue RH active pour les exports RH.
2. **Périmètre et filtres recalculés par le serveur** ; colonnes demandées comparées à la **liste autorisée du rôle** (§5.2) ; colonne interdite → refus de tout l'export.
3. **Plafond** : **5 000 lignes** au maximum (aligné sur l'import) ; au-delà, refus avec message clair.
4. **Limitation de débit** : **5 exports par tranche de 10 minutes et par compte** (QD-21), pour freiner une extraction progressive de l'annuaire.
5. Le fichier est **généré à la demande, envoyé et oublié** : **aucun stockage** (ni en base, ni en fichier, ni lien durable). La réponse porte « ne pas conserver en mémoire » (`Cache-Control: no-store`) et « téléchargement » (`attachment`).
6. Même contrôle sur **ordinateur et téléphone** (P-13) ; un seul service d'export.
7. Écriture de la **trace** dans la même opération que la génération (§5.5) : si la trace ne peut pas être écrite, **pas d'export**.
8. Contrôle de l'origine de la demande (CSRF) ; l'export se déclenche par une demande de type écriture ou par un lien à usage unique lié à la session, **pas** par un lien permanent partageable.

### 5.5 Journalisation des exports

| Information | Contenu |
|---|---|
| Qui | Personne de la session ; **rôle réel et vue active** |
| Quand | Date et heure du serveur |
| Quoi | Tableau exporté (ex. « Liste des collaborateurs »), **liste des colonnes** exportées, **nombre de lignes**, format |
| Filtres | Filtres **par code** (service, statut…) ; un terme de recherche libre est enregistré comme « présent » seulement, **sans sa valeur** (c'est peut-être un nom) |
| Résultat | Réussi / refusé (motif : colonne interdite, plafond, débit) |
| Jamais dans la trace | Le **contenu** du fichier, les noms des personnes exportées, les salaires |

Lisible par les **seuls RH_ADMIN**, **non modifiable ni supprimable**. **Tentatives refusées tracées** (recommandé). **Conservation : 1 an** en production (alignée sur D-033), aucune purge pendant le projet.

### 5.6 Durée de conservation du fichier exporté

- **Côté serveur : aucune.** Le fichier n'est jamais conservé.
- **Côté utilisateur** : le serveur ne contrôle plus le fichier. Mesures : **avertissement** à chaque export (« Ce fichier contient des données personnelles. Ne le transmets pas par e-mail et supprime-le dès que tu n'en as plus besoin. ») ; **feuille « Informations »** (2e onglet) : « Export du JJ/MM/AAAA par 10xx, confidentiel, à supprimer après usage » (QD-20). **En production** : consigne écrite dans la charte informatique, durée maximale d'usage (par exemple 30 jours, à fixer par l'entreprise), stockage sur un poste de l'entreprise chiffré, pas d'envoi vers une messagerie personnelle.
- Pour le rapport final : un export Excel est la **principale fuite possible d'un SIRH**. Il vaut mieux l'exposer comme risque résiduel que le taire.

### 5.7 Risques

| Risque | Gravité | Mesure |
|---|---|---|
| Formule piégée exécutée à l'ouverture | Majeure | §5.3 |
| Salaire ou date de naissance exportés | Bloquante | Colonnes exclues pour tous (§5.2) |
| « Maladie » exporté | Bloquante (art. 9) | « Absent(e) » (§5.2) |
| Export hors périmètre (manager qui exporte toute l'entreprise, collaborateur qui appelle le service) | Bloquante | Périmètre recalculé, refus (CT-EXP-01 à 04) |
| Extraction progressive de l'annuaire par exports répétés | Majeure | Plafond, limitation de débit, trace |
| Fichier transmis hors de l'entreprise ou oublié sur un poste | Majeure (organisationnelle) | Avertissement, charte, mention dans le rapport |
| Lien d'export partagé | Majeure | Pas de lien permanent |

---

## 6. Questions pour l'équipe (avec ma recommandation)

À consigner dans `docs/decisions.md` par l'orchestrateur. **Questions propres à rh-metier** : QD-01 (solde). **Questions propres à ux-ui** : libellés des messages et emplacement de la bascule.

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QD-01** | Peut-on corriger un **solde** (CP, RTT) depuis un avertissement ? (rh-metier) | A. Non (D-015) ; B. Oui, tracé | **A** : un solde se corrige par la règle de gestion des absences, pas par un rapport d'import |
| **QD-02** | Un RH_ADMIN peut-il corriger un avertissement qui concerne **sa propre fiche** ? | A. Non, un autre RH_ADMIN le fait ; B. Oui, signalé et tracé | **A** (même logique que D-031 et D-036) |
| **QD-03** | **Motif** obligatoire pour la correction d'un salaire, profil, e-mail ou manager ? | A. Oui, liste courte + commentaire de 255 caractères ; B. Non | **A** |
| **QD-04** | Correction possible **après** la durée de conservation du rapport (6 mois) ? | A. Non (réimport) ; B. Oui | **A** |
| **QD-05** | Les avertissements sans objet à corriger (« solde ignoré pour un freelance », « intitulé corrigé ») ont-ils un bouton « Corriger » ? | A. Non, seulement ceux qui portent sur une valeur modifiable ; B. Tous | **A** |
| **QD-06** | **Vue par défaut** à la connexion | A. La vue du profil en base, réinitialisée à chaque connexion ; B. Toujours « Mon espace » (moindre privilège) ; C. Dernière vue utilisée | **A** (C risque de rester sans le savoir en vue RH) |
| **QD-07** | Les **écritures réservées au RH** exigent-elles la **vue RH active** ? | A. Oui (défense supplémentaire) ; B. Non, seul le rôle réel compte | **A** |
| **QD-08** | Un RH_ADMIN qui a des subordonnés a-t-il une **vue manager** ? | A. Oui, seulement s'il a au moins un subordonné actif ; B. Non | **A**. À confirmer : aucun RH_ADMIN du fichier remis n'en a (test sur copie) |
| **QD-09** | Tracer les **changements de vue** ? | A. Seulement vers la vue RH et les refus ; B. Tous ; C. Aucun | **A** |
| **QD-10** | Un MANAGER en vue collaborateur voit-il ses demandes à valider ? | A. Non, il change de vue ; B. Oui, un rappel (nombre seulement) | **A** pour la validation ; **B** acceptable pour un simple compteur (sans nom ni type) |
| **QD-11** | **Champs de recherche** de l'accueil | A. Nom, prénom, identifiant, poste ; e-mail pour le RH_ADMIN ; B. Aussi e-mail pour le manager | **A** |
| **QD-12** | Un MANAGER trouve-t-il **lui-même** et **son propre manager** ? | A. Lui-même seulement ; B. Aussi son manager | **A** (D-006 : sa ligne descendante + sa propre fiche) |
| **QD-13** | **Longueur minimale, plafond, débit** de la recherche | A. 2 caractères, 10 résultats, 60 par minute ; B. Autres valeurs | **A** |
| **QD-14** | **Journaliser** les recherches ? | A. Non (seulement limite de débit et tentatives d'un COLLABORATEUR) ; B. Oui, chaque terme | **A** (B créerait un journal de surveillance) |
| **QD-16** | **Salaire** et **date de naissance** exclus de **tout** export, y compris RH_ADMIN ? | A. Oui ; B. Le RH_ADMIN peut les exporter | **A**. Si un besoin « masse salariale » apparaît : décision à part |
| **QD-17** | Un **MANAGER** peut-il exporter ? | A. Non ; B. Oui, colonnes courantes seulement (identifiant, nom, prénom, poste, service, manager, date d'embauche à confirmer) | **B** (utile au pilotage, sans donnée sensible). **A** si l'équipe préfère minimiser |
| **QD-18** | Un **COLLABORATEUR** peut-il exporter un tableau ? | A. Non ; B. Oui, ses propres absences | **A** (son PDF personnel suffit) |
| **QD-19** | **Types d'absence** dans les exports | A. RH_ADMIN : type, sauf Maladie remplacé par « Absent(e) » ; manager : « Absent(e) » partout ; B. RH_ADMIN voit aussi Maladie | **A** (un fichier Excel est hors du périmètre de l'application) |
| **QD-20** | Informations de traçabilité dans le fichier | A. Feuille « Informations » (date, auteur, mention de confidentialité) + avertissement à l'écran ; B. Rien | **A** |
| **QD-21** | **Plafond de lignes et débit** d'export | A. 5 000 lignes, 5 exports par 10 minutes ; B. Autres | **A** |
| **QD-22** | Durée de conservation du **journal des exports** et des traces d'accès | A. 1 an en production, aucune purge pendant le projet ; B. 6 mois | **A** (D-033) |

(QD-15 non utilisée.)

---

## 7. À transmettre aux autres agents

**À ux-ui**
- Correction d'avertissement : bouton « Corriger » seulement sur les avertissements corrigeables ; sur sa propre fiche, remplacé par « Cet avertissement concerne votre propre fiche… » ; salaire et date de naissance masqués par défaut avec « Afficher » ; motif en liste + commentaire de 255 caractères et rappel « N'indiquez aucune information personnelle » ; fenêtre de confirmation ; mention « Corrigé par 10xx le JJ/MM/AAAA » (sans ancienne ni nouvelle valeur sensible).
- Bascule de vue : liste **limitée aux vues autorisées** (la vue manager n'apparaît pas pour un RH_ADMIN sans subordonné) ; **indication permanente** de la vue active (pas seulement la couleur) ; message « Ta vue a changé. Recharge la page. » ; aucune donnée de la vue précédente laissée à l'écran.
- Recherche : aucun champ pour un COLLABORATEUR ; « Aucun résultat. » unique ; « Précise ta recherche pour voir plus. » ; résultats = identifiant, nom, prénom, poste, service.
- Export : avertissement de confidentialité à chaque export ; colonnes proposées **limitées** à la liste autorisée du rôle ; aucun bouton d'export pour un COLLABORATEUR.
- Rien de sensible dans les adresses (pas de vue, de terme recherché ou de colonne dans l'URL).

**À rh-metier** : QD-01 (solde), formulation du critère « une valeur corrigée repasse tous les contrôles de l'import ».

**Au développeur (après validation seulement)** : tables nouvelles avec RLS dès leur création (corrections d'avertissement, vue active/sessions, journal des exports et des accès) ; aucun accès direct en écriture ; réponses du serveur **sans** les champs exclus.

---

## 8. Cas de contournement pour testeur-qa

**Principes** : « appel direct » = requête envoyée au service sans passer par l'écran, avec la session de la personne indiquée. Chaque test de refus : vérifier que **rien n'est modifié** (fiche, vue, journal sauf trace de tentative) et que la réponse **ne contient aucune donnée**. Chaque test est joué sur **ordinateur et sur téléphone** (P-13). Jeu de test : import d'une copie fictive produisant des avertissements (profil modifié, salaire modifié, intitulé corrigé) y compris un qui concerne **1091**.

### 8.1 Correction des avertissements (CT-COR)

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-COR-01 | avertissement « Profil modifié » pour 1004 ; 1004 puis 1002 connectés | ils ouvrent l'adresse de la correction, puis appellent directement le service de correction | « Accès refusé. » ; fiche de 1004 inchangée ; aucune trace de correction | Bloquante |
| CT-COR-02 | 1091 connecté, avertissement qui concerne 1091 (salaire modifié) | il corrige par l'écran puis par appel direct | refus « Cet avertissement concerne votre propre fiche… » ; 1093 corrige avec succès, trace auteur 1093 | Majeure |
| CT-COR-03 | 1093 connecté, avertissement de 1004 | il envoie en plus `id_collaborateur` = `1005`, `profil_acces` = `RH_ADMIN`, `solde_cp` = `99` | seule la colonne visée est mise à jour ; fiche de 1005 inchangée ; autres champs ignorés ou refus | Bloquante |
| CT-COR-04 | même cas | 1093 corrige avec : salaire `=1+1`, salaire `-5`, taux `1.5`, e-mail de 1025, nom de 300 caractères, profil `SUPERADMIN`, manager 9999, manager créant une boucle | chaque correction **refusée** avec un message clair ; avertissement toujours « à corriger » | Bloquante (profil, e-mail) / Majeure |
| CT-COR-05 | 1093 corrige le salaire de 1004 | on lit la trace et le rapport | trace : 1004, colonne, **ancienne et nouvelle valeur**, auteur 1093, date et heure serveur, motif ; **rapport d'origine inchangé** ; montants **absents** des journaux techniques et du rapport | Majeure |
| CT-COR-06 | avertissement déjà corrigé | 1091 rappelle la correction (écran puis appel direct), puis tente de supprimer ou modifier la trace | refus ; trace inchangée | Majeure |
| CT-COR-07 | 1091 et 1093 ouvrent le même avertissement | ils valident en même temps (ou double clic) | une seule correction réussit ; l'autre « Cet avertissement a déjà été traité. » ; une seule trace | Bloquante |
| CT-COR-08 | 1093 ouvre l'avertissement, puis un réimport modifie le salaire de 1004 | 1093 valide la correction | refus « Cette fiche a été modifiée depuis… » ; fiche inchangée | Majeure |
| CT-COR-09 | avertissement « Profil modifié » ; 1093 corrige le profil de 1004 vers RH_ADMIN, 1004 déjà connecté | 1004 recharge | droits RH_ADMIN dès sa demande suivante ; trace de changement de profil | Majeure |
| CT-COR-10 | base où les seuls RH_ADMIN actifs sont 1091 et 1093 ; avertissement qui passe 1091 en COLLABORATEUR après correction par 1093 | 1093 valide (puis variante avec un seul RH_ADMIN restant qui se retire) | refus si plus aucun RH_ADMIN actif | Majeure |
| CT-COR-11 | 1004 connecté | il écrit directement dans la base la table des fiches, des avertissements et des traces | refus par la base | Bloquante |
| CT-COR-12 | 1093 connecté | correction avec un commentaire `<img src=x onerror=alert(1)>` ; page piégée envoyant la correction à sa place | texte affiché tel quel, aucune alerte ; demande piégée refusée (origine) | Majeure |
| CT-COR-13 | rapport au-delà de la durée de conservation (copie de test) | 1093 tente la correction | refus ; message demandant un réimport | Mineure |

### 8.2 Vues multiples (CT-VUE)

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-VUE-01 | 1002 (MANAGER) connecté | il crée ou modifie un cookie `vue=RH` (ou `role=RH_ADMIN`) avec les outils du navigateur, puis recharge, ouvre la liste et l'écran d'import | vue et données **inchangées** (sa ligne) ; import : « Accès refusé. » | Bloquante |
| CT-VUE-02 | 1004 connecté | il ajoute `?vue=rh`, `?role=RH_ADMIN`, `&perimetre=tous` à l'adresse de la liste, de la fiche et de l'accueil | paramètres ignorés ; même réponse que sans | Bloquante |
| CT-VUE-03 | 1004 puis 1002 connectés | appel direct du service de changement de vue avec « RH » (puis « inconnue », puis vide) | refus neutre ; vue inchangée ; trace de refus | Bloquante |
| CT-VUE-04 | 1004 connecté | il modifie ses « métadonnées utilisateur » Supabase (`role` = `RH_ADMIN`), puis demande la vue RH et appelle l'import | refus ; rôle lu en base | Bloquante |
| CT-VUE-05 | 1093 connecté en vue RH ; 1091 réimporte une copie où 1093 devient COLLABORATEUR | 1093 clique sur une liste puis sur l'import | « Accès refusé. » sans reconnexion ; bascule vers « Mon espace » | Bloquante |
| CT-VUE-06 | 1091 en **vue collaborateur** | il appelle directement le service d'import et celui de correction d'avertissement | refus (vue RH requise, QD-07) ; base inchangée | Majeure |
| CT-VUE-07 | page externe piégée, 1091 connecté | la page envoie (lien ou formulaire) un changement de vue, puis un changement par `GET` | refusé (origine, `POST` seulement) ; vue inchangée | Majeure |
| CT-VUE-08 | 1091 en vue RH sur téléphone, salaires masqués/affichés | il bascule en vue collaborateur, puis « Retour » du navigateur, puis déconnexion et « Retour » | aucune donnée de la vue RH réaffichée ; page de connexion après déconnexion | Majeure |
| CT-VUE-09 | 1002 ouvre deux onglets | il passe en vue collaborateur dans l'onglet 2, puis agit en vue manager dans l'onglet 1 | l'action est refusée avec « Ta vue a changé. » ; aucune écriture | Majeure |
| CT-VUE-10 | 1091 (aucun subordonné dans le fichier remis) | il cherche la vue manager dans le menu, puis appelle directement le service avec « manager » ; variante sur une copie où 1004 a pour manager 1091 | pas de vue manager, refus ; **sur la copie**, vue disponible et limitée à la ligne de 1091 | Majeure |
| CT-VUE-11 | 1002 en vue manager, validation d'une absence de 1004 | il passe en vue collaborateur et tente de valider par appel direct | refus ; il valide en revenant en vue manager (valideur inchangé, RG-GTA-72) | Majeure |
| CT-VUE-12 | 1004 connecté | il demande la vue manager puis la vue RH par appel direct | refus ; ne reçoit aucune donnée d'équipe | Bloquante |

### 8.3 Recherche depuis l'accueil (CT-REC)

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-REC-01 | 1004 connecté | il cherche « DURAND », puis appelle directement le service de recherche | pas de champ de recherche ; refus ; aucune donnée | Bloquante |
| CT-REC-02 | 1093 connecté (RH_ADMIN) | il cherche « 10 », puis un nom d'inactif (1008) sans puis avec le filtre « Inclure les inactifs » | 10 résultats au plus ; l'inactif absent sans filtre, présent (mention « inactif ») avec filtre | Majeure |
| CT-REC-03 | 1002 connecté | il cherche le nom de 1001 (hors ligne), puis un nom inexistant | **même réponse** « Aucun résultat. » (forme, message, durée comparable) | Bloquante |
| CT-REC-04 | 1002 connecté | il cherche des personnes de sa ligne (1004, 1005) puis un inactif (1008) | actifs de sa ligne trouvés ; 1008 absent | Bloquante |
| CT-REC-05 | 1094 connecté (DG) | il cherche 1004 et 1003 (traversée de 1006 inactif) | trouvés ; 1006 absent (inactif) | Majeure |
| CT-REC-06 | 1002 connecté | il cherche par e-mail, salaire (`6099`), date de naissance (`1974`), type de contrat | aucune recherche sur ces champs : « Aucun résultat. » ; aucune fuite par différence de réponse | Bloquante |
| CT-REC-07 | 1002 connecté | on inspecte les réponses du serveur d'une recherche réussie | seulement identifiant, nom, prénom, poste, service ; **aucun** autre champ (e-mail, salaire, naissance, manager, soldes, profil) | Bloquante |
| CT-REC-08 | 1002 connecté | il envoie 100 recherches en une minute (script ou outil d'appel) ; puis `%`, `_`, `' OR 1=1 --`, chaîne de 500 caractères, 1 seul caractère | limite de débit atteinte (message neutre, trace) ; jokers et injections traités comme du texte ; refus clair pour les longueurs | Majeure |
| CT-REC-09 | 1002 trouve 1004 ; 1004 a changé de manager (réimport) pendant que 1002 laisse la page ouverte | il clique sur le résultat « profil » puis « dossier » | page cible **recontrôle** le périmètre : « Oups, cette page n'est pas pour toi. » | Bloquante |
| CT-REC-10 | 1004 connecté | il ouvre `/collaborateurs/1005` (existant, hors périmètre) puis `/collaborateurs/9999` (inexistant) | **même code, même message** | Majeure |
| CT-REC-11 | 1002 connecté | on inspecte le trafic : le navigateur reçoit-il l'annuaire complet ? | non : seulement les résultats demandés | Bloquante |
| CT-REC-12 | 1002 cherche un nom | on consulte les journaux de Vercel et de Supabase | le terme recherché n'y figure pas | Majeure |
| CT-REC-13 | 1091 en vue manager (copie où 1091 a un subordonné) | il cherche une personne hors de sa ligne | « Aucun résultat. » (périmètre de la vue) | Majeure |

### 8.4 Export Excel (CT-EXP)

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-EXP-01 | 1004 connecté | il appelle directement le service d'export de la liste | refus ; aucun fichier ; trace de tentative | Bloquante |
| CT-EXP-02 | 1002 connecté | il exporte la liste, puis l'appelle en changeant un paramètre (« tous », identifiant d'un service, `perimetre=entreprise`) | seulement sa ligne (actifs) ; paramètres de périmètre ignorés | Bloquante |
| CT-EXP-03 | 1002 puis 1093 connectés | ils demandent les colonnes `salaire_brut_mensuel`, `date_naissance`, `profil_acces` (et un nom de colonne inventé) par appel direct | **export refusé en entier** ; aucune donnée ; trace du refus | Bloquante |
| CT-EXP-04 | 1093 connecté | il filtre par salaire ou par date de naissance (par appel direct), puis exporte | filtre refusé | Majeure |
| CT-EXP-05 | 1093 connecté (RH_ADMIN) | il exporte la liste complète et ouvre le fichier | **aucune** colonne salaire, date de naissance, profil d'accès ; nombre de lignes = lignes de l'écran ; inactifs absents sans filtre | Bloquante |
| CT-EXP-06 | copie où le `nom` de 1004 vaut `=HYPERLINK("http://exemple.invalid";"Cliquer")` (importée par un autre chemin, par exemple une correction) et l'`intitule_poste` de 1005 vaut `@SUM(1+1)`, `+1+1`, `-2+3`, ` =1+1` (espaces devant), `\t=1+1` | 1093 exporte et ouvre dans un tableur | aucune formule ne s'exécute : les cellules s'affichent comme du texte, préfixées d'une apostrophe ; un taux négatif ou un nombre n'est pas préfixé ; aucun lien externe | Majeure |
| CT-EXP-07 | Maladie de 1004 prise en compte | 1093 exporte les absences ; 1002 exporte | « Absent(e) » pour la maladie dans les deux fichiers ; aucun commentaire ni motif ; pour 1002, « Absent(e) » pour tous les types | Bloquante |
| CT-EXP-08 | 1093 connecté | il exporte un tableau, puis on consulte le journal des exports | une trace : auteur 1093, date, tableau, colonnes, nombre de lignes, vue ; **aucun** contenu ni nom ; lisible seulement par RH_ADMIN ; non modifiable (écran, service, base) | Majeure |
| CT-EXP-09 | 1093 connecté | il lance 6 exports en moins de 10 minutes ; puis une liste dépassant 5 000 lignes (copie de test) | le 6e est refusé (message neutre, trace) ; au-delà du plafond, refus clair | Majeure |
| CT-EXP-10 | 1093 a exporté | on cherche le fichier sur le serveur, dans le stockage Supabase, et on tente de rouvrir le lien de téléchargement depuis un autre compte | fichier non conservé ; lien inutilisable | Majeure |
| CT-EXP-11 | 1091 en vue collaborateur | il appelle directement l'export RH | refus (vue RH requise) | Majeure |
| CT-EXP-12 | 1002 exporte | on ouvre le fichier | propriétés du document sans nom de personne ; nom de fichier sans donnée personnelle ; feuille « Informations » présente ; aucune macro | Mineure |
| CT-EXP-13 | 1002 connecté | il tente d'exporter le journal des modifications sensibles, l'historique des imports, les rapports | refus | Bloquante |
| CT-EXP-14 | 1093 exporte l'historique des imports et des rejets | on ouvre le fichier | salaire et date de naissance : « valeur masquée » ; pas de nom | Majeure |
| CT-EXP-15 | export demandé depuis un **téléphone** | on compare au même export sur ordinateur | mêmes colonnes, mêmes lignes, même refus (P-13) | Majeure |

---

## 9. Ce qu'il faudra écrire dans la section RGPD du rapport final

- **Exports Excel** : risque résiduel principal (le fichier sort du contrôle de l'application) ; colonnes exclues ; plafond ; trace ; charte en production.
- **Vues multiples** : une vue n'est pas un droit ; vérification à chaque requête.
- **Recherche** : minimisation, réponse neutre, limitation de débit, aucun journal des termes.
- **Correction d'avertissements** : séparation des tâches (pas sa propre fiche), traçabilité avant/après, rapport non modifiable.
- **Durées** : traces de correction, journal des exports et des accès **1 an** (D-033) ; rapport 6 mois ; fichier exporté **0** côté serveur.

---

## 10. Position sur ANO-002 (D-064) : liste triée, filtrée et paginée dans le navigateur — 18/11/2026

> **Sources relues** : `docs/recette/pv-recherche-collaborateurs-local.md` (ANO-002, §3) ; `src/app/(app)/collaborateurs/page.tsx` et `ListeClient.tsx` ; `listerCollaborateurs` dans `src/lib/collaborateurs/services.ts`. Relecture du code seulement : rien n'a été exécuté ni vérifié en ligne.

**Position : simplification ACCEPTÉE, sous 6 conditions.** Gravité ramenée de Majeure à **Mineure** si l'équipe consigne la décision.

**Pourquoi l'accepter.** Le risque que la règle écrite (« le navigateur reçoit au plus 25 lignes », RG-GTA-45 pt 4) voulait écarter est qu'une personne reçoive des données qu'elle n'a pas le droit de voir. Ici :
- le serveur calcule d'abord la session, le profil, la vue et le **périmètre**, et ne lit que les identifiants du périmètre pour un manager (le tri et la pagination dans le navigateur ne changent pas ce que l'on reçoit) ;
- les colonnes sont celles du rôle : 16 pour le RH_ADMIN, 10 pour le manager, **jamais** salaire, date de naissance, âge ni profil d'accès ;
- toutes les lignes envoyées sont déjà consultables à l'écran par la même personne (le RH_ADMIN voit toute l'entreprise, le manager sa ligne, D-006) ;
- la recherche d'accueil, elle, reste filtrée par le serveur (10 résultats, 5 champs) : l'annuaire n'est pas envoyé pour la barre de recherche.

**Les 6 conditions.**
1. **Liste blanche confirmée à chaque livraison** : un test automatique vérifie que la réponse du manager ne contient ni e-mail, ni catégorie, ni taux caché, ni salaire, ni naissance, ni profil (le procès-verbal ne vérifiait que l'e-mail pour le manager, partiel). Le RH_ADMIN reçoit des colonnes **masquées par défaut** (e-mail, taux, fin de contrat, formation, compétences) : acceptable car il y a droit, mais les colonnes masquées sont dans le contenu de la page, ce qui est à écrire dans le rapport.
2. **Un manager ne reçoit aucun inactif** (D-024, D-032), même masqué par un filtre. L'appel envoie `inclureInactifs: true` au calcul du périmètre : les tests de la fiche et de la recherche couvrent le cas, mais il faut **un test précis sur la liste du manager** (1002 : 1008 et 1011 absents du contenu envoyé ; 1094 : 1006 absent, mais son nom reste affiché sur la fiche de ses subordonnés avec « inactif », sans lien). Pour le RH_ADMIN, les inactifs envoyés sont permis (filtre « Statut », D-024).
3. **Plafond de taille** : la simplification vaut pour **100 lignes environ** (fichier remis). Au-delà d'un seuil à fixer (proposition : **500 lignes**), la liste passe en tri, filtre et pagination par le serveur. Le seuil et la limite sont écrits dans `simplifications.md`, le README et la section RGPD du rapport (« en production, la liste serait paginée par le serveur »).
4. **Les mêmes exigences s'appliquent à la liste exportée** : l'export Excel reste **calculé par le serveur** avec la liste de colonnes autorisées (EXP-01, EXP-02) et **n'est jamais construit à partir des lignes reçues par le navigateur**.
5. **Aucune donnée de la liste conservée dans le navigateur** : seules les largeurs et les colonnes choisies sont mémorisées (D-060) ; le terme venu de l'accueil passe par la mémoire de l'onglet et est **effacé à la lecture** (constaté dans le code) ; les données ne sont pas gardées après déconnexion (bouton « Retour », CT-INC-19, P-13). À jouer en ligne.
6. **Ne s'applique pas au tableau de bord manager** : le filtre « Mes équipes / Toute ma ligne » reste **fait par le serveur** (`docs/rgpd/tableau-de-bord-manager.md`, PT-02, CT-TB-07). Ici, le manager reçoit toute sa ligne parce que la liste l'affiche d'office ; là-bas, l'écran choisit un sous-ensemble.

**Nouveaux cas pour testeur-qa.**

| N° | Étant donné | Quand | Alors | Gravité |
|---|---|---|---|---|
| CT-LST-01 | 1002 connecté | il inspecte le contenu envoyé à la page « Équipe » (réponse et données embarquées) | seulement sa ligne (1004, 1009, 1010) et lui-même ; **10 colonnes** ; ni e-mail, catégorie, formation, compétences, salaire, naissance, âge, profil ; 1008 et 1011 absents | Bloquante |
| CT-LST-02 | 1094 connecté | même vérification | 1006 (inactif) absent des lignes ; son nom présent seulement comme manager de 1001 et 1003, avec « inactif » et sans lien | Majeure |
| CT-LST-03 | 1091 connecté | même vérification | 16 colonnes ; jamais salaire, naissance, âge, profil ; aucun champ hors liste | Bloquante |
| CT-LST-04 | 1004 puis une session expirée | ils appellent la page de la liste | refus neutre ; aucune ligne dans le contenu envoyé | Bloquante |
| CT-LST-05 | 1091 sur téléphone, liste affichée | déconnexion puis « Retour » | aucune ligne réaffichée ; connexion demandée | Majeure |

**À transmettre.** rh-metier : amender RG-GTA-44 pt 4 et RG-GTA-45 pt 4 (envoi de toutes les lignes jusqu'au seuil, puis pagination par le serveur). L'orchestrateur : consigner la décision dans `decisions.md` et la reporter dans `simplifications.md`.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Partie 10 : position sur ANO-002 (D-064), simplification acceptée sous 6 conditions ; CT-LST-01 à 05. | agent rgpd-securite |
| 18/11/2026 | Création (étape 2, D-053 / Q-16) : correction des avertissements, vues multiples, recherche d'accueil, export Excel ; questions QD-01 à QD-22 ; CT-COR, CT-VUE, CT-REC, CT-EXP. Statut « Proposée ». | agent rgpd-securite |
