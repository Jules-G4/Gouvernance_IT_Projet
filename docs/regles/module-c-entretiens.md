# Module C — Entretiens et performance : socle métier (RG-ENT)

> **Statut : Proposée** — rédigé par rh-metier le 18/11/2026, **sans** maquette, UX, audit RGPD ni développement (D-082).
> **Sources** : CDC §8 (8.1 à 8.5) ; `docs/regles/process-par-module.md` partie 3 ; D-001, D-006, D-012, D-018, D-023, D-024, D-029, D-031, D-043, D-046 (points 3 et 4) ; RG-GTA-72, 73, 74, 81, 82, 95 à 99 ; RG-REC (conversion d'un candidat en collaborateur, D-071).
> **Population de référence** : `docs/donnees/collaborateurs.csv`, importé le 30/11/2026. Les valeurs « actif / inactif » suivent D-004 (contrat échu = inactif).
> Seule l'équipe peut passer une règle à « Validée ». Les règles qui dépendent d'une question de la fin du fichier portent la mention « (hypothèse) » : elles appliquent la recommandation de rh-metier en attendant la réponse.

---

## 1. Périmètre fonctionnel minimal

### Inclus (obligatoire selon le CDC §8)

| # | Fonction | CDC |
|---|---|---|
| 1 | Campagnes d'entretiens : nom, type, dates, population ; génération d'un entretien par personne ciblée ; suivi (% complétés, retardataires) ; relance visuelle des managers | §8.1 |
| 2 | Formulaire en 5 sections (bilan, compétences, objectifs N+1, souhaits, évaluation globale) ; statuts Brouillon / En cours / Soumis / Signé | §8.2 |
| 3 | Soumission, notification du collaborateur, double validation, signature, non-modifiabilité, export PDF | §8.3 |
| 4 | Suivi des objectifs en cours d'année (statut, commentaire, historique) et synthèse de l'équipe | §8.4 |
| 5 | Historique des 3 derniers entretiens annuels signés ; matrice 9-box (RH_ADMIN, et MANAGER pour sa ligne si QC-10 = A) | §8.5 |

Les trois types de campagne du CDC sont conservés : **annuel d'évaluation**, **parcours professionnel**, **mi-année**.

### Exclu (et dit comme tel)

- **Bonus « parcours professionnel dû »** (CDC §8.1, signalement des personnes dont l'entretien est dû) : **non traité** (QC-05, option C). Le RH_ADMIN choisit lui-même la population de la campagne « parcours professionnel ».
- **État des lieux récapitulatif des 8 ans** (C. trav., art. L6315-1) : non géré.
- **Entretien au retour d'une absence longue**, abondement du compte personnel de formation, sanctions de l'employeur : hors périmètre.
- **Fonctions d'IA** du module C (D-043) : hors de ce socle, à traiter **après** le module complet. Jamais de note proposée par l'IA.
- **Plan de formation, bonus de rémunération, avancement** : aucun lien avec le module A, D ou E.
- **Réouverture d'un entretien signé**, délégation de l'évaluateur, double évaluateur : non gérés.

---

## 2. Rôles et droits par vue (synthèse, sans audit RGPD)

Le rôle vient de `profil_acces`. **La vue active plafonne les droits** (RG-GTA-98) : un RH_ADMIN en vue « Collaborateur » n'a que les droits d'un collaborateur. Tous les droits sont **contrôlés côté serveur**. L'évaluateur est celui de RG-ENT-04 (pas forcément le manager direct).

| Action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR (vue collaborateur) |
|---|---|---|---|
| Créer, lancer, suivre une campagne | Oui | Non (voit seulement ses entretiens à traiter) | Non |
| Voir un entretien | Tous | Ceux de sa ligne hiérarchique (D-006) ; lecture seule s'il n'est pas l'évaluateur | **Le sien seulement**, évaluations visibles **après « Soumis »** (hypothèse QC-06) |
| Remplir sections 1, 2, 3, 5 | Seulement s'il est l'évaluateur désigné (RG-ENT-04) | Seulement s'il est l'évaluateur | Non |
| Remplir sections 1 (sa partie) et 4, commenter | Non (sauf pour son propre entretien, en vue collaborateur) | Pour son propre entretien, en tant qu'évalué | Oui, son entretien |
| Soumettre, « Finalisé » | Si évaluateur | Si évaluateur | Non |
| « Vu et pris connaissance » | Pour son propre entretien | Pour son propre entretien | Oui |
| Modifier un entretien Signé | Non | Non | Non |
| Mettre à jour le statut d'un objectif | Non | Oui, pour sa ligne | Oui, ses objectifs |
| Saisir le potentiel (1 à 3) | **Oui, seul** | Non | Non |
| Voir la 9-box | Oui | Sa ligne, sans sa propre case (hypothèse QC-10) | **Jamais** (écran et serveur) |
| Voir l'historique des 3 derniers entretiens | Tous | Sa ligne | Le sien |
| Exporter le PDF d'un entretien Signé | Tous | Sa ligne | Le sien |

Principe commun : **personne n'évalue son propre entretien** (D-031) ; un entretien dont on est l'évalué se remplit comme un collaborateur.

---

## 3. Règles de gestion

### RG-ENT-01 — Création d'une campagne
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.1.
**Règle** : seul le RH_ADMIN crée une campagne avec : un **nom** (obligatoire, ex. « Entretien annuel 2027 »), un **type** (annuel d'évaluation / parcours professionnel / mi-année), une **date de début**, une **date de clôture** strictement postérieure au début, et une **population** (tous / un service / un type de contrat). Le service est l'un des 9 codes autorisés (D-005). Tant qu'elle n'est pas lancée, la campagne n'a aucun entretien.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Clôture antérieure ou égale au début : refus avec message.
- Nom vide ou déjà utilisé par une autre campagne : refus.
- Population qui ne contient aucun actif : lancement refusé (« Aucune personne à évaluer »).
**Critères d'acceptation** :
- **Étant donné** 1091 (RH_ADMIN), **quand** elle crée « Entretien annuel 2027 », type annuel, début 04/01/2027, clôture 31/03/2027, population service VENTES, **alors** la campagne est enregistrée sans aucun entretien.
- **Étant donné** la même saisie avec clôture au 31/12/2026, **quand** elle valide, **alors** elle lit un refus et rien n'est enregistré.
- **Étant donné** 1043 (MANAGER), **quand** il appelle directement le service de création, **alors** il est refusé (le statut de la base reste inchangé).
**Simplification assumée** : aucune.

### RG-ENT-02 — Population cible et personnes exclues
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse Q-08 option A, QC-03 option A)
**Source** : CDC §8.1 ; D-004, D-008, D-021, D-024 ; Q-08, QC-03.
**Règle** : au lancement, la population = les collaborateurs **actifs** du filtre choisi, **moins** : les **freelances** (non évalués : un prestataire n'est pas subordonné, C. trav., art. L8221-6, simplifié) et les **stagiaires** (non salariés). Les **alternants** et les CDD, CDI actifs sont inclus. Les inactifs (contrats échus) ne sont jamais inclus (D-024). La liste est **figée au lancement** : une personne qui devient active ensuite n'est pas ajoutée.
**Rôles concernés** : RH_ADMIN (lance), système.
**Cas limites** :
- Population « par type de contrat = Freelance » : liste vide, lancement refusé (RG-ENT-01).
- 1049 et 1051 (VENTES, freelances) : aucun entretien.
- 1050, 1053, 1054, 1059 (VENTES, CDD échus) : aucun entretien.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** le RH_ADMIN lance « Entretien annuel 2027 » pour VENTES le 04/01/2027, **alors** **13 entretiens** sont créés : 1042, 1043, 1044, 1045, 1046, 1047, 1048, 1052, 1055, 1056, 1057, 1058, 1060, **et aucun** pour 1049, 1051 (freelances) ni 1050, 1053, 1054, 1059 (inactifs).
- **Étant donné** la même campagne, **quand** on consulte 1045 et 1058 (alternants), **alors** leur entretien existe.
**Simplification assumée** : S-ENT-02.

### RG-ENT-03 — Génération des entretiens
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.1.
**Règle** : au lancement, l'application crée **un seul entretien par personne ciblée et par campagne**, au statut **Brouillon**, avec l'évalué, l'évaluateur (RG-ENT-04) et les dates de la campagne. Une campagne lancée ne peut pas l'être une seconde fois (pas de doublons).
**Rôles concernés** : RH_ADMIN, système.
**Cas limites** :
- Deuxième clic sur « Lancer » : refusé, aucun doublon.
- Une personne déjà présente dans une autre campagne de même type : un entretien par campagne, sans contrôle croisé.
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES lancée, **quand** le RH_ADMIN relance, **alors** le message indique « Campagne déjà lancée » **et** le total reste 13.
- **Étant donné** la campagne lancée, **quand** 1042 ouvre « Mes entretiens », **alors** elle voit 1 entretien « Brouillon » avec 1046 comme évaluateur.
**Simplification assumée** : aucune.

### RG-ENT-04 — Désignation de l'évaluateur
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse QC-01 option A)
**Source** : CDC §8.1 (« son `id_manager` comme évaluateur ») ; D-006, D-012, D-023, D-024, D-029, D-031 ; RG-GTA-72, 73 ; Q-01.
**Règle** : l'évaluateur est le **même calcul que le valideur des absences** (RG-GTA-72, hors exception Maladie) : manager direct si **actif et MANAGER ou RH_ADMIN** ; sinon on remonte au premier manager actif au-dessus ; sinon (sans manager ou chaîne sans valideur possible) le **RH_ADMIN désigné du code service** (RG-GTA-73). L'évaluateur est **figé à la génération**, sauf cas de RG-ENT-14. Il ne peut jamais être l'évalué (D-031). Les autres managers de la ligne **voient** l'entretien sans l'évaluer.
**Rôles concernés** : système ; MANAGER, RH_ADMIN (évaluateurs).
**Cas limites** :
- 1001 (RH) : manager 1006 inactif, donc évaluateur **1094**.
- 1094, 1091, 1093, 1095 (DIR) sans manager : évaluateur 1014 (désigné DIR). 1014 : évaluateur 1093 (désigné IT).
- Évaluateur freelance (1096 pour 1099, ACHAT) : **écart assumé (recette locale ANO-C6)** : le freelance n'est pas retenu comme évaluateur, il est **remplacé par le RH_ADMIN désigné du service** (1095 pour ACHAT), sans avertissement ni blocage ; l'entretien est généré normalement. Ce comportement est celui du code et du README ; à confirmer par l'équipe dans `docs/decisions.md`.
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES, **quand** on consulte les entretiens, **alors** 1046 évalue 1042, 1045, 1047 ; 1043 évalue 1048, 1052, 1055, 1057, 1060 ; 1044 évalue 1056 et 1058 ; **1094** évalue 1043, 1044 et 1046.
- **Étant donné** une campagne « tous » lancée, **quand** on consulte l'entretien de 1001, **alors** l'évaluateur est 1094 **et** la fiche indique « Manager : Camille MEYER — inactif ».
- **Étant donné** la même campagne, **quand** on consulte l'entretien de 1091, **alors** l'évaluateur est 1014, **jamais** 1091.
**Simplification assumée** : S-ENT-03.

### RG-ENT-05 — Statuts du formulaire et transitions
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; précision du 02/01/2027 (D-729, Éloïse SCHMIT : « Oui, corrige la phrase »)
**Source** : CDC §8.2, §8.3 ; INC-RH-10.
**Règle** : statuts **Brouillon → En cours → Soumis → Signé**, sans retour arrière, **sauf** la réouverture d'un entretien Soumis par l'évaluateur avant le « Vu et pris connaissance » (RG-ENT-90, 103) ; un entretien Signé ne revient jamais en arrière (CDC §8.3).
- Brouillon → En cours : à la **première saisie** enregistrée par l'évaluateur ou l'évalué.
- En cours → Soumis : par l'évaluateur seul, si les contrôles de RG-ENT-08 passent.
- Soumis → Signé : quand les deux validations de RG-ENT-09 sont faites.
Statut de fin hors parcours normal : « Non réalisé — départ » (RG-ENT-14). L'enregistrement à tout moment est possible sans contrôle bloquant, sauf après **Signé** (RG-ENT-10).
**Rôles concernés** : MANAGER/RH_ADMIN évaluateur, COLLABORATEUR.
**Cas limites** :
- Soumission depuis Brouillon (aucune saisie) : refusée par les contrôles (RG-ENT-08).
- Tentative de repasser un entretien Soumis en En cours **par un autre moyen que « Reprendre la main »** (RG-ENT-90) : refusée (S-ENT-05) ; l'évaluateur qui appelle directement le service de statut reste refusé.
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1042 en Brouillon, **quand** 1046 enregistre le bilan le 11/01/2027, **alors** le statut devient « En cours ».
- **Étant donné** un entretien « Soumis », **quand** l'évaluateur appelle directement le service pour le repasser en « En cours », **alors** il est refusé et le statut reste « Soumis ».
**Simplification assumée** : S-ENT-05.

### RG-ENT-06 — Qui remplit quoi (contrôlé côté serveur)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse QC-06 option A)
**Source** : CDC §8.2, §8.3.
**Règle** :

| Section | Contenu | Évaluateur | Évalué |
|---|---|---|---|
| 1 — Bilan de l'année | Texte libre | Son texte | Son texte |
| 2 — Compétences | Issues de `competences_cles` + note 1 à 5 + commentaire | Oui | Non |
| 3 — Objectifs N+1 | 3 à 5 objectifs : intitulé, indicateur, échéance, poids % | Oui | Non |
| 4 — Souhaits d'évolution | Mobilité, formation souhaitée, évolution de poste | Non | Oui |
| 5 — Évaluation globale | Insuffisant / À améliorer / Atteint / Dépasse les attentes / Exceptionnel | Oui | Non |

Le serveur refuse toute écriture hors de ses sections. Avant « Soumis », l'évalué voit **ses** sections seulement. Après « Soumis », il voit tout, **ajoute des commentaires**, sans modifier les évaluations de l'évaluateur. Le formulaire **annuel** et le formulaire **mi-année** (hypothèse QC-04 option A) comportent les 5 sections ; le type **parcours professionnel** suit RG-ENT-11.
**Rôles concernés** : évaluateur, évalué.
**Cas limites** :
- `competences_cles` vide : la section 2 est affichée « Aucune compétence renseignée » et n'est pas contrôlée.
- L'évalué appelle directement le service pour changer la note d'une compétence : refusé.
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1042 (compétences Négociation, Salesforce, Excel), **quand** 1046 ouvre la section 2, **alors** les 3 compétences sont proposées, chacune avec une note de 1 à 5.
- **Étant donné** l'entretien de 1042 « En cours », **quand** 1042 l'ouvre avant la soumission, **alors** elle ne voit ni les notes ni l'évaluation globale.
- **Étant donné** l'entretien de 1042 « Soumis », **quand** 1042 appelle directement le service pour changer l'évaluation globale, **alors** elle est refusée.
**Simplification assumée** : S-ENT-04.

### RG-ENT-07 — Notation à 5 niveaux
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.2.
**Règle** : la note d'une compétence est un entier de **1 à 5** (pas de décimale, pas de 0). L'évaluation globale est choisie parmi 5 libellés, qui correspondent à 1 Insuffisant, 2 À améliorer, 3 Atteint, 4 Dépasse les attentes, 5 Exceptionnel (valeur utilisée seulement pour **comparer** deux années, RG-ENT-17). L'évaluation globale est **saisie par l'évaluateur**, elle n'est pas une moyenne calculée.
**Rôles concernés** : évaluateur.
**Cas limites** :
- Note 0, 6 ou 3,5 : refusée.
- Notes de compétences toutes à 5 mais évaluation globale « Atteint » : acceptée (jugement de l'évaluateur).
**Critères d'acceptation** :
- **Étant donné** 1046 qui note « Excel » de 1042, **quand** il saisit 6, **alors** il lit « La note doit être comprise entre 1 et 5 » et rien n'est enregistré.
- **Étant donné** les notes 4, 4, 3 de 1042, **quand** 1046 choisit « Atteint », **alors** l'évaluation globale enregistrée est « Atteint ».
**Simplification assumée** : aucune.

### RG-ENT-08 — Objectifs N+1 : nombre, poids = 100 %, contrôles à la soumission
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.2 (« somme = 100 %, contrôlée »).
**Règle** : à la **soumission** (et jamais à l'enregistrement), l'application contrôle : (a) **3 à 5 objectifs** ; (b) chaque objectif a un intitulé, un indicateur, une échéance et un poids **entier > 0** ; (c) **somme des poids = 100 % exactement** ; (d) toutes les compétences sont notées ; (e) l'évaluation globale est choisie. Si un contrôle échoue, le statut reste inchangé et le message cite la valeur : « La somme des poids fait 99 % : elle doit faire 100 %. »
**Rôles concernés** : évaluateur.
**Cas limites** :
- 33 / 33 / 33 = 99 % : bloqué. 34 / 33 / 33 = 100 % : accepté.
- 2 objectifs, ou 6 objectifs : bloqué.
- Un objectif à poids 0 : bloqué.
- Échéance antérieure à la date de début de la campagne : acceptée (non contrôlé).
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1042 avec 3 objectifs à 33 / 33 / 33, **quand** 1046 clique sur « Soumettre », **alors** il lit « La somme des poids fait 99 % : elle doit faire 100 %. » **et** le statut reste « En cours ».
- **Étant donné** les poids 40 / 30 / 30, toutes compétences notées et l'évaluation globale choisie, **quand** 1046 soumet le 15/02/2027, **alors** le statut est « Soumis ».
- **Étant donné** 6 objectifs, **quand** 1046 soumet, **alors** il lit « Un entretien comporte 3 à 5 objectifs » et le statut reste « En cours ».
**Simplification assumée** : poids entiers seulement (S-ENT-06).

### RG-ENT-09 — Soumission, notification et double validation
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse QC-07 option A)
**Source** : CDC §8.3 ; D-046 point 4.
**Règle** :
1. À la soumission, l'évalué reçoit une **notification dans l'interface** (aucun courriel).
2. L'évalué peut ajouter ses commentaires et indiquer son accord ou désaccord (facultatif), puis coche **« Vu et pris connaissance »** : cela n'exprime **pas** un accord.
3. **Ensuite seulement**, l'évaluateur clique sur **« Finalisé »**.
4. Après les deux validations, le statut devient **Signé** et l'application enregistre les **deux dates** (prise de connaissance, finalisation).
« Finalisé » avant « Vu et pris connaissance » est refusé.
**Rôles concernés** : évalué (prise de connaissance), évaluateur (finalisation).
**Cas limites** :
- L'évalué ne répond jamais : l'entretien reste « Soumis » et compte parmi les retardataires (RG-ENT-12). Aucune signature automatique.
- L'évalué est lui-même manager (1043) : il coche « Vu et pris connaissance » dans sa propre vue, et l'évaluateur est 1094 (D-031).
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1042 soumis le 15/02/2027, **quand** 1042 ouvre l'application, **alors** une notification « Votre entretien est prêt à lire » est visible.
- **Étant donné** le même entretien, **quand** 1046 clique sur « Finalisé » avant la prise de connaissance, **alors** il lit « La personne évaluée doit d'abord prendre connaissance » et le statut reste « Soumis ».
- **Étant donné** que 1042 a coché « Vu et pris connaissance » le 16/02/2027, **quand** 1046 clique sur « Finalisé » le 17/02/2027, **alors** le statut est « Signé » avec les dates 16/02/2027 et 17/02/2027.
**Simplification assumée** : S-ENT-07.

### RG-ENT-10 — Entretien Signé : non modifiable ; export PDF
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.3.
**Règle** : un entretien **Signé** n'est modifiable par **personne** (évaluateur, évalué, RH_ADMIN), **y compris par un appel direct au serveur** : sections, objectifs, poids, notes, commentaires et potentiel lié ne changent plus. Exceptions : le **statut et le commentaire des objectifs** (RG-ENT-15). L'export **PDF** n'est proposé que pour un entretien Signé et présente un document officiel signable : nom de l'évalué et de l'évaluateur, type et campagne, contenu des sections, les **deux dates** de signature, mention « Document fictif ».
**Rôles concernés** : tous (lecture, PDF), personne (modification).
**Cas limites** :
- Évaluateur réattribué après la signature (changement de manager) : l'entretien signé **garde** son évaluateur d'origine.
- Demande de PDF d'un entretien « Soumis » : refusée.
**Critères d'acceptation** :
- **Étant donné** l'entretien Signé de 1042, **quand** 1046 appelle directement le service pour changer un poids, **alors** il est refusé **et** l'entretien est inchangé.
- **Étant donné** le même entretien, **quand** 1042 exporte le PDF, **alors** le document montre 1046 comme évaluateur et les dates 16/02/2027 et 17/02/2027.
- **Étant donné** un entretien « Soumis », **quand** l'évaluateur demande le PDF, **alors** il est refusé.
**Simplification assumée** : S-ENT-05.

### RG-ENT-11 — Entretien de parcours professionnel (formulaire allégé)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (INC-RH-06, D-046 point 4)
**Source** : CDC §8, repère réglementaire ; C. trav., art. L6315-1 (loi n° 2025-989 du 24/10/2025), règle simplifiée.
**Règle** : un entretien d'une campagne de type « parcours professionnel » ne contient **ni note de compétence, ni objectifs, ni évaluation globale**. Il contient : le bilan du parcours (texte des deux), les souhaits d'évolution et de formation (évalué), les actions de formation envisagées (évaluateur). Il suit les statuts et la double validation de RG-ENT-05 et 09 (« Soumis » sans contrôle de poids). Il **n'alimente jamais** l'historique des notes ni la 9-box.
**Rôles concernés** : évaluateur, évalué.
**Cas limites** :
- Tentative d'enregistrer une évaluation globale sur un entretien de parcours : refusée par le serveur.
- Dernier entretien d'une personne = parcours : sa position 9-box reste celle du dernier **annuel** signé.
**Critères d'acceptation** :
- **Étant donné** une campagne « Parcours professionnel 2027 » (service LOG), **quand** 1069 (évalué) ouvre son entretien, **alors** aucun champ de note, d'objectif ni d'évaluation globale n'est affiché.
- **Étant donné** un entretien de parcours Signé pour 1042, **quand** le RH_ADMIN affiche la 9-box, **alors** la case de 1042 ne change pas.
**Simplification assumée** : S-ENT-01.

### RG-ENT-12 — Suivi de campagne et retardataires
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.1.
**Règle** : le tableau de suivi (RH_ADMIN) donne : nombre d'entretiens, **% complétés = entretiens Signés ÷ entretiens de la campagne** (hors « Non réalisé — départ »), la répartition par statut, la liste des **retardataires** (non Signés après la **date de clôture**, avec évaluateur et statut). Les managers concernés voient, dans leur interface, une **relance visuelle** (« Entretiens à traiter : n ») dès qu'il leur reste un entretien non Signé à évaluer, et un repère « En retard » après la clôture. Une campagne clôturée **n'empêche pas** de terminer un entretien commencé.
**Rôles concernés** : RH_ADMIN (suivi), MANAGER évaluateur (relance).
**Cas limites** :
- Campagne sans entretien Signé : 0 %.
- Arrondi : pourcentage entier arrondi à l'unité la plus proche.
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES (13 entretiens) dont 2 Signés, **quand** le RH_ADMIN ouvre le suivi, **alors** il lit **15 %** (2 ÷ 13 = 15,4 %).
- **Étant donné** le 01/04/2027 et l'entretien de 1056 non Signé, **quand** le RH_ADMIN affiche les retardataires, **alors** 1056 y figure avec l'évaluateur 1044.
- **Étant donné** 1044 avec 2 entretiens à évaluer non Signés, **quand** il ouvre l'application, **alors** il lit « Entretiens à traiter : 2 ».
**Simplification assumée** : S-ENT-08.

### RG-ENT-13 — Étendue de lecture du manager
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : D-006 ; RG-GTA-95 à 98 ; process-par-module.md (étape 3 bis).
**Règle** : un MANAGER **voit** (lecture) les entretiens de toute sa ligne hiérarchique (subordonnés directs et indirects) et le sien, mais ne **remplit, soumet et finalise** que ceux dont il est l'évaluateur (RG-ENT-04). En vue « Collaborateur » (RG-GTA-98), il ne voit que le sien.
**Rôles concernés** : MANAGER.
**Cas limites** :
- 1094 voit l'entretien de 1042 (ligne indirecte) mais ne peut pas le soumettre.
- 1021 (alternant, MANAGER) évalue ses subordonnés actifs : risque signalé (D-018), aucune règle nouvelle.
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1042 (évaluateur 1046), **quand** 1094 l'ouvre, **alors** il le lit en lecture seule **et** appelle en vain le service de soumission (refus « Tu n'es pas l'évaluateur de cet entretien »).
- **Étant donné** 1043, **quand** il ouvre l'entretien de 1049 (hors campagne), **alors** aucun entretien n'existe pour 1049.
- **Étant donné** 1042 (COLLABORATEUR), **quand** elle modifie l'URL vers l'entretien de 1047, **alors** l'accès est refusé.
**Simplification assumée** : aucune.

### RG-ENT-14 — Changement de situation : manager, départ, absence de manager
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèses QC-02 A, QC-11 A)
**Source** : D-012, D-023, D-024 ; RG-GTA-81, 82, 99 ; QC-02, QC-11.
**Règle** :
1. **Changement de manager** (réimport modifiant `id_manager`) ou **évaluateur devenu inactif** : l'évaluateur de tout entretien **non Signé** est **recalculé** (RG-ENT-04) et le changement est tracé (date, ancien et nouvel évaluateur). Un entretien **Signé** garde son évaluateur.
2. **Évalué devenu inactif** avant la signature : l'entretien passe en « **Non réalisé — départ** », sort du % de complétion et des retardataires, et reste consultable en lecture par le RH_ADMIN.
3. **Collaborateur sans manager** : évaluateur = RH_ADMIN désigné du service (RG-GTA-73), sans autre étape.
4. **Évaluateur devenu l'évalué** de lui-même après un recalcul : le recalcul passe au valideur suivant (D-031).
**Rôles concernés** : système, RH_ADMIN.
**Cas limites** :
- Un entretien « Soumis » dont l'évaluateur est remplacé : le nouvel évaluateur peut le finaliser après la prise de connaissance.
- Réimport qui rend 1014 MANAGER : voir repli de RG-GTA-73 (point 5).
**Critères d'acceptation** :
- **Étant donné** l'entretien non signé de 1047 (évaluateur 1046), **quand** un réimport remplace l'`id_manager` de 1047 par 1044, **alors** l'évaluateur devient 1044 **et** 1046 ne le voit plus dans « À évaluer ».
- **Étant donné** l'entretien Signé de 1047, **quand** le même réimport est fait, **alors** l'évaluateur reste 1046.
- **Étant donné** l'entretien « En cours » de 1055, **quand** un réimport lui met une date de fin de contrat au 31/01/2027 et que la date du jour est le 01/02/2027, **alors** l'entretien passe en « Non réalisé — départ » **et** le pourcentage de la campagne ne le compte plus.
**Simplification assumée** : S-ENT-09.

### RG-ENT-15 — Objectifs en cours d'année
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse QC-08 option A)
**Source** : CDC §8.4.
**Règle** : les objectifs d'une personne sont ceux de son **dernier entretien annuel Signé** (affichés sur sa fiche). Pour chaque objectif : statut **Non démarré** (par défaut) / **En cours** / **Atteint** / **Non atteint**, commentaire, date de dernière mise à jour. L'évalué et l'évaluateur (ou le MANAGER de la ligne) peuvent mettre à jour statut et commentaire ; **chaque mise à jour est historisée** (date, auteur, ancien et nouveau statut). L'intitulé, l'indicateur, l'échéance et le poids ne changent plus. Dès qu'un nouvel entretien annuel est Signé, les anciens objectifs sont **clos** (dernier statut figé). Tableau de bord MANAGER : nombre d'objectifs de sa ligne par statut.
**Rôles concernés** : COLLABORATEUR, MANAGER, RH_ADMIN (lecture).
**Cas limites** :
- Pas encore d'entretien Signé : message « Aucun objectif fixé » et synthèse à zéro.
- Entretien de mi-année ou de parcours Signé : n'a **aucun effet** sur les objectifs affichés.
**Critères d'acceptation** :
- **Étant donné** l'entretien Signé de 1042 avec 3 objectifs, **quand** 1042 passe l'objectif 1 de « Non démarré » à « En cours » le 22/03/2027 avec un commentaire, **alors** la date de mise à jour est 22/03/2027 **et** l'historique garde la ligne (auteur 1042).
- **Étant donné** la même situation, **quand** 1046 appelle directement le service pour changer le poids de l'objectif 1, **alors** il est refusé.
- **Étant donné** que 1042 est dans la ligne de 1094, **quand** 1094 consulte la synthèse, **alors** les objectifs de 1042 sont comptés dans les statuts de sa ligne.
**Simplification assumée** : aucune.

### RG-ENT-16 — Type « mi-année » (hypothèse QC-04 option A)
**Statut** : Remplacée
**Remplacement** : RG-ENT-58 (point d'étape), 14/12/2026 (D-430, D-447). Reste vrai : la mi-année est exclue de l'historique, de la 9-box et du choix des objectifs de RG-ENT-15.
**Source** : CDC §8.1 ; QC-04.
**Règle** : un entretien d'une campagne « mi-année » a le **même formulaire** que l'annuel (RG-ENT-06 à 10) mais est **exclu** de l'historique des 3 derniers entretiens, de la 9-box et du choix des objectifs de RG-ENT-15.
**Rôles concernés** : évaluateur, évalué.
**Cas limites** :
- Entretien de mi-année Signé plus récent que l'annuel : la 9-box garde l'annuel.
**Critères d'acceptation** :
- **Étant donné** un entretien de mi-année Signé pour 1042 le 15/07/2027 avec « Dépasse les attentes », **quand** le RH_ADMIN affiche la 9-box, **alors** la case de 1042 reste celle de son dernier annuel Signé.
**Simplification assumée** : S-ENT-01.

### RG-ENT-17 — Historique des 3 derniers entretiens
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.5.
**Règle** : sur la fiche, on affiche les **3 derniers entretiens annuels Signés** de la personne (campagne, date de signature, évaluation globale), du plus récent au plus ancien, avec pour chaque entretien l'**évolution** par rapport au précédent : ↑ (niveau supérieur), ↓ (niveau inférieur), = (identique), selon les valeurs 1 à 5 de RG-ENT-07. Moins de 3 entretiens : on affiche ceux qui existent. Les entretiens de parcours, de mi-année, non Signés ou « Non réalisés » n'y figurent pas.
**Rôles concernés** : RH_ADMIN, MANAGER (sa ligne), COLLABORATEUR (le sien).
**Cas limites** :
- Un seul entretien : aucune évolution affichée.
- Quatre entretiens Signés : le plus ancien n'est pas affiché.
**Critères d'acceptation** :
- **Étant donné** 1048 avec 2 entretiens annuels Signés pré-chargés (2025 « Atteint », 2026 « Dépasse les attentes »), **quand** 1043 ouvre son historique, **alors** il lit 2 lignes : 2026 « Dépasse les attentes ↑ », 2025 « Atteint » (pas d'évolution sur la plus ancienne).
- **Étant donné** le même historique, **quand** l'entretien « Entretien annuel 2027 » lancé en direct pendant la démonstration est Signé avec « Atteint », **alors** 1043 lit 3 lignes : 2027 « Atteint ↓ », 2026 « Dépasse les attentes ↑ », 2025 « Atteint ». Aucun entretien 2027 n'est pré-chargé (il serait postérieur à la date réelle de 2026).
- **Étant donné** 1047 sans aucun entretien Signé, **quand** 1046 ouvre l'historique, **alors** il lit « Aucun entretien signé ».
**Simplification assumée** : S-ENT-10.

### RG-ENT-18 — Potentiel (axe Y)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse QC-09 option A)
**Source** : CDC §8.5.
**Règle** : le **RH_ADMIN seul** saisit le potentiel d'une personne : entier **1, 2 ou 3** (1 faible, 3 fort). Une **seule valeur** est conservée, avec la **date et l'auteur** de la dernière saisie. Aucun autre rôle ne peut saisir ni lire le potentiel d'un collaborateur (hors 9-box RG-ENT-19).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Valeur 0 ou 4 : refusée.
- Un RH_ADMIN saisit son propre potentiel : refusé (D-031).
**Critères d'acceptation** :
- **Étant donné** 1095, **quand** il saisit le potentiel 3 pour 1052 le 20/04/2027, **alors** la fiche garde « 3 — 1095 — 20/04/2027 ».
- **Étant donné** 1046 (MANAGER), **quand** il appelle directement le service de saisie du potentiel de 1042, **alors** il est refusé.
**Simplification assumée** : S-ENT-11.

### RG-ENT-19 — Matrice 9-box : correspondance et accès
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèses Q-04 option A, QC-10 option A)
**Source** : CDC §8.5 ; D-042 (QS-02) ; Q-04, QC-10.
**Règle** :
- **Axe X (performance)** = évaluation globale du **dernier entretien annuel Signé** : Insuffisant et À améliorer → **faible (colonne 1)** ; Atteint → **moyen (colonne 2)** ; Dépasse les attentes et Exceptionnel → **fort (colonne 3)**.
- **Axe Y (potentiel)** = valeur 1, 2 ou 3 (RG-ENT-18).
- Une personne n'apparaît **que si elle a les deux données** ; les autres sont listées sous la grille « Non positionnés » avec la donnée manquante.
- Chaque case affiche **initiales ou prénoms** ; **filtre par service**.
- Accès : RH_ADMIN (tous) ; MANAGER (sa ligne, **sans sa propre case**) ; **COLLABORATEUR : jamais**, ni l'écran, ni les données, ni l'appel direct au serveur.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- 5 niveaux : « Atteint » seul au centre ; un entretien de parcours ou de mi-année ne déplace personne.
- RH_ADMIN en vue « Collaborateur » : pas de 9-box (RG-GTA-98).
**Critères d'acceptation** :
- **Étant donné** 1052 (dernier annuel Signé « Dépasse les attentes », potentiel 3), **quand** 1091 affiche la 9-box, **alors** 1052 est dans la case performance **forte** / potentiel **3**.
- **Étant donné** 1048 (« Atteint », potentiel 2), **quand** 1091 filtre sur VENTES, **alors** 1048 est dans la case centrale.
- **Étant donné** 1047 sans entretien Signé, **quand** 1091 affiche la 9-box, **alors** 1047 est dans « Non positionnés — entretien manquant ».
- **Étant donné** 1042 (COLLABORATEUR), **quand** elle ouvre l'adresse de la 9-box ou appelle directement le service, **alors** elle reçoit un refus (aucune donnée).
- **Étant donné** 1043, **quand** il affiche la 9-box, **alors** il voit sa ligne (1048, 1052, 1055, 1057, 1060) **sans** sa propre case.
**Simplification assumée** : S-ENT-12.

### RG-ENT-20 — Nouvel arrivant issu du module B
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : D-071 ; RG-REC (conversion) ; RG-ENT-02.
**Règle** : un collaborateur créé par conversion d'un candidat est un collaborateur comme les autres. Il est inclus dans une campagne **seulement si elle est lancée après sa création** et qu'il correspond à la population. Il **n'est pas ajouté** à une campagne déjà lancée. Aucun seuil d'ancienneté minimal n'est imposé : l'entretien annuel d'un arrivant récent est possible. Pour une campagne **parcours professionnel**, le RH_ADMIN le cible lui-même (pas de signalement, bonus exclu).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Arrivant en cours d'essai : aucune règle d'essai dans le module C.
- Arrivant sans manager renseigné : RG-ENT-04 (RH_ADMIN désigné).
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES lancée le 04/01/2027 (13 entretiens) et un nouveau collaborateur VENTES créé le 05/01/2027 par conversion, **quand** on consulte la campagne, **alors** elle contient toujours 13 entretiens.
- **Étant donné** une nouvelle campagne VENTES lancée le 01/09/2027, **quand** on la consulte, **alors** le nouveau collaborateur a un entretien.
**Simplification assumée** : S-ENT-13.

### Compléments du 19/11/2026 (RG-ENT-21 à 26)

> **Statut : Proposée**, hors maquette et hors audit RGPD. Rappels communs : périmètre MANAGER = **toute la ligne hiérarchique** (D-006) ; la **vue active plafonne les droits** (RG-GTA-98) ; contrôle **côté serveur** ; un entretien « commencé » = statut autre que Brouillon (RG-ENT-05). **Attention D-092** : les nouvelles fonctionnalités sont arrêtées ; ces règles ne sont à coder que si l'équipe les rattache explicitement à une anomalie ou les valide comme exception.
> États d'une campagne : **Brouillon** (créée, non lancée) → **Ouverte** (lancée, avant la clôture) → **Clôturée** (date de clôture dépassée) ; **Annulée** (RG-ENT-22). Ouverte et Clôturée se déduisent de la date.

### RG-ENT-21 — Modification d'une campagne
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.1 ; RG-ENT-01, 02, 10, 12 ; S-ENT-13.
**Règle** : seul le **RH_ADMIN** (vue RH) modifie une campagne. Ce qui reste modifiable :

| État | Nom | Dates | Type | Périmètre (population) |
|---|---|---|---|---|
| Brouillon | Oui | Début et clôture | Oui | Oui |
| Ouverte, **aucun** entretien commencé | Oui | **Clôture seulement** | Non | Non (figé, S-ENT-13) |
| Ouverte, **au moins un** entretien commencé, ou Clôturée | Oui | **Clôture seulement** | Non | Non |
| Annulée | Non | Non | Non | Non |

Les contrôles de RG-ENT-01 s'appliquent (clôture postérieure au début, nom unique). Une clôture ne peut pas être ramenée **avant la date du jour** sur une campagne ouverte. Repousser la clôture d'une campagne Clôturée à une date future la **rouvre**. La nouvelle clôture s'applique aux entretiens **non Signés** ; les Signés gardent leurs dates. Il n'existe **pas de « modèle »** modifiable : le formulaire est imposé par le type (RG-ENT-06, 11) ; un éventuel pré-remplissage ne joue qu'à la création. Chaque modification est tracée (date, auteur, ancienne et nouvelle valeur). **Aucune modification n'altère un entretien Signé** (RG-ENT-10).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Début modifié alors que la campagne est lancée : refusé.
- Clôture ramenée au 15/01/2027 le 20/01/2027 : refusée.
- Nom déjà utilisé par une autre campagne : refusé.
**Critères d'acceptation** :
- **Étant donné** « Entretien annuel 2027 » (VENTES, lancée le 04/01/2027, clôture 31/03/2027) dont l'entretien de 1042 est « En cours », **quand** 1091 repousse la clôture au 30/04/2027, **alors** la clôture est le 30/04/2027, 13 entretiens restent inchangés **et** la modification est tracée.
- **Étant donné** la même campagne lancée, **quand** 1091 tente de passer la population à « Tous » ou le type à « mi-année », **alors** le refus s'affiche et la campagne est inchangée.
- **Étant donné** le 20/01/2027, **quand** 1091 saisit une clôture au 15/01/2027, **alors** il lit un refus.
- **Étant donné** 1043 (MANAGER), **quand** il appelle directement le service de modification, **alors** il est refusé.
**Simplification assumée** : S-ENT-15.

### RG-ENT-22 — Suppression ou annulation d'une campagne
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèse Q-ENT-A)
**Source** : CDC §8.1, §8.3 ; RG-ENT-10, 12, 14, 17, 19 ; S-ENT-05, 14.
**Règle** : **RH_ADMIN seul** (vue RH), après **confirmation explicite** qui rappelle le nombre d'entretiens, dont commencés et Signés (le serveur refuse l'appel sans confirmation).
- **Suppression définitive** : permise **seulement si aucun entretien n'est commencé** (campagne Brouillon, ou lancée dont tous les entretiens sont encore en Brouillon). La campagne et ses entretiens vides disparaissent.
- **Annulation** : dès qu'**un entretien est commencé ou Signé**, la suppression est refusée ; le RH_ADMIN peut **annuler** (motif obligatoire, irréversible). La campagne passe « Annulée » ; les entretiens **Signés sont conservés intacts** (PDF, historique, objectifs, 9-box) ; les entretiens En cours ou Soumis sont **conservés en lecture seule** pour le RH_ADMIN et les deux parties, sans plus de saisie ni de signature, sous le statut « Annulé » ; les entretiens en Brouillon passent « Annulé ». Les entretiens « Annulé » sortent du % de complétion et des retardataires.
- **Effets** : plus de relance « Entretiens à traiter », plus d'élément dans la carte « À faire maintenant » ni de repère « En retard » pour cette campagne ; les notifications non lues « prêt à lire » liées sont retirées. Aucune nouvelle notification n'est émise.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Campagne lancée sans aucune saisie : suppression permise.
- Une seule saisie par 1046 sur l'entretien de 1042 : suppression refusée, annulation proposée.
- Campagne Clôturée : annulable de la même façon.
**Critères d'acceptation** :
- **Étant donné** « Entretien annuel 2027 » lancée le 04/01/2027, 13 Brouillons, **quand** 1091 supprime après confirmation, **alors** la campagne et les 13 entretiens n'existent plus.
- **Étant donné** que 1046 a enregistré le bilan de 1042 le 11/01/2027, **quand** 1091 tente la suppression, **alors** elle est refusée avec « Un entretien est commencé : annulez la campagne ».
- **Étant donné** la même campagne dont l'entretien de 1048 est Signé et celui de 1042 « En cours », **quand** 1091 l'annule le 10/02/2027 avec un motif, **alors** 1048 reste Signé (PDF et historique inchangés), 1042 devient « Annulé » en lecture seule, le pourcentage ne les compte plus **et** 1046 n'a plus « Entretiens à traiter » pour cette campagne.
- **Étant donné** 1043 (MANAGER), **quand** il appelle directement l'annulation, **alors** il est refusé.
**Simplification assumée** : S-ENT-15.

### RG-ENT-23 — Saisie du potentiel en lot (page Talent)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (hypothèses Q-ENT-B, Q-ENT-C)
**Source** : CDC §8.5 ; RG-ENT-18, 19 ; D-031, D-042.
**Règle** : le **RH_ADMIN seul**, en vue RH, sélectionne plusieurs personnes (au plus **50**) de la page Talent et saisit pour chacune une valeur 1, 2 ou 3, puis voit un **récapitulatif** (personne, ancienne valeur, nouvelle valeur) et **confirme une seule fois** : cette confirmation vaut « validation en lot ». **Il n'y a pas de statut intermédiaire** : chaque valeur confirmée est une saisie ordinaire de RG-ENT-18 (une valeur conservée, date, auteur). **Traitement partiel** : chaque ligne est jugée seule ; les valides sont enregistrées, les refusées sont listées dans un **rapport** (personne, motif). Sont refusées : sa propre ligne (D-031), personne inactive, valeur hors 1 à 3. Si le lot dépasse 50 lignes ou n'a aucune valeur, il est **refusé en entier**. Une trace d'audit est écrite **par personne** (auteur, date, ancienne et nouvelle valeur, identifiant du lot).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Même valeur que l'existante : ligne ignorée, signalée « inchangé ».
- Deux onglets : la dernière confirmation l'emporte, chaque saisie reste tracée.
**Critères d'acceptation** :
- **Étant donné** 1095 qui sélectionne 1048 (2), 1052 (3), 1095 (3) et 1099 (4), **quand** il confirme le 20/04/2027, **alors** 1048 et 1052 sont enregistrés, et le rapport refuse 1095 (« Tu ne peux pas saisir ton propre potentiel ») et 1099 (« Valeur comprise entre 1 et 3 »).
- **Étant donné** 1046 (MANAGER), **quand** il appelle directement le service de saisie en lot, **alors** il est refusé et aucune valeur ne change.
- **Étant donné** un lot de 51 lignes, **quand** 1091 confirme, **alors** rien n'est enregistré.
**Simplification assumée** : S-ENT-11 (aucun historique **fonctionnel** des valeurs ; la trace d'audit est technique) ; S-ENT-16.

### RG-ENT-24 — Autres actions en masse (2 retenues)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.1 ; RG-ENT-12, 20 ; S-ENT-07, 08.
**Règle** :
1. **Relancer les évaluateurs en retard** (RH_ADMIN, depuis le suivi de campagne Clôturée) : **une relance par évaluateur** (pas par entretien), indiquant le nombre d'entretiens non Signés ; affichée dans son interface et sa carte « À faire maintenant ». Maximum **une relance par évaluateur et par jour**. Aucun courriel.
2. **Exporter la liste des retardataires** n'est pas retenu (donnée nominative hors application). **Ajouter à une campagne ouverte** les arrivants postérieurs au lancement n'est **pas retenu** : il contredit S-ENT-13 (RG-ENT-20).
Justification : l'action 1 réutilise la relance visuelle déjà prévue (RG-ENT-12), sans nouvelle donnée ni droit.
**Précision D-496 (16/12/2026)** : le bouton « Relancer » d'une ligne du Pilotage relance UN évaluateur sur toutes ses campagnes lancées dont la clôture est dépassée (une relance par campagne et par jour, résultat « déjà relancé » sinon) ; sans entretien en retard, le bouton n'est pas proposé (« Pas encore en retard »). Droit et contrôle serveur identiques (RH_ADMIN en vue RH).
**Rôles concernés** : RH_ADMIN (déclenche), MANAGER évaluateur (reçoit).
**Cas limites** :
- Évaluateur sans entretien en retard : pas de relance.
- Seconde relance le même jour : ignorée, signalée.
**Critères d'acceptation** :
- **Étant donné** le 01/04/2027, les entretiens non Signés de 1056 (évaluateur 1044) et de 1058 (évaluateur 1044), **quand** 1091 clique sur « Relancer les évaluateurs », **alors** 1044 reçoit **une** relance « 2 entretiens en retard ».
- **Étant donné** la relance déjà envoyée à 1044 le 01/04/2027, **quand** 1091 relance le même jour, **alors** 1044 n'en reçoit pas une seconde.
- **Étant donné** 1043, **quand** il appelle directement la relance en masse, **alors** il est refusé.
**Simplification assumée** : S-ENT-08.

### RG-ENT-25 — Page Talent : tableau des « non positionnés »
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.5 ; RG-ENT-02, 18, 19.
**Règle** : sous la grille, les personnes **sans les deux données** (dernier annuel Signé et potentiel) sont présentées en **tableau filtrable**, une ligne par personne, **lecture seule**. Population : actifs **évaluables** (hors freelances et stagiaires, RG-ENT-02) du périmètre de l'utilisateur. Accès **identique à la 9-box** : RH_ADMIN (vue RH) = toute l'entreprise ; MANAGER (vue manager) = **sa ligne (D-006), sans sa propre ligne** ; COLLABORATEUR = **jamais** (écran, données, appel direct). En vue « Collaborateur », le RH_ADMIN et le MANAGER n'y ont pas accès (RG-GTA-98).
- **Colonnes fixes** : Nom, **Donnée manquante** (« Entretien signé », « Potentiel » ou « Les deux »).
- **Colonnes proposées, masquables** (choix mémorisé pour la session) : Service, Évaluateur, Date du dernier entretien annuel Signé, Évaluation globale, Potentiel (**RH_ADMIN seulement**, valeur ; le MANAGER ne voit que « manquant »), Type de contrat.
- **Filtres** : service, donnée manquante, évaluateur.
- **Colonnes jamais proposées** : salaire, absences, santé, notes de compétences, commentaires.
Masquer une colonne est un confort ; c'est le **serveur** qui n'envoie pas les données interdites. Pour le RH_ADMIN, une ligne peut être cochée pour alimenter RG-ENT-23.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Toutes les personnes positionnées : message « Tout le monde est positionné ».
- Personne devenue inactive : retirée du tableau.
**Critères d'acceptation** :
- **Étant donné** le 20/04/2027, 1047 sans entretien annuel Signé, **quand** 1091 filtre sur VENTES, **alors** 1047 figure avec « Entretien signé » comme donnée manquante, **et** 1049 et 1051 (freelances) n'y figurent pas.
- **Étant donné** 1046 (MANAGER), **quand** il ouvre le tableau, **alors** il voit seulement 1042, 1045, 1047 s'ils sont non positionnés, **sans** valeur de potentiel et sans 1043.
- **Étant donné** 1042 (COLLABORATEUR), **quand** elle ouvre l'adresse du tableau ou appelle le service, **alors** elle reçoit un refus sans aucune donnée.
**Simplification assumée** : S-ENT-12.

### RG-ENT-26 — Aucune fuite vers le collaborateur concerné
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Source** : CDC §8.5 ; RG-ENT-19 ; D-042.
**Règle** : ni le **potentiel**, ni la **position 9-box**, ni son statut « non positionné », ni une **relance** ou une **action en masse** le concernant n'apparaissent dans une vue, une notification, un PDF ou une réponse du serveur destinés au collaborateur évalué, **y compris** la carte « À faire maintenant » et Jules. Les relances et les notifications d'annulation ne mentionnent que des **comptes** d'entretiens à l'évaluateur, jamais un potentiel.
**Rôles concernés** : tous.
**Cas limites** :
- RH_ADMIN dont on saisit le potentiel : il ne le voit pas (D-031).
**Critères d'acceptation** :
- **Étant donné** que 1091 a saisi le potentiel 3 de 1052 en lot, **quand** 1052 ouvre sa fiche, son accueil et son PDF, **alors** aucun potentiel ni case 9-box n'est visible **et** l'appel direct au service est refusé.
**Simplification assumée** : aucune.

---

## 4. Simplifications assumées (S-ENT)

| N° | Simplification | Pourquoi | Règle |
|---|---|---|---|
| S-ENT-01 | Les trois types de campagne existent mais **seul l'annuel** nourrit historique, objectifs et 9-box ; « mi-année » = formulaire annuel sans effet sur la performance ; « parcours professionnel » = formulaire allégé. **État des lieux des 8 ans, signalement des entretiens dus, entretien au retour d'une absence longue : non gérés** (C. trav., art. L6315-1, simplifié). | CDC §8.1 (bonus) ; périmètre minimal D-082 | 11, 16 |
| S-ENT-02 | **Freelances et stagiaires exclus** des campagnes ; alternants inclus. | Évaluer un prestataire est un indice de subordination (C. trav., art. L8221-6) ; D-008, D-021 | 02 |
| S-ENT-03 | Évaluateur = **calcul du valideur d'absence** (le manager direct, ou le suivant actif, ou le RH_ADMIN désigné), et non toujours `id_manager` comme l'écrit le CDC §8.1 ; un évaluateur **freelance est remplacé** par le RH_ADMIN désigné du service (écart à la version initiale « signalé, pas bloqué », ANO-C6) ; un alternant évaluateur est accepté (D-018). | 12 actifs ont un manager inactif | 04 |
| S-ENT-04 | Pas de compétences à noter si `competences_cles` est vide ; liste des compétences non modifiable dans l'entretien. | Source CDC | 06 |
| S-ENT-05 | **Aucune réouverture** d'un entretien Soumis ou Signé, aucune correction après signature. Une erreur découverte après la signature est consignée hors application. | « Non modifiable » (CDC §8.3) | 05, 10 |
| S-ENT-06 | Poids **entiers** ; 100 % exactement. | Lisibilité du contrôle | 08 |
| S-ENT-07 | Notification **dans l'interface seulement** (pas de courriel) ; pas de signature électronique qualifiée : la « signature » = deux validations horodatées dans l'application : « Vu et pris connaissance » de l'évalué (**commentaire facultatif**, sans valeur d'accord) puis « Finalisé » de l'évaluateur. | CDC §8.3 ; règlement eIDAS non traité | 09 |
| S-ENT-08 | « Complété » = Signé ; une campagne clôturée reste utilisable ; pas de relance par courriel. | Simplicité | 12 |
| S-ENT-09 | Recalcul de l'évaluateur uniquement à l'import ou à l'inactivation ; pas de délégation de l'évaluateur absent. | QA-13 (cohérence GTA) | 14 |
| S-ENT-10 | Comparaison des notes par **valeur ordinale** 1 à 5 (les 5 libellés), sans moyenne ni pondération. | CDC §8.5 | 17 |
| S-ENT-11 | Potentiel : **une valeur**, sans historique des modifications. | QC-09 | 18 |
| S-ENT-12 | 9-box : 5 niveaux ramenés à 3 colonnes (Q-04) ; personnes sans les deux données **non positionnées**. | CDC §8.5 | 19 |
| S-ENT-13 | Population **figée au lancement** ; aucun ajout automatique des arrivants. | Simplicité | 02, 20 |
| S-ENT-15 | Campagne lancée : seuls le **nom** et la **clôture** changent ; annulation **irréversible**, sans réouverture ; entretiens commencés conservés en lecture seule. | Population figée, non-réouverture (S-ENT-05, S-ENT-13) | 21, 22 |
| S-ENT-16 | Actions en masse : **potentiel en lot** (50 lignes max, sans statut intermédiaire) et **relance des évaluateurs** seulement ; pas de courriel ni d'export. | Peu de risque, aucune donnée nouvelle | 23, 24 |
| S-ENT-14 | **Conservation sans purge automatique pendant la durée du projet** (données fictives, C5) ; en production, une durée de conservation serait à fixer avec le RGPD. | Projet pédagogique, aucune donnée réelle | toutes |

---

## 5. Scénario de démonstration du CDC §8 (valeurs de référence)

Préalable (données préchargées) : entretiens annuels **2025 et 2026 Signés** pour 1048, 1052 et 1055, avec objectifs (certains en retard) et potentiel saisi (D-046 point 3), sinon la 9-box et l'historique sont vides ; plus une campagne de **mi-année en cours** (service LOG). **Aucun entretien 2027 n'est préchargé** : « Entretien annuel 2027 » est lancé en direct (étape 1). Le formulaire comporte **5 sections** (CDC §8.2 ; RG-ENT-06).

| # | Étape (CDC §8) | Valeurs attendues | Règles |
|---|---|---|---|
| 1 | **1091 (RH_ADMIN)** crée et lance « Entretien annuel 2027 », type annuel, début 04/01/2027, clôture 31/03/2027, population **VENTES** | 13 entretiens (1049 et 1051 exclus, Q-08 A) ; évaluateurs 1043, 1044, 1046, 1094 | 01 à 04 |
| 2 | **1046 (MANAGER)** remplit l'entretien de **1042** (formulaire en 5 sections) : 3 compétences notées, 3 objectifs ; il essaie 33 / 33 / 33 puis 40 / 30 / 30 | Refus « La somme des poids fait 99 % : elle doit faire 100 % » puis statut « Soumis » | 06 à 08 |
| 3 | **1042 (COLLABORATEUR)** reçoit la notification, coche « Vu et pris connaissance » (commentaire facultatif) ; 1046 clique « Finalisé » | Statut « Signé » ; modification refusée ; PDF disponible | 09, 10 |
| 4 | **1091** affiche la 9-box, filtre VENTES ; **1042** tente d'ouvrir la 9-box | 1091 voit la grille ; 1042 : refus | 18, 19 |

---

## 6. Questions ouvertes qui bloquent (5 au maximum)

Les autres questions du registre (QC-03, 05, 06, 07, 08, 09, 11) sont **traitées par la recommandation de rh-metier** dans les règles ci-dessus, marquées « hypothèse » : elles ne bloquent pas la rédaction du développement.

### Critique

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **Q-04** | **9-box** : comment passer des 5 niveaux d'évaluation aux 3 colonnes de performance ? | A. Insuffisant et À améliorer → faible ; Atteint → moyen ; Dépasse et Exceptionnel → fort. B. Insuffisant → faible ; À améliorer et Atteint → moyen ; Dépasse et Exceptionnel → fort | **A** : « Atteint » = la performance attendue, au centre ; lecture symétrique. Sans réponse, la 9-box (scénario étape 4) ne peut pas être codée. |
| **Q-08** | **Freelances** : inclus ou non dans les campagnes ? | A. Exclus comme évalués (donc 13 entretiens pour VENTES). B. Inclus (15) | **A** : évaluer un prestataire est un indice de subordination (C. trav., art. L8221-6, simplifié) ; cohérent avec D-008 et D-019. Change les chiffres de la démo. |

### Important

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QC-01** | Qui évalue quand le manager direct est inactif (12 actifs concernés dont 1001, 1003, 1005) ? | A. Même calcul que le valideur d'absences, figé à la génération. B. Choisi à la main par le RH_ADMIN | **A** : une seule règle à expliquer et à tester ; 1094 évalue alors ces 12 personnes en plus de ses 3 managers VENTES. |
| **QC-10** | Un MANAGER voit-il la 9-box de sa ligne ? | A. Oui, limitée à sa ligne, sans sa propre case. B. Non, RH_ADMIN seulement | **A** : le CDC parle de « confidentiel RH / management » ; D-042 (QS-02) suppose qu'un manager y a accès. Si B, la 9-box est une seule vue RH. |

### Secondaire

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QC-04** | Formulaire « mi-année » | A. Identique à l'annuel, sans effet sur historique ni 9-box. B. Allégé, sans note | **A** : aucun formulaire de plus à développer. |

---

## Lot 0 du 14/12/2026 (corrections C-01, C-02, C-03, C-05, C-11, C-14)

> **RG-ENT-27 est réservé** à « Entretien de parcours dû » (lot 1, `docs/produit/parcours-du-challenge.md`). Règles du lot 0 : RG-ENT-28 à 31, toutes **Validées** le 14/12/2026 (D-427). Périmètre : module C seulement.

### RG-ENT-28 — Mon entretien : seulement en vue Collaborateur
**Statut** : Validée
**Validation** : 14/12/2026 (D-427, Éloïse SCHMIT : Q2 « exacte pas en vue RH et manager »)
**Source** : RG-GTA-95 à 98 (la vue active plafonne les droits) ; RG-ENT-26 ; CDC §5.1.
**Règle** : un entretien dont la personne est **l'évaluée** ne se voit, ne s'ouvre et ne se remplit **qu'en vue Collaborateur**. En vue RH et en vue Manager : (1) l'onglet « Mes entretiens » n'existe pas ; (2) cet entretien est absent des listes « À réaliser » et « Mon équipe » ; (3) toute ouverture ou écriture, **même par appel direct**, est refusée par le serveur avec le message « Ton propre entretien se consulte en vue Collaborateur. Change de vue avec le sélecteur en haut à gauche. » ; (4) dans le **suivi de campagne** (RH), la ligne de la personne reste affichée **avec son statut seulement, sans lien**, pour que les comptages restent exacts (choix à confirmer). Un accès à l'onglet par URL (`?onglet=mes`) en vue de gestion est refusé de la même façon.
**Rôles concernés** : RH_ADMIN, MANAGER (en vue de gestion) ; COLLABORATEUR inchangé.
**Cas limites** :
- RH_ADMIN évaluateur d'un autre : il ouvre cet entretien normalement en vue RH, jamais le sien.
- Personne sans vue Collaborateur (une seule vue) : pas de sélecteur ; son entretien reste dans « Mes entretiens » (COLLABORATEUR seul).
- Entretien annulé ou « Non réalisé » : même règle.
**Critères d'acceptation** :
- **Étant donné** la campagne « tous » lancée et 1091 en vue RH, **quand** elle ouvre `/entretiens`, **alors** les onglets sont Campagnes · À réaliser · Talents, **et** son entretien n'est dans aucune liste.
- **Étant donné** 1091 en vue RH, **quand** elle appelle directement l'ouverture de son entretien, **alors** elle est refusée **et** le refus est tracé.
- **Étant donné** 1091 en vue Collaborateur, **quand** elle ouvre `/entretiens`, **alors** « Mes entretiens » s'affiche avec son entretien.
- **Étant donné** 1002 en vue Manager, **quand** il ouvre « Mon équipe », **alors** son propre entretien n'y figure pas.
**Simplification assumée** : aucune.

### RG-ENT-29 — Prochaine étape, frise des étapes, inactivité
**Statut** : Validée
**Validation** : 14/12/2026 (D-427, V2 seuil 7 jours, V3 « L'évaluateur / Le manager »)
**Source** : CDC §8.1 (suivi), §8.3 ; RG-ENT-05, 09, 12 ; RG-REC-116 (logique « depuis N jours »).
**Règle** : pour chaque entretien d'une liste du module (suivi de campagne, À réaliser, Mon équipe), le serveur calcule :
1. **Prochaine étape** d'après le statut : Brouillon → « Le manager doit commencer » ; En cours → « Le manager remplit » ; Soumis sans « Vu » → « Le collaborateur doit prendre connaissance » ; Soumis avec « Vu » → « Le manager doit finaliser » ; Signé → « Terminé ». Annulé et « Non réalisé — départ » : « — ». Quand l'évaluateur n'est pas MANAGER (RG-ENT-04) : « L'évaluateur » à la place de « Le manager ».
2. **Frise** Brouillon → En cours → Soumis → Vu → Signé, avec la **date de chaque passage** : création, premier enregistrement (journal `entretien_enregistre`), `soumis_le`, `vu_le`, `finalise_le`. Étape non atteinte : sans date.
3. **Sans action depuis N jours** : N = jours entre la dernière modification de l'entretien et la date du jour ; affiché si l'entretien n'est ni Signé, ni Annulé, ni « Non réalisé » et si N ≥ **7** (seuil proposé).
4. **Pastilles de statut** identiques dans tout le module : Brouillon gris, En cours orange, Soumis bleu, Signé vert ; Annulé et Non réalisé gris avec leur libellé ; « En retard » reste rouge. L'état est dit en mots, jamais par la couleur seule.
5. Le suivi de campagne montre des **compteurs en cartes cliquables** (Brouillon, En cours, Soumis, Signé, En retard) qui filtrent le tableau, plus les colonnes Service, Dernière action et Prochaine étape, filtrable (pour savoir **qui relancer**).
Aucun contenu d'entretien (notes, bilans, potentiel) dans ces données.
**Rôles concernés** : RH_ADMIN (suivi), MANAGER évaluateur (À réaliser, Mon équipe).
**Cas limites** :
- Entretien Soumis dont l'évalué a donné son accord ou son désaccord : « Vu » compte dans les deux cas.
- Évaluateur remplacé (RG-ENT-14) : la prochaine étape suit le nouvel évaluateur.
- Campagne annulée : prochaine étape « — », ligne en lecture seule.
**Critères d'acceptation** :
- **Étant donné** un entretien Soumis de 1056 non vu par la personne, **quand** le RH ouvre le suivi, **alors** la prochaine étape est « Le collaborateur doit prendre connaissance ».
- **Étant donné** un entretien En cours inchangé depuis 9 jours au 21/12/2026, **quand** le RH ouvre le suivi, **alors** « Sans action depuis 9 jours » est affiché.
- **Étant donné** le suivi d'une campagne, **quand** le RH clique sur la carte « En cours », **alors** le tableau ne montre que les entretiens En cours.
- **Étant donné** un entretien Signé, **quand** on le consulte, **alors** la prochaine étape est « Terminé » et aucun « sans action » n'apparaît.
**Simplification assumée** : seuil de 7 jours unique, non paramétrable.

### RG-ENT-30 — Recherche d'une personne dans les entretiens
**Statut** : Validée
**Validation** : 14/12/2026 (D-427, V4, Q1 option B)
**Source** : RG-FIL (même règle de recherche que la liste des collaborateurs) ; RG-ENT-12.
**Règle** : une **barre de recherche** s'affiche dans le suivi de campagne (RH) et reste dans « À réaliser » et « Mon équipe ». Elle cherche sur le **début de mot**, sans casse ni accents, dans : nom, prénom, matricule, service, évaluateur. Les **inactifs** sont inclus avec la mention « inactif ». Le filtrage porte sur les lignes déjà autorisées pour la personne qui cherche ; il n'élargit jamais le périmètre. Aucune recherche dans le contenu d'un entretien.
**Rôles concernés** : RH_ADMIN (suivi de campagne), MANAGER (sa ligne).
**Cas limites** : aucun résultat → « Aucun résultat. Essaie le début d'un nom, d'un prénom, d'un matricule ou d'un service. » ; moins de 2 lignes → pas de barre.
**Critères d'acceptation** :
- **Étant donné** le suivi d'une campagne VENTES, **quand** le RH tape « 1042 », **alors** seule la ligne de 1042 reste.
- **Étant donné** le suivi d'une campagne, **quand** le RH tape le début du nom d'un évaluateur, **alors** les entretiens qu'il évalue restent.
**Simplification assumée** : pas de recherche transversale à toutes les campagnes (Q1 option B).

### RG-ENT-31 — Page Talents : lisible dès l'ouverture
**Statut** : Validée
**Validation** : 14/12/2026 (D-427, V1 et V5)
**Source** : CDC §8.5 ; RG-ENT-23, 25, 26.
**Règle** : (1) la liste des **non positionnés** est **repliée** par défaut avec son compteur et se filtre par raison (« entretien annuel signé manquant », « potentiel manquant », « les deux ») ; (2) un **clic sur une case** de la grille affiche, sous la grille, les personnes de cette case avec un lien vers leur fiche (droits de la fiche inchangés) ; (3) la saisie du potentiel en lot (RG-ENT-23) se confirme par un bouton « Valider tout » ; (4) les droits de RG-ENT-26 sont inchangés : jamais d'accès du collaborateur, jamais sa propre case.
**Rôles concernés** : RH_ADMIN, MANAGER (sa ligne).
**Données de démonstration (fictives)** : un jeu complémentaire de **25 à 30 personnes** de **4 services hors VENTES** (dont la ligne de 1002) avec un entretien annuel 2026 **Signé** et un potentiel, réparti sur **les 9 cases (au moins 2 par case)**. Il ne crée **aucun** entretien dans VENTES : la campagne « Entretien annuel 2027 » de VENTES se lance en direct avec **13 entretiens**, comme au scénario du CDC §8.
**Cas limites** : une case vide reste cliquable (« Personne dans cette case ») ; un manager ne voit que sa ligne dans la case.
**Critères d'acceptation** :
- **Étant donné** le jeu de démonstration chargé, **quand** 1091 ouvre Talents, **alors** les 9 cases contiennent au moins 2 personnes **et** les non positionnés sont repliés.
- **Étant donné** le jeu chargé, **quand** 1002 ouvre Talents en vue Manager, **alors** toute sa ligne évaluable est positionnée (1004, 1009 et 1010 ; 1008 est inactif et 1011 est stagiaire, donc non évalués) **et** « Non positionnés » est vide.
- **Étant donné** le jeu chargé, **quand** 1091 lance « Entretien annuel 2027 » pour VENTES, **alors** 13 entretiens sont créés.
- **Étant donné** 1004 (collaborateur), **quand** il appelle Talents par URL, **alors** il est refusé.
**Simplification assumée** : aucune.

## Lot 1 du 14/12/2026 : entretien de parcours « dû »

### RG-ENT-27 — Entretien de parcours « dû »
**Statut** : Validée
**Validation** : 14/12/2026 (D-428, Éloïse SCHMIT : « lot 1 et règles OK », arbitrages A1 à A7 de `docs/produit/parcours-du-challenge.md`)
**Source** : CDC §8.1 (bonus) ; C. trav., art. L6315-1 (simplifié) ; QC-05 et S-ENT-01
**Règle** : une personne est « due » à `jour` si elle est active, ni freelance ni stagiaire (A5), qu'elle n'est pas dans une campagne « parcours » lancée dont son entretien est encore ouvert (A6), et que :
- **1re année (A3)** : aucun entretien de parcours signé ; alerte dès 9 mois d'ancienneté ; échéance = embauche + 12 mois ; « en retard » après l'échéance, tant que l'ancienneté ne dépasse pas 4 ans ;
- **ensuite (A4)** : dernier entretien de parcours **signé** vieux de plus de 4 ans (échéance = signature + 4 ans), ou aucun parcours signé et plus de 4 ans d'ancienneté (« jamais fait »).
La périodicité (4 ans) est un paramètre unique (`PERIODICITE_PARCOURS_ANS`), à confirmer sur Légifrance avant le jury (A2). Un entretien non signé ne compte pas comme fait. Le bilan des 8 ans reste hors périmètre (A7).
**Rôles concernés** : RH_ADMIN en vue RH seulement (A1) ; refus serveur tracé pour tout autre profil ou vue.
**Cas limites** :
- Embauche le 14/03/2026, jour 14/12/2026 : alerte (9 mois), échéance 14/03/2027, pas en retard.
- Embauche le 15/03/2026 : pas encore d'alerte (8 mois et 29 jours).
- Embauche le 14/12/2022 sans parcours : encore « 1re année, en retard » (4 ans pile) ; « jamais fait » dès le lendemain.
- Dernier parcours signé le 14/12/2022 : échéance le jour même, pas encore dû ; le 13/12/2022 : dû, en retard.
**Critères d'acceptation** :
- **Étant donné** une personne CDI embauchée le 02/01/2018 sans parcours signé, **quand** le RH ouvre l'onglet Campagnes le 14/12/2026, **alors** elle figure dans « Entretiens de parcours à prévoir » avec le motif « Aucun parcours depuis l'embauche (plus de 4 ans) ».
- **Étant donné** 1002 (manager) ou 1004 (collaborateur), **quand** ils appellent la liste, **alors** la réponse est un refus et la tentative est tracée.
**Simplification assumée** : périodicité de 4 ans du CDC, non vérifiée sur Légifrance (A2).
**Livré le 14/12/2026 / non livré** : bloc replié « Entretiens de parcours à prévoir (N) » dans l'onglet Campagnes. **Non livrés** : la ligne dans « À faire » de l'accueil RH (module accueil, hors périmètre par consigne d'Éloïse) et la population « Entretien dû » à la création de campagne (exige de modifier la fonction SQL de lancement ; à décider).

### RG-ENT-32 — Formulaire d'entretien : sommaire, niveaux et « ce qui manque » (C-12)
**Statut** : Validée
**Validation** : 14/12/2026 (D-429 : lot 1 validé par Éloïse SCHMIT ; aide à la saisie, aucune règle de soumission nouvelle)
**Source** : CDC §8 ; RG-ENT-08 (3 à 5 objectifs, poids = 100 %, toutes compétences notées, évaluation globale)
**Règle** : pour l'évaluateur qui peut éditer, le panneau affiche (1) un sommaire des sections avec « complète » ou « à compléter » pour les sections exigées par la soumission (compétences, objectifs, évaluation globale ; bilan et souhaits sans coche) ; (2) les notes de compétence libellées « 1 — Insuffisant » à « 5 — Exceptionnel » ; (3) avant « Soumettre », la liste de ce qui manque, chaque ligne menant à sa section. Le calcul est pur (`completude.ts`) et indicatif : le serveur refait les contrôles de RG-ENT-08. Campagne « parcours » : aucune exigence, aucune coche.
**Rôles concernés** : évaluateur en édition seulement ; la personne évaluée ne voit ni sommaire ni liste.
**Critères d'acceptation** :
- **Étant donné** un entretien annuel avec 3 objectifs de poids 40, 30 et 20, **quand** l'évaluateur ouvre le panneau, **alors** la liste affiche « La somme des poids fait 90 % : elle doit faire 100 % (section 3). » et la section Objectifs est « à compléter ».
**Simplification assumée** : aucune.

## E-01 — Formulaires par famille de postes (14/12/2026) — RG-ENT-33 à 38 **Validées** (D-430), RG-ENT-39 **Validée** (E-01b codée)

> RG-ENT-33 à 39, validées le 14/12/2026 (D-430) avec écart à RG-ENT-16 (mi-année) pour E-01c. Livraison en trois temps : E-01a (RG-ENT-33 à 38), E-01b (RG-ENT-39), E-01c (mi-année).

### RG-ENT-33 — Modèle de formulaire : socle CDC + bloc métier
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : CDC §8.2 ; demande d'Éloïse SCHMIT du 14/12/2026 (E-01)
**Règle** : un **modèle** a un nom, une **famille** (une des 9 familles de service du CSV : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT, ou « Générique »), un **type de campagne** (annuel, mi-année, parcours), un statut actif ou inactif, et un **bloc métier** : compétences métier (au plus 8), objectifs types (au plus 12 : intitulé, indicateur, mode de mesure) et questions complémentaires (au plus 5, hors socle). Le **socle** (sections 1 à 5 du CDC §8.2, contrôles de RG-ENT-08, statuts et signature) n'est **jamais** modifiable par un modèle. Un modèle ne contient aucune donnée personnelle.
**Rôles concernés** : RH_ADMIN en vue RH (création et modification) ; MANAGER (utilise) ; COLLABORATEUR (n'y accède pas).
**Cas limites** : nom en double dans la même famille et le même type : refusé ; modèle vide (aucun objectif type) : autorisé ; texte de plus de 200 caractères : refusé.
**Critères d'acceptation** :
- **Étant donné** le modèle « VENTES annuel » avec 3 objectifs types, **quand** 1091 l'ouvre, **alors** les 5 sections du socle sont affichées verrouillées et les 3 objectifs types modifiables.
**Simplification assumée** : aucune.

### RG-ENT-34 — Modèle utilisé : non modifiable, on duplique
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : E-01 (« un modèle utilisé par une campagne lancée n'est plus modifiable »)
**Règle** : un modèle rattaché à au moins une campagne **lancée** ne peut plus être modifié (contenu, famille, type) ; il peut être **dupliqué** (copie inactive nommée « Nom (copie) ») ou **désactivé**. Un modèle inactif n'est plus attribué automatiquement ; les campagnes déjà lancées gardent le leur.
**Rôles concernés** : RH_ADMIN en vue RH.
**Cas limites** : modifier un modèle pendant que la campagne est lancée par un autre onglet : le serveur relit l'état et refuse ; désactiver le seul modèle d'une famille : le Générique prend le relais.
**Critères d'acceptation** :
- **Étant donné** un modèle utilisé par la campagne « Entretien annuel 2027 » lancée, **quand** 1091 tente de renommer une compétence par appel direct, **alors** le serveur refuse et rien ne change.
**Simplification assumée** : aucune.

### RG-ENT-35 — Attribution du modèle à la campagne
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : E-01
**Règle** : à la création d'une campagne, chaque personne ciblée reçoit le **modèle actif de sa famille** (service de l'évalué) pour le type de la campagne ; à défaut, le modèle **Générique**. Avant lancement, la RH voit le résumé « N entretiens : N avec le modèle X » et peut changer le modèle d'une famille. Au lancement, chaque entretien reçoit une **copie figée** des compétences métier et des objectifs types ; modifier ou désactiver ensuite le modèle ne change aucun entretien existant.
**Rôles concernés** : RH_ADMIN en vue RH.
**Cas limites** : famille sans modèle actif et Générique inactif : le lancement est refusé avec le nom de la famille ; personne dont le service change après le lancement : garde le modèle copié.
**Critères d'acceptation** :
- **Étant donné** la campagne « Entretien annuel 2027 » pour le service VENTES (13 personnes), **quand** 1091 l'ouvre avant lancement, **alors** le résumé affiche « 13 entretiens : 13 avec le modèle VENTES annuel ».
**Simplification assumée** : aucune.

### RG-ENT-36 — Compétences métier dans la section 2
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : E-01, CDC §8.2 (section 2)
**Règle** : la section 2 d'un entretien annuel liste les compétences de `competences_cles` du CSV **puis** les compétences métier copiées du modèle (sans doublon, ordre conservé). Chacune est notée de 1 à 5 avec son libellé de niveau (RG-ENT-07). **Affichage (D-438)** : deux groupes, « Compétences du poste » (celles du modèle de la famille) puis « Compétences de la personne » (celles du CSV qui ne sont pas dans le modèle) ; aucune case « acquise » en plus, la note dit le niveau acquis. Toutes doivent être notées pour soumettre (RG-ENT-08 inchangée).
**Rôles concernés** : évaluateur (note), évalué (lecture après soumission).
**Cas limites** : compétence du CSV identique à une compétence du modèle : une seule ligne ; aucune compétence : section vide, comme aujourd'hui.
**Critères d'acceptation** :
- **Étant donné** 1004 avec 2 compétences au CSV et un modèle de 3 compétences métier dont 1 déjà au CSV, **quand** l'entretien est lancé, **alors** la section 2 compte 4 lignes.
**Simplification assumée** : aucune.

### RG-ENT-37 — Objectifs types et « Objectif libre »
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : E-01
**Règle** : en section 3, l'évaluateur peut **choisir dans les objectifs types** de son entretien (cochables) : chacun remplit une ligne (intitulé, indicateur) ; il ajuste librement ; l'**objectif libre** reste possible. Les contrôles de RG-ENT-08 (3 à 5 objectifs, indicateur et échéance présents, poids > 0, somme 100 %) s'appliquent à l'identique à toutes les lignes, quelle qu'en soit l'origine.
**Rôles concernés** : évaluateur.
**Cas limites** : objectif type coché deux fois : une seule ligne ; plus de 5 lignes : refusé comme aujourd'hui.
**Critères d'acceptation** :
- **Étant donné** un objectif type « Taux de transformation » coché, **quand** l'évaluateur saisit poids 100 sur un seul objectif et soumet, **alors** la soumission est refusée (3 à 5 objectifs).
**Simplification assumée** : le mode de mesure et la cible (chiffré, par étapes) relèvent de E-02, pas de ce lot.

### RG-ENT-38 — Droits et journalisation des modèles
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, Éloïse SCHMIT : « oui aux 4, lance E-01a »)
**Source** : E-01 ; CLAUDE.md §3
**Règle** : seuls RH_ADMIN en **vue RH** créent, modifient, dupliquent, désactivent un modèle et le voient en entier. Le manager voit uniquement, dans son entretien, les compétences et objectifs types **copiés** ; il n'a ni onglet ni lecture directe des modèles. Le collaborateur n'y a aucun accès. Toute création, modification, duplication, désactivation et tout refus sont journalisés (qui, quand, quoi). Contrôle côté serveur, y compris appel direct.
**Rôles concernés** : voir règle.
**Cas limites** : RH en vue Manager : même refus que le manager.
**Critères d'acceptation** :
- **Étant donné** 1002 (manager), **quand** il appelle directement la liste des modèles, **alors** la réponse est un refus identique à un modèle inexistant, et le refus est tracé.
**Simplification assumée** : aucune.

### RG-ENT-39 — Souhaits d'évolution structurés (E-01b)
**Statut** : Validée
**Validation** : 14/12/2026 (D-430, question 3 : oui) ; codée le 14/12/2026 (E-01b, migration 20261214000080). Réserves de la relecture rh-metier : voir la fin du fichier
**Source** : E-01 (section 4)
**Règle** : la section 4 propose des **choix** : type de souhait (rester et monter en compétences, évoluer dans mon métier, changer de métier, mobilité géographique, prendre des responsabilités managériales, me former sur un sujet), horizon (moins d'1 an, 1 à 2 ans, 3 ans et plus), poste ou famille visés (liste des postes de l'entreprise), compétences à développer, et un commentaire libre. Remplissage facultatif, par la personne évaluée seulement. Les trois champs libres existants restent **lisibles** sur les entretiens existants (aucune suppression de données).
**Rôles concernés** : COLLABORATEUR (saisie), évaluateur et RH (lecture, comme aujourd'hui).
**Cas limites** : choix hors liste (appel direct) : refusé ; tous les champs vides : autorisé.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il choisit « Évoluer dans mon métier », « 1 à 2 ans » et enregistre, **alors** son évaluateur lit ces choix après soumission.
**Simplification assumée** : liste de postes issue des postes du CSV, sans référentiel métier.

## Relecture rh-metier des modèles de départ et de RG-ENT-39 (14/12/2026)

> Relecture des 10 modèles de `20261214000070_entretiens_modeles.sql` et de RG-ENT-39. Aucune règle validée n'est modifiée. Les corrections ci-dessous sont des **propositions** à valider. Aucune vérification juridique en ligne n'a été faite pour cette relecture : les articles cités sont ceux déjà retenus par l'équipe (L6315-1 pour le parcours, L4121-1 pour la sécurité) et restent à confirmer sur Légifrance avant le jury.

### Contrôles appliqués à chaque indicateur
Mesurable (un nombre ou un taux avec son calcul), sans donnée personnelle, sans critère discriminatoire (âge, santé, sexe, origine, situation familiale, etc.), non contradictoire avec une obligation de l'employeur, maîtrisé par la personne évaluée.

### Résultat par famille
| Famille | Verdict | Remarque |
|---|---|---|
| IT, COMPTA, VENTES, MKT, JUR, ACHAT | **Conforme** | Indicateurs chiffrés, calcul écrit dans la colonne « indicateur », aucune donnée personnelle |
| RH | **Conforme avec réserve** | « Taux de période d'essai validée » dépend aussi des choix des managers : à utiliser comme indicateur de suivi, pas comme sanction individuelle |
| DIR | **Conforme avec réserve** | « Rétention des talents clés » : l'indicateur est un taux agrégé ; ne jamais lister les personnes « clés » dans le formulaire |
| Générique | **Conforme** | Indicateurs peu chiffrés (retours, participation) : acceptés pour un modèle de repli, à remplacer par un modèle de famille dès que possible |
| **LOG** | **À corriger** | voir ci-dessous |

### Correction proposée pour LOG (à décider)
« **Accidents du travail : nombre d'accidents déclarés** » comme objectif **individuel** est déconseillé : (1) il décourage la déclaration d'un accident, alors que l'employeur doit protéger la santé et la sécurité des salariés (C. trav., art. L4121-1) ; (2) un accident touche à la santé de personnes précises, donnée sensible. **Proposition** : remplacer par un indicateur **positif et maîtrisable** : « **Situations dangereuses remontées et traitées** » (remontées traitées dans le délai / remontées reçues), ou « **Respect des consignes de sécurité** » (audits conformes / audits réalisés). Le suivi du nombre d'accidents reste un indicateur de service, hors entretien individuel.

### Compétences métier
Aucune compétence ne vise une caractéristique personnelle (créativité, esprit d'équipe, autonomie : comportements professionnels observables). Elles se notent de 1 à 5 avec les libellés de niveau (RG-ENT-07). Acceptées en l'état.

### RG-ENT-39 (souhaits structurés) : réserves
- Un souhait **n'engage ni l'employeur ni la personne** : à écrire sous le champ (libellé proposé : « Ce souhait n'est pas une promesse : il sert à préparer la discussion. »).
- Les souhaits ne servent à **aucune décision automatique**. Leur réutilisation pour E-03 (boîte à outils) puis E-04 (plan de succession) est une **finalité nouvelle** : elle devra être décidée à part et annoncée à la personne (rgpd-securite).
- Le champ « Compétences à développer » et le commentaire sont du texte libre : rappel « n'écris rien sur ta santé, ta famille ou tes opinions » à ajouter (comme pour le bilan).
- « Mobilité géographique » est un souhait du salarié : à ne jamais lire comme une disponibilité à une mutation.

### Questions à trancher par l'équipe
1. **LOG** (tranché le 14/12/2026 : option A, D-432) : remplacer « Accidents du travail » (A) par « Situations dangereuses remontées et traitées » (recommandé), (B) par « Respect des consignes de sécurité », ou (C) garder en indicateur de service seulement (retiré du modèle) ?
2. **Souhaits** (tranché le 14/12/2026 : oui, D-432) : OK pour ajouter les deux phrases de rappel sous le formulaire (« pas une promesse » et « rien sur la santé, la famille ou les opinions ») ?

### À transmettre
- **rgpd-securite** : finalité nouvelle de E-03 et E-04 sur les souhaits ; indicateur « accidents du travail » (donnée de santé indirecte).
- **ux-ui** : les deux phrases de rappel sous la section Souhaits.
- **qa-e2e** : après correction LOG, le modèle LOG affiche le nouvel objectif type.

## E-02 / E-08 — Objectifs mesurables et kit de préparation (14/12/2026) — RG-ENT-40, 41 et 43 **Validées** (D-453, E-02a codé) ; RG-ENT-42 et 44 **Proposées** (E-02b et E-08)

> Challenge produit : `docs/produit/module-c-e02-e08-objectifs-preparation.md` (40/50, Go). Une règle passe « Validée » seulement après l'accord explicite de l'équipe (CLAUDE.md §7).

### RG-ENT-40 — Mode de mesure d'un objectif et calcul du %
**Statut** : Validée
**Validation** : 14/12/2026 (D-453)
**Source** : CDC §8.2 (objectifs mesurables), §8.4 ; prompt du 14/12/2026 (E-02) ; RG-ENT-15.
**Règle** : chaque objectif a un **mode de mesure** choisi **à la création**, avant la signature de l'entretien, et figé ensuite avec l'intitulé, le poids et la cible (RG-ENT-10, 15).
- **Chiffré** : une **cible** (nombre strictement supérieur à 0) et une **unité** (€, %, nombre, jours). % = réalisé ÷ cible × 100, arrondi à l'entier le plus proche. **Pas de plafond** : 120 % reste 120 %. Un réalisé négatif est refusé ; un réalisé de 0 donne 0 %.
- **Par étapes** : 3 à 5 étapes nommées, à cocher. % = étapes faites ÷ étapes prévues × 100, arrondi à l'entier le plus proche.
- **Qualitatif** : l'évaluateur choisit 0, 25, 50, 75 ou 100 % et écrit un **commentaire obligatoire**.
Les objectifs déjà signés avant cette règle sont en mode **Qualitatif** à 0 % (aucune valeur inventée).
**Rôles concernés** : MANAGER (évaluateur : choix du mode à la création), COLLABORATEUR (lecture), RH_ADMIN (lecture).
**Cas limites** :
- Cible 0 ou négative, ou unité absente : objectif refusé.
- Étape sans intitulé, 2 ou 6 étapes : refusé.
- Réalisé supérieur à la cible : % > 100, mention « Objectif dépassé ».
- Qualitatif sans commentaire : refusé.
**Critères d'acceptation** :
- **Étant donné** un objectif chiffré de cible 100 000 €, **quand** le réalisé validé est 80 000 €, **alors** l'avancement affiché est 80 %.
- **Étant donné** la même cible, **quand** le réalisé validé est 120 000 €, **alors** l'avancement est 120 % et la mention « Objectif dépassé » apparaît.
- **Étant donné** un objectif de 4 étapes dont 3 cochées et validées, **alors** l'avancement est 75 %.
- **Étant donné** une cible de 0, **quand** l'évaluateur enregistre l'objectif, **alors** il est refusé avec un message qui dit quoi corriger.
**Simplification assumée** : aucune.

### RG-ENT-41 — Mise à jour par l'évalué et validation par l'évaluateur
**Statut** : Validée
**Validation** : 14/12/2026 (D-453)
**Source** : prompt du 14/12/2026 (E-02) ; RG-ENT-15.
**Règle** : l'**évalué** saisit une mise à jour (réalisé, étapes cochées, commentaire) sur ses objectifs de l'entretien annuel Signé le plus récent. Tant que l'**évaluateur** ne l'a pas validée, le % **validé** reste l'ancien ; la valeur proposée s'affiche « En attente de validation par ton manager ». Le **refus** d'une mise à jour exige un motif et conserve l'ancien %. L'évaluateur peut aussi saisir directement une mise à jour : elle est validée d'office. Les autres managers de la ligne **voient** sans valider. **100 % ne passe pas le statut à « Atteint »** : l'évaluateur confirme le statut final (RG-ENT-15). Chaque mise à jour, validation ou refus est historisé (date, auteur, ancienne et nouvelle valeur, motif). Une nouvelle mise à jour remplace la proposition en attente.
**Rôles concernés** : COLLABORATEUR (propose), MANAGER évaluateur (valide ou refuse), RH_ADMIN (lecture).
**Cas limites** :
- Évaluateur remplacé (RG-ENT-14) : le nouvel évaluateur valide les mises à jour en attente.
- Personne sortie ou entretien clos par un nouvel annuel Signé : plus de mise à jour (dernier % figé).
- Évalué qui valide sa propre mise à jour : refusé côté serveur.
**Critères d'acceptation** :
- **Étant donné** 1042 avec un objectif chiffré (validé à 40 %), **quand** il propose un réalisé de 60 %, **alors** l'écran affiche 40 % et « en attente de validation » ; **quand** son évaluateur valide, **alors** l'écran affiche 60 % et l'historique garde auteur et date.
- **Étant donné** une mise à jour en attente, **quand** 1042 appelle directement le service pour la valider lui-même, **alors** c'est refusé.
- **Étant donné** un objectif à 100 % validé, **alors** son statut reste inchangé tant que l'évaluateur ne le confirme pas.
**Simplification assumée** : aucune.

### RG-ENT-42 — Vues d'équipe et alertes sur les objectifs
**Statut** : Validée
**Validation** : 14/12/2026 (D-446, E-02b codé ; accord pour avancer en autonomie)
**Source** : prompt du 14/12/2026 (E-02) ; RG-ENT-15, 12.
**Règle** : le manager voit, pour **sa ligne hiérarchique** (D-006), les objectifs par statut et l'**avancement moyen pondéré** = Σ (% validé × poids) ÷ Σ poids (arrondi à l'entier ; objectifs sans poids exclus). Un objectif est **en retard** si l'échéance est dans les 30 jours ou dépassée et que le % validé est inférieur à 50 % (seuils fixes). Les objectifs en retard sont affichés en tête. L'accueil du manager affiche « N mises à jour d'objectifs à valider » pour ses évalués. La fiche collaborateur (RH, manager de la ligne) affiche le % à côté de chaque objectif.
**Rôles concernés** : MANAGER (sa ligne), RH_ADMIN (toute l'entreprise, en vue RH).
**Cas limites** :
- Équipe sans objectif : message « Aucun objectif fixé » et pas de graphique.
- Poids tous nuls : avancement moyen non calculé (« — »).
- Échéance dépassée avec objectif à 100 % validé : pas de retard.
**Critères d'acceptation** :
- **Étant donné** deux objectifs de poids 60 et 40, à 50 % et 100 %, **alors** l'avancement moyen pondéré est 70 %.
- **Étant donné** un objectif à 30 % avec échéance le 15/01/2027, **le** 20/12/2026, **alors** il est « en retard ».
- **Étant donné** 1046 hors de la ligne de 1094, **quand** 1094 appelle directement le service pour ses objectifs, **alors** c'est refusé.
**Simplification assumée** : seuils de retard fixes, non paramétrables.

### RG-ENT-43 — Signal de dépassement
**Statut** : Validée
**Validation** : 14/12/2026 (D-453)
**Source** : prompt du 14/12/2026 (E-02) ; CDC §2.1 (modules E hors périmètre).
**Règle** : un objectif **Chiffré** validé au-dessus de 100 % affiche « Objectif dépassé » à tous ses lecteurs, et, **au manager évaluateur et à la RH seulement**, le repère « Objectif dépassé : à reconnaître lors de la revue RH ». Aucun montant, aucune prime, aucune augmentation n'est calculé ni proposé. Le collaborateur ne voit pas le repère.
**Cas limites** : objectif par étapes ou qualitatif : pas de dépassement possible (max 100 %).
**Critères d'acceptation** :
- **Étant donné** un objectif à 120 % validé, **quand** le collaborateur concerné ouvre sa carte, **alors** il voit « Objectif dépassé » et **pas** le repère de revue RH ; **quand** son manager l'ouvre, **alors** il voit les deux.
**Simplification assumée** : S-ENT-02 (pas de lien avec la paie).

### RG-ENT-44 — Kit de préparation de l'entretien (E-08)
**Statut** : Validée
**Validation** : 14/12/2026 (D-449 ; kit en lecture codé, récapitulatif PDF équipe non codé)
**Source** : prompt du 14/12/2026 (E-08) ; RG-ENT-13, 17, 18, 19.
**Règle** : 
- **Collaborateur** : encart « Prépare ton entretien » sur l'entretien en cours : ses objectifs de l'entretien annuel Signé précédent avec leur %, son dernier entretien Signé (évaluation globale, souhaits exprimés) et **4 questions** fixes : (1) Qu'est-ce qui a le mieux fonctionné cette année ? (2) Quelles difficultés as-tu rencontrées, et qu'est-ce qui t'aurait aidé ? (3) Quelles compétences as-tu développées, lesquelles veux-tu travailler ? (4) Que souhaites-tu pour la suite de ton parcours ?
- **Manager** (évaluateur ou ligne, RG-ENT-13) : fiche repliable en tête du panneau : objectifs et %, dernier entretien Signé, souhaits exprimés, compétences du poste. **Jamais** le potentiel, la 9-box ni l'évaluation des autres.
- **Récapitulatif PDF « Préparer mes entretiens »** (manager, onglet « À réaliser ») : une page par personne, mêmes contenus que la fiche, mention « Document fictif ».
Aucune donnée n'est écrite : le kit est une lecture.
**Rôles concernés** : COLLABORATEUR (le sien), MANAGER (sa ligne), RH_ADMIN (lecture en vue RH).
**Cas limites** : première année (aucun entretien Signé) : message « Pas encore d'entretien précédent » et seules les questions s'affichent ; personne sans objectif : « Aucun objectif fixé ».
**Critères d'acceptation** :
- **Étant donné** 1042 sans entretien précédent, **quand** il ouvre son encart, **alors** il voit les 4 questions et « Pas encore d'entretien précédent ».
- **Étant donné** un évalué avec un potentiel saisi, **quand** son manager ouvre la fiche, **alors** le potentiel n'apparaît pas.
- **Étant donné** 1046 sans lien avec 1042, **quand** il demande la fiche de 1042, **alors** c'est refusé côté serveur.
**Simplification assumée** : questions fixes, non paramétrables ; PDF sans mise en page personnalisable.

### RG-ENT-45 — Objectif chiffré « à réduire »
**Statut** : Validée
**Validation** : 14/12/2026 (D-440, accord d'Éloïse SCHMIT : « oui vas-y pour le 1 et le 2 »)
**Source** : prompt du 14/12/2026 ; RG-ENT-40.
**Règle** : un objectif **Chiffré** a un **sens** : « à atteindre ou dépasser » (défaut, RG-ENT-40 inchangée) ou « à réduire » (absentéisme, délai, taux d'erreurs). Un objectif à réduire porte un **point de départ** strictement supérieur à la **cible** (cible > 0). % d'avancement = (départ − réalisé) ÷ (départ − cible) × 100, arrondi à l'entier, **borné à 0 en bas**, **sans plafond en haut** (réalisé sous la cible = « Objectif dépassé », RG-ENT-43). Sens, départ et cible sont figés comme le mode (RG-ENT-40).
**Rôles concernés** : MANAGER évaluateur (règle la mesure) ; COLLABORATEUR (propose la valeur actuelle) ; RH_ADMIN (lecture).
**Cas limites** : départ ≤ cible ou départ absent : refusé (code ENT_MESURE_DEPART) ; réalisé au-dessus du départ : 0 % (jamais négatif) ; cible 0 non permise (utiliser 1).
**Critères d'acceptation** :
- **Étant donné** un objectif d'absentéisme de 6 % (départ) à 4 % (cible), **quand** la valeur validée est 5 %, **alors** l'avancement est 50 % ; à 4 % : 100 % ; à 3 % : 150 % « Objectif dépassé » ; à 7 % : 0 %.
- **Étant donné** un objectif à réduire avec départ 4 et cible 4, **quand** le manager enregistre, **alors** c'est refusé avec un message qui demande un départ supérieur à la cible.
**Simplification assumée** : pas de cible à 0 pour un objectif à réduire.

### RG-ENT-46 — Objectifs types préremplis par le modèle
**Statut** : Validée
**Validation** : 14/12/2026 (D-440)
**Source** : prompt du 14/12/2026 ; RG-ENT-35, 37.
**Règle** : un objectif type d'un modèle peut proposer une **mesure** : mode Chiffré, unité (€, %, nombre, jours) et sens. Quand le manager ajoute cet objectif type, ces trois réglages sont préremplis ; **la cible et le point de départ restent saisis par le manager** (ils dépendent de la personne). Le RH règle la mesure proposée dans l'éditeur du modèle tant qu'il n'est pas utilisé (RG-ENT-34). Modèles de départ : Ventes « Chiffre d'affaires réalisé » en € ; Comptabilité « Délai de clôture mensuelle » en jours à réduire ; etc. Un objectif type sans mesure proposée reste Qualitatif.
**Rôles concernés** : RH_ADMIN (règle), MANAGER évaluateur (utilise).
**Cas limites** : modèle déjà utilisé : mesure non modifiable ; copie d'un modèle : la mesure est copiée.
**Critères d'acceptation** :
- **Étant donné** un évalué des Ventes, **quand** 1046 choisit « Chiffre d'affaires réalisé », **alors** mode Chiffré et unité € sont préremplis, la cible est vide.
**Simplification assumée** : seul le mode Chiffré est proposable (pas d'étapes préremplies).

### RG-ENT-47 — Ajouter une compétence à l'entretien
**Statut** : Validée
**Validation** : 14/12/2026 (D-441, demande d'Éloïse SCHMIT : « et je peux pas rajouter des compétences en plus ? »)
**Source** : prompt du 14/12/2026 ; RG-ENT-36 ; CDC §8.
**Règle** : l'**évaluateur désigné** peut ajouter une compétence (1 à 100 caractères) à l'entretien tant qu'il est **Brouillon ou En cours**. 20 compétences au plus, sans doublon (casse ignorée). La compétence ajoutée est rangée parmi les compétences « de la personne » et se note comme les autres (1 à 5, commentaire facultatif). Elle est tracée au journal. Elle ne modifie pas le modèle de formulaire.
**Rôles concernés** : MANAGER évaluateur (ajoute) ; COLLABORATEUR et RH_ADMIN (lecture).
**Cas limites** : entretien Soumis, Signé ou annulé : refusé ; 21e compétence : refusée ; la personne évaluée ne peut pas en ajouter.
**Critères d'acceptation** :
- **Étant donné** 1046 évaluateur de 1042 en Brouillon, **quand** il ajoute « Gestion de la relation client », **alors** elle apparaît non notée à la fin de la liste.
- **Étant donné** 1042 ou 1004, **quand** ils appellent l'ajout, **alors** c'est refusé côté serveur.
**Simplification assumée** : pas de suppression d'une compétence ajoutée (elle peut rester non notée tant que la note n'est pas exigée).

### RG-ENT-48 — Souhaits d'évolution : champs proposés selon le choix
**Statut** : Validée
**Validation** : 14/12/2026 (D-442, demande d'Éloïse SCHMIT : « débloquer certaines options selon ce qu'on choisit »)
**Source** : prompt du 14/12/2026 ; RG-ENT-39.
**Règle** : dans les souhaits, « Horizon » n'apparaît qu'une fois un souhait choisi ; « Poste visé » seulement pour « Évoluer dans mon métier », « Changer de métier » et « Prendre des responsabilités managériales » ; « Compétences à développer » pour tous les souhaits sauf « Mobilité géographique » ; le commentaire libre reste toujours disponible. Un champ masqué n'est pas enregistré (il est vidé). Aucune obligation de remplir un champ.
**Rôles concernés** : COLLABORATEUR (saisie) ; MANAGER et RH_ADMIN (lecture, inchangée).
**Cas limites** : retour à « Je ne m'exprime pas » : horizon, poste et compétences sont vidés à l'enregistrement.
**Critères d'acceptation** :
- **Étant donné** « Mobilité géographique » choisi, **quand** la personne enregistre, **alors** seuls le type, l'horizon et le commentaire sont conservés.
**Simplification assumée** : le filtrage des postes selon les compétences est une question ouverte (non traité).

### RG-ENT-49 — Leviers de développement proposés selon le souhait
**Statut** : Validée
**Validation** : 14/12/2026 (D-443, Éloïse SCHMIT : « il y a plein d'autres outils qu'une formation simple pour monter en compétences… transfert de compétences »)
**Source** : GEPP (entreprise apprenante) ; RG-ENT-39, RG-ENT-48.
**Règle** : sous le souhait choisi, l'entretien affiche 3 à 4 **pistes** à discuter (tutorat, transfert de compétences, mission transverse, immersion, mobilité temporaire, mentorat, VAE ou bilan de compétences, formation…). La liste est fixe par type de souhait ; la formation n'est qu'un levier parmi d'autres. Une piste n'est pas un engagement et n'est pas enregistrée.
**Rôles concernés** : COLLABORATEUR (voit en saisie), MANAGER (voit en lecture).
**Critères d'acceptation** :
- **Étant donné** 1004 qui choisit « Changer de métier », **quand** la section 4 s'affiche, **alors** la piste « Immersion de quelques jours dans l'équipe visée » est proposée.
**Simplification assumée** : pas de catalogue de formations (module A hors périmètre, D-001).

---

## Plan de succession (D-443, lot 3) — **statut Proposée, à relire par l'équipe**

> Origine : Éloïse SCHMIT, 14/12/2026 : « un plan de succession… par rapport aux compétences du candidat… on ne va pas proposer un poste à un gars qui n'a rien en commun… est-ce que tu serais intéressé ou non par tel poste ? Si oui, on te met dans le plan de succession ». Le calcul pur est codé et testé (`src/lib/entretiens/succession.ts`) ; **aucun écran ni donnée n'est créé avant validation** (nouvel écran et nouvelle règle = déclencheurs, CLAUDE.md §7).

### RG-ENT-50 — Poste clé et compétences du poste
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Règle** : la RH désigne des **postes clés** (intitulés existants dans l'entreprise). Les compétences d'un poste = union des `competences_cles` de ses titulaires actuels et des compétences de ses offres (sans casse ni accents).
**Cas limites** : poste à un seul titulaire dont la fiche n'a pas de compétence → poste sans vivier (message explicite) ; titulaire parti ou en fin de contrat → poste signalé « à pourvoir bientôt ».
**Critère** : **Étant donné** un poste dont deux titulaires ont « Paie » et « Excel, Droit social », **quand** on calcule ses compétences, **alors** on obtient Paie, Excel, Droit social.

### RG-ENT-51 — Vivier interne
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Règle** : le vivier d'un poste clé = collaborateurs actifs (hors freelances et stagiaires) qui ont **au moins 1 compétence en commun** avec le poste, hors titulaires et hors personnes ayant répondu « pas intéressé ». Niveau « prêt » si ≥ 60 % des compétences du poste sont couvertes, sinon « à développer » (avec la liste des compétences manquantes, qui alimente les leviers de RG-ENT-49). Tri : intéressés d'abord, puis taux de couverture.
**Critère** : **Étant donné** un poste (Paie, Excel, Droit social) et 3 personnes dont l'une n'a aucune des trois, **quand** on calcule le vivier, **alors** cette personne n'y figure pas.

### RG-ENT-52 — Souhait exprimé (remplace la version « opt-in visible » du 14/12 au soir)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Règle** : conformément au prompt initial (E-04), **personne ne doit savoir qu'il est cité comme successeur, ou qu'il ne l'est pas**. Le collaborateur n'est donc jamais interrogé sur un poste clé précis et ne voit aucune trace du plan. Les signaux utilisés sont ceux qu'il a déjà exprimés dans ses souhaits (RG-ENT-39) : poste ou famille visés, compétences à développer. Un souhait « pas de mobilité » ou l'absence de souhait n'exclut pas la personne, mais est affiché à la RH.

### RG-ENT-53 — Classement par la RH
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Règle** : les successeurs proposés par les règles (RG-ENT-51 complétée : souhait vers le poste ou sa famille, potentiel moyen ou fort, compétences communes en %) sont **retenus ou écartés par la RH**, qui les classe « prêt maintenant », « prêt dans 1 à 2 ans », « prêt dans 3 ans et plus ». Aucune décision automatique ; chaque proposition affiche son « pourquoi ». Un poste clé sans successeur retenu est en risque.

### RG-ENT-54 — Où et qui voit
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration)
**Règle** : nouvel onglet **« Succession »** à côté de Talents, réservé au **RH_ADMIN** (prompt initial E-04). Ni le collaborateur, ni son manager direct, ni le manager en vue Manager ne voient la page, ses données ou la mention « successeur identifié » (refus serveur sur toute URL). **Question restante** : le N+2 peut-il voir les successeurs de son périmètre ? Recommandation rgpd-securite et rh-metier : **non** (minimisation, finalité de gestion RH, risque de fuite), la RH partage au besoin en réunion de revue des talents.
**Droits** : RH_ADMIN uniquement (vue RH). Cas de contournement à tester : manager en vue Manager sur l'URL, collaborateur en appel direct du service, RH en vue Collaborateur.


---

## E-03 — Boîte à outils : pistes selon les souhaits (D-445) — RG-ENT-55 à 57

> Origine : prompt initial E-03 et Éloïse SCHMIT, 14/12/2026 au soir : « un matching selon ce qu'il a demandé… partir à l'étranger… on pourrait lui proposer des pistes ». Statut **Validée** pour le principe (accord donné pour avancer en autonomie) ; le contenu du catalogue est à relire demain.

### RG-ENT-55 — Pistes proposées par règles explicites
**Statut** : Validée (D-445)
**Règle** : sous les souhaits, 2 à 4 pistes d'un catalogue en dur (CPF, VAE, bilan de compétences, CEP, Pro-A, projet de transition, tutorat, formation interne, mission, immersion, mobilité interne, mobilité à l'étranger, langues). Chaque piste affiche « Pourquoi cette piste ? » (type de souhait, horizon, mots du souhait). Aucune IA générative ; aucune note ni décision automatique ; aucune piste sans souhait choisi.
**Cas limites** : « mobilité géographique » avec « étranger » dans le commentaire → « Mobilité à l'étranger » et « Formation en langues » en tête ; « changer de métier » à 1-2 ans → bilan de compétences ; à 3 ans et plus → projet de transition.
**Critère** : **Étant donné** 1004 qui choisit « Mobilité géographique » et écrit « partir à l'étranger », **quand** la section 4 s'affiche, **alors** « Mobilité à l'étranger » est proposée avec « Tu parles de l'étranger ou de l'international dans ton souhait ».
**Simplification assumée** : pas de plan de formation ni de budget (module A hors périmètre, écart S-ENT) ; liens d'information officiels à revérifier avant le rendu.

### RG-ENT-56 — Retenir une piste
**Statut** : Validée (D-445)
**Règle** : la personne évaluée **et** son évaluateur peuvent retenir ou retirer une piste, tant que « Vu et pris connaissance » n'est pas fait (8 pistes au plus). Le choix est enregistré dans l'entretien et figure dans le PDF signé. La personne évaluée tient le suivi : À lancer, En cours, Fait.
**Droits** : un tiers est refusé ; la RH lit en lecture seule ; la 9-box et le potentiel n'interviennent jamais.

### RG-ENT-57 — Catalogue modifiable par la RH
**Statut** : Abandonnée
**Validation** : abandonnée le 28/12/2026 (D-673, Éloïse SCHMIT) : le suivi de formation et le catalogue de dispositifs relèvent du module A (hors périmètre) ; les pistes de RG-ENT-55 et 56 restent sous la section 4.
**Règle proposée** : onglet « Dispositifs » (RH) pour créer, modifier ou désactiver un dispositif, avec mots-clés déclencheurs, et synthèse « pistes retenues par dispositif et par service ». Non codé : le catalogue est en dur dans cette version.


### RG-ENT-58 — Mi-année : point d'étape
**Statut** : Validée
**Validation** : 14/12/2026 (D-430 : écart à RG-ENT-16 accepté pour E-01c ; D-447)
**Source** : prompt initial E-01 (« Mi-année ≠ fin d'année ») ; CDC §8.1.
**Règle** : l'entretien d'une campagne « mi-année » est un **point d'étape** en trois sections : (1) bilan de l'évaluateur et de la personne évaluée ; (2) **avancement des objectifs de l'annuel signé** de la personne (intitulé, échéance, % validé, en lecture ; les mises à jour passent par « Mes objectifs », RG-ENT-41) ; (3) souhaits d'évolution (RG-ENT-39, pistes RG-ENT-55). **Pas** de compétences notées, **pas** d'évaluation globale, **pas** de contrôle des poids à la soumission. Statuts, signature et PDF restent ceux des autres entretiens. Aucun effet sur la 9-box, l'historique ni les objectifs de l'annuel.
**Rôles concernés** : MANAGER (évaluateur), COLLABORATEUR (évalué), RH_ADMIN (lecture, suivi de campagne).
**Cas limites** : personne sans annuel signé : message « Aucun objectif signé » et point d'étape limité au bilan et aux souhaits ; annuel signé plus récent que la mi-année : sans objet (les objectifs affichés sont toujours ceux du dernier annuel signé).
**Critères d'acceptation** :
- **Étant donné** 1042 avec un annuel 2027 signé de 3 objectifs, **quand** son manager 1046 ouvre le point d'étape de mi-année, **alors** les 3 objectifs s'affichent avec leur % validé, sans note ni évaluation globale, et 1046 peut le soumettre avec un bilan seulement.
- **Étant donné** ce point d'étape signé le 15/07/2027, **quand** la RH affiche la 9-box, **alors** la case de 1042 est inchangée.
**Simplification assumée** : le commentaire par objectif n'existe pas : le bilan commun le remplace.


---

## C-04 et C-06 — Relance sélective et reconduction des campagnes (D-448)

### RG-ENT-59 — Reconduire une campagne
**Statut** : Validée (D-448, prompt initial C-06)
**Règle** : le bouton « Reconduire » d'une campagne préremplit le formulaire de création avec le nom (année + 1, ou « (reconduite) » si le nom n'a pas d'année), le type, les dates décalées d'un an (29/02 → 28/02) et la population. Aucune donnée n'est créée tant que la RH ne valide pas ; les formulaires sont attribués par famille au lancement (RG-ENT-35).
**Critère** : **Étant donné** « Entretien annuel 2027 » du 04/01/2027 au 26/02/2027 pour VENTES, **quand** la RH clique « Reconduire », **alors** le formulaire propose « Entretien annuel 2028 », du 04/01/2028 au 26/02/2028, population VENTES.
**Simplification assumée** : le calendrier annuel imposé du prompt (mi-année, annuel, parcours) n'est pas verrouillé : la RH reste libre des dates.

### RG-ENT-60 — Relancer les évaluateurs sélectionnés
**Statut** : Validée (D-448, prompt initial C-04 et RG-ENT-24)
**Règle** : dans « Évaluateurs en retard », une carte par évaluateur (barre de progression) ; la RH coche ceux à relancer, « Relancer les évaluateurs sélectionnés ». Mêmes contrôles serveur que RG-ENT-24 : RH seule, campagne clôturée en retard, une relance par évaluateur et par jour ; seuls les évaluateurs de cette campagne ayant des entretiens à terminer sont comptés.
**Critère** : **Étant donné** 1046 en retard, **quand** la RH le relance deux fois le même jour, **alors** la seconde ne crée aucune relance (« déjà relancé aujourd'hui »).

---

## E-09 — Équité des évaluations (D-451)

### RG-ENT-61 — Équité des évaluations par évaluateur
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (prompt initial E-09 ; emplacement : section sous la 9-box de l'onglet Talents, accord d'Éloïse SCHMIT du 14/12/2026 pour avancer)
**Source** : prompt initial E-09 ; RG-ENT-16 (dernier annuel signé) ; RGPD (aucune décision automatisée)
**Règle** : section « Équité des évaluations » sous la 9-box, **RH_ADMIN en vue RH seulement**. Pour chaque évaluateur ayant signé **au moins 5** entretiens annuels (dernier annuel signé de chaque personne), on affiche le nombre d'entretiens, la répartition sur les 5 niveaux et la moyenne. Une note de lecture apparaît si la moyenne s'écarte d'**au moins 0,75 point** de la moyenne de l'ensemble (« plus généreusement » ou « plus sévèrement »). Les évaluateurs sous le seuil ne sont pas affichés (comptés en bas). Aucune action automatique : c'est un repère pour échanger avec l'évaluateur avant l'étalonnage.
**Rôles concernés** : RH_ADMIN (vue RH). MANAGER et COLLABORATEUR : refus côté serveur, tracé.
**Cas limites** : évaluateur à 4 entretiens → absent ; évaluation hors 1 à 5 → ignorée ; aucun annuel signé → état vide.
**Critères d'acceptation** :
- **Étant donné** un évaluateur avec 5 entretiens notés 5, 5, 4, 5, 5 et un ensemble de moyenne 3,33, **quand** la RH ouvre Talents, **alors** sa ligne affiche « 4,8 / 5 » et la note « plus généreusement ».
- **Étant donné** 1046 (manager), **quand** il appelle l'équité, **alors** refus tracé.
**Simplification assumée** : seuil de 5 et écart de 0,75 fixés sans paramétrage ; pas de comparaison par service ni dans le temps.

---

## E-05 — Créneaux d'entretien (D-452)

### RG-ENT-62 — Proposer des créneaux, choisir, planifier
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (prompt initial E-05 ; accord d'Éloïse SCHMIT du 14/12/2026 pour avancer, composants propres au module C)
**Source** : prompt initial E-05 ; RG-ENT-28 (propre entretien en vue Collaborateur)
**Règle** : l'évaluateur (vue manager) propose **1 à 5 créneaux** (jour, heure de Paris, durée 30, 45, 60 ou 90 min, pas dans le passé) tant que l'entretien est en brouillon ou en cours. La personne évaluée en **choisit un** (vue Collaborateur) : l'entretien est alors « planifié » et la liste affiche la colonne « Date de l'entretien ». Une nouvelle proposition remplace les précédentes, choix compris (reprogrammation). L'invitation `.ics` (heure flottante, titre « Entretien · <autre personne> », aucun contenu d'évaluation) se télécharge par l'évaluateur et la personne évaluée seulement, jamais par la RH ni le manager de la ligne. Aucun envoi à un calendrier tiers : l'intégration Google Agenda directe n'est pas codée (il faudrait une application OAuth et le consentement de chaque personne).
**Rôles concernés** : MANAGER (propose), COLLABORATEUR (choisit), RH_ADMIN (lecture de la date dans le suivi).
**Cas limites** : 6 créneaux, durée 20 min, 30 février, jour passé → refus avec message ; entretien soumis ou signé → figé ; créneau choisi puis nouvelle proposition → le choix est annulé.
**Critères d'acceptation** :
- **Étant donné** 1046 évaluateur de 1042, **quand** il propose le 05/01/2027 à 10 h (60 min) et le 06/01/2027 à 15 h (30 min), **alors** 1042 voit les deux créneaux et peut en choisir un.
- **Étant donné** 1042 qui a choisi le 06/01/2027 à 15 h, **quand** il clique « Ajouter à mon agenda », **alors** le fichier contient DTSTART:20270106T150000 et DTEND:20270106T153000.
- **Étant donné** 1091 (RH), **quand** elle appelle l'invitation de cet entretien, **alors** refus neutre.
**Simplification assumée** : pas de rappel automatique ni de proposition en masse (une personne à la fois).

---

## C-15 — Carte d'action de « Mes entretiens » (D-454)

### RG-ENT-63 — Carte « à faire maintenant » de la personne évaluée
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (prompt initial C-15 ; D-454)
**Règle** : en tête de « Mes entretiens » (vue Collaborateur), une carte présente l'entretien ouvert (brouillon, en cours ou soumis) dont la clôture est la plus proche : titre de la campagne, une phrase d'action (« Remplis ton bilan et tes souhaits… » ou, si l'entretien est soumis, « Ton entretien est prêt à lire… »), la date limite (avec « en retard » si dépassée) et un bouton qui ouvre l'entretien. Aucun contenu d'entretien. Aucune carte si tous les entretiens sont signés ou annulés.
**Rôles concernés** : COLLABORATEUR (vue Collaborateur seulement, RG-ENT-28).
**Critères d'acceptation** : **Étant donné** un entretien en cours clôturant le 01/02/2027 et un autre clôturant le 01/03/2027, **quand** la personne ouvre « Mes entretiens », **alors** la carte porte sur celui du 01/02/2027 avec « À faire avant le 1 février 2027 ».
**Simplification assumée** : une seule carte, même si plusieurs entretiens sont ouverts.

---

## E-08 (suite) — Récapitulatif « Préparer mes entretiens » (D-455)

### RG-ENT-64 — PDF de préparation de l'évaluateur
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (prompt initial E-08 ; D-455)
**Règle** : en vue Manager, « Mon équipe » propose « Préparer mes entretiens (PDF) » s'il reste des entretiens à traiter. Le PDF, calculé par le serveur et jamais conservé, contient un bloc par entretien ouvert (brouillon, en cours, soumis) **dont la personne connectée est l'évaluateur** : personne évaluée et poste, campagne, clôture, date de l'entretien (créneau choisi, sinon « à planifier »), statut, dernier annuel signé et souhait exprimé, objectifs de l'année avec avancement, compétences du poste. Jamais de potentiel, de 9-box ni d'évaluation chiffrée. Refusé en vue Collaborateur et en vue RH.
**Rôles concernés** : MANAGER (évaluateur).
**Critère d'acceptation** : **Étant donné** 1046 évaluateur de 3 entretiens ouverts, **quand** il télécharge le PDF, **alors** 3 blocs apparaissent, aucun mot « potentiel » ; **quand** 1042 (collaborateur) appelle la même adresse, **alors** refus neutre (404).
**Simplification assumée** : 40 entretiens au plus par document.

### RG-ENT-65 — Postes clés suggérés à la RH
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (D-456)
**Règle** : dans le plan de succession (RH seule), la liste « Marquer un poste clé » place en tête, dans un groupe « Postes à titulaire unique (suggérés) », les intitulés tenus par une seule personne active et non encore marqués. Simple aide à la sélection : rien n'est marqué automatiquement, tous les postes restent proposés dans « Tous les postes ».
**Rôles concernés** : RH_ADMIN.
**Critère d'acceptation** : **Étant donné** un intitulé tenu par une seule personne active, **quand** la RH ouvre le plan, **alors** il figure dans le groupe suggéré et dans « Tous les postes » ; un intitulé tenu par 2 personnes n'est que dans « Tous les postes ».
**Simplification assumée** : critère unique « titulaire unique » (pas de criticité métier).

## Questions ouvertes du module C — instruction rh-metier (14/12/2026)

Aucune règle « Validée » n'est modifiée. Ces 4 questions sont à trancher par l'équipe ; la réponse sera consignée dans `docs/decisions.md` (prochain numéro libre, à vérifier avec les PR ouvertes).

### Q-ENT-07 — Auto-évaluation du collaborateur avant l'entretien (E-07)
**Statut de la question** : tranchée, option A (14/12/2026, D-457). **Source** : CDC §8.2 (le collaborateur ne rédige que le bilan de la section 1 et les souhaits de la section 4 ; les compétences et l'évaluation globale sont au manager) et §8.3 (il ne peut pas modifier les évaluations du manager). Une auto-évaluation notée serait donc un **écart au CDC**, déclencheur de validation humaine.
**Question** : le collaborateur peut-il, avant l'entretien, se noter lui-même sur les compétences ?
- **A (recommandée)** : **oui, sans note**, comme aide à la préparation : le collaborateur coche pour chaque compétence « je me sens à l'aise / à développer » avec un commentaire facultatif, visible du manager seulement une fois l'entretien en statut « En cours » ; ces mentions ne modifient ni la note du manager ni l'évaluation globale, et ne sont jamais reprises dans la 9-box. Écart minimal : on enrichit la section 1 (texte libre du collaborateur, déjà prévue) sans créer de note concurrente.
- **B** : non, on s'en tient strictement au CDC (section 1 libre et section 4). Zéro risque de conformité, mais moins de valeur de dialogue en soutenance.
- **C** : oui, avec une note de 1 à 5 en miroir de celle du manager. Écart plus fort (deux notes à réconcilier, risque d'ancrage du manager, hausse du volume de règles et de tests).
**Argumentation** : légalement rien n'impose l'auto-évaluation (l'entretien professionnel, art. L6315-1, impose un échange, pas une grille). A donne l'essentiel de la valeur (préparation, équité de parole) sans toucher à la règle « le collaborateur ne modifie pas les évaluations du manager ».
**Critère d'acceptation (si A)** : **Étant donné** 1042 sur un entretien « En cours » dont 1046 est l'évaluateur, **quand** 1042 renseigne « à développer » sur une compétence, **alors** 1046 le voit, sa note reste inchangée, et le PDF signé le mentionne dans la section 1 ; **quand** 1042 tente de modifier la note du manager, **alors** refus serveur.

### Q-ENT-08 — Le N+2 voit-il et évalue-t-il ?
**Statut de la question** : tranchée, option A (14/12/2026, D-457).
**Source** : D-006 (le manager voit toute sa ligne, directe et indirecte) ; CDC §8 (le MANAGER conduit les entretiens) ; RG-ENT succession (N+2 aveugle).
**Question** : un manager N+2 peut-il (a) consulter les entretiens de son N-2, (b) en être évaluateur, (c) voir le plan de succession ?
- **A (recommandée, = comportement actuel)** : **évaluateur = manager direct uniquement** ; le N+2 **consulte** les entretiens signés de sa ligne (D-006) mais **ne voit ni potentiel individuel détaillé ni succession**. Simple, cohérent avec D-006, minimisation des données.
- **B** : le N+2 devient co-évaluateur (relecture) : valeur de calibrage, mais double validation à gérer, statuts et signature à reprendre : hors périmètre CDC.
- **C** : le N+2 ne voit rien de ses N-2 : contredit D-006.
**Argumentation** : l'évaluation reste un acte du supérieur direct ; la visibilité large est déjà actée ; la succession est une donnée RH sensible (finalité, RGPD art. 5.1.c). **Critère** : **étant donné** 1046 manager direct de 1042 et 1020 manager de 1046, **quand** 1020 ouvre l'entretien signé de 1042, **alors** lecture seule ; **quand** il tente de le soumettre ou ouvre `/entretiens/succession`, **alors** refus serveur.

### Q-ENT-09 — Seuil « prêt maintenant » du plan de succession (60 %)
**Statut de la question** : tranchée, option A (14/12/2026, D-457).
**Source** : RG-ENT-51 (Proposée). **Question** : le niveau « prêt » est atteint à ≥ 60 % de compétences du poste couvertes ; le seuil est-il le bon ?
- **A (recommandée)** : **garder 60 %** ; c'est un indicateur d'aide, la RH décide et fixe l'horizon à la main (maintenant / 1-2 ans / 3 ans et plus) : un seuil précis n'a pas de valeur légale, et il est modifiable en une constante.
- **B** : 75 % (plus sélectif, risque de n'avoir aucun « prêt » avec les compétences du jeu fictif).
- **C** : seuil paramétrable par la RH (écran supplémentaire : contraire à « moins d'écrans »).
**Argumentation** : aucune règle légale ; A est la plus simple. **À vérifier avant la soutenance** sur le jeu de démonstration qu'au moins un poste a un « prêt », pour que la démo montre l'écart entre niveaux.

### Q-ENT-10 — Critère « poste clé = titulaire unique » (RG-ENT-65)
**Statut de la question** : tranchée, option A (14/12/2026, D-457).
**Source** : RG-ENT-65 (Proposée). **Question** : suggérer d'abord les postes à titulaire unique est-il un bon proxy de criticité ?
- **A (recommandée)** : **oui comme simple suggestion** (un poste tenu par une seule personne est exposé à un départ) ; la RH reste seule à marquer. Aucune décision automatique, donc pas de profilage au sens RGPD art. 22.
- **B** : ajouter un second critère (ancienneté du titulaire, départ proche) : plus pertinent mais mobilise des données personnelles supplémentaires (âge, ancienneté) et un risque de discrimination (âge) : déconseillé.
- **C** : supprimer la suggestion, tous les postes à plat : neutre, mais moins d'aide.
**Argumentation** : A est minimal, explicable au jury, sans donnée sensible. **Critère** : voir RG-ENT-65.

### Compte rendu rh-metier
- **Règles créées ou modifiées** : aucune règle ; 4 questions Q-ENT-07 à Q-ENT-10 ajoutées. Les règles Validées sont intactes.
- **Simplifications** : aucune nouvelle.
- **À trancher** : les 4 questions ci-dessus (recommandations : A, A, A, A). Q-ENT-07 est un écart au CDC §8.2 : validation explicite requise, consignée dans `docs/decisions.md`.
- **Vers rgpd-securite** : visibilité de l'auto-évaluation (manager seulement, après passage « En cours », exclue de la 9-box) ; N+2 sans accès à la succession.
- **Vers ux-ui** : libellés « à l'aise / à développer » et message d'aide sous la section 1.
- **Vers qa-e2e** : les critères Q-ENT-07 (modification refusée) et Q-ENT-08 (N+2 en lecture seule, succession refusée).

### RG-ENT-66 — Onglet « Mes évaluations à conduire » (RH)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (D-458)
**Règle** : pour le RH_ADMIN en vue RH, l'ancien onglet « À réaliser » devient « Mes évaluations à conduire » : il liste les entretiens dont la personne connectée est l'évaluatrice (RG-ENT-04) et n'apparaît dans la barre d'onglets que s'il y en a au moins un, avec le nombre en pastille. Quand la RH est sur cet onglet (lien de l'accueil, relance), il reste visible même à zéro. Aucun droit ne change : les contrôles serveur sont ceux d'avant.
**Rôles concernés** : RH_ADMIN (vue RH). Les managers gardent « Mon équipe », filtre « À faire » (D-439).
**Critère d'acceptation** : **Étant donné** une RH sans entretien à son nom, **quand** elle ouvre « Entretiens », **alors** la barre affiche Campagnes, Formulaires, Talents, Succession ; **étant donné** 2 entretiens à son nom, **alors** « Mes évaluations à conduire » apparaît avec la pastille 2.

## Questions ouvertes — outils d'évolution, formations, mise en relation, départs (instruction rh-metier du 15/12/2026)

Aucune règle « Validée » n'est modifiée (RG-ENT-55 et 56 restent telles quelles). Questions Q-ENT-11 à Q-ENT-14, à trancher par l'équipe ; chaque réponse sera consignée dans `docs/decisions.md`.

**Ce qui relève du CDC et ce qui est un ajout de l'équipe** : le CDC §8.2 (section 4) demande seulement mobilité, formation souhaitée et évolution de poste, et le §8.5 la 9-box ; il ne parle ni de pistes, ni de dispositifs, ni de tutorat, ni de départs. Tout ce qui suit est donc un **ajout de l'équipe** (D-445), à ne défendre devant le jury que s'il reste simple et exact.

### Q-ENT-11 — Où présenter les outils selon le souhait (onglet en plus ou non) ?
- **A (recommandée)** : **pas d'onglet en plus**. Les pistes restent sous la section 4 de l'entretien (là où le souhait s'exprime), **4 au plus, regroupées en 4 familles** libellées : « Me former » (CPF, formation interne, langues), « Être accompagné » (tutorat, CEP, bilan de compétences), « Bouger en interne » (mission, immersion, mobilité interne, mobilité à l'étranger), « Faire reconnaître » (VAE, Pro-A, transition). Une piste par famille d'abord, chaque piste garde son « Pourquoi ? ». Moins de vrac sans écran supplémentaire (principe « moins d'écrans », D-076).
- **B** : onglet collaborateur « Mes pistes » : suivi centralisé de toutes ses pistes retenues. Utile si les pistes vivent plusieurs mois, mais un écran de plus pour peu de contenu ; reste possible plus tard.
- **C** : bibliothèque RH complète (RG-ENT-57, onglet « Dispositifs ») : seule la RH la voit, aucune valeur pour le collaborateur ; chantier de table, CRUD et droits.
**Argumentation** : le CDC ne prévoit rien ; la valeur pour le jury est la logique souhait → pistes → suivi, pas le nombre d'écrans. **Critère (A)** : **étant donné** 1004 « changer de métier, 1 à 2 ans », **quand** la section 4 s'affiche, **alors** au plus 4 pistes apparaissent, chacune sous son intitulé de famille, aucune famille vide n'est affichée.

### Q-ENT-12 — Créer de fausses formations pour faire le lien ?
- **A (recommandée)** : **non**. On reste sur les **dispositifs légaux réels** (CPF, VAE, bilan de compétences, CEP, Pro-A, transition) et sur des **leviers génériques** (tutorat, mission, immersion). Aucune fausse promesse : ni session, ni date, ni budget.
- **B** : un mini-catalogue de **6 formations internes d'exemple** (ex. « Management d'équipe », « Excel avancé »), clairement marquées « Exemple de démonstration », sans date ni budget, pour faire joli en soutenance. Risque : faire croire à une offre qui n'existe pas ; maintenance des mots-clés.
- **C** : catalogue complet avec sessions et inscriptions : c'est le **module A (Formation), hors périmètre** (D-001) : refusé.
**Argumentation** : une promesse fictive dans un SIRH de RH est un risque de crédibilité plus qu'un atout ; le module A étant exclu, rester sur des dispositifs vrais montre le bon périmètre. **Critère (A)** : **étant donné** n'importe quelle piste, **alors** elle ne comporte ni date de session ni budget ; les liens officiels sont revérifiés avant le rendu.

### Q-ENT-13 — Mettre en relation des salariés (tutorat, mentorat interne) ?
- **A (recommandée, forme minimale)** : **suggestion à la RH uniquement**, dans l'onglet Succession : pour un poste visé, la RH voit côte à côte les **titulaires** du poste (mentors possibles) et les personnes qui ont exprimé ce **souhait** (RG-ENT-39) ; un bouton « Proposer un tutorat » envoie à chacun une invitation à **accepter ou refuser** ; **aucune information n'est partagée avant l'accord des deux**. Aucune donnée sensible (jamais le potentiel, la 9-box, les notes). Les souhaits restent confidentiels envers les tiers.
- **B** : rester sur la piste générique « tutorat ou mentorat interne » (sans nom de personne) : zéro risque RGPD, mais pas de mise en relation réelle.
- **C** : annuaire de mentors visible de tous (inscription volontaire) : exposition large des souhaits, hors minimisation.
**Argumentation** : L1221-6 et le RGPD (art. 5.1.c minimisation, consentement) imposent de ne pas divulguer un souhait d'évolution à un tiers sans accord ; A respecte cela et réutilise le matching de la succession (peu de code). Coût moyen (une table d'invitations, une fonction SQL, des droits) : à faire **après** la recette si le temps manque (priorité au gel du 10/01/2027). **Critère (A)** : **étant donné** 1004 qui souhaite le poste « Responsable logistique » tenu par 1030, **quand** la RH propose le tutorat, **alors** 1004 et 1030 reçoivent chacun une invitation sans le souhait de l'autre ; tant que l'un n'a pas accepté, aucun nom n'est communiqué à l'autre.

### Q-ENT-14 — Prévoir les départs dans le plan de succession ?
**Source** : C. trav., art. L2242-20 (GPEC : négociation obligatoire seulement pour les entreprises d'au moins 300 salariés ; ici ~120 personnes, donc **simplifié** et non obligatoire) ; art. L1132-1 (jamais de décision fondée sur l'âge ou la santé).
- **A (recommandée)** : utiliser **uniquement la donnée déjà connue** : la **date de fin de contrat** du CSV (CDD, alternance, stage, freelance). Un poste clé dont le titulaire a une fin de contrat dans les 12 mois reçoit un badge « Départ prévu le JJ/MM/AAAA » et monte dans la liste ; aucune donnée nouvelle, rien sur la retraite ni sur une démission.
- **B** : champ « départ prévu » saisi par la RH (retraite, mobilité sortante, démission annoncée). Plus complet, mais donnée sensible : la retraite se déduit de l'âge (discrimination possible), une démission non annoncée est une rumeur ; exige consentement, journal et suppression.
- **C** : ne rien prévoir : plan de succession limité à « qui pourrait remplacer ».
**Argumentation** : A donne un vrai indicateur d'anticipation sans nouvelle donnée personnelle et reste exact ; B ouvre un chantier RGPD disproportionné pour un projet d'école. **Critère (A)** : **étant donné** un poste clé dont l'unique titulaire a une fin de contrat le 30/06/2027, **quand** la RH ouvre la succession le 15/12/2026, **alors** le poste est marqué « Départ prévu le 30/06/2027 » et classé en risque même si un successeur a été retenu avec l'horizon « 3 ans et plus ».

### Compte rendu rh-metier
- **Règles** : aucune créée ni modifiée ; 4 questions Q-ENT-11 à Q-ENT-14.
- **Simplifications** : GPEC non obligatoire (< 300 salariés) ; aucune formation chiffrée (module A hors périmètre).
- **À trancher** : Q-ENT-11 (A), Q-ENT-12 (A), Q-ENT-13 (A, après recette), Q-ENT-14 (A). Ces ajouts sont hors CDC : **validation humaine requise**.
- **Vers rgpd-securite** : consentement des deux avant toute mise en relation ; aucune donnée de santé ni d'âge ; droits Succession RH seulement.
- **Vers ux-ui** : 4 familles de pistes, libellés, badge « Départ prévu », message d'invitation au tutorat.
- **Vers qa-e2e** : les critères Q-ENT-11, 13 et 14.

### RG-ENT-67 — Préparation du collaborateur par compétence (E-07)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (Q-ENT-07 option A, D-457 ; D-460)
**Source** : écart assumé au CDC §8.2 (le collaborateur ne note pas) ; C. trav., art. L6315-1 (échange, pas de grille imposée).
**Règle** : dans un entretien **annuel**, la personne évaluée peut, dès le brouillon et jusqu'à « Vu et pris connaissance », indiquer pour chaque compétence « À l'aise » ou « À développer », avec un commentaire facultatif de 500 caractères. **Ce n'est pas une note** : aucune valeur de 1 à 5, aucun effet sur la note du manager, l'évaluation globale, l'historique ni la 9-box. L'évaluateur et la RH la lisent **en lecture seule**, seulement quand l'entretien n'est plus un brouillon. Seule la personne évaluée écrit (contrôle serveur sur l'auteur) ; les autres types de campagne n'y ont pas droit.
**Rôles concernés** : COLLABORATEUR (évalué, saisie), MANAGER (évaluateur, lecture), RH_ADMIN (lecture).
**Cas limites** : entretien annulé ou signé, ou « Vu » fait : plus de modification ; aucune réponse : « Pas de réponse », jamais bloquant pour soumettre ; le contenu n'est pas journalisé.
**Critères d'acceptation** :
- **Étant donné** un entretien annuel « En cours » de 1042 évalué par 1046, **quand** 1042 renseigne « À développer » sur une compétence, **alors** 1046 le lit en lecture seule, sa note reste inchangée ; **quand** 1046 ou la RH tente de l'écrire, **alors** refus serveur.
- **Étant donné** ce même entretien en brouillon, **alors** 1046 ne voit pas la préparation de 1042.
**Simplification assumée** : non reprise dans le PDF signé (ce n'est pas une évaluation).

### RG-ENT-68 — Pistes orientées par l'écart de compétences (Q-ENT-12)
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (D-459, Q-ENT-12 option A+ ; D-470)
**Source** : prolonge RG-ENT-55 (Validée, inchangée) ; art. L6315-1 (parcours professionnel).
**Règle** : quand la personne évaluée a choisi un **poste visé** et un souhait « évoluer dans mon métier », « changer de métier », « prendre des responsabilités managériales » ou « rester et monter en compétences », le serveur calcule l'**écart** = compétences du poste visé (union des compétences des titulaires du poste et des offres de même intitulé) que la personne n'a pas dans sa fiche, sans casse ni accents. S'il y a un écart, les pistes **tutorat, mission transverse et formation interne** passent en tête, chacune avec le « pourquoi » : « Il te manque pour le poste visé : A, B, C » (3 compétences au plus). Le total reste de 4 pistes au plus. **Aucune fausse formation** : « formation interne » reste « à définir avec la RH ». Seuls des intitulés de compétence sont transmis, jamais de note ni de donnée d'une autre personne.
**Rôles concernés** : COLLABORATEUR (évalué), MANAGER (évaluateur) ; la RH en lecture voit les pistes sans l'écart.
**Cas limites** : poste sans compétence connue ou aucun écart → pistes de RG-ENT-55 ; souhait « mobilité géographique » ou « me former » → inchangé.
**Critère d'acceptation** : **Étant donné** 1004 qui vise « Responsable logistique » dont les titulaires ont Négociation et Reporting, que 1004 n'a pas, **quand** sa section 4 s'affiche, **alors** les pistes « Tutorat », « Mission transverse » et « Formation interne » sont en tête avec « Il te manque pour le poste visé : Négociation, Reporting ».
**Simplification assumée** : l'écart repose sur les compétences de la fiche, pas sur une évaluation.


---

## Historique fictif des entretiens : suivi des objectifs et des compétences (instruction rh-metier du 15/12/2026)

**Constat en base (15/12/2026)** : 3 annuels signés en 2025 et 3 en 2026 (tous VENTES), 11 entretiens de mi-année 2026 (service LOG seulement), 66 entretiens de l'annuel 2027 (campagne « tous », ouverte à partir du 15/01/2027), 119 collaborateurs, 13 potentiels. **Conséquence** : hors VENTES et LOG, un manager ou un collaborateur n'a ni entretien à remplir ni objectif à suivre ; la mi-année (RG-ENT-58) n'a rien à reprendre ; l'annuel 2027 ne peut s'appuyer sur aucun objectif ni aucune compétence précédents ; la 9-box est presque vide.

**Ce qui relève du CDC §8** : §8.4 « objectifs fixés lors du dernier entretien » et « historique des mises à jour » (suivi : non démarré, en cours, atteint, non atteint), §8.5 « historique des évaluations » et 9-box (performance × potentiel), critère de recette « données de démonstration du module créées » (§13) et « données de démonstration pré-chargées » (§12). Le CDC **exige donc** un historique pour montrer ces écrans ; **le volume et la forme du jeu sont un choix de l'équipe**.

### Q-ENT-15a — Quelle population d'historique charger ?
- **A (recommandée)** : **toutes les personnes actives, hors freelance et stage, qui ont un évaluateur différent d'elles-mêmes** (même règle que RG-ENT-02) : annuel **2026** pour celles embauchées **avant le 01/01/2026** ; annuel **2025** pour celles embauchées **avant le 01/01/2025**, et seulement **la moitié environ** d'entre elles (un historique de 2 ans pour certaines, de 1 an pour d'autres, ce qui est réaliste).
- **B** : seulement une trentaine de personnes par service clé (comme la migration 60) : plus léger, mais la plupart des profils manager et collaborateur restent sans historique.
- **C** : rien de plus : les profils restent vides ; la démo se limite à VENTES et LOG.
**Argumentation** : A répond à « chaque collaborateur » et au scénario §8 sans cas particulier ; une embauche postérieure à l'entretien n'aurait pas de sens (cohérence des dates). **Critère (A)** : **étant donné** 1042 embauché avant 2026 et évalué par 1046, **quand** 1046 ouvre la fiche de 1042, **alors** un annuel 2026 signé apparaît avec ses objectifs et ses compétences ; **étant donné** une personne embauchée le 15/03/2026, **alors** aucun annuel 2026 n'existe pour elle.

### Q-ENT-15b — Quelles données par personne ?
- **A (recommandée)** : **3 objectifs** (poids 40 / 30 / 30 = 100 %) avec des **statuts de suivi variés** : un « atteint » (100 %), un « en cours » (50 à 70 %) et un troisième « non démarré » ou « non atteint » selon la personne, dont **un en retard** (échéance dépassée) pour quelques-unes seulement ; les **compétences** viennent de `competences_cles` de la fiche (pas d'invention), notées de 1 à 5 de façon variée ; **évaluation globale** variée (1 à 5, plutôt centrée sur 3 et 4) ; un bilan court FICTIF ; souhaits non renseignés (ils viennent de l'annuel 2027). L'annuel 2025 reprend la même forme, avec des objectifs tous clos (atteint ou non atteint).
- **B** : mêmes données mais **tous** les objectifs « atteint » : plus simple, mais le tableau de suivi du manager serait uniforme et peu convaincant.
- **C** : objectifs seuls, sans compétences : le suivi des compétences (§8.2) ne se voit pas.
**Argumentation** : A est le seul qui montre le suivi réel (retards, progrès, historique des mises à jour) et réutilise les écrans déjà codés ; les compétences réelles de la fiche évitent toute donnée inventée. **Critère (A)** : **étant donné** 1042 avec un annuel 2026 signé, **quand** son manager ouvre « Mes objectifs », **alors** il voit 3 objectifs aux statuts différents, dont un éventuellement en retard, et l'historique de leurs mises à jour.

### Q-ENT-15c — Une campagne par année ou une par service ?
- **A (recommandée)** : **une campagne « Entretien annuel 2025 » et une « Entretien annuel 2026 »**, population « **tous les collaborateurs** » ; les deux campagnes démo existantes (VENTES, 3 personnes) passent en population « tous » pour y recevoir les autres. L'écran Campagnes reste lisible (2 cartes d'historique en plus de la campagne 2027 et de la mi-année).
- **B** : une campagne par service et par année (≈ 20 cartes) : écran encombré (déjà évité en D-443).
- **C** : laisser VENTES et ajouter une campagne « autres services » : libellé artificiel.
**Argumentation** : la population d'une campagne passée n'a pas d'effet sur le calcul (le suivi lit les entretiens créés) ; modifier la population de **données fictives** n'est pas destructif. **Critère (A)** : **étant donné** le chargement, **quand** la RH ouvre Campagnes, **alors** « Entretien annuel 2026 » affiche « Tous les collaborateurs » et un taux de 100 % signés sur le nombre d'entretiens créés.

### Q-ENT-15d — Potentiels et 9-box
- **A (recommandée)** : poser un potentiel (1 à 3, saisi par la RH) pour **une trentaine de personnes** réparties pour remplir les 9 cases (RG-ENT-31) ; **les autres restent « non positionnées »**, ce qui garde utile la saisie du potentiel par lot (RG-ENT-65).
- **B** : un potentiel pour tout le monde : la fonction « Saisir le potentiel » ne sert plus.
- **C** : aucun potentiel : la 9-box du jury est vide.
**Critère (A)** : **étant donné** le chargement, **quand** la RH ouvre Talents, **alors** les 9 cases contiennent au moins une personne et le compteur « Non positionnés » n'est pas à zéro. **Rappel RGPD** : un collaborateur ne voit jamais la 9-box ni son potentiel.

### Q-ENT-15e — Mi-année 2026 : étendre ou laisser ?
- **A (recommandée)** : **laisser la campagne de mi-année 2026 telle quelle (LOG)** : une campagne se définit par sa population ; les autres services la lancent par « **Reconduire** » (RG-ENT-59) ou par une nouvelle campagne « mi-année ». Une fois l'historique 2026 chargé, ces nouveaux entretiens de mi-année **trouvent leurs objectifs** à afficher (RG-ENT-58).
- **B** : modifier la population de la campagne démo LOG en « tous » et créer ses entretiens : cela change la campagne « en cours » devant le jury.
- **C** : créer une 2e campagne de mi-année « autres services » en démo : cartes supplémentaires.
**Argumentation** : l'explication la plus simple pour l'équipe est que **ce n'est pas un défaut** : la mi-année n'a été lancée que pour LOG ; on ajoute les autres par « Reconduire ». **Critère (A)** : **étant donné** l'historique chargé, **quand** la RH reconduit la mi-année pour IT, **alors** chaque évalué voit ses objectifs de l'annuel 2026 avec leur % validé.

### RG-ENT-69 — Jeu de démonstration historique
**Statut** : Validée
**Validation** : 15/12/2026 (D-476 : questions Q-ENT-15a à 15e tranchées A, A, A, A, A, avec la consigne de respecter les formulaires par famille de poste et leurs mesures d'objectifs)
**Source** : CDC §8.4, §8.5, §12 et §13 ; CLAUDE.md §11.5 ; D-450 (précédent)
**Règle** : le chargement d'historique (a) ne crée **que des données fictives** (CSV fourni), (b) est **idempotent** (ne crée rien pour une personne qui a déjà un annuel signé de l'année), (c) respecte la **cohérence des dates** (aucun entretien avant l'embauche), (d) crée des entretiens **signés** (aucun brouillon, aucun lien avec l'annuel 2027), (e) ne modifie **aucune donnée d'un autre module** et (f) est signalé dans le README comme **à purger après la soutenance**.
**Rôles concernés** : RH_ADMIN (voit tout), MANAGER (sa ligne hiérarchique), COLLABORATEUR (son propre historique signé).
**Cas limites** : personne sans évaluateur ou évaluée par elle-même → pas d'entretien ; personne embauchée en cours d'année → pas d'entretien de cette année ; freelance et stagiaire → exclus.
**Critères d'acceptation** : voir Q-ENT-15a à 15d.
**Simplification assumée** : les valeurs (statuts, notes, bilans) sont générées de façon déterministe et ne reflètent aucune situation réelle.

### Compte rendu rh-metier
- **Règle créée** : RG-ENT-69 (Proposée). **Questions à trancher** : Q-ENT-15a à 15e (recommandation : A, A, A, A, A).
- **Simplification** : jeu fictif déterministe, à purger après la soutenance.
- **Pour rgpd-securite** : aucune donnée sensible ; vérifier qu'un collaborateur ne voit que ses entretiens signés et jamais l'évaluation d'autrui, la 9-box ni le potentiel.
- **Pour ux-ui** : écran Campagnes (2 cartes d'historique), message d'explication de la mi-année limitée à LOG.
- **Pour qa-e2e** : parcours manager « Mes objectifs » avec statuts variés ; mi-année reconduite pour IT avec objectifs repris ; 9-box à 9 cases remplies ; collaborateur sans accès à la 9-box.
- **Décision à consigner** (proposée) : D-476, historique fictif A/A/A/A/A.


---

## Historique fictif : mode de mesure par nature d'objectif et anciens dossiers VENTES (instruction rh-metier du 15/12/2026)

**Constat** : les 30 objectifs types des 10 modèles de formulaire (3 par famille) sont **presque tous des ratios, des délais ou des nombres** (« tickets résolus dans les délais / tickets reçus », « délai moyen en jours », « nombre de nouveaux clients »). Le jeu fictif RG-ENT-69 leur applique un mode **par rang** (1 chiffre, 2 étapes, 3 qualitatif) : « Disponibilité des applications » (un pourcentage) se retrouve en « étapes ». **Ce que dit le CDC §8** : un objectif porte « un indicateur, une échéance, un poids » ; le **mode de mesure** (chiffre, étapes, qualitatif) est un choix de l'équipe (E-02a, RG-ENT-40). Aucun calcul nouveau : RG-ENT-40 et RG-ENT-45 (sens « réduire » : (départ − réalisé) ÷ (départ − cible)) restent valables.

### Q-ENT-16a (réponse A, 16/12/2026) — Comment choisir le mode de mesure des objectifs types du jeu fictif ?
- **A (recommandée)** : **par nature de l'indicateur** : un taux, un nombre, un délai ou un montant → **chiffre** (avec unité, cible et sens) ; un projet ou un livrable à phases → **étapes** (3 à 5 jalons) ; un comportement ou une contribution non mesurable → **qualitatif** (0, 25, 50, 75, 100 %). Les 3 modes restent visibles en démonstration (étapes : 3 objectifs ; qualitatif : 2 objectifs ; sens « réduire » : 8 objectifs).
- **B** : garder l'attribution par rang : simple, mais incohérente avec l'indicateur affiché (jugée « illogique » par un jury).
- **C** : tout en « chiffre » : cohérent mais n'illustre ni les étapes ni le qualitatif.
**Argumentation** : A respecte le libellé de l'indicateur du formulaire, sans règle nouvelle, et garde la démonstration des 3 modes. **Critère (A)** : **étant donné** 1013 (IT) avec l'annuel 2026 signé, **quand** son manager ouvre « Mes objectifs », **alors** « Disponibilité des applications » est mesuré en chiffre (cible 99 %) et « Projets livrés à la date prévue » en étapes (Cadrage, Développement, Recette, Mise en production).

**Tableau final (à coder)** : cibles fictives plausibles ; « départ » sert au sens « réduire » (RG-ENT-45).

| Famille | Objectif type | Mode | Cible | Unité | Sens (départ) |
|---|---|---|---|---|---|
| ACHAT | Économies réalisées | chiffre | 5 | % | augmenter |
| ACHAT | Respect des délais de commande | chiffre | 95 | % | augmenter |
| ACHAT | Fournisseurs évalués | étapes | 4 jalons : Liste des fournisseurs actifs · Grille d'évaluation validée · Évaluations réalisées · Plan d'action présenté | | |
| COMPTA | Délai de clôture mensuelle | chiffre | 5 | jours | réduire (départ 8) |
| COMPTA | Taux d'erreurs de saisie | chiffre | 2 | % | réduire (départ 5) |
| COMPTA | Délai de paiement fournisseurs | chiffre | 30 | jours | réduire (départ 45) |
| DIR | Atteinte du budget de la direction | chiffre | 100 | % | augmenter |
| DIR | Projets stratégiques livrés | étapes | 4 jalons : Cadrage · Lancement · Premier livrable · Bilan | | |
| DIR | Rétention des talents clés | chiffre | 90 | % | augmenter |
| GENERIQUE | Qualité du travail livré | qualitatif | niveaux 0 à 100 % | | |
| GENERIQUE | Respect des délais | chiffre | 90 | % | augmenter |
| GENERIQUE | Contribution à la vie d'équipe | qualitatif | niveaux 0 à 100 % | | |
| IT | Tickets résolus dans les délais | chiffre | 90 | % | augmenter |
| IT | Disponibilité des applications | chiffre | 99 | % | augmenter |
| IT | Projets livrés à la date prévue | étapes | 4 jalons : Cadrage · Développement · Recette · Mise en production | | |
| JUR | Délai de réponse aux demandes | chiffre | 3 | jours | réduire (départ 6) |
| JUR | Contrats revus dans les délais | chiffre | 95 | % | augmenter |
| JUR | Dossiers de litige clôturés | chiffre | 80 | % | augmenter |
| LOG | Livraisons à l'heure | chiffre | 97 | % | augmenter |
| LOG | Erreurs de préparation | chiffre | 1 | % | réduire (départ 3) |
| LOG | Situations dangereuses remontées et traitées | chiffre | 95 | % | augmenter |
| MKT | Leads qualifiés générés | chiffre | 120 | nombre | augmenter |
| MKT | Taux de conversion des campagnes | chiffre | 4 | % | augmenter |
| MKT | Respect du budget marketing | chiffre | 100 | % | réduire (départ 120) |
| RH | Taux de postes pourvus | chiffre | 90 | % | augmenter |
| RH | Délai moyen de recrutement | chiffre | 45 | jours | réduire (départ 70) |
| RH | Taux de période d'essai validée | chiffre | 85 | % | augmenter |
| VENTES | Chiffre d'affaires réalisé | chiffre | 120000 | € | augmenter |
| VENTES | Nouveaux clients | chiffre | 12 | nombre | augmenter |
| VENTES | Taux de transformation | chiffre | 30 | % | augmenter |

Les valeurs « réalisées » du jeu fictif se déduisent de la cible et du statut de suivi : atteint = cible (100 %), en cours ≈ 70 %, non atteint ≈ 60 %, non démarré = vide (formule RG-ENT-45 pour « réduire »).

### Q-ENT-16b (réponse A, 16/12/2026) — Que faire des 3 anciens dossiers démo VENTES (1048, 1052, 1055) ?
- **A (recommandée)** : les **aligner sur le modèle Ventes** (objectifs types copiés, trois objectifs « Chiffre d'affaires réalisé », « Nouveaux clients », « Taux de transformation », compétences du modèle) **en conservant leurs statuts de suivi et leurs évaluations** : 1048 Dépasse puis Atteint ; 1052 Atteint puis Dépasse ; 1055 À améliorer puis Atteint (exemples du CDC §8). Cohérent avec l'instruction « respecter les formulaires mis en place ».
- **B** : les laisser tels quels (objectifs génériques de l'ancienne démo) : aucun risque, mais ils contredisent le modèle Ventes affiché dans l'écran Formulaires.
- **C** : les supprimer : refusé (suppression de données et perte des exemples du CDC §8).
**Argumentation** : A est une mise à jour de **données fictives** sans suppression ; les exemples du CDC §8 gardent leurs notes. **Critère (A)** : **étant donné** 1048, **quand** son manager ouvre l'annuel 2026 signé, **alors** il voit les trois objectifs du modèle Ventes, la note « Atteint » inchangée et les statuts de suivi d'origine.

### RG-ENT-70 — Mode de mesure des objectifs types du jeu fictif (Validée)
**Statut** : Validée
**Validation** : 16/12/2026, Éloïse SCHMIT : Q-ENT-16a A, Q-ENT-16b A « si ça ne touche pas le CDC » (vérifié : le CDC §8 impose seulement 3 à 5 objectifs, poids à 100 % et l'échelle en 5 niveaux ; D-498)
**Source** : CDC §8.2 ; RG-ENT-35, RG-ENT-40, RG-ENT-45, RG-ENT-69
**Règle** : dans le jeu fictif, le mode de mesure, la cible, l'unité et le sens de chaque objectif type suivent le **tableau de la question Q-ENT-16a** ; les poids restent 40 / 30 / 30 ; aucun mode n'est tiré du rang.
**Rôles concernés** : RH_ADMIN, MANAGER (évaluateur), COLLABORATEUR (évalué, consultation de ses objectifs).
**Cas limites** : famille sans modèle → modèle Générique ; objectif « réduire » avec réalisé supérieur au départ → 0 % (RG-ENT-45) ; objectif « non démarré » → pas de valeur réalisée.
**Critères d'acceptation** : voir Q-ENT-16a (1013) et Q-ENT-16b (1048).
**Simplification assumée** : cibles et valeurs réalisées fictives, déterministes.

### Compte rendu rh-metier
- **Règle créée** : RG-ENT-70 (Proposée). **Questions** : Q-ENT-16a (recommandation A) et Q-ENT-16b (recommandation A).
- **Simplification** : cibles fictives ; aucune règle de calcul modifiée.
- **Pour rgpd-securite** : rien de nouveau (données fictives, mêmes droits).
- **Pour ux-ui** : afficher l'unité et le sens (« à réduire ») sur les cartes d'objectifs ; jalons lisibles.
- **Pour qa-e2e** : 1013 (mode chiffre 99 % et étapes IT) ; 1048 (modèle Ventes et notes inchangées) ; un objectif « réduire » (COMPTA, délai de clôture) affiche un % calculé avec le départ.
- **Décision à consigner (proposée)** : D-472, Q-ENT-16a et 16b.

---

## E-05 (suite) — Réponse au créneau : accepter, refuser, reprogrammer (15/12/2026)

> Demande d'Éloïse SCHMIT (15/12/2026) : « mettre en place le système de créneau pour l'entretien avec l'option accepté etc. ». **Le CDC §8 ne prévoit aucune planification** : tout ce qui suit est un **ajout de l'équipe** (E-05, D-452), donc une nouvelle règle métier à valider. L'existant (RG-ENT-62) permet déjà de « choisir » un créneau ; il manque **le refus**, les **statuts lisibles** et **l'alerte de l'évaluateur**. Agenda Google (OAuth) : toujours mis de côté, non relancé ; le fichier `.ics` reste la seule sortie.

### Q-ENT-17a — Que peut répondre la personne évaluée ?
**Source** : RG-ENT-62 ; demande du 15/12/2026. **Question** : en plus de choisir un créneau, peut-elle refuser ?
- **A (recommandée)** : trois réponses : **Accepter** un des créneaux proposés (= choisir, RG-ENT-62) ; **Aucun ne me convient**, avec un motif **facultatif de 200 caractères** (« En congé du 4 au 8 janvier ») ; rien d'autre (pas de contre-proposition de date).
- **B** : A + la personne évaluée **propose elle-même 1 à 3 dates** que l'évaluateur peut accepter : plus riche, mais deux sens de proposition, règles de conflit et écran plus lourd.
- **C** : accepter seulement (existant) : aucun refus possible, l'évaluateur ignore pourquoi rien ne bouge.
**Argumentation** : A couvre le besoin « accepté / refusé » sans négociation à double sens ; B ressemble à un outil d'agenda, hors périmètre RH (CDC §8) ; C laisse l'évaluateur sans retour. **Critère (A)** : **étant donné** 1042 avec deux créneaux proposés par 1046, **quand** il clique « Aucun ne me convient » avec le motif « En congé du 4 au 8 janvier », **alors** l'entretien reste non planifié, les deux créneaux passent « Refusé » et 1046 voit le motif.

### Q-ENT-17b — Quels statuts affiche-t-on, et qui les voit ?
**Question** : vocabulaire de la planification.
- **A (recommandée)** : **cinq statuts** de planification (distincts du statut de l'entretien) : « À proposer » (aucun créneau) · « Proposé » (en attente de réponse) · « Planifié » (créneau accepté) · « Refusé » (aucun ne convient : à reproposer) · « Reprogrammé » (nouvelle proposition après un accord). Qui voit quoi : l'évaluateur voit statut, dates et **motif** ; la personne évaluée voit statut et dates ; la **RH voit le statut et la date seulement, jamais le motif** ; le manager de la ligne ne voit rien (comme RG-ENT-62).
- **B** : trois statuts seulement (Proposé / Planifié / Refusé), sans « À proposer » ni « Reprogrammé » : plus simple mais « Reprogrammé » sert l'historique.
**Argumentation** : « Reprogrammé » ne coûte qu'un libellé et rend lisible le suivi RH. **Critère (A)** : **étant donné** 1091 (RH), **quand** elle ouvre le suivi de la campagne annuelle 2027, **alors** elle lit « Refusé » pour 1042 mais aucun motif ; **étant donné** 1046, **alors** il lit le motif.

### Q-ENT-17c — Que se passe-t-il après un refus ou un accord ?
**Question** : suites du refus et de l'accord.
- **A (recommandée)** : après un **refus**, les créneaux proposés sont conservés comme « Refusé » (historique) ; l'évaluateur **repropose** (1 à 5 créneaux) autant de fois nécessaire, **sans limite** et **sans relance automatique** ; après un **accord**, seul l'évaluateur peut **reprogrammer** (nouvelle proposition, l'accord précédent est annulé et la personne évaluée est prévenue par la carte d'action) ; la personne évaluée peut **changer d'avis** (choisir un autre créneau proposé) tant que l'entretien est en brouillon ou en cours ; entretien soumis ou signé : tout est figé.
- **B** : **limite de 3 refus** puis blocage « à voir avec la RH » : protège l'évaluateur mais crée un cas à traiter à la main.
- **C** : un refus supprime les créneaux (comme RG-ENT-62 qui remplace) : aucun historique, motif perdu.
**Argumentation** : A est la plus simple et garde la trace utile en soutenance (historique des échanges) ; B ajoute une règle inventée. **Critère (A)** : **étant donné** 1042 qui a refusé le 05/01/2027 puis 1046 qui propose le 12/01/2027 à 14 h, **quand** 1042 accepte, **alors** l'entretien est « Planifié » le 12/01/2027 à 14 h et l'ancien refus reste visible dans l'historique.

### Q-ENT-17d — Alertes dès la connexion
**Question** : où signale-t-on la réponse attendue ?
- **A (recommandée)** : **aucune notification externe** ; trois signaux dans l'existant : **carte d'action** « Choisis ton créneau » côté personne évaluée (RG-ENT-63) ; **carte** « Créneau refusé : propose d'autres dates » côté évaluateur et pastille sur sa ligne de « Mon équipe » ; colonne « Planification » (statut seulement) dans le suivi de campagne de la RH. Les rappels du CDC §8.1 sont des **indications**, pas des e-mails.
- **B** : A + **e-mail** à chaque proposition ou refus : utile, mais l'envoi d'e-mails n'existe pas dans l'application et ajoute un traitement de données.
**Argumentation** : CDC §11 recommande des alertes visibles à la connexion, pas des e-mails ; A tient dans l'existant. **Critère (A)** : **étant donné** 1046 après le refus de 1042, **quand** il se connecte, **alors** la carte « Créneau refusé » s'affiche sur son accueil.

### Q-ENT-17e — Périmètre : quels entretiens ?
**Question** : la planification vaut pour quels types ?
- **A (recommandée)** : **tous** les types de campagne (annuel, mi-année, parcours professionnel), car le panneau de l'entretien est commun ; **pas d'écran nouveau** : tout reste dans le bloc « Date de l'entretien » du panneau (fusion avec l'existant, product-owner).
- **B** : annuel seulement.
**Argumentation** : même parcours, même code, aucun coût de plus ; B ferait des cas particuliers.

### RG-ENT-71 — Réponse au créneau : accepter, refuser, reprogrammer
**Statut** : Validée
**Validation** : 15/12/2026 (D-473 : Q-ENT-17a à 17e tranchées « oui », recommandation A pour chacune)
**Source** : demande d'Éloïse SCHMIT du 15/12/2026 ; RG-ENT-62, RG-ENT-63 ; **ajout de l'équipe, non prévu par le CDC §8**
**Règle** : sous les réserves de Q-ENT-17a à 17e (recommandation A) : la personne évaluée répond aux créneaux proposés par **Accepter** un créneau (l'entretien est « Planifié ») ou **Aucun ne me convient** (motif facultatif, 200 caractères au plus, visible de l'évaluateur seulement) ; les créneaux refusés sont conservés avec leur statut ; l'évaluateur repropose sans limite ni relance automatique ; seul l'évaluateur reprogramme un créneau accepté ; la RH lit le statut et la date seulement ; tout est figé dès que l'entretien est soumis ou signé ; l'invitation `.ics` ne contient aucun contenu d'évaluation ni le motif.
**Rôles concernés** : MANAGER (évaluateur : propose, reprogramme, lit le motif), COLLABORATEUR (évalué : accepte ou refuse), RH_ADMIN (lecture du statut et de la date).
**Cas limites** :
- Motif de 201 caractères → refus avec message ; motif vide → accepté (facultatif).
- Refus sur un entretien soumis ou signé → refusé (figé).
- Un seul créneau proposé et refusé → l'entretien reste non planifié, l'évaluateur est alerté.
- 1091 (RH) ou 1002 (manager hors évaluation) tente de répondre à la place de 1042 → refus neutre, tracé.
**Critères d'acceptation** :
- **Étant donné** 1046 évaluateur de 1042 avec les créneaux 05/01/2027 à 10 h et 06/01/2027 à 15 h, **quand** 1042 accepte celui du 06/01/2027, **alors** l'entretien est « Planifié » le 06/01/2027 à 15 h et l'autre créneau n'est plus proposé.
- **Étant donné** les mêmes créneaux, **quand** 1042 clique « Aucun ne me convient » avec « En congé du 4 au 8 janvier », **alors** le statut est « Refusé », 1046 lit le motif et 1091 ne le lit pas.
- **Étant donné** un entretien signé, **quand** 1042 appelle l'action d'acceptation, **alors** refus neutre et aucun changement.
**Simplification assumée** : pas de contre-proposition par la personne évaluée, pas d'e-mail, pas d'agenda tiers (OAuth Google mis de côté).

### Compte rendu rh-metier
- **Règle créée** : RG-ENT-71 (Proposée). **Questions à trancher** : Q-ENT-17a à 17e (recommandation : A, A, A, A, A). RG-ENT-62 inchangée.
- **CDC** : la planification n'existe pas au §8 ; ajout de l'équipe à consigner (écart d'extension, pas de contradiction).
- **Simplifications** : pas de contre-proposition, pas d'e-mail, pas d'agenda tiers.
- **Pour rgpd-securite** : le motif est une donnée libre (200 caractères) : visible de l'évaluateur seulement, pas de RH, pas de `.ics`, journalisé en volume seulement ; RLS sur la nouvelle colonne.
- **Pour ux-ui** : bloc « Date de l'entretien » existant (boutons « Accepter ce créneau » / « Aucun ne me convient ») ; badges Proposé · Planifié · Refusé · Reprogrammé ; cartes d'action des deux côtés ; pas de nouvel écran.
- **Pour qa-e2e** : accord, refus avec et sans motif, motif de 201 caractères, refus sur entretien signé, appel direct par 1091 et 1002, lecture du motif par la RH.
- **Décision consignée** : D-473 (Q-ENT-17a à 17e, 15/12/2026).


### RG-ENT-72 — Agenda « Programmer l'entretien » croisé avec les autres modules
**Statut** : Validée
**Validation** : 29/12/2026 (D-692, validation groupée par Éloïse SCHMIT : règle codée, testée et en démonstration) ; mention antérieure : non validée (demande d'Éloïse SCHMIT du 15/12/2026 : « un bouton à part à côté du formulaire… ça ouvre l'agenda et on programme… l'agenda doit mettre s'il est dispo avec ses événements prévus + dire que l'autre n'est pas dispo »)
**Source** : RG-ENT-62, RG-ENT-71 ; ajout de l'équipe (hors CDC §8) ; D-473
**Règle** : un bouton « Programmer » (liste) et « Programmer avec l'agenda » (panneau de l'entretien) ouvre l'agenda de la semaine de l'**évaluateur** (lundi à vendredi, 8 h à 18 h, plages de 30 min). Pour les 90 prochains jours, il y voit : ses **absences validées** (GTA), ses **autres entretiens planifiés** (module C), ses **événements personnels** du calendrier de recrutement (module B), et la **personne évaluée « Indisponible »** quand elle a une absence validée ou un autre entretien planifié. Aucun titre, type d'absence ni motif n'est affiché (« Absence » ou « Occupé » pour soi, « Indisponible » pour l'autre). L'évaluateur clique les plages **libres** (1 à 5 créneaux, durée 30, 45, 60 ou 90 min) puis « Proposer ces créneaux ». Un créneau qui chevauche une plage occupée est signalé et ne peut pas être proposé. Côté personne évaluée, les créneaux en conflit avec son propre agenda sont signalés d'un avertissement. Accès réservé à l'évaluateur et à la personne évaluée de cet entretien ; calculé et relu côté serveur ; aucune écriture dans les autres modules.
**Rôles concernés** : MANAGER (évaluateur), COLLABORATEUR (avertissements sur ses créneaux), RH_ADMIN (refusée, ne conduit pas l'entretien).
**Cas limites** : absence en demi-journée (début l'après-midi, fin à midi) ; créneau sur un jour passé (grisé) ; week-end (non affiché) ; événement de recrutement dont l'heure est en UTC (converti à l'heure de Paris) ; absence « Maladie » : jamais le type, seulement « Indisponible ».
**Critères d'acceptation** :
- **Étant donné** 1042 avec une absence validée du 04/01/2027 (après-midi) au 06/01/2027 (midi), **quand** son évaluateur ouvre l'agenda, **alors** le 04/01 à 10 h est libre, le 04/01 à 15 h et le 05/01 toute la journée sont « Indisponible », le 06/01 à 14 h est libre.
- **Étant donné** 1091 (RH), **quand** elle appelle les occupations de cet entretien, **alors** refus neutre.
- **Étant donné** une absence « Maladie » de 1042, **quand** l'évaluateur ouvre l'agenda, **alors** aucun mot « Maladie » n'apparaît.
**Simplification assumée** : pas de synchronisation avec Google Agenda ni Outlook (OAuth mis de côté) ; seules les absences validées comptent ; le calendrier de recrutement de l'évaluateur n'est lu que par lui.

### Compte rendu rh-metier (agenda)
- **Règle créée** : RG-ENT-72 (Proposée). **Pour rgpd-securite** : l'indisponibilité de l'autre personne est une donnée dérivée d'une absence (peut révéler un arrêt maladie) : affichée sans type ni durée, uniquement entre les deux parties ; jamais journalisée en détail. **Pour qa-e2e** : critères ci-dessus, plus appel direct par 1004 et 1091.

---

## Fiche PDF « Préparer mes entretiens » — révision du 15/12/2026

### RG-ENT-64 — révision (Proposée, remplace la mise en forme initiale)
**Règle (complément)** : le PDF contient d'abord **une page de synthèse** (tableau personne, poste, date de l'entretien, statut, triée par date puis par clôture), puis **une page par entretien** : bandeau personne et poste, campagne, clôture, statut, date de l'entretien (« à planifier » sinon), dernier entretien signé et souhait exprimé, **objectifs en tableau** (poids, réalisé sur cible, barre d'avancement, échéance), **compétences du poste à cocher**, **points à aborder** (suggestions de conduite d'entretien), **zones de notes et d'actions**. Mention « Confidentiel : réservé à l'évaluateur ». Aucune puce illisible (cases dessinées), toujours aucun potentiel, 9-box ni évaluation chiffrée.
**Critère d'acceptation** : **étant donné** 1046 évaluateur de 3 entretiens ouverts, **quand** il télécharge le PDF, **alors** il compte 4 pages (synthèse + 3), chaque page porte « Points à aborder » et « Mes notes et décisions », aucun mot « potentiel ».
**Simplification assumée** : points à aborder identiques pour tous (pas de personnalisation).

---

## Mi-année et parcours professionnel : les voir sur tous les profils (15/12/2026)

> Constat d'Éloïse SCHMIT (captures du 15/12/2026) : « on ne retrouve pas mi-année et entretien pro ». Cause : la campagne « Entretiens de mi-année 2026 » ne vise que le service LOG (11 entretiens) et aucune campagne « parcours professionnel » n'existe. Cela **revient sur la recommandation A de Q-ENT-15e** (D-476 e).

### Q-ENT-18a — Mi-année 2026 : étendre à tous ?
- **A (recommandée)** : **étendre** la campagne mi-année 2026 à tous les éligibles (comme l'annuel), avec un point d'étape signé pour la moitié des personnes et les autres en « En cours », pour que chaque profil (collaborateur, manager, RH) voie l'entretien dans « Mes entretiens ».
- **B** : laisser LOG seul et expliquer « Reconduire » : peu visible en démo.
**Argumentation** : la démo doit montrer les trois types ; données fictives, sans suppression.
### Q-ENT-18b — Parcours professionnel : créer une campagne ?
- **A (recommandée)** : créer « Entretien de parcours professionnel 2026 » pour les personnes **dues** (RG-ENT-27 : embauchées depuis plus d'un an ou sans parcours depuis 4 ans), avec quelques entretiens signés (2022 à 2026 selon l'ancienneté) et quelques-uns « En cours ».
- **B** : une seule campagne 2027 en brouillon, sans historique.
**Argumentation** : A montre l'obligation légale L6315-1 et son suivi ; B ne montre rien aux autres profils.
**Recommandation** : A, A. Décision proposée **D-474** (à consigner si validée).

---

## Chargement de démonstration : plan de succession et 9-box (15/12/2026)

> Demande d'Éloïse SCHMIT : « demander à la RH de préparer un chargement pour la succession + 9-box ». État en base le 15/12/2026 : **47 potentiels** (17 à 1, 17 à 2, 13 à 3), **0 poste clé**, 0 décision de succession.

### Q-ENT-19a — Postes clés et successeurs
- **A (recommandée)** : **6 postes clés à titulaire unique** (ids réels du CSV) : Directeur ou directrice achats (1098, ACHAT), Responsable logistique (1073, LOG), Directeur ou directrice marketing (1076, MKT), Responsable digital (1079, MKT), Responsable commerciale (1052, VENTES), Responsable grands comptes (1056, VENTES) ; **1 à 3 successeurs** par poste, choisis parmi les actifs (hors freelances, stagiaires et titulaire) du **même service** ayant un potentiel ≥ 2 et une évaluation signée ≥ 3, sinon d'un service voisin ; horizons « maintenant » (potentiel 3 et évaluation ≥ 4), « 1 à 2 ans » (potentiel ≥ 2), « 3 ans et plus » (sinon) ; **au moins un poste sans successeur « maintenant »** (cas d'alerte) et un poste **sans aucun successeur retenu**.
- **B** : 3 postes seulement, 1 successeur chacun.
### Q-ENT-19b — 9-box
- **A (recommandée)** : conserver les 47 potentiels existants ; **compléter** pour que **chaque case** ait au moins 2 personnes (performance issue de l'évaluation signée la plus récente), puis ajouter 3 **cas limites** : un haut potentiel peu performant (potentiel 3, évaluation ≤ 2), une personne sans entretien signé (non positionnée, raison affichée), une personne embauchée en 2026 (non évaluée).
- **B** : ne rien changer aux potentiels.
### Q-ENT-19c — Historique des décisions
- **A (recommandée)** : décisions datées des 30 derniers jours, auteur **1091** (RH), sans commentaire libre ni donnée sensible ; l'historique est immuable (trigger).
### Q-ENT-19d — Remise à zéro avant la soutenance
- **A (recommandée)** : fonction `succ_charger_demo` **idempotente** (ne recrée rien si un poste clé existe) et fonction `succ_purger_demo` (supprime postes clés et décisions de démonstration ; l'historique immuable est purgé par migration dédiée avec accord de l'équipe).
- **B** : pas de purge, effacement à la main depuis l'écran.
**Recommandation** : A, A, A, A. Décision proposée **D-475**. Critères d'acceptation : **étant donné** le jeu chargé, **quand** 1091 ouvre Succession, **alors** 6 postes clés apparaissent dont « Responsable logistique » (titulaire 1073) avec au moins 1 successeur ; **quand** elle ouvre Talents, **alors** les 9 cases contiennent au moins 2 personnes ; **quand** 1004 (collaborateur) appelle Talents ou Succession, **alors** refus neutre.

### RG-ENT-73 — Cockpit RH « Pilotage des entretiens »
**Statut** : Validée
**Validation** : 15/12/2026 (D-478 : « développe », Éloïse SCHMIT)
**Source** : CDC §8.1 et §8.5 (suivi des campagnes) ; RG-ENT-12, 24, 28 à 30 ; docs/produit/module-c-point-etape-2026-12-15.md §4 (chantier 1)
**Règle** : un onglet « Pilotage », placé après « Campagnes » et réservé au RH_ADMIN en vue RH, répond en une page à six questions : (1) combien de campagnes sont ouvertes ; (2) quel pourcentage d'entretiens est signé ; (3) combien sont en retard ; (4) combien n'ont aucune date (statut Brouillon ou En cours sans créneau accepté) ; (5) quels services sont les moins avancés ; (6) quels cinq évaluateurs relancer en premier. Une campagne « ouverte » est suivie ; une campagne clôturée n'est suivie que s'il reste des retardataires. Chaque campagne affiche son avancement, son délai (« Clôture dans N jours », « Clôture dépassée de N jours ») et un état avec **mot et icône** : « Dans les temps », « Clôture proche » (14 jours ou moins), « En retard ». Les entretiens annulés ou « Non réalisés » sortent des comptes. **Aucun contenu d'entretien, aucune note, aucun potentiel, aucun commentaire.**
**Rôles concernés** : RH_ADMIN en vue RH seulement ; refus serveur tracé pour tout autre profil ou vue, même par appel direct (`?onglet=pilotage`).
**Cas limites** :
- Aucune campagne ouverte → message « Aucune campagne ouverte » avec renvoi vers l'onglet Campagnes.
- Campagne clôturée le 10/12/2026 avec 1 entretien En cours, jour 15/12/2026 → suivie, « Clôture dépassée de 5 jours », état « En retard ».
- Un évaluateur sans entretien restant n'apparaît jamais dans « À relancer en premier ».
- **Précision 16/12/2026 (D-499)** : un service de moins de 5 personnes évaluées est masqué dans « Par service » (mot « Effectif trop petit », nombres remis à 0 par le serveur) ; exemple : « IT » avec 1 personne → masqué, « RH » avec 5 → 40 % si 2 signés.
**Critères d'acceptation** :
- **Étant donné** « Entretien annuel 2027 » (66 brouillons) et « Entretiens de mi-année 2026 » ouverts, **quand** 1091 ouvre Pilotage, **alors** « Campagnes ouvertes » est supérieur ou égal à 2 et chaque campagne affiche un pourcentage signé et un délai.
- **Étant donné** 1002 (manager), 1004 (collaborateur) ou 1091 en vue collaborateur, **quand** l'un appelle `/entretiens?onglet=pilotage`, **alors** il est refusé et l'onglet n'existe pas dans sa liste.
- **Étant donné** la réponse du serveur, **alors** elle ne contient ni bilan, ni note, ni potentiel.
**Simplification assumée** : aucune.

### RG-ENT-74 — Rappels d'entretien dans la cloche
**Statut** : Validée
**Validation** : 15/12/2026 (D-478 : « oui », Éloïse SCHMIT)
**Source** : CDC §11 (alertes visibles dès la connexion) ; RG-ENT-62, 71 ; D-141 (étape de l'entretien dans « En cours »)
**Règle** : (1) une ligne de rappel apparaît dans la cloche et dans « À faire maintenant » pour tout entretien **planifié** (créneau accepté) dont la date tombe **dans les 7 prochains jours** (aujourd'hui compris), tant que l'entretien n'est pas signé : « Ton entretien avec X a lieu demain à 10 h 00 (16/12/2026) » pour la personne évaluée, « Entretien avec Y dans 3 jours à 14 h 30 » pour l'évaluateur. Accent « attention » (mot et icône) à J-1 et le jour même. (2) L'évaluateur reçoit aussi un rappel de **clôture de campagne** à 7 jours ou moins : « La campagne « C » se clôture dans N jours : M entretiens à finaliser », un seul rappel par campagne. Le lien ouvre l'entretien (`?ouvrir=<id>`) ou la liste à réaliser ; les droits sont relus à l'ouverture. Rappels dans l'application seulement : aucun e-mail (D-116).
**Rôles concernés** : COLLABORATEUR et évalué (en vue collaborateur), MANAGER et RH en tant qu'évaluateur (RG-ENT-28 : jamais son propre entretien en vue de gestion).
**Cas limites** :
- Entretien daté dans 8 jours, passé, signé ou sans créneau accepté → aucun rappel.
- Plusieurs entretiens le même jour → une ligne chacun, triés par date.
- Une campagne dont l'évaluateur n'a plus d'entretien ouvert → aucun rappel de clôture.
**Critères d'acceptation** :
- **Étant donné** un entretien planifié le 16/12/2026 à 10 h et le jour 15/12/2026, **quand** la personne évaluée ouvre la cloche, **alors** elle lit « Ton entretien avec <évaluateur> a lieu demain à 10 h 00 (16/12/2026) » avec un lien vers l'entretien.
- **Étant donné** une campagne qui se clôture le 18/12/2026 avec 2 entretiens ouverts pour l'évaluateur, **quand** il ouvre la cloche le 15/12/2026, **alors** il lit « se clôture dans 3 jours : 2 entretiens à finaliser ».
**Simplification assumée** : pas d'e-mail ni de notification push.

### RG-ENT-75 — PDF du plan de succession et habillage des PDF du module C
**Statut** : Validée
**Validation** : 15/12/2026 (D-478 : « yes » et « le PDF en général, il faut le pimper à chaque fois car c'est très fade », Éloïse SCHMIT)
**Source** : CDC §11 (au moins un PDF lié au module) ; RG-ENT-10, 50 à 54, 64 ; docs/charte-graphique.md
**Règle** : (1) l'onglet Succession propose « Télécharger le PDF » (RH_ADMIN en vue RH seulement, confidentiel) : bandeau d'en-tête, trois indicateurs (postes clés, sans successeur retenu, prêts maintenant), puis une carte par poste clé (titulaires, successeurs retenus regroupés par horizon avec pastille, alerte « Aucun successeur retenu » ou « Aucun successeur prêt »). **Jamais de potentiel, de note d'évaluation ni de commentaire.** (2) Tous les PDF du module C partagent un même habillage aux couleurs de la charte « jules. » : bandeau d'en-tête indigo foncé avec titre blanc, titres de section sur fond doux avec barre indigo, pied de page avec filet, nom du document et numéro de page. L'entretien signé reste un document **sobre et signable** (cadres de signature, mention « Document fictif — projet pédagogique »).
**Rôles concernés** : RH_ADMIN (succession) ; évaluateur (préparation) ; évaluateur, évalué et RH autorisés (entretien signé), droits inchangés.
**Cas limites** :
- Aucun poste clé → le bouton n'apparaît pas ; l'adresse directe renvoie un PDF « Aucun poste clé n'est marqué pour l'instant ».
- Appel direct par un manager ou un collaborateur → 404 et refus tracé.
**Critères d'acceptation** :
- **Étant donné** les 6 postes clés chargés (dont « Responsable logistique », titulaire 1073), **quand** 1091 télécharge le PDF, **alors** il contient les 6 postes, au moins un successeur « Prêt maintenant » et « Aucun successeur retenu » pour « Directeur ou directrice juridique ».
- **Étant donné** 1002 ou 1004, **quand** il appelle `/entretiens/succession/pdf`, **alors** il reçoit un refus.
**Simplification assumée** : aucune.



---

## Module « Dispositifs et pistes » (instruction rh-metier du 16/12/2026, D-497 proposée) — **ABANDONNÉ le 28/12/2026 (D-673) : RG-ENT-57 et 76 à 79 « Abandonnée » ; seules les pistes de RG-ENT-55, 56 et 68 existent. Section conservée comme trace.**

> Origine : Éloïse SCHMIT, 16/12/2026 : « créer un module avec les possibilités d'outils selon l'entretien pro… ça fait tas de le faire apparaître en dessous directement : chaque interface doit être claire, fluide, épurée ». Contenu retenu : **fiches de dispositifs**, **pistes selon l'entretien**, **suivi des pistes** (À lancer / En cours / Fait). **Synthèse RH par service : plus tard, hors lot** (gardée en tête). Nouveau module = changement de périmètre (CLAUDE.md §7, déclencheur 3) : **aucune règle n'est Validée, aucun écran ni donnée n'est créé avant accord**.
> Ce qui **existe déjà et ne change pas** : RG-ENT-55 (13 dispositifs, pistes par règles explicites, « Pourquoi cette piste ? »), RG-ENT-56 (retenir une piste, suivi par la personne évaluée), RG-ENT-68 (écart de compétences), RG-ENT-57 (catalogue modifiable par la RH, Proposée, non codé). Le module **réorganise et complète** ; il ne crée **aucun nouveau calcul de piste** et **aucun budget ni plan de formation** (S-ENT, module A hors périmètre).
> **Repère légal (vérifié en ligne le 16/12/2026)** : l'état des lieux récapitulatif du parcours est désormais **tous les 8 ans** (art. L6315-1 II, rédaction issue de la loi n° 2025-989 du 24/10/2025, en vigueur depuis le 31/12/2025) ; les pages qui parlent de **6 ans** sont antérieures à la réforme. La **périodicité de l'entretien lui-même (4 ans retenus par RG-ENT-11)** n'a pas pu être relue dans le texte consolidé : **à confirmer sur Légifrance avant le jury**. Le texte prévoit aussi que l'entretien comporte des **informations sur la VAE, l'activation du CPF, ses abondements et le CEP** : les fiches du catalogue remplissent exactement ce rôle d'information (formulation à relire sur Légifrance). Le module **n'ajoute aucune obligation** à l'employeur et ne prouve pas la conformité légale (hors périmètre).

### RG-ENT-76 — Fiches de dispositifs (catalogue lisible)
**Statut** : Abandonnée
**Validation** : abandonnée le 28/12/2026 (D-673, Éloïse SCHMIT) : le suivi de formation et le catalogue de dispositifs relèvent du module A (hors périmètre) ; les pistes de RG-ENT-55 et 56 restent sous la section 4.
**Source** : RG-ENT-55 ; art. L6315-1 (information sur VAE, CPF, CEP, à confirmer) ; S-ENT.
**Règle** : chaque dispositif du catalogue a **une fiche** : nom, **À quoi ça sert** (une phrase), **Pour qui**, **Conditions** (3 lignes au plus), **Comment faire** (démarche en 2 à 4 étapes), **lien officiel** (https, domaines de l'État ou de l'organisme officiel seulement, ou lien interne « Offres ouvertes ») et **date de dernière vérification**. Un dispositif sans lien officiel (tutorat, formation interne, mission, immersion, mobilité à l'étranger) est marqué « Dispositif interne : conditions à définir avec la RH ». Le catalogue est **une information générale, sans donnée personnelle** : lisible par tout compte connecté (RH_ADMIN, MANAGER, COLLABORATEUR), quelle que soit la vue. Lot 1 : catalogue **en dur** (13 fiches enrichies) ; l'édition par la RH reste RG-ENT-57.
**Rôles concernés** : tous (lecture).
**Cas limites** :
- Lien hors liste des domaines autorisés ou non https → refusé à la mise en code (test), jamais affiché.
- Dispositif sans date de vérification → non affiché (test de complétude du catalogue).
**Critères d'acceptation** :
- **Étant donné** le catalogue, **quand** 1004 (COLLABORATEUR) ouvre « Dispositifs », **alors** il voit **13 fiches**, chacune avec usage, public, conditions, démarche et date de vérification.
- **Étant donné** la fiche « Mobilité à l'étranger », **quand** 1091 la lit, **alors** elle affiche « Dispositif interne » et aucun lien externe.
- **Étant donné** 1015 (freelance), **quand** il ouvre le catalogue, **alors** il le lit (information générale) mais n'a aucune piste personnelle (RG-ENT-77).
**Simplification assumée** : informations générales non juridiquement contraignantes ; aucune donnée de budget, de droits CPF individuels ni d'organisme de formation.

### RG-ENT-77 — « Mes pistes » : les pistes issues de MES entretiens, regroupées
**Statut** : Abandonnée
**Validation** : abandonnée le 28/12/2026 (D-673, Éloïse SCHMIT) : le suivi de formation et le catalogue de dispositifs relèvent du module A (hors périmètre) ; les pistes de RG-ENT-55 et 56 restent sous la section 4.
**Source** : RG-ENT-55, 56, 68 (inchangées) ; demande d'Éloïse SCHMIT du 16/12/2026.
**Règle** : la personne évaluée voit, **en un seul endroit**, (a) les **pistes retenues** dans ses entretiens avec leur suivi (RG-ENT-78), (b) les **pistes proposées** pour son **souhait structuré le plus récent** (entretien Soumis ou Signé, tous types de campagne), **recalculées par le serveur avec les mêmes règles** (RG-ENT-55 et RG-ENT-68) et leur « Pourquoi cette piste ? ». Aucun nouveau critère : **ni ancienneté, ni type de contrat, ni salaire, ni évaluation, ni potentiel** n'entrent dans le calcul. Sans souhait enregistré : message « Dis ce que tu souhaites lors de ton prochain entretien, des pistes apparaîtront ici ». Stagiaires et freelances n'ont pas de campagne (S-ENT-02) donc pas de pistes. Sous les souhaits de l'entretien, l'affichage des pistes est **remplacé par un seul lien « Voir mes pistes »** (amende RG-ENT-55 et D-459 : **à valider explicitement**, Q-DISP-06).
**Rôles concernés** : COLLABORATEUR (ses pistes, vue Collaborateur seulement, comme « Mes entretiens », RG-ENT-28) ; MANAGER évaluateur : lecture, **dans l'entretien de la personne seulement** (RG-ENT-56) ; RH_ADMIN : lecture, sans l'écart de compétences (RG-ENT-68).
**Cas limites** :
- Plusieurs entretiens avec souhaits : seul le **plus récent** donne les pistes proposées ; toutes les pistes retenues restent visibles (au plus 8 par entretien, RG-ENT-56).
- Souhait « Je ne m'exprime pas » ou vide : aucune piste proposée (RG-ENT-55).
- Personne en vue Manager ou RH : « Mes pistes » absent (comme « Mes entretiens »).
**Critères d'acceptation** :
- **Étant donné** 1004 dont le dernier souhait est « Mobilité géographique » avec « partir à l'étranger », **quand** il ouvre « Mes pistes » en vue Collaborateur, **alors** « Mobilité à l'étranger » et « Formation en langues » sont proposées avec leur « pourquoi ».
- **Étant donné** 1042 (évaluateur 1046), **quand** 1043 (manager hors de sa ligne) appelle directement ses pistes, **alors** il est refusé et le refus est tracé.
- **Étant donné** 1004 sans souhait enregistré, **quand** il ouvre « Mes pistes », **alors** il lit le message d'invitation et aucune piste.
**Simplification assumée** : pas de questionnaire propre au module ; les pistes viennent des souhaits de l'entretien.

### RG-ENT-78 — Suivi des pistes, même après la signature
**Statut** : Abandonnée
**Validation** : abandonnée le 28/12/2026 (D-673, Éloïse SCHMIT) : le suivi de formation et le catalogue de dispositifs relèvent du module A (hors périmètre) ; les pistes de RG-ENT-55 et 56 restent sous la section 4.
**Source** : RG-ENT-56 ; S-ENT-05 (entretien signé non modifiable).
**Règle** : le suivi d'une piste retenue (**À lancer → En cours → Fait**, dans les deux sens) est tenu par **la personne évaluée seule** et **reste modifiable après la signature** : c'est un suivi d'avancement, pas le contenu signé. Le **PDF signé** garde l'état figé **à la date de signature** ; « Mes pistes » affiche l'état courant avec la date de dernière mise à jour. Le suivi n'est ni une note, ni une obligation, ni un critère d'évaluation. Pas de statut « Abandonnée » (trois statuts, comme demandé) : une piste retenue ne se **retire** que **tant que « Vu et pris connaissance » n'est pas fait** (RG-ENT-56). Personne qui **quitte l'entreprise** (contrat échu, inactivation) : suivi **figé** et conservé **avec l'entretien**, lisible par la RH seulement.
**Rôles concernés** : COLLABORATEUR (écriture, vue Collaborateur) ; MANAGER évaluateur et RH_ADMIN (lecture).
**Cas limites** :
- Le manager ou la RH tente de changer le suivi (appel direct) : refusé et tracé.
- Entretien annulé : ses pistes ne sont plus affichées dans « Mes pistes » (l'entretien n'existe plus pour la personne).
- Piste passée à « Fait » puis rouverte : autorisé, aucun historique de suivi conservé (simplification).
**Critères d'acceptation** :
- **Étant donné** 1004 avec la piste « CPF » retenue dans un annuel signé, **quand** il la passe de « À lancer » à « En cours » le 04/01/2027, **alors** « Mes pistes » affiche « En cours » et la date, **et** le PDF signé de l'annuel n'est pas modifié.
- **Étant donné** 1002 (évaluateur de 1004), **quand** il appelle directement le changement de suivi, **alors** il est refusé, rien n'est modifié, le refus est tracé.
**Simplification assumée** : aucun historique des changements de suivi ; pas de rappel automatique par courriel (S-ENT-07).

### RG-ENT-79 — Liens, mise à jour et responsabilité du contenu
**Statut** : Abandonnée
**Validation** : abandonnée le 28/12/2026 (D-673, Éloïse SCHMIT) : le suivi de formation et le catalogue de dispositifs relèvent du module A (hors périmètre) ; les pistes de RG-ENT-55 et 56 restent sous la section 4.
**Source** : RG-ENT-55 (« liens d'information officiels à revérifier avant le rendu »).
**Règle** : chaque fiche porte sa **date de vérification** ; avant le rendu (gel du 10/01/2027), l'équipe **ouvre chaque lien officiel** et inscrit la date dans le catalogue ; un lien qui ne répond plus est **retiré de la fiche** (mention « Lien à vérifier avec la RH ») plutôt que laissé mort. L'application **ne vérifie aucun lien automatiquement** et **ne promet aucun droit** : chaque fiche précise « Informations générales : conditions et montants à vérifier auprès de l'organisme ».
**Rôles concernés** : équipe (mise à jour du catalogue).
**Critère d'acceptation** : **Étant donné** le catalogue au 10/01/2027, **quand** on le contrôle, **alors** les 8 dispositifs avec lien officiel ont tous une date de vérification postérieure au 16/12/2026.
**Simplification assumée** : vérification manuelle des liens.

### RG-ENT-80 — Données personnelles des pistes (RGPD)
**Statut** : Proposée
**Validation** : non validée (à relire par rgpd-securite)
**Source** : RGPD art. 5 (minimisation, limitation de conservation) ; RG-ENT-26.
**Règle** : les pistes retenues et leur suivi sont des **données personnelles liées à l'entretien** (pas des données sensibles) ; ils suivent **la conservation de l'entretien** et sont **supprimés avec lui**. Le texte libre est **exclu** (aucun champ commentaire sur une piste) : aucune donnée de santé, de famille ou d'opinion ne peut y être saisie. **Jamais** de 9-box, de potentiel ni de note dans « Mes pistes ». La **synthèse RH par service** (hors lot) ne pourra être que **statistique, par service d'au moins 5 personnes, sans nom** (comme People Insights, D-108).
**Rôles concernés** : tous.
**Critère d'acceptation** : **Étant donné** 1004, **quand** on inspecte la réponse du serveur de « Mes pistes », **alors** elle ne contient ni potentiel, ni note, ni donnée d'une autre personne.
**Simplification assumée** : durée de conservation alignée sur l'entretien (pas de règle propre).

### Questions fermées à trancher (recommandation en premier)
- **Q-DISP-01 — Catalogue** : **A.** en dur, 13 fiches enrichies, lot 1 (recommandé : tenable avant le gel, contenu maîtrisé) ; B. éditable par la RH dès maintenant (RG-ENT-57 : nouvel écran, validations, plus de tests).
- **Q-DISP-02 — Source des pistes hors entretien** : **A.** souhait structuré le plus récent de la personne, mêmes règles qu'aujourd'hui (recommandé : aucune nouvelle saisie ni nouvelle règle) ; B. questionnaire propre au module (nouvel écran, nouvelle donnée) ; C. catalogue seul, sans pistes personnalisées.
- **Q-DISP-03 — Suivi après la signature** : **A.** modifiable, le PDF signé reste figé à la date de signature (recommandé) ; B. figé à la signature (le suivi n'aurait alors aucun sens).
- **Q-DISP-04 — Fin de vie d'une piste** : **A.** trois statuts seulement, retrait possible avant « Vu et pris connaissance », suivi figé si la personne part (recommandé) ; B. ajouter « Abandonnée » (un 4e statut que tu n'as pas demandé).
- **Q-DISP-05 — Vue du manager** : **A.** lecture dans l'entretien de la personne seulement (recommandé : minimisation) ; B. en plus, une vue « Mon équipe » des pistes en cours.
- **Q-DISP-06 — Emplacement des pistes dans l'entretien** : **A.** un seul lien « Voir mes pistes » sous les souhaits (recommandé, répond à « ça fait tas ») ; B. garder les pistes repliées comme aujourd'hui (D-459) **et** ajouter le module. **L'emplacement du module (onglet ou menu) est tranché par ux-ui avec l'équipe.**

### Décision proposée
**D-497 (proposée, 16/12/2026)** : créer le module « Dispositifs et pistes » (fiches, Mes pistes, suivi) dans le module C, sans synthèse RH, sans nouveau calcul de piste, sans budget ni plan de formation, **après** validation de Q-DISP-01 à 06. Écart à D-459 (pistes repliées sous les souhaits) : à confirmer par Éloïse SCHMIT.

### Points à transmettre
- **rgpd-securite** : matrice des droits (catalogue lisible par tous ; « Mes pistes » vue Collaborateur seulement ; refus serveur sur toute URL d'un tiers) ; aucune donnée sensible ni texte libre ; conservation = entretien ; cas de contournement : manager hors ligne, RH en vue Collaborateur, appel direct du suivi par l'évaluateur.
- **ux-ui** : emplacement (onglet ou menu) ; remplacer le bloc empilé par un lien ; fiche claire (4 blocs courts), « Mes pistes » avec trois colonnes de suivi ; message d'invitation sans souhait ; accessibilité (statut jamais en couleur seule).
- **qa-e2e** : 3 rôles × catalogue / Mes pistes / suivi après signature ; PDF signé inchangé après un changement de suivi ; liens officiels présents ; RH ou manager en appel direct du suivi refusés.
- **Impact développement** (hors rh-metier) : la fonction SQL `ent_piste_suivi` ne contrôle pas le statut de l'entretien : le suivi est donc **déjà modifiable après la signature**. Reste à vérifier que le PDF signé affiche bien l'état **figé à la signature** (aujourd'hui il peut relire l'état courant) : si oui, il faudra figer la valeur à la signature.


---

## Instruction rh-metier du 18/12/2026 — retours de la collègue d'Éloïse SCHMIT : 9-box pilotée par les entretiens, départs et compétences critiques, stratégie à 5 ans

> **Statut au 29/12/2026 : RG-ENT-81 et 82 « Abandonnée » (le CDC prime) ; RG-ENT-83 à 88 « Validée » (D-670, D-671) et codées. Texte d'origine du 18/12 ci-dessous, conservé comme historique : ** Règles **RG-ENT-81 à 88** (numéros libres sur cette branch ; à revérifier à la fusion) et questions **Q-ENT-18 à Q-ENT-26**. Décision à consigner après réponse : **D-670 proposée** (plus haut numéro vu : D-660 sur `claude/lot-2026-12-18` ; à revérifier avec les PR ouvertes). Données **fictives** seulement ; les documents de performance du SIRH réel d'Éloïse ne doivent **jamais** être copiés dans le dépôt (CLAUDE.md §11.5) : on s'en sert pour s'inspirer, pas pour recopier.

### 1. Ce qui existe déjà (à ne pas refaire)

| Besoin de la collègue | Existant | Écart |
|---|---|---|
| Case de la 9-box calculée, jamais saisie à la main | **Déjà vrai** : case = f(évaluation globale signée, potentiel) (`talents.ts`, RG-ENT-18, 19, 31) | La **performance** vient aujourd'hui de la **note globale** (CDC §8.5 : « axe X = performance (note globale) »), pas de l'atteinte des objectifs |
| Potentiel issu de l'entretien | Potentiel **saisi par la RH seule**, 1 à 3 (CDC §8.5 ; RG-ENT-23, lot de 50 max) | **Écart au CDC** si le manager le propose |
| Vue équipe | Le manager voit **sa ligne** (RG-ENT-31, D-006) ; filtre **service** (CDC §8.5) | Filtre **manager** : nouveau |
| Objectifs pondérés et avancement | **Livré** : poids = 100 % (RG-ENT-08), avancement par mode chiffré / étapes / qualitatif (RG-ENT-70, D-498, RG-ENT-15) | Aucune donnée nouvelle à saisir |
| Suivi de campagne | **Livré** en chiffres et pourcentages (RG-ENT-12, 73 Pilotage) | Version **graphique** : nouveauté de présentation |
| Statuts Brouillon → En cours → Soumis → Vu → Signé | **Livrés** ; la colonne « Prochaine étape » dit déjà « Le collaborateur doit prendre connaissance » (RG-ENT-29) | Explication du mot « Soumis » |
| Départs, compétences critiques | **Rien** de nominal. Existent seulement : souhaits structurés (RG-ENT-39 : type, horizon, poste visé, compétences à développer), postes clés et successeurs (RG-ENT-65, plan de succession, D-456), fin de contrat du CSV, compétences de la fiche (`competences_cles`) | Tout est à définir |
| Stratégie à 5 ans | Succession (postes clés, horizons « prêt maintenant / 1 à 2 ans / plus de 2 ans ») | **Limite** : les souhaits de la section 4 vont jusqu'à « 3 ans et plus » ; aucune donnée ne couvre 5 ans |

### 2. Pratiques RH de référence (connaissance générale, non vérifiée en ligne dans cette instruction)

- **9-box / revue des talents** : deux axes **distincts** (performance passée × potentiel futur). On ne les fusionne pas en une seule jauge, sinon on perd l'information ; le positionnement est **discuté en calibration** (comité de revue) et un **ajustement est toujours motivé**. Les noms de cases (« Étoile », « Talent à développer », « Performance à surveiller »…) ne sont pas normalisés : le CDC n'en impose aucun.
- **Départs critiques** (matrice « risque de départ × impact de la perte ») : on croise la **probabilité qu'une personne parte** (signaux : souhait de mobilité, fin de contrat) et **l'importance de sa perte** (poste clé, performance et potentiel forts). Ce sont des **signaux de dialogue**, jamais une prédiction ni un motif de décision individuelle.
- **GPEC** : anticiper les besoins en emplois et compétences à moyen terme. C. trav., art. L2242-20 : négociation obligatoire seulement à partir de **300 salariés** ; l'entreprise fictive compte ~100 personnes : démarche **volontaire, simplifiée**.
- **RGPD / droit** : un souhait de départ est une donnée sensible pour la relation de travail ; minimisation (RGPD art. 5.1.c), pas de décision fondée sur l'âge, la santé ou la situation familiale (C. trav., art. L1132-1). Voir « Points pour rgpd-securite ».

### 3. Règles proposées

### RG-ENT-81 — Performance de la 9-box : atteinte pondérée des objectifs
**Statut** : Abandonnée
**Validation** : 18/12/2026, écartée par Éloïse SCHMIT (« il faut respecter le cahier des charges » : la performance reste l'évaluation globale du dernier entretien annuel signé, CDC §8.5, RG-ENT-19 inchangée). Seule survit l'idée d'un repère d'information, sans effet sur la case (Q-ENT-18b).
**Source** : demande de la collègue (18/12/2026) ; CDC §8.4 et §8.5 ; RG-ENT-08, 15, 18, 31, 70. **Écart au CDC §8.5** (performance = note globale) : déclencheur de validation humaine.
**Règle** : pour une personne évaluable (RG-ENT-31), la **performance** est l'**atteinte pondérée** de ses objectifs : `performance % = Σ (poids_i × avancement_i) ÷ 100`, sur les objectifs du **dernier entretien annuel signé**, avec l'avancement de chacun (RG-ENT-70 : Atteint = 100 %, « en cours » = son % saisi, Non démarré = 0 %). Elle se range en 3 colonnes par deux **seuils** (paramètres uniques, proposés : **moins de 60 %** = faible, **60 % à moins de 90 %** = moyenne, **90 % et plus** = forte). **Repli** : sans objectifs mesurés, la colonne vient de l'évaluation globale signée (`colonne9box`, comme aujourd'hui) et la case porte la mention « Repère : évaluation globale ». Le **potentiel** reste un axe séparé (1 à 3) : on **ne calcule pas** de moyenne entre performance et potentiel.
**Rôles concernés** : RH_ADMIN (toute l'entreprise), MANAGER (sa ligne) ; jamais le COLLABORATEUR, jamais sa propre case (RG-ENT-26 inchangée).
**Cas limites** :
- Poids ≠ 100 % : impossible sur un entretien signé (RG-ENT-08) ; sinon la personne reste « non positionnée ».
- Un objectif sans avancement saisi : compté **0 %** et signalé « avancement non renseigné ».
- Seuil pile (60,0 % ou 90,0 %) : colonne supérieure.
**Critères d'acceptation** :
- **Étant donné** 1048 avec trois objectifs de poids 50 %, 30 % et 20 % (poids de l'exemple, fictifs) et des avancements de 70 %, 100 % et 0 %, **quand** la RH ouvre Talents, **alors** sa performance est **65 %** (0,5 × 70 + 0,3 × 100 + 0,2 × 0), donc la colonne « Performance moyenne ».
- **Étant donné** 1052 avec un seul objectif de 100 % atteint à 100 %, **alors** performance 100 %, colonne « Performance forte ».
- **Étant donné** 1004 (collaborateur), **quand** il appelle les données de la 9-box par URL ou appel direct, **alors** refus tracé.
**Simplification assumée** : seuils fixes à 60 % et 90 % (aucun référentiel officiel) ; pas de moyenne de plusieurs années.

### RG-ENT-82 — Potentiel proposé en entretien, confirmé par la RH
**Statut** : Abandonnée
**Validation** : 18/12/2026, écartée par Éloïse SCHMIT (CDC §8.5 : le potentiel est défini par le RH_ADMIN seul ; RG-ENT-18 et 23 inchangées).
**Règle** (si l'option B de Q-ENT-19 est retenue) : à la **soumission** d'un entretien annuel, l'évaluateur peut indiquer un **potentiel proposé** de 1 à 3, avec un court motif (200 caractères). Il est **invisible de la personne évaluée** (jamais dans le PDF signé ni dans « Mes entretiens »). La RH le **confirme ou le modifie** (RG-ENT-23, en lot) : seule la valeur **confirmée** entre dans la 9-box. Tant qu'elle n'est pas confirmée, la personne reste « non positionnée : potentiel à confirmer ».
**Rôles concernés** : MANAGER évaluateur (propose), RH_ADMIN (confirme), COLLABORATEUR (jamais).
**Cas limites** : l'évaluateur est une RH qui s'évalue elle-même : impossible (D-031) ; proposition modifiée après soumission : refusée.
**Critère d'acceptation** : **Étant donné** 1002 qui propose 3 pour 1004 à la soumission, **quand** 1004 ouvre son entretien et son PDF, **alors** aucune trace du potentiel ; **quand** 1091 ouvre « Non positionnés », **alors** 1004 y figure avec « potentiel à confirmer : 3 ».
**Simplification assumée** : aucune.

### RG-ENT-83 — Ajustement motivé du positionnement en cours d'année
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (question Q-ENT-20, **reformulée le 18/12/2026 : l'ajustement porte sur le potentiel, jamais sur la case ni sur la performance, pour respecter le CDC §8.5**)
**Source** : demande de la collègue (18/12/2026) ; RG-ENT-81 ; D-031 (personne ne s'évalue soi-même).
**Règle** : la RH peut **déplacer** une personne d'une case à l'autre **sans attendre le prochain entretien**, en choisissant un **motif dans une liste fermée** (« Objectif fixé trop élevé », « Changement de poste ou de périmètre », « Événement exceptionnel de l'année », « Erreur de saisie corrigée ») et un **commentaire de 200 caractères** obligatoire. La case ajustée est marquée **« Ajusté »** (mot + icône) avec la date et l'auteur, et reste valable **jusqu'au prochain entretien annuel signé**, qui **recalcule** la case. Chaque ajustement est **tracé** (qui, quand, ancienne case, nouvelle case, motif) et le **calcul d'origine reste lisible** à côté (« Calculé : Performance moyenne × Potentiel fort »). Le collaborateur n'en est **jamais informé**.
**Rôles concernés** : RH_ADMIN en vue RH seulement (le manager peut le **demander** par un message à la RH, hors périmètre de codage).
**Cas limites** : ajustement vers la case calculée : ignoré ; personne qui devient inactive : ajustement clos ; sa propre case : impossible.
**Critère d'acceptation** : **Étant donné** 1048 calculée en « Performance moyenne × Potentiel fort », **quand** 1091 la déplace en « Performance forte × Potentiel fort » avec le motif « Objectif fixé trop élevé » et un commentaire, **alors** la case affiche « Ajusté le JJ/MM/AAAA par 1091 », la case calculée reste consultable, et une trace existe ; **quand** 1002 ou 1004 appelle l'ajustement directement, **alors** refus tracé ; **quand** un nouvel entretien annuel est signé, **alors** l'ajustement est clos.
**Simplification assumée** : pas de comité de calibration ni de double validation.

### RG-ENT-84 — Départs critiques (matrice « risque de départ × impact de la perte »)
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (questions Q-ENT-21 à Q-ENT-23)
**Source** : demande de la collègue (18/12/2026) ; RG-ENT-39, 65, 81 ; Q-ENT-14 (A : fin de contrat du CSV) ; L1132-1.
**Règle** (si l'option A de Q-ENT-21 est retenue) : un graphique à deux axes place chaque personne évaluable : **abscisse = risque de départ** (Faible, Moyen, Élevé) et **ordonnée = impact de la perte** (Faible, Moyen, Élevé). **Risque** : « Élevé » si fin de contrat dans les **12 mois** ou souhait « changer de métier » ou « mobilité géographique » à l'horizon « moins d'1 an » ; « Moyen » pour l'horizon « 1 à 2 ans » ; sinon « Faible ». **Impact** : « Élevé » si la personne est **titulaire d'un poste clé** (RG-ENT-65) ; « Moyen » si elle est en **Performance forte ou Potentiel fort** ; sinon « Faible ». Les cases « Risque élevé × Impact élevé » forment la liste **« Départs critiques »**. Libellé de lecture permanent : « Signaux issus des entretiens et des contrats, pas une prédiction. » **Aucune question « souhaitez-vous partir ? » n'est ajoutée** à l'entretien.
**Rôles concernés** : RH_ADMIN en vue RH, **nominatif** ; MANAGER : **compteurs** de sa ligne, sans nom (Q-ENT-23) ; jamais le COLLABORATEUR.
**Cas limites** : freelances et stagiaires exclus (RG-ENT-31) ; personne sans entretien signé : risque calculé, impact « Faible » ; fin de contrat dépassée : personne non évaluable.
**Critère d'acceptation** : **Étant donné** 1073, titulaire du poste clé « Responsable logistique » (RG-ENT-75), avec un souhait « changer de métier — moins d'1 an » (exemple fictif), **quand** 1091 ouvre « Départs critiques », **alors** 1073 est dans « Risque élevé × Impact élevé » ; **quand** 1004 appelle les données par URL ou appel direct, **alors** refus tracé et **aucun nom** dans la réponse du manager 1002.
**Simplification assumée** : critères fixes, sans pondération ni apprentissage ; horizon maximal 12 mois (aucune donnée à 5 ans).

### RG-ENT-85 — Compétences critiques
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (question Q-ENT-24)
**Source** : demande de la collègue (18/12/2026) ; RG-ENT-65, 68 ; `competences_cles` de la fiche ; RG-ENT-39 (compétences à développer).
**Règle** (si l'option A de Q-ENT-24 est retenue) : une compétence est **critique** quand elle est **requise par au moins un poste clé** (compétences des titulaires et des offres de même intitulé, `competencesDuPoste`) **et** portée par **au plus 2 personnes actives** (paramètre unique). Graphique : **abscisse = nombre de personnes qui la portent**, **ordonnée = nombre de postes clés qui la requièrent**, une bulle par compétence ; zone d'alerte en haut à gauche. Un volet « Besoins » compte aussi, par compétence, les **personnes qui souhaitent la développer** (RG-ENT-39), **sans les nommer**.
**Rôles concernés** : RH_ADMIN en vue RH ; MANAGER : compteurs de sa ligne ; jamais le COLLABORATEUR.
**Cas limites** : compétence orthographiée de deux façons : rapprochement par normalisation (comme `competencesManquantes`) ; aucune donnée : message « Aucune compétence critique pour le moment ».
**Critère d'acceptation** : **Étant donné** une compétence requise par 2 postes clés et portée par 1 seule personne active (1073), **alors** elle figure dans la zone d'alerte avec « 1 porteur · 2 postes clés » ; portée par 3 personnes, elle n'y figure pas.
**Simplification assumée** : pas de niveau de maîtrise ; la compétence est « portée » si elle est listée sur la fiche.

### RG-ENT-86 — Filtres des statistiques de la page Talents
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (question Q-ENT-25)
**Règle** : la grille 9-box, les départs critiques et les compétences critiques partagent **les mêmes filtres**, conservés dans l'adresse : **service** (existe), **manager** (nouveau : toute la ligne de cette personne, D-006) et **campagne ou année** (nouveau : comparer 2025 et 2026). Un seul filtre actif de chaque sorte ; la sélection est relue et **validée côté serveur** (valeur inconnue = « Tous »). **Seuil de petit effectif** : un agrégat sur **moins de 5 personnes** n'affiche que « effectif trop petit » (PT-07, D-499), sauf la **liste nominative** que la personne connectée a déjà le droit de lire (RG-ENT-31).
**Rôles concernés** : RH_ADMIN (tous les filtres) ; MANAGER (filtre manager = sa propre ligne seulement, pas de choix d'un autre manager).
**Critère d'acceptation** : **Étant donné** 1091, **quand** elle filtre par manager 1002, **alors** seules les personnes de sa ligne apparaissent ; **quand** 1002 ajoute `manager=1046` dans l'adresse, **alors** refus tracé ou retour à sa propre ligne.
**Simplification assumée** : un seul filtre de chaque sorte à la fois.

### RG-ENT-87 — Le mot « Soumis » expliqué
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (question Q-ENT-26). Les statuts du CDC (Brouillon, En cours, Soumis, Signé) **ne changent pas**.
**Règle** : partout où « Soumis » s'affiche (pastille, frise, filtre, vue manager et vue RH), une **aide courte** dit : « **Soumis : le manager a terminé et envoyé ; la personne évaluée doit prendre connaissance, puis signer.** » La pastille garde son mot, son icône et sa couleur bleue (information jamais portée par la seule couleur). Aucune règle de statut ne change.
**Rôles concernés** : tous les rôles qui voient une pastille d'entretien.
**Critère d'acceptation** : **Étant donné** l'entretien Soumis de 1042 (évaluateur 1046), **quand** 1046, 1091 ou 1042 survolent ou ouvrent l'aide de la pastille, **alors** la phrase ci-dessus s'affiche, **et** le statut stocké reste `soumis`.
**Simplification assumée** : aucune.

### RG-ENT-88 — Suivi de campagne en graphique
**Statut** : Validée
**Validation** : 18/12/2026 (D-671, Éloïse SCHMIT) ; avant : non validée (aucune règle de calcul nouvelle : présentation des comptes de RG-ENT-12 et 73)
**Règle** : le suivi de campagne et le Pilotage affichent, en plus des chiffres, un **graphique en barres empilées** par campagne : Brouillon, En cours, Soumis, Signé, Non réalisé. Chaque segment porte son **libellé et son nombre** (pas la couleur seule) ; un tableau équivalent reste lisible au clavier et au lecteur d'écran. Aucune donnée nouvelle, aucune note, aucun potentiel.
**Rôles concernés** : RH_ADMIN en vue RH ; MANAGER : sa ligne (comptes seulement).
**Critère d'acceptation** : **Étant donné** « Entretien annuel 2027 » avec 66 brouillons, **quand** 1091 ouvre le Pilotage, **alors** la barre affiche « Brouillon 66 » et le total de la campagne ; la réponse du serveur ne contient ni bilan ni note.
**Simplification assumée** : aucune.

### 4. Questions fermées à trancher (une réponse = une lettre)

**Q-ENT-18 — D'où vient la performance de la 9-box ?** *(à confirmer : j'ai compris « performance = atteinte pondérée des objectifs de l'année ; potentiel à part »)*
- **A** : rester sur l'**évaluation globale signée** (CDC §8.5, déjà livré). Zéro écart, mais la grille ne reflète pas les objectifs.
- **B (recommandée)** : **atteinte pondérée des objectifs** (RG-ENT-81), avec **repli** sur l'évaluation globale. Cohérent avec les objectifs mesurables déjà livrés (RG-ENT-70) ; écart au CDC à consigner.
- **C** : **moyenne** de l'atteinte pondérée et de l'évaluation globale normalisée. Plus nuancé, mais deux notes à expliquer en soutenance.
Question de lecture pour vous : « moyenne pondérée entre potentiel et performance » veut-elle dire **une seule jauge** (fusion) ? Je le déconseille : une 9-box a **deux axes**.

**Q-ENT-19 — Qui donne le potentiel ?**
- **A** : la **RH seule**, comme le CDC (déjà livré).
- **B (recommandée)** : le **manager le propose** à la soumission, la **RH confirme** (RG-ENT-82) : le potentiel « sort de l'entretien » sans que la RH le devine seule.
- **C** : le manager le saisit directement, sans confirmation RH : écart plus fort, risque de dérive d'un manager à l'autre.

**Q-ENT-20 — Qui peut ajuster en cours d'année, et jusqu'à quand ?**
- **A (recommandée)** : **RH seule**, motif d'une liste fermée + commentaire de 200 caractères, valable **jusqu'au prochain entretien signé** (RG-ENT-83).
- **B** : le manager propose, la RH valide (deux étapes) : plus de contrôle, plus d'écrans.
- **C** : ajustement sans date de fin (permanent) : risque de case figée.

**Q-ENT-21 — Que veut dire « départ critique » ?**
- **A (recommandée)** : **signaux existants** (fin de contrat sous 12 mois, souhait de changer de métier ou de mobilité à moins d'1 an) **croisés avec l'impact** (poste clé, performance ou potentiel forts) (RG-ENT-84). Aucune donnée nouvelle.
- **B** : ajouter dans l'entretien une question « envisagez-vous de quitter l'entreprise ? ». Plus direct, mais **donnée sensible** nouvelle, écart au CDC, réponses peu fiables, et modification de la structure du formulaire (non sans votre validation).
- **C** : seulement les **fins de contrat** (Q-ENT-14 A). Très simple, mais ne couvre pas les CDI.

**Q-ENT-22 — Où placer les deux nouveaux graphiques ?**
- **A (recommandée)** : dans la page **Talents**, par un sélecteur « Grille 9-box · Départs critiques · Compétences critiques » : **pas d'onglet en plus**.
- **B** : un onglet « Stratégie » à part : plus visible, mais un onglet de plus.

**Q-ENT-23 — Qui voit les départs critiques nominativement ?**
- **A (recommandée)** : **RH seule**, nominatif ; le manager voit seulement des **compteurs** de sa ligne (masqués sous 5).
- **B** : le manager voit les noms de **sa** ligne. Utile en réunion, mais expose des signaux sensibles à plus de monde.
- **C** : personne n'est nommé, seulement des effectifs : plus sûr, moins utile.

**Q-ENT-24 — Que veut dire « compétence critique » ?**
- **A (recommandée)** : **requise par un poste clé et portée par 2 personnes actives au plus** (RG-ENT-85).
- **B** : compétences les plus souvent **« à développer »** dans les souhaits (besoin de formation, sans lien avec les postes clés).
- **C** : A et B ensemble sur deux graphiques : plus complet, plus long à défendre.

**Q-ENT-25 — Quel troisième filtre en plus de service et manager ?**
- **A (recommandée)** : **campagne ou année** (comparer deux années, utile pour montrer une évolution à un manager).
- **B** : **type de contrat** (CDI, CDD, alternance).
- **C** : aucun troisième filtre.

**Q-ENT-26 — Comment lever la confusion sur « Soumis » ?**
- **A (recommandée)** : **aide courte** sur la pastille, statut inchangé (RG-ENT-87). Reste conforme au CDC.
- **B** : renommer en « À signer par la personne évaluée » : plus clair, mais **écart au CDC** (statuts imposés).
- **C** : A + libellé complété « Soumis — en attente de la personne » dans la liste.

**Question sur les formulaires (point 8) — à traiter avec l'équipe, non numérotée comme règle** : la collègue juge inutile d'avoir plusieurs formulaires (10 modèles par famille + un générique, RG-ENT-39 et suivantes). Options : **A (recommandée)** conserver les modèles mais **ne plus en ajouter**, les objectifs types restant des suggestions modifiables ; **B** un **modèle unique** (objectifs saisis librement) : plus simple, mais retire du code déjà livré et testé ; **C** ne rien changer. Rien n'est modifié sans votre validation explicite (sujet déjà noté « à rediscuter »).

### 5. Stratégie « dans 5 ans, que se passe-t-il ? » : ce qu'on peut défendre honnêtement

Les entretiens donnent trois **signaux d'anticipation** : (1) souhaits d'évolution (type, horizon, poste visé, compétences à développer) ; (2) plan de succession (postes clés, successeurs, horizons) ; (3) fins de contrat. Les **départs critiques** croisent (1) et (3) avec l'impact ; les **compétences critiques** croisent (2) avec les fiches. **Limite à dire en soutenance** : les horizons saisis ne dépassent pas « 3 ans et plus » ; le module parle donc d'**anticipation à 12 mois et de vigilance à 3 ans**, pas de prévision à 5 ans. Ce n'est pas une GPEC obligatoire (moins de 300 salariés).

### 6. Compte rendu rh-metier

- **Règles créées** (toutes Proposées) : **RG-ENT-81 à 88**. **Questions** : **Q-ENT-18 à 26**, plus le point sur les formulaires.
- **Écarts au CDC à valider** : performance de la 9-box (RG-ENT-81, §8.5), potentiel proposé par le manager (RG-ENT-82, §8.5), plus tout renommage de statut (Q-ENT-26 B). Le reste est un **ajout** (graphiques, filtres, départs et compétences critiques) : **changement de périmètre** et **nouvel écran** : validation humaine obligatoire avant le code (CLAUDE.md §7).
- **Simplifications assumées** : seuils 60 % / 90 % ; critères fixes sans pondération ; horizon 12 mois ; pas de comité de calibration ; GPEC volontaire (< 300 salariés).
- **Décision proposée** : **D-670** (« 9-box pilotée par les entretiens, départs et compétences critiques, aide sur le mot Soumis ») après réponses ; numéro à revérifier avec les PR ouvertes.
- **Points pour rgpd-securite** : un **départ potentiel** est un signal sensible (art. 5.1.c, L1132-1) : nominatif RH seulement ; seuil de 5 pour tout agrégat ; ajustement et motif **jamais visibles du collaborateur** ni dans le PDF, l'historique, l'assistant ou les exports ; tracé de l'ajustement (qui, quand, ancienne et nouvelle case) ; la réponse du serveur au manager ne contient **aucun nom** dans les départs critiques ; filtre manager validé côté serveur (pas de choix d'un autre manager) ; durée de conservation des ajustements à fixer (proposition : 12 mois, comme D-499).
- **Points pour ux-ui** : code couleur **plus prononcé** de la 9-box (zones basse / moyenne / haute, **mot + icône**, jamais la couleur seule) ; sélecteur à trois vues dans Talents ; graphique de campagne avec tableau équivalent ; aide « Soumis » ; lire d'abord `docs/charte-graphique.md`, `docs/maquettes/design-system.md` et la méthode du skill **dataviz** (palette accessible).
- **Points pour product-owner** : à passer **avant** ux-ui : combien d'écrans en plus (cible : zéro onglet ajouté), clics pour « montrer à un manager sa situation » (filtre manager + 9-box en 2 clics).
- **Points pour qa-e2e** : refus par URL et appel direct pour 1004, 1002 et 1091 en vue collaborateur sur les 3 vues et l'ajustement ; manager sans nom dans « départs critiques » ; `manager=` forgé ; effectif < 5 masqué ; calcul 65 % de l'exemple 1048 (test Vitest) ; ajustement tracé puis clos par un nouvel entretien signé.
- **Ordre de travail proposé** (après vos réponses) : (1) RG-ENT-87 et 88 et la couleur de la 9-box (présentation, peu de risque), (2) RG-ENT-86 filtres, (3) RG-ENT-81 à 83 (calcul, potentiel, ajustement), (4) RG-ENT-84 et 85 (départs et compétences critiques).


### 7. Mise à jour du 18/12/2026 — le cahier des charges prime (réponse d'Éloïse SCHMIT)

**Décision d'Éloïse** : on **respecte le CDC** (on est noté dessus) et on **l'améliore sans le contredire**. Donc : **performance = évaluation globale signée, potentiel saisi par la RH** (inchangés). RG-ENT-81 et 82 sont **Abandonnées**. Les ajouts (graphiques, filtres, départs et compétences critiques) restent **en plus** du CDC, sans en modifier un point. **Nouvelle organisation voulue** : la page Talents reçoit des **sous-onglets** : un onglet **9-box** (visuel final, couleurs plus marquées, filtres), un onglet **Potentiel** des collaborateurs (saisie et non positionnés), et des parties **départs critiques** et **compétences critiques**. Questions révisées : **Q-ENT-18b, Q-ENT-20 (reformulée), Q-ENT-21 à 26** ; Q-ENT-18 et 19 sont **réglées** (CDC).


---

## 8. Piloter les entretiens en cours (28/12/2026) : RG-ENT-89 à 93

Source commune : CDC §8.1 (suivi des campagnes), §8.3 (workflow : Soumis → « Vu et pris connaissance » → « Finalisé » → Signé, signé non modifiable) ; `docs/produit/module-c-piloter-entretiens-2026-12-28.md` (39/50) ; **D-672** (Éloïse SCHMIT valide l'option A de Q-PIL-01 à 05 le 28/12/2026). Ces règles **ajoutent** des actions de pilotage ; elles ne contredisent aucune étape du CDC et ne touchent jamais à un entretien Signé. Aucune de ces règles n'ajoute d'écran ni d'onglet.

### RG-ENT-89 — Réaffecter l'évaluateur d'un entretien (cas J16)
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Q-PIL-02 A et Q-PIL-02b A, Éloïse SCHMIT)
**Source** : CDC §8.1 ; recette externe 15/12/2026 (J16) ; RG-ENT-26, 28, 29, 74 ; D-006 (ligne hiérarchique).
**Règle** :
1. Le **RH_ADMIN en vue RH**, et lui seul, peut remplacer l'évaluateur d'un entretien dont le statut est Brouillon, En cours ou Soumis, depuis la ligne de l'entretien dans le Pilotage ou le suivi de campagne (bouton « Changer d'évaluateur »).
2. Le **motif** est obligatoire, choisi dans une liste fermée (« Manager parti ou contrat terminé », « Manager absent durablement », « Réorganisation de l'équipe », « Erreur d'affectation corrigée ») avec un **commentaire de 200 caractères maximum** (obligatoire pour « Erreur d'affectation corrigée », facultatif sinon).
3. Le **nouvel évaluateur** est un MANAGER ou un RH_ADMIN **actif** (contrat en cours ou sans date de fin), **différent de la personne évaluée** (RG-ENT-26), et distinct de l'évaluateur actuel. Il voit l'entretien dans sa ligne de gestion (RG-ENT-28).
4. L'entretien **garde** son statut, ses saisies, ses objectifs et ses signatures partielles : seul l'évaluateur change. La **prochaine étape** (RG-ENT-29), la cloche (RG-ENT-74) et « À faire maintenant » sont recalculées pour le nouvel évaluateur. L'ancien évaluateur n'a plus aucun accès à cet entretien.
5. **Jamais** sur un entretien Signé, Annulé ou « Non réalisé » ; jamais sur la campagne d'un autre périmètre que la vue RH. L'**avancement ou le recul d'étape par la RH n'est pas retenu** (il contournerait la double validation du CDC §8.3).
6. Une **trace** est écrite (qui, quand, ancien et nouvel évaluateur, motif ; le commentaire n'est pas copié dans le journal général).
**Rôles concernés** : RH_ADMIN en vue RH ; MANAGER et COLLABORATEUR : refus serveur tracé (appel direct, URL modifiée).
**Cas limites** :
- Manager de l'entretien dont le contrat est échu (1007 ROUSSEAU, CDD au 28/05/2025, évaluateur de 1005) → proposé en tête de liste « à débloquer ».
- Nouvel évaluateur = la personne évaluée (1005 elle-même) → refusé.
- Entretien déjà Signé ou Annulé → bouton absent ; l'appel direct est refusé.
- Deux RH qui réaffectent en même temps → la seconde voit « l'évaluateur a déjà changé » et ne remplace rien.
- Campagne clôturée avec entretien non signé → réaffectation autorisée (c'est le cas d'usage).
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1005 BARON rattaché à 1007 ROUSSEAU (contrat échu), **quand** 1091 (RH_ADMIN, vue RH) choisit 1002 comme nouvel évaluateur avec le motif « Manager parti ou contrat terminé », **alors** l'entretien apparaît dans « À réaliser » de 1002, disparaît de celle de 1007, garde son statut et ses saisies, et une trace existe.
- **Étant donné** un entretien Signé, **quand** 1091 appelle la réaffectation par appel direct, **alors** le serveur refuse et trace le refus.
- **Étant donné** 1002 (MANAGER), **quand** il appelle la réaffectation, **alors** refus serveur ; **idem** 1005 (COLLABORATEUR).
- **Étant donné** 1091 en vue RH, **quand** il choisit comme nouvel évaluateur la personne évaluée, **alors** refus avec un message lisible.
**Simplification assumée** : pas de réaffectation par lot (reportée) ; pas de reprise de zéro.

### RG-ENT-90 — « Reprendre la main » avant « Vu et pris connaissance »
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Q-PIL-01 A, Éloïse SCHMIT)
**Source** : CDC §8.3 ; RG-ENT-09, 15, 29.
**Règle** :
1. L'**évaluateur** d'un entretien au statut **Soumis** peut le **renvoyer à l'état En cours** tant que la personne évaluée **n'a pas** validé « Vu et pris connaissance » (aucune date « Vu » enregistrée), depuis le panneau de l'entretien (bouton « Reprendre la main »).
2. Un **motif** est obligatoire (liste fermée : « Erreur de saisie », « Information manquante », « Demande de la personne évaluée ») avec un commentaire de 200 caractères maximum, facultatif.
3. Les saisies, les objectifs et les notes sont **conservés** ; seul le statut revient à En cours. La personne évaluée voit dans l'application « Ton manager a rouvert ton entretien pour le corriger » (aucune note ni commentaire dans ce message).
4. **Jamais** après « Vu et pris connaissance » ni après Signé : la validation de la personne n'est **jamais effacée** (CDC §8.3). Le manager ne peut pas non plus reprendre la main sur un entretien dont il n'est plus l'évaluateur.
5. Une trace est écrite (qui, quand, motif en liste fermée).
**Rôles concernés** : MANAGER évaluateur, RH_ADMIN évaluateur en vue de gestion (RG-ENT-28 : jamais son propre entretien) ; le COLLABORATEUR est seulement informé.
**Cas limites** :
- La personne valide « Vu » au même instant : le serveur tranche sur l'état en base ; si « Vu » existe, la reprise est refusée (« Ton collaborateur a déjà pris connaissance »).
- Entretien Soumis depuis plus de 7 jours : reprise autorisée ; l'inactivité (RG-ENT-29) repart de zéro.
- Reprise puis nouvelle soumission : un nouveau cycle « Soumis → Vu → Finalisé » ; la double validation reste complète.
- Entretien signé : bouton absent, appel direct refusé.
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1010 ROUSSEL, évaluateur 1002, Soumis le 22/12/2026 sans « Vu », **quand** 1002 choisit « Erreur de saisie », **alors** le statut passe à En cours, les saisies sont inchangées, 1010 voit le message de réouverture, et une trace existe.
- **Étant donné** le même entretien avec « Vu » enregistré le 23/12/2026, **quand** 1002 appelle la reprise, **alors** le serveur refuse.
- **Étant donné** 1010 (COLLABORATEUR) ou un autre manager que 1002, **quand** il appelle la reprise, **alors** refus serveur.
**Simplification assumée** : pas de reprise après « Vu » (option B écartée).

### RG-ENT-91 — Rappel de signature du manager à la personne évaluée
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Q-PIL-04 A, Éloïse SCHMIT)
**Source** : CDC §8.3 (double validation) ; RG-ENT-24, 60 (modèle de la relance), 74.
**Règle** :
1. L'évaluateur peut **rappeler** la personne évaluée tant que l'entretien est **Soumis sans « Vu »** (seule étape où la personne doit agir), depuis la ligne de « Mon équipe » ou « À réaliser » (bouton « Rappeler »).
2. **Un rappel par entretien et par jour**, dans l'application seulement (cloche et « À faire maintenant » de la personne évaluée) ; **aucun e-mail**. Texte unique : « Ton entretien t'attend : prends connaissance du formulaire pour le signer. » Aucune note, aucun commentaire, aucune donnée d'évaluation.
3. Le rappel disparaît quand la personne valide « Vu », quand le manager reprend la main (RG-ENT-90), ou à la signature.
4. Une trace est écrite (qui, quand, entretien) ; le second rappel du même jour crée « déjà rappelé aujourd'hui », sans nouvelle ligne.
**Rôles concernés** : MANAGER et RH_ADMIN évaluateurs (RG-ENT-28) ; la personne évaluée reçoit.
**Cas limites** :
- Entretien Brouillon, En cours, Signé ou Annulé → bouton absent.
- Personne évaluée devenue inactive → bouton absent.
- Rappel envoyé à 23 h 55 puis demandé à 00 h 05 → deux jours calendaires distincts : autorisé (fuseau Europe/Paris).
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1010 Soumis le 22/12/2026 sans « Vu », **quand** 1002 clique « Rappeler » le 29/12/2026, **alors** 1010 lit le rappel dans sa cloche ; **quand** 1002 recommence le même jour, **alors** « déjà rappelé aujourd'hui » et aucune ligne de plus.
- **Étant donné** 1010 qui valide « Vu » le 30/12/2026, **quand** il ouvre la cloche, **alors** le rappel a disparu.
- **Étant donné** un manager tiers, **quand** il appelle le rappel, **alors** refus serveur.
**Simplification assumée** : aucune notification externe (RGPD, pas de compte d'envoi).

### RG-ENT-92 — Rappel de préparation à J-3
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Q-PIL-05 A, Éloïse SCHMIT)
**Source** : CDC §11 (alertes visibles dès la connexion), §8.2 ; RG-ENT-67, 71, 74.
**Règle** :
1. Pour un entretien **planifié** (créneau accepté, RG-ENT-71) dont la **préparation de la personne évaluée n'est pas faite**, une ligne de rappel apparaît dans sa cloche et dans « À faire maintenant » à partir de **J-3 calendaires** avant la date du créneau (J-3 = date du créneau moins 3 jours) et jusqu'à la tenue de l'entretien.
2. « Préparation faite » = l'auto-évaluation (RG-ENT-67) est enregistrée. Texte : « Ton entretien avec <évaluateur> a lieu le JJ/MM/AAAA : prépare-le avant. » Lien vers l'entretien. Aucune donnée d'évaluation.
3. Calcul **côté serveur** à l'ouverture de la cloche (pas de tâche planifiée supplémentaire), selon le même principe que RG-ENT-74 (qui continue d'afficher le rappel d'entretien à 7 jours : les deux lignes ne se doublent pas, la plus proche prime).
**Rôles concernés** : COLLABORATEUR évalué (vue Collaborateur) ; jamais en vue RH ou Manager pour son propre entretien (RG-ENT-28).
**Cas limites** :
- Créneau accepté à moins de 3 jours → le rappel apparaît dès l'acceptation.
- Auto-évaluation déjà enregistrée → aucun rappel.
- Créneau un lundi : J-3 tombe le vendredi précédent ; un week-end ou un jour férié ne décale rien (jours calendaires).
- Entretien annulé, signé, passé, ou sans créneau accepté → aucun rappel.
**Critères d'acceptation** :
- **Étant donné** l'entretien de 1010 planifié le 05/01/2027 à 10 h et son auto-évaluation vide, **quand** il ouvre la cloche le 02/01/2027, **alors** il lit le rappel de préparation ; **le 01/01/2027**, **alors** aucun rappel de préparation.
- **Étant donné** la même situation avec l'auto-évaluation enregistrée, **alors** aucun rappel.
- **Étant donné** l'entretien annulé, **alors** aucun rappel.
**Simplification assumée** : jours calendaires, sans tenir compte des jours fériés ni des congés de la personne.

### RG-ENT-93 — Enregistrement automatique du formulaire
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Q-PIL-03 A, Éloïse SCHMIT)
**Source** : CDC §8.2 (formulaire d'entretien), §8.3 ; RG-ENT-09, 15.
**Règle** :
1. Pendant la saisie d'un formulaire **modifiable** (statut En cours, ou Brouillon une fois commencé), l'application **enregistre les saisies toutes les 2 minutes** si elles ont changé, sans action de l'utilisateur ; l'écran indique « Enregistré à hh:mm » (aucune fenêtre intrusive).
2. L'enregistrement automatique **ne change jamais le statut**, **ne soumet pas**, **ne notifie personne** et **n'écrit pas de trace de journal** à chaque passage ; le bouton « Enregistrer » existant garde son comportement (RG-ENT-09).
3. **Version la plus récente** : si le formulaire a été enregistré ailleurs (autre onglet, autre appareil, ou autre évaluateur après réaffectation) depuis le chargement, l'enregistrement automatique **n'écrase rien** ; l'écran affiche « Ce formulaire a été modifié ailleurs : recharge la page pour ne rien perdre. »
4. **Jamais** sur un entretien Soumis, Signé, Annulé ou verrouillé (RG-ENT-90 doit d'abord le rouvrir) ; en cas de perte de connexion, l'écran indique « Non enregistré, nouvelle tentative dans 2 minutes » et conserve la saisie à l'écran.
5. Les droits sont contrôlés côté serveur à chaque enregistrement : un évaluateur qui n'est plus évaluateur (RG-ENT-89) est refusé.
**Rôles concernés** : MANAGER et RH_ADMIN évaluateurs ; COLLABORATEUR pour son auto-évaluation (RG-ENT-67).
**Cas limites** :
- Aucun changement depuis le dernier enregistrement → aucun appel.
- Formulaire soumis dans l'intervalle → l'enregistrement automatique est refusé silencieusement ; la soumission l'emporte.
- Poids des objectifs ≠ 100 % → l'enregistrement automatique conserve la saisie en brouillon ; seule la soumission exige 100 % (RG-ENT-15).
**Critères d'acceptation** :
- **Étant donné** 1002 qui remplit l'entretien de 1010 (En cours) et modifie un commentaire à 10 h 00, **quand** 2 minutes passent, **alors** « Enregistré à 10 h 02 », le statut reste En cours et aucune notification n'est créée.
- **Étant donné** un entretien modifié ailleurs à 10 h 01, **quand** l'enregistrement automatique part à 10 h 02, **alors** rien n'est écrasé et l'avertissement s'affiche.
- **Étant donné** un entretien Soumis, **quand** l'appel d'enregistrement automatique arrive, **alors** le serveur refuse.
**Simplification assumée** : pas de fusion de versions (la version la plus récente gagne).

### RG-ENT-94 — Alertes de pilotage dans l'accueil de la RH et compteurs du Pilotage cliquables
**Statut** : Validée
**Validation** : 28/12/2026 (D-672, Éloïse SCHMIT : « les deux, compteurs cliquables et alertes dans l'accueil RH »)
**Source** : CDC §11 (alertes visibles dès la connexion) ; RG-ENT-73, 89 ; D-141 (la RH n'a pas de ligne d'entretien annuel à conduire : ces lignes sont des alertes de pilotage, pas des entretiens à conduire).
**Règle** :
1. Dans la carte « À faire maintenant » de la **vue RH** (RH_ADMIN seulement), deux lignes d'attention : « N entretiens à débloquer : l'évaluateur n'est plus en poste » (lien « Changer d'évaluateur » vers le bloc « À débloquer » du Pilotage) et « N évaluateurs en retard sur une campagne dont la clôture est dépassée » (lien « Relancer » vers « À relancer en premier »). Une ligne n'existe que si son nombre est supérieur à 0.
2. Ces lignes ne contiennent que des nombres : aucun nom, aucun contenu d'entretien. Jamais en vue Manager ni Collaborateur.
3. Chaque compteur du Pilotage (RG-ENT-73) porte un lien qui mène à la section qui le détaille (campagnes, ou évaluateurs à relancer).
4. Le nouvel évaluateur désigné (RG-ENT-89) est prévenu : la ligne « Nouvel entretien à réaliser » de son accueil (RG-ENT-74) l'inclut dès que l'entretien lui est affecté.
**Rôles concernés** : RH_ADMIN (alertes, compteurs) ; MANAGER ou RH évaluateur (nouvel entretien).
**Cas limites** : zéro entretien à débloquer et zéro évaluateur en retard → aucune ligne ; lecture du pilotage en panne → la ligne concernée est omise, l'accueil ne casse pas.
**Critères d'acceptation** :
- **Étant donné** 1 entretien de 1002 dont l'évaluateur a quitté l'entreprise, **quand** la RH ouvre son accueil, **alors** « 1 entretien à débloquer » apparaît avec « Changer d'évaluateur ».
- **Étant donné** un manager en vue Manager, **quand** il ouvre son accueil, **alors** aucune de ces deux lignes n'apparaît.
**Simplification assumée** : aucune.

### RG-ENT-95 — Rapport exportable du suivi des objectifs de l'équipe (manager)
**Statut** : Validée
**Validation** : 28/12/2026 (D-673, Éloïse SCHMIT : « Valider, coder ») avec les réponses recommandées Q-RAP-01 A, 02 A (Excel et CSV, pas de PDF), 03 A, Q-RGPD-C-13 A, 14 A (filtre dans le fichier), Q-UX-RAP-01 A
**Source** : CDC §8.4 (suivi des objectifs en cours d'année) et §11 (au moins un export PDF lié au module) ; RG-EXP-05 à 08 ; idée n° 5 de `docs/produit/inspirations-process-performance-2026-12-18.md` (inspiration seulement).
**Règle** :
1. Le MANAGER exporte, depuis « Mon équipe » (onglet existant, aucun onglet de plus) ; le RH_ADMIN, depuis l'onglet « Pilotage » existant, le **suivi des objectifs de sa ligne hiérarchique** (D-006) : une ligne par objectif du dernier entretien annuel signé de chaque personne. Le RH_ADMIN l'exporte pour toute l'entreprise, avec les filtres existants (service, manager, campagne).
2. **Colonnes** : Nom, Prénom, Service, Campagne, **Intitulé de l'objectif**, **Poids (%)**, **Échéance**, **Avancement (%)**, **Statut de l'objectif** (À faire, En cours, Atteint, Non atteint), **En retard** (Oui ou Non). Format **Excel (feuille unique) ou CSV**, par le moteur d'export existant (le PDF exigé par le CDC §11 est déjà fourni par l'entretien signé ; pas de PDF pour ce rapport, voir Q-RAP-02).
3. **Jamais exporté** : potentiel, position 9-box, évaluation globale et niveaux, notes et commentaires de l'évaluateur ou de la personne, commentaires d'avancement, souhaits, salaire, date de naissance. **Un manager n'exporte jamais ses propres objectifs dans ce rapport** (RG-ENT-28 : « Mon équipe » ne contient que sa ligne hiérarchique).
4. Le périmètre, les filtres et le tri sont **recalculés côté serveur** ; la demande d'export est tracée (qui, quand, nombre de lignes), sans le contenu.
5. **Écart à RG-EXP-08 (point 2)** : cette règle autorise l'export de l'**intitulé, du poids et de l'avancement** des objectifs, aujourd'hui exclus de tout export. L'écart suppose la validation de l'équipe (déclencheur n° 1 de CLAUDE.md §7) et la mise à jour de RG-EXP-08.
**Rôles concernés** : MANAGER (sa ligne), RH_ADMIN (vue RH). COLLABORATEUR : aucun export.
**Cas limites** :
- Manager 1002 sans subordonné signé : bouton grisé avec « Aucun objectif signé dans ton équipe pour l'instant » ; aucun fichier vide.
- Personne dont l'annuel 2026 n'est pas signé : absente du rapport (les objectifs ne sont fixés qu'à la signature, RG-ENT-15).
- Objectif « dépassé » : avancement affiché tel quel (supérieur à 100 % possible, RG-ENT-40).
- Collaborateur sorti de l'entreprise : exclu du périmètre actif du manager.
**Critères d'acceptation** :
- **Étant donné** le manager 1002 dont l'équipe compte 4 personnes avec un annuel 2026 signé et 12 objectifs, **quand** il exporte le suivi des objectifs, **alors** le fichier contient 12 lignes, aucune colonne de commentaire ni d'évaluation, et aucune ligne d'une personne hors de sa ligne hiérarchique.
- **Étant donné** un COLLABORATEUR (1004), **quand** il appelle l'export par l'adresse directe, **alors** la réponse est « Accès refusé » et aucun fichier n'est produit.
- **Étant donné** le RH 1091 qui filtre le service IT, **quand** il exporte, **alors** seules les personnes du service IT figurent dans le fichier.
**Simplification assumée** : pas de graphique dans le fichier (RG-EXP, export des graphiques à cadrer) ; pas de planification d'envoi.

### RG-ENT-96 — « Poser une question à Jules » : sujets du module C pour le lot « Piloter » et les refontes
**Statut** : Validée
**Validation** : 28/12/2026 (D-673) : Éloïse SCHMIT « le 4 est à faire » puis délégation du soir (valider les points restants avec les skills) ; Q-JUL-C-01 A (les 9 sujets), Q-JUL-C-02 A (J-ENT-33 visible de la RH seule, sans citer le mot « potentiel » dans la réponse), Q-JUL-C-03 A (pas de sujet Talents de plus avant le gel). Codée le 28/12/2026 (`src/lib/assistant/sujets-ent.ts`, `tests/jules-sujets.test.ts`)
**Source** : D-100 (assistant à questions guidées, sans IA générative, réponses calculées côté serveur) ; `docs/regles/jules-contenu-process.md` ; sujets J-ENT-02 à J-ENT-24 existants ; RG-ENT-24, 62, 71, 83 à 94.
**Règle** :
1. Jules répond aux questions **fixes** ci-dessous, par un **texte écrit à l'avance** qui reprend une règle validée ; aucune lecture de donnée, aucun nom, aucune note, aucun potentiel. Un sujet = une question + une réponse courte (3 phrases au plus) + un lien vers l'écran concerné. Les sujets sont **filtrés par rôle côté serveur** : un rôle qui n'a pas le droit ne reçoit ni la réponse ni l'existence du sujet.
2. **Sujets proposés** (identifiants à partir de J-ENT-25) :
   - J-ENT-25 « Comment programmer un entretien ? » (MANAGER, RH_ADMIN évaluateur ; RG-ENT-62, 71, 72) ;
   - J-ENT-26 « Comment choisir la date de mon entretien ? » (personne évaluée ; RG-ENT-71) ;
   - J-ENT-27 « Comment changer l'évaluateur d'un entretien ? » (RH_ADMIN seulement, vue RH ; RG-ENT-89) ;
   - J-ENT-28 « Puis-je reprendre la main sur un entretien soumis ? » (MANAGER évaluateur, RH évaluateur ; RG-ENT-90) ;
   - J-ENT-29 « Comment rappeler une personne qui n'a pas signé ? » (évaluateur ; RG-ENT-91) ;
   - J-ENT-30 « Mon entretien s'enregistre-t-il tout seul ? » (évaluateur, personne évaluée ; RG-ENT-93) ;
   - J-ENT-31 « Où en est mon entretien (le parcours) ? » (personne évaluée, évaluateur ; plateau, D-672) ;
   - J-ENT-32 « Que signifie « à débloquer » dans le Pilotage ? » (RH_ADMIN seulement ; RG-ENT-89, 94) ;
   - J-ENT-33 « Comment corriger la position d'une personne dans la grille des talents ? » (formulé sans le mot « potentiel », mot interdit de Jules) (RH_ADMIN seulement ; RG-ENT-83).
3. Les mots déjà interdits de Jules (salaire, motif, etc.) restent refusés ; aucun texte ne les contient.
4. Chaque sujet figure dans le catalogue avec sa source (RG-ENT-xx) et son exemple de question ; un test vérifie que chaque source citée existe.
**Rôles concernés** : tous, chacun pour ses sujets.
**Cas limites** :
- COLLABORATEUR (1004) qui demande « Comment changer l'évaluateur d'un entretien ? » : réponse de refus habituelle de Jules (« Cette question ne concerne pas ton rôle »), sans fuite de la règle.
- Question reformulée avec des mots proches (« remplacer mon manager pour l'entretien ») : le sujet est trouvé par ses mots-clés ; sinon réponse « Je n'ai pas de réponse guidée » (comportement existant).
**Critères d'acceptation** :
- **Étant donné** le RH 1091 en vue RH, **quand** il demande « Comment changer l'évaluateur d'un entretien ? », **alors** Jules répond par le texte fixe de J-ENT-27 avec le lien vers « Pilotage ».
- **Étant donné** le manager 1002 en vue manager, **quand** il pose la même question, **alors** Jules ne donne pas la réponse (droit RH seul).
- **Étant donné** le collaborateur 1004, **quand** il demande « Où en est mon entretien ? », **alors** la réponse décrit les étapes sans citer aucune donnée personnelle.
**Simplification assumée** : aucune IA générative ; pas de mémoire de conversation (D-100).

### Questions fermées restantes (compte rendu rh-metier du 28/12/2026)
- **Q-PIL-06** — Quel nouvel évaluateur proposer par défaut à la RH ? A : le manager du manager (1094 pour 1007) · B : liste libre des managers et RH actifs · **Recommandation : A en tête de liste, puis B** (rapide, cohérent avec la ligne hiérarchique D-006).
- **Q-PIL-07** — Le rappel de signature compte-t-il dans l'indicateur « relances » du Pilotage (RG-ENT-73) ? A : non, simple message · B : oui. **Recommandation : A.**
- **Q-RAP-01** — Autoriser l'export de l'intitulé, du poids et de l'avancement des objectifs (écart à RG-EXP-08 point 2) ? A : oui, pour le manager (sa ligne) et la RH, jamais les commentaires · B : non, export de statut seulement (sans intitulé ni poids). **Recommandation : A** (c'est la valeur du rapport ; les données sont celles que le manager voit déjà dans « Mon équipe »).
- **Q-RAP-02** — Format : A : Excel et CSV, par le moteur d'export existant · B : ajouter un PDF maison (≈ 1 jour). **Recommandation : A** (le moteur ne produit pas de PDF ; l'export PDF exigé par le CDC §11 est déjà couvert par l'entretien signé et le kit de préparation).
- **Q-RAP-03** — Où placer le bouton ? A : dans « Mon équipe », à côté de l'export du suivi de campagne (aucun onglet de plus) · B : dans « Mes objectifs » de chaque personne. **Recommandation : A.**
- **Q-JUL-C-01** — Quels sujets garder parmi J-ENT-25 à 33 ? A : les 9 · B : seulement les 5 les plus visibles (25, 26, 27, 28, 31). **Recommandation : A** (texte fixe, faible risque).
- **Q-JUL-C-02** — Le sujet J-ENT-33 (corriger le potentiel) est-il visible de la RH seule ? A : oui · B : le retirer (sensible). **Recommandation : A.**
- **Q-JUL-C-03** — Faut-il ajouter des sujets pour Talents (départs et compétences critiques) ? A : non, pas avant le gel · B : oui. **Recommandation : A.**

---

## Idées issues de documents de process d'un grand groupe (instruction rh-metier du 28/12/2026, D-673) — **statut au 29/12/2026 : RG-ENT-97 à 99 « Validée » (97 « reprendre un objectif » et 99 « avis interne » codées) ; RG-ENT-100 « Proposée », gardée en tête, non développée**

> Origine : Éloïse SCHMIT, 28/12/2026 : « les 4 points, c'est intéressant ». Les documents fournis servent d'inspiration seulement (aucun contenu recopié, aucun nom d'entreprise ni de logiciel). Le CDC prime : chaque règle dit ce qui est dans le CDC et ce qui est un ajout de l'équipe.

### RG-ENT-97 — Reprendre un objectif non terminé dans l'annuel suivant
**Statut** : Validée
**Validation** : 28/12/2026 (D-673, Éloïse SCHMIT : « fais le 1, 2, 3, sans contredire le cahier des charges ») avec les réponses recommandées : Q-PRO-01 A.
**Source** : CDC §8.2 (section 3, objectifs N+1), §8.3 (non-modifiabilité) ; RG-ENT-10, 15, 40, 41, 70. **Ajout de l'équipe** (le CDC ne parle pas de report).
**Constat sur l'existant** : les objectifs d'une personne sont ceux de son **dernier annuel Signé** ; l'intitulé, l'indicateur, l'échéance, le poids et la cible sont **figés à la signature** (RG-ENT-10, 15, 40) ; seul l'avancement bouge, par « Mes objectifs » (RG-ENT-41). La mi-année (RG-ENT-58) **lit** cet avancement, elle ne modifie aucun objectif. **Il n'y a donc pas de report à mi-année à coder** : modifier un objectif signé violerait le CDC §8.3. Ce qui manque est seulement le **report d'un objectif non terminé vers le nouvel annuel**.
**Règle** : en section 3 d'un entretien **annuel** (Brouillon ou En cours), l'évaluateur peut **reprendre** un objectif de l'annuel Signé précédent de la même personne dont le statut est **En cours** ou **Non atteint** (jamais Atteint ni Non démarré). La reprise **copie l'intitulé et l'indicateur** ; **cible, échéance et poids sont à ressaisir** (nouvelle année, somme = 100 %, RG-ENT-09). L'objectif repris est marqué « Repris de 2026 ». L'entretien précédent reste inchangé.
**Rôles concernés** : MANAGER évaluateur, RH_ADMIN évaluateur désigné ; COLLABORATEUR : lecture.
**Cas limites** :
- Annuel précédent absent ou non signé : bouton absent.
- Évaluateur différent de celui de l'an passé : autorisé (il lit l'annuel signé de la personne qu'il évalue, RG-ENT-28).
- Objectif repris deux fois : refusé (une reprise par objectif).
- Total des objectifs > 5 : refus habituel (3 à 5, RG-ENT-09).
**Critères d'acceptation** :
- **Étant donné** 1004 dont l'annuel 2026 signé a 4 objectifs (1 Atteint, 2 En cours, 1 Non atteint), **quand** 1002 prépare l'annuel 2027, **alors** 3 objectifs sont proposés à la reprise (pas l'Atteint) et l'annuel 2026 reste identique.
- **Étant donné** un objectif repris sans poids, **quand** 1002 soumet, **alors** la soumission est refusée tant que la somme des poids n'est pas 100 %.
**Simplification assumée** : pas de report automatique ; un objectif repris n'a aucun lien de suivi avec l'ancien.

### RG-ENT-98 — Dates de campagne : indicatives pour la saisie
**Statut** : Validée
**Validation** : 28/12/2026 (D-673, Éloïse SCHMIT : « fais le 1, 2, 3, sans contredire le cahier des charges ») avec les réponses recommandées : Q-PRO-02 A.
**Source** : CDC §8.1 ; RG-ENT-02, 12, 59 ; J-ENT-21 (la clôture ne bloque pas la saisie).
**Constat sur l'existant** : la campagne a une **date de début** et une **date de clôture** (clôture > début, RG-ENT-02). La **clôture ne bloque pas la saisie** : après cette date, l'entretien reste modifiable et est seulement signalé « En retard » (RG-ENT-12). C'est déjà ce que fait le process de référence (« dates indicatives, sans effet bloquant »). La **date de début** sert à planifier le lancement ; l'entretien existe dès que la RH lance la campagne.
**Règle** : **aucun changement de comportement**. On ajoute seulement **l'explication à l'écran** : sous les deux dates de la création, une ligne « Ces dates guident le suivi : elles ne bloquent pas la saisie. Après la clôture, les entretiens non signés passent « En retard ». » (libellé à valider par ux-ui).
**Rôles concernés** : RH_ADMIN.
**Cas limites** : campagne mi-année sans date de début atteinte : lancement possible (la RH décide) ; clôture dépassée de 90 jours : toujours modifiable (aucune clôture automatique, D-024 inchangée).
**Critères d'acceptation** :
- **Étant donné** la campagne « Entretien annuel 2026 » clôturée le 31/03/2026, **quand** 1002 saisit le 05/04/2026 l'entretien en cours de 1004, **alors** la saisie est acceptée **et** l'entretien est signalé « En retard ».
**Simplification assumée** : aucune. **Conclusion : déjà conforme, seul un texte d'aide est à ajouter.**

### RG-ENT-99 — Avis interne d'une tierce personne (commentaire seul)
**Statut** : Validée
**Validation** : 28/12/2026 (D-673, Éloïse SCHMIT : « fais le 1, 2, 3, sans contredire le cahier des charges ») avec les réponses recommandées : Q-PRO-03 A, Q-PRO-04 B, Q-PRO-05 A. Maquette validée le 28/12/2026 avec les réponses Q-RGPD-C-09 A, 10 A, 11 B, 12 A et Q-UX-AVI-01 à 03 A.
**Source** : CDC §8.3 (« le collaborateur ne modifie pas les évaluations de son manager ») ; RG-ENT-26, 28 ; RGPD (minimisation). **Ajout de l'équipe**, hors CDC §8.
**Règle** : l'évaluateur peut **demander un avis** à **une personne interne** (collaborateur actif, MANAGER ou RH_ADMIN), **différente de la personne évaluée et de lui-même**, **avant « Vu et pris connaissance »**. La personne sollicitée voit **le bilan de l'année et la section 4 uniquement** (pas les notes, pas l'évaluation globale, pas le potentiel), et laisse **un commentaire texte** (1 000 caractères au plus) **sans rien modifier**. Le commentaire est **visible de l'évaluateur seulement** ; il **n'est ni signé, ni dans le PDF signé, ni visible de la personne évaluée**, sauf si l'évaluateur choisit de le reprendre dans son propre bilan. **Aucun e-mail** : la demande arrive dans la cloche. **Aucune personne externe**. **Une seule demande en attente par entretien**.
**Rôles concernés** : MANAGER évaluateur (demande, lit), RH_ADMIN évaluateur désigné (idem), collaborateur sollicité (écrit un commentaire), RH_ADMIN (lecture du fait qu'une demande existe, jamais du texte).
**Cas limites** :
- Sollicité = personne évaluée : refusé « Tu ne peux pas demander cet avis à la personne évaluée ».
- Sollicité inactif ou devenu freelance : refusé.
- Entretien Vu ou Signé, ou annulé : demande impossible ; une demande en attente disparaît (aucun commentaire stocké après coup).
- Sollicité hors ligne hiérarchique de l'évaluateur : autorisé (c'est le but, par exemple un manager matriciel), mais il ne voit que la vue limitée ci-dessus.
- Sollicité qui ne répond pas : la demande reste « En attente », l'entretien n'est pas bloqué.
**Critères d'acceptation** :
- **Étant donné** l'entretien En cours de 1004 évalué par 1002, **quand** 1002 sollicite 1010 (service voisin), **alors** 1010 reçoit une notification, voit le bilan et la section 4, n'a **aucun accès** aux notes ni à l'évaluation, et 1004 ne voit rien.
- **Étant donné** 1010 qui a commenté, **quand** 1002 fait « Vu et pris connaissance », **alors** le commentaire n'apparaît pas dans le PDF signé.
- **Étant donné** 1004 (personne évaluée), **quand** il appelle directement le commentaire de 1010, **alors** il est refusé et le refus est tracé.
**Simplification assumée** : pas de co-notation (le CDC §8.3 interdit de modifier l'évaluation) ; pas d'avis d'un externe (RGPD).

### RG-ENT-100 — Fiche de fin de mission des stagiaires, alternants, doctorants et VIE
**Statut** : Proposée
**Validation** : non validée ; gardée en tête le 28/12/2026 (D-673, Éloïse SCHMIT : « le 4, c'est un gros chantier ») ; limite connue si elle n'est pas faite (Q-PRO-06 à 09)
**Source** : S-ENT-02 (stagiaires exclus des campagnes, alternants inclus), RG-ENT-02 ; D-004 (contrat échu = inactif) ; CSV `date_fin_contrat` ; RG-VIV-01 à 04 (vivier du module B). **Ajout de l'équipe**, hors CDC §8 ; lien avec le module B.
**Constat** : les 15 lignes stage et alternance du CSV (1011, 1012, 1018, 1021, 1026, 1032, 1035, 1045, 1058, 1061, 1065, 1066, 1067, 1081, 1100) : les **7 stages ont tous une date de fin dépassée au 28/12/2026** (donc inactifs, D-004) et les **8 alternances n'ont pas de date de fin**. **Aucun stagiaire actif dans le jeu de démonstration** : la démonstration demanderait de créer un stagiaire fictif.
**Règle proposée** : une **fiche de fin de mission** est déclenchée automatiquement pour un **stagiaire actif** **2 mois avant** sa date de fin de contrat si la mission dure **plus de 3 mois**, **1 mois avant** sinon (durée = date de fin − date d'embauche). Elle a trois parties : (a) **bilan de l'expérience**, rempli par le stagiaire ; (b) **capacités démontrées et perspectives**, remplies par le tuteur (= son manager direct) ; (c) **projet professionnel** du stagiaire. **Sans note, sans 9-box, sans potentiel.** Statuts du CDC : Brouillon, En cours, Soumis, Signé (par le tuteur et le stagiaire). Une case **« J'accepte d'être recontacté pour une offre future »** (consentement, RG-VIV-04) permet à la RH de proposer l'ajout au **vivier** ; **l'ajout au vivier reste un acte manuel du RH_ADMIN** et exige une extension de RG-VIV-03 (aujourd'hui limitée aux cartes Refusées) à faire décider par l'équipe du module B.
**Rôles concernés** : MANAGER (tuteur), COLLABORATEUR stagiaire, RH_ADMIN (suivi, vivier).
**Cas limites** :
- Stage de 10 semaines (moins de 3 mois) : déclenchement 1 mois avant la fin ; stage de 6 mois : 2 mois avant.
- Fin de contrat prolongée par réimport : le déclenchement est recalculé tant que la fiche est en Brouillon.
- Stagiaire sans manager actif : la RH désigne le tuteur (comme RG-ENT-14).
- Alternant : **non concerné** (il reste dans les campagnes annuelles) ; Q-PRO-07.
**Critères d'acceptation** :
- **Étant donné** un stagiaire fictif embauché le 01/09/2026, fin le 28/02/2027 (6 mois), **quand** on est le 28/12/2026, **alors** sa fiche est déclenchée (2 mois avant) et visible de son tuteur et de lui seul.
- **Étant donné** un stage du 04/01/2027 au 26/02/2027 (moins de 3 mois), **quand** on est le 28/01/2027, **alors** la fiche est déclenchée (1 mois avant).
- **Étant donné** la fiche signée avec la case de consentement cochée, **quand** 1091 ouvre la fiche, **alors** il voit « Proposer l'ajout au vivier » ; **sans** consentement, le bouton est absent.
**Simplification assumée** : pas de campagne dédiée ni de formulaire personnalisable ; pas d'extraction centrale ; pas de lien automatique avec le vivier.

### RG-ENT-101 — Le manager est prévenu des avancées de la personne évaluée (cloche)
**Statut** : Validée
**Validation** : 02/01/2027 (D-722, Éloïse SCHMIT : « Valide toutes les A ») (6ᵉ passe de recette du 02/01/2027 : anomalie A2 ; Éloïse SCHMIT : « go », et « Adrien reçoit la confirmation de Christophe, c'est tout » : pas de confirmation du manager) ; questions Q-ENT-30 à 32
**Source** : CDC §8.1 (alertes dès la connexion, entretiens à compléter) ; RG-ENT-71 (créneaux, sens manager vers personne évaluée), RG-ENT-74, RG-ENT-90 ; RG-ENT-26 et 28 (aucun contenu d'évaluation dans une alerte). **Ajout de l'équipe**, hors CDC §8.
**Constat (code)** : la cloche et « À faire maintenant » sont **calculées** depuis l'état des entretiens (`src/lib/entretiens/rappels.ts`) et archivées chaque jour dans l'historique (90 jours). Le sens évaluateur vers personne évaluée existe (proposition de créneaux, réouverture RG-ENT-90, rappel de signature RG-ENT-91). **Le sens inverse n'existe pas** : l'évaluateur n'est prévenu ni du choix d'un créneau, ni de la préparation, ni de la prise de connaissance.
**Règle proposée** : l'**évaluateur** reçoit, dans sa cloche et dans « À faire maintenant », **une ligne par entretien** dans trois cas, calculée d'après l'état et qui disparaît d'elle-même :
1. **Créneau choisi** : « {Nom} a choisi la date de votre entretien : {jj/mm} à {h}. » tant que l'entretien est ouvert et que la date est à **plus de 7 jours** (au-delà, la ligne de rappel RG-ENT-74 prend le relais). **Aucune confirmation du manager** : les créneaux viennent de lui.
2. **Préparation faite** (entretien annuel) : « {Nom} a préparé son entretien. » tant que l'entretien n'est pas Soumis. Aucun contenu du ressenti dans la ligne.
3. **Prise de connaissance** : « {Nom} a pris connaissance de son entretien : il est à signer. » tant que l'entretien est Soumis avec « Vu » et non Signé ; ligne « à traiter » (attention), lien vers l'entretien.
Textes fixes, **sans contenu d'entretien, sans e-mail**, avec un lien vers l'entretien concerné. La RH ne reçoit pas ces lignes (vue de gestion : RG-ENT-28). L'évaluateur n'en reçoit jamais pour un entretien signé, annulé ou non réalisé.
**Rôles concernés** : MANAGER évaluateur, RH_ADMIN évaluateur désigné (reçoivent) ; COLLABORATEUR évalué (déclenche, ne voit pas ces lignes).
**Cas limites** :
- Évaluateur réaffecté (RG-ENT-89) : les lignes suivent le nouvel évaluateur, calculées sur l'état courant.
- Créneau reprogrammé ou refusé : la ligne 1 disparaît (plus de date choisie) ; le refus garde sa ligne RG-ENT-71.
- Entretien non annuel (mi-année, parcours) : pas de ligne 2.
- Plusieurs événements cumulés : une ligne par cas, triées par urgence (3 avant 1 avant 2).
**Critères d'acceptation** :
- **Étant donné** l'entretien annuel 2027 de Christophe FONTAINE évalué par Adrien FRANCOIS, **quand** Christophe choisit le 20/01/2027 à 10 h 00 alors qu'on est le 02/01/2027, **alors** la cloche d'Adrien affiche « Christophe FONTAINE a choisi la date de votre entretien : 20/01 à 10 h 00. » avec lien, et **aucune étape de confirmation** n'est demandée à Adrien.
- **Étant donné** la même paire au 13/01/2027 (date à 7 jours), **alors** la ligne 1 est remplacée par le rappel « Entretien avec Christophe FONTAINE dans 7 jours ».
- **Étant donné** Christophe qui enregistre son ressenti sur « Formation », **alors** Adrien lit « Christophe FONTAINE a préparé son entretien. » sans le texte du ressenti.
- **Étant donné** l'entretien Soumis, **quand** Christophe fait « Vu et pris connaissance », **alors** Adrien lit « … pris connaissance de son entretien : il est à signer. » ; **quand** Adrien signe, **alors** la ligne disparaît.
- **Étant donné** la RH (1001), **alors** elle ne reçoit aucune de ces lignes.
**Simplification assumée** : notification **calculée** (état), pas d'événement stocké ni d'e-mail ; une ligne reste affichée tant que la situation dure.

### RG-ENT-102 — Textes d'avancement alignés sur le parcours en 6 étapes
**Statut** : Validée
**Validation** : 02/01/2027 (D-722, Éloïse SCHMIT : « Valide toutes les A ») (6ᵉ passe : anomalies A9 et A11 ; questions Q-ENT-33)
**Source** : D-672 (plateau « jeu de l'oie » à 6 étapes) ; RG-ENT-71, 90, 91.
**Règle proposée** : (a) la phrase d'avancement de la personne évaluée (« Ton entretien : étape X sur N ») se **calcule sur le parcours affiché** (6 étapes pour un annuel, 5 sinon), avec le **nom de l'étape en cours** (« Relecture ») et non plus sur les 4 statuts ; (b) la carte d'appel et la bannière de la personne évaluée **suivent l'étape en cours** : avant « Vu », « Ton entretien est prêt à lire… » ; **après « Vu »**, « Tu as pris connaissance de ton entretien : il est maintenant à signer par {évaluateur}. »
**Rôles concernés** : COLLABORATEUR évalué.
**Critères d'acceptation** :
- **Étant donné** Christophe FONTAINE à l'étape 5 « Relecture » le 02/01/2027, **alors** la phrase lit « Ton entretien : étape 5 sur 6 (Relecture) ».
- **Étant donné** « Vu et pris connaissance » fait le 02/01/2027, **alors** la carte et la bannière ne lui redemandent plus de lire ou de cocher, et annoncent la signature d'Adrien FRANCOIS.
**Simplification assumée** : aucune (texte seulement).

### RG-ENT-103 — Reprendre la main garde les étapes déjà faites
**Statut** : Validée
**Validation** : 02/01/2027 (D-722, Éloïse SCHMIT : « Valide toutes les A ») (6ᵉ passe : anomalie A1 ; questions Q-ENT-34 et 35)
**Source** : CDC §8.3 (entretien non modifiable une fois signé : inchangé) ; RG-ENT-90 (réouverture seulement sans « Vu », tout ce qui est saisi est conservé) ; D-672.
**Constat (code)** : `ent_reprendre_main` repasse seulement le statut de Soumis à En cours (saisies, date et préparation conservées). Le parcours affiché est **calculé** (`plateau.ts`) : comme il tenait les étapes 1 à 4 pour faites **parce que l'entretien était Soumis**, il les défait à la réouverture quand aucune date ni préparation n'est enregistrée, et affiche « Programmation : À planifier ».
**Règle proposée** : après une réouverture (signal « reprise » existant, RG-ENT-90), le parcours **garde « Fait »** pour Programmation, Préparation et Entretien, et place l'étape en cours sur **Rédaction** (« À toi » pour l'évaluateur). Aucune nouvelle date n'est demandée ; si une date existe, elle est conservée. Aucun changement en base ni aux droits. Entretien Signé : inchangé.
**Rôles concernés** : MANAGER évaluateur (reprend la main), COLLABORATEUR évalué (voit le parcours).
**Cas limites** :
- Réouverture d'un entretien sans date enregistrée : étape 1 « Fait » sans date affichée (ce qui était déjà le cas avant la réouverture).
- Nouvelle soumission puis nouvelle réouverture : même résultat.
- Réouverture impossible après « Vu » ou signature (RG-ENT-90) : inchangé.
**Critères d'acceptation** :
- **Étant donné** l'entretien Soumis de Christophe FONTAINE, étapes 1 à 4 « Fait », **quand** Adrien FRANCOIS reprend la main (motif « Information manquante »), **alors** les étapes 1 à 3 restent « Fait », l'étape 4 « Rédaction » est « En cours — À toi » pour Adrien, et Christophe lit le même parcours.
- **Étant donné** la réouverture, **alors** aucune proposition de créneau n'est redemandée.
**Simplification assumée** : le parcours reste calculé d'après l'état ; il n'enregistre pas l'historique de chaque étape.

### RG-ENT-104 — Mises à jour d'objectifs à valider : notification du manager et refus depuis Mon équipe
**Statut** : Validée
**Validation** : 02/01/2027 (D-724, Éloïse SCHMIT : « Oui, tout en A » après la 7e passe de recette)
**Source** : CDC §8.4 ; RG-ENT-41 (refus avec motif, déjà Validée) ; RG-ENT-101 (même logique de notification) ; 7e passe, anomalies 1 et 2
**Règle** : (1) quand une personne évaluée propose une mise à jour d'objectif (RG-ENT-41), son **évaluateur** reçoit dans la cloche et dans « À faire maintenant » **une ligne par personne** : « {Prénom NOM} a proposé une mise à jour de ses objectifs : à valider. » (ou « {n} mises à jour »), avec le lien « Valider ou refuser » vers Mon équipe. Aucune valeur, aucun commentaire dans la ligne ; aucun e-mail ; la ligne disparaît quand les mises à jour sont validées ou refusées. Les autres managers de la ligne et la RH ne reçoivent rien. (2) Dans le bloc « Mises à jour à valider » de Mon équipe, l'évaluateur voit la **valeur proposée** (en %) et le **commentaire** de la personne, peut **valider** (case et bouton, en masse) ou **refuser** une mise à jour avec un **motif obligatoire** ; l'ancien avancement reste. Les autres managers de la ligne voient « à valider par son évaluateur », sans valeur ni commande. Les droits sont relus côté serveur (RG-ENT-41).
**Rôles concernés** : MANAGER évaluateur (reçoit, valide, refuse), COLLABORATEUR (propose), autres MANAGER et RH_ADMIN (aucune ligne).
**Cas limites** :
- Deux mises à jour en attente de la même personne : une seule ligne, « 2 mises à jour ».
- Évaluateur remplacé (RG-ENT-14) : le nouvel évaluateur reçoit la ligne (l'évaluateur est relu à chaque affichage).
- Refus sans motif : refusé avec un message, rien n'est modifié.
**Critères d'acceptation** :
- **Étant donné** Christophe FONTAINE qui propose 104 % sur un objectif de son annuel signé, **quand** Adrien FRANCOIS (évaluateur) ouvre la cloche, **alors** il lit « Christophe FONTAINE a proposé une mise à jour de ses objectifs : à valider. » **et** la ligne ne contient ni « 104 » ni le commentaire ; Christophe n'en reçoit aucune.
- **Étant donné** la même mise à jour, **quand** Adrien ouvre Mon équipe → Objectifs, **alors** il lit « 104 % proposé » et le commentaire, **et** « Refuser » est proposé ; **quand** il refuse sans motif, **alors** un message demande le motif ; **quand** il refuse avec un motif, **alors** l'avancement validé reste l'ancien.
- **Étant donné** un autre manager de la ligne (Camille), **alors** il lit « à valider par son évaluateur », sans valeur ni bouton « Refuser ».
**Simplification assumée** : pas d'e-mail ; la personne évaluée n'a pas de ligne dédiée au refus (elle voit l'historique et le motif dans « Mes objectifs »).

### Questions fermées des idées de process (28/12/2026)
- **Q-PRO-01** — Reprendre un objectif non terminé : A : oui, copie de l'intitulé et de l'indicateur seulement · B : non, ressaisie complète. **Recommandation : A** (petit, utile, respecte la non-modifiabilité).
- **Q-PRO-02** — Dates de campagne : A : conforme, ajouter seulement l'aide à l'écran · B : rendre la date de début bloquante pour la mi-année. **Recommandation : A.**
- **Q-PRO-03** — Avis d'une tierce personne : A : commentaire seul, visible de l'évaluateur seulement · B : le tiers peut aussi modifier les notes (co-évaluation). **Recommandation : A** (B contredit le CDC §8.3 ; il faudrait un écart validé).
- **Q-PRO-04** — Qui peut être sollicité : A : tout collaborateur actif interne · B : managers et RH seulement. **Recommandation : B** (limite la diffusion de données de collègues).
- **Q-PRO-05** — Le commentaire est-il repris dans le PDF signé : A : non, jamais · B : oui si l'évaluateur le recopie dans son bilan. **Recommandation : A.**
- **Q-PRO-06** — Fiche de fin de mission : A : à développer · B : seulement écrite comme règle et classée limite connue. **Recommandation : B** (nouveau formulaire, déclencheur et jeu de démo fictif ; trop lourd avant le 10/01).
- **Q-PRO-07** — Les alternants sont-ils concernés : A : non, annuelles seulement · B : oui, une fiche en fin d'alternance. **Recommandation : A.**
- **Q-PRO-08** — Délais de déclenchement : A : 1 mois (mission < 3 mois), 2 mois (> 3 mois) · B : un seul délai de 1 mois. **Recommandation : A.**
- **Q-PRO-09** — Vivier : A : consentement dans la fiche et ajout manuel par la RH (exige que l'équipe du module B étende RG-VIV-03) · B : aucun lien avec le vivier. **Recommandation : A si Q-PRO-06 = A, sinon B.**

- **Q-ENT-30** — Quand la personne évaluée choisit un créneau : A : le manager est seulement prévenu, pas de confirmation (il a proposé les créneaux) · B : il doit confirmer. **Recommandation : A** (tranchée par Éloïse SCHMIT le 02/01/2027, à consigner si validée).
- **Q-ENT-31** — Ligne « a préparé son entretien » : A : oui, sans contenu · B : non, seulement créneau et prise de connaissance. **Recommandation : A** (le manager peut lire la préparation avant l'entretien, RG-ENT-26).
- **Q-ENT-32** — Les lignes du manager sont-elles aussi envoyées par e-mail : A : non, cloche seulement (comme RG-ENT-71) · B : oui. **Recommandation : A** (aucun e-mail dans le projet).
- **Q-ENT-33** — Phrase d'avancement : A : étape X sur 6 avec nom de l'étape · B : la supprimer (le parcours suffit). **Recommandation : A.**
- **Q-ENT-34** — Après réouverture : A : étape en cours = Rédaction, étapes 1 à 3 acquises · B : retour à l'étape exacte où l'entretien était avant l'envoi. **Recommandation : A** (B est identique ici et demande un historique).
- **Q-ENT-35** — Faut-il conserver la date de l'entretien déjà fixée : A : oui · B : redemander un créneau. **Recommandation : A.**
