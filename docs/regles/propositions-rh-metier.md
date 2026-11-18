# Registre des propositions de rh-metier (alertes et force de proposition)

> **Auteur** : agent rh-metier (appui du Product Owner RH, Équipe 4) — **Création** : 17/11/2026.
> **Nature** : **registre vivant de PROPOSITIONS**. Rien ici n'est une règle validée. Chaque point est à arbitrer par l'équipe ; une proposition retenue devient une décision D-xxx dans `docs/decisions.md` (consignée par l'orchestrateur), puis une règle RG-xx dans `docs/regles/`.
> **Relu le 17/11/2026** : `docs/cahier-des-charges.md` (en entier), `docs/decisions.md` (D-001 à D-040, Q-01 à Q-10), `docs/regles/import-csv.md`, `docs/regles/simplifications.md`, `docs/rgpd/matrice-droits.md`, `docs/maquettes/import-csv.md`. Vérifications faites dans `docs/donnees/collaborateurs.csv` (données fictives).
> **Mis à jour le 18/11/2026** : partie E (suites données après D-046, top 5 retenu).
> **Mise à jour** : à chaque intervention de rh-metier, ajouter les nouveaux points **à la suite** (numéros stables, jamais réutilisés) et mettre à jour la colonne « Suite donnée » du tableau de suivi (partie E).

## Comment lire ce registre

- **Partie A — Incohérences (INC-RH-xx)** : deux sources qui se contredisent (CDC, décisions, règles, droits, maquette) ou un écart au droit du travail.
- **Partie B — Manques du process RH (MAN-RH-xx)** : un cas de gestion que personne n'a encore décrit.
- **Partie C — Nouveautés (NOUV-RH-xx)** : une fonctionnalité ou un livrable qui ajouterait de la valeur.
- **Partie D — Top 5** des recommandations.
- **Partie E — Suivi** des suites données.

Repères de dates : **point de suivi le mardi 15/12/2026** (application en ligne, au minimum import et connexion) ; **envoi et gel le dimanche 10/01/2027 à 23 h 59** ; soutenance le 13/01/2027. Priorité fixée par l'équipe : **GTA > un module complet > le second module** (D-001).

Échelles utilisées :
- **Risque** : Démo (la démonstration peut échouer) / Jury (question difficile en soutenance) / Conformité (écart au droit du travail ou au CDC).
- **Urgence** : **Haute** (à trancher avant le développement de la fonctionnalité concernée, dans les 2 semaines) / **Moyenne** (avant le démarrage du lot) / **Basse** (peut attendre S8 ou être cité comme limite).
- **Effort** : faible (quelques heures) / moyen (1 à 2 jours) / fort (plus de 2 jours).

---

## A. INCOHÉRENCES repérées

### INC-RH-01 — « Qui voit » n'est pas « qui valide » : le valideur des absences n'est défini nulle part
- **Constat** : le CDC (§5.1, §5.3) fait valider les absences par « son MANAGER » (le manager direct, `id_manager`). D-006 étend la **visibilité** du manager à toute sa ligne hiérarchique, et son impact indique explicitement « reste à préciser : qui valide ». D-024 fait remonter les équipes des managers inactifs au premier manager actif. Aucune règle ne dit aujourd'hui si le N+2 peut **valider**.
- **Risque** : Démo et Jury. Si « voir » = « valider », le DG **1094** pourra valider les absences de presque toute l'entreprise (il est au sommet de la ligne de 20 managers) ; deux personnes pourraient traiter la même demande ; le scénario 5.5 (« son MANAGER valide ») devient ambigu.
- **Proposition** : un seul « **valideur effectif** » par collaborateur, calculé côté serveur :
  1. le manager direct s'il est actif (1004 → **1002**) ;
  2. sinon le premier manager actif au-dessus (D-024 : 1001 → **1094**, car 1006 est inactif) ;
  3. sinon (pas de manager) le RH_ADMIN désigné pour son code service (D-012, D-029), ou son délégataire (D-023, D-030).
  Les autres managers de la ligne **voient** la demande (D-006) mais **ne peuvent pas** la valider.
- **Question fermée** : A. Valideur unique (recommandé : simple, conforme au CDC, testable) ; B. Tout manager de la ligne peut valider (le premier qui agit) ; C. Manager direct seulement, et blocage si inactif.

### INC-RH-02 — Même ambiguïté pour l'évaluateur des entretiens (module C)
- **Constat** : CDC §8.1 : « avec son `id_manager` comme évaluateur ». Or, pour 12 collaborateurs actifs, `id_manager` désigne un manager **inactif** (1006, 1007, 1035, 1061, 1089), exclu des campagnes (D-024). D-023 traite seulement les collaborateurs **sans** manager.
- **Risque** : Démo (entretiens générés avec un évaluateur qui ne peut pas se connecter) ; Jury (« qui évalue Sophie MEYER, 1001 ? »).
- **Proposition** : appliquer **le même calcul de valideur effectif** qu'INC-RH-01, figé **au moment de la génération** de l'entretien (l'évaluateur est enregistré dans l'entretien). Conséquence à assumer : 1094 évalue en plus les 12 personnes remontées. Changement d'évaluateur en cours de campagne : voir MAN-RH-03.
- **Question fermée** : A. Même règle que les absences (recommandé : une seule règle à expliquer et à tester) ; B. Évaluateur choisi manuellement par le RH_ADMIN à la génération.

### INC-RH-03 — Aucun RH_ADMIN actif n'appartient au service RH
- **Constat** (fichier fictif) : les 5 RH_ADMIN actifs sont **1014** (DSI, IT, CDI), **1015** (DSI, IT, **freelance**), **1091**, **1093**, **1095** (PDG, DIR). La seule personne RH avec le profil RH_ADMIN, la DRH **1012**, est inactive (stage échu). La table « code service → RH_ADMIN désigné » (D-029), reportée à la spécification des absences, devra donc confier le service **RH** (et les 8 autres) à des PDG ou des DSI. Les 7 collaborateurs sans manager sont tous en **IT** ou **DIR**.
- **Risque** : Jury (« qui fait la RH dans votre entreprise ? ») ; Conformité (un PDG qui valide les absences du service RH, cela se défend ; un **freelance** qui le fait, non : voir INC-RH-04).
- **Proposition** : assumer et documenter (D-018 s'applique aux incohérences du fichier) et **remplir la table D-029 tout de suite**, car elle conditionne aussi un message de l'import (INC-RH-13). Proposition de table à arbitrer : IT → 1014 ; DIR → 1091 ; RH, COMPTA, VENTES, LOG, MKT, JUR, ACHAT → 1093 ; en excluant **1015** de toute désignation. Conséquence utile : 1014 (IT, sans manager) et 1091 (DIR, sans manager) ont un valideur **autre qu'eux-mêmes** seulement grâce à la délégation : voir MAN-RH-04.
- **Question fermée** : A. Table proposée ci-dessus ; B. Un seul RH_ADMIN désigné pour les 9 codes (1093) et un suppléant (1091) ; C. Autre répartition fournie par l'équipe.

### INC-RH-04 — Des freelances en position d'autorité (1015 RH_ADMIN, 1096 MANAGER)
- **Constat** : D-008 et D-019 traitent les freelances comme des non-salariés (ni CP ni RTT). D-033 accepte que **1015** reste RH_ADMIN, en le signalant comme risque. Rien n'est dit sur **1096** (freelance, ACHAT, profil MANAGER) : avec les règles actuelles, il **validerait des absences** et **évaluerait des salariés** dans le module C.
- **Risque** : Conformité et Jury. Un prestataire qui valide les congés ou évalue des salariés, ou qui est lui-même géré comme un salarié, crée un **indice de lien de subordination** (risque de requalification ; présomption de non-salariat de C. trav., art. L8221-6, renversable).
- **Proposition** : garder les profils du fichier (D-018), mais (1) **ne jamais désigner 1015** comme RH_ADMIN désigné ni délégataire ; (2) signaler 1096 comme risque, au même titre que 1015 ; (3) exclure les freelances des campagnes d'entretiens comme **évalués** (Q-08, voir INC-RH-06 et MAN-RH-17).
- **Question fermée** : A. Signaler seulement (recommandé : pas de règle nouvelle, argument de soutenance) ; B. Un freelance MANAGER ne valide ni n'évalue : ses subordonnés remontent au manager actif au-dessus (règle de D-024 étendue).

### INC-RH-05 — Des alternants managers (1021, 1065)
- **Constat** : 1021 (alternant, « Responsable cybersécurité », Employé N1, MANAGER) et 1065 (alternante, « Cheffe d'entrepôt », Employé N2, MANAGER) ont un rôle d'encadrement ; 1021 encadre notamment le freelance 1030. D-018 classe ce cas parmi les incohérences non contrôlées.
- **Risque** : Jury (un alternant qui conduit l'entretien annuel d'un salarié plus qualifié).
- **Proposition** : aucune règle nouvelle ; ajouter ce cas, explicitement, aux limites du README et au rapport (il y est déjà au titre de D-018, mais sans mention de ses effets sur les absences et les entretiens).

### INC-RH-06 — L'entretien de parcours professionnel ne doit pas évaluer le travail
- **Constat** : le CDC (§8.1) propose 3 types de campagne (annuel d'évaluation / parcours professionnel / mi-année) mais **un seul formulaire** (§8.2) qui contient des notes de compétences (section 2), des objectifs (section 3) et une **évaluation globale** (section 5). Or l'entretien de parcours professionnel issu de la loi n° 2025-989 du 24/10/2025 (C. trav., art. L6315-1) est consacré aux **perspectives d'évolution professionnelle** (qualifications, emploi, formation) et **ne porte pas sur l'évaluation du travail** du salarié.
- **Risque** : Conformité et Jury (point réglementaire que l'intervenant RH vérifiera probablement) ; 9-box faussée si une note « parcours » y entre.
- **Proposition** : pour le type « parcours professionnel », un **formulaire allégé** : section 1 (bilan du parcours, sans note), section 4 (souhaits d'évolution, formation), plus un champ « actions de formation envisagées » ; **pas** de sections 2, 3 ni 5 ; ces entretiens n'alimentent **ni** l'historique des notes **ni** la 9-box. Le formulaire complet reste celui de l'entretien annuel. Réglementation **simplifiée** à documenter (pas d'état des lieux récapitulatif des 8 ans).
- **Question fermée** : A. Formulaire allégé (recommandé) ; B. Même formulaire, sections 2, 3 et 5 masquées (même résultat, moins propre) ; C. Ne pas proposer le type « parcours professionnel » (écart au §8.1, déconseillé).

### INC-RH-07 — « Entretien de parcours professionnel dû » : impossible à calculer avec les données
- **Constat** : CDC §8.1 (bonus) : signaler les collaborateurs dont l'entretien est dû (« 1re année d'ancienneté ou dernier entretien de plus de 4 ans »). L'application démarre **sans historique** d'entretiens : tous les salariés de plus de 4 ans d'ancienneté apparaîtraient « dus ». Par ailleurs, **aucun salarié actif** du fichier n'a été embauché depuis moins d'un an (les seules embauches 2025-2026 sont des CDD et stages échus, et les freelances 1015 et 1030).
- **Risque** : Démo (liste de « retardataires » énorme et peu crédible) ; Jury.
- **Proposition** : simplification documentée : « dû » si l'ancienneté est inférieure à 1 an, **ou** si aucun entretien de parcours n'est enregistré et que l'on est dans l'année d'un multiple de 4 ans d'ancienneté (4, 8, 12… ans) ; freelances, stagiaires et inactifs exclus. Et pré-charger quelques entretiens historiques fictifs (NOUV-RH-01).
- **Question fermée** : A. Simplification par anniversaires de 4 ans (recommandé) ; B. Tous ceux sans entretien enregistré sont « dus » ; C. Ne pas traiter ce bonus.

### INC-RH-08 — Fin de période d'essai : le CDC parle de « période d'essai » pour tous, la loi citée ne vise que le CDI
- **Constat** : §7.5 met « fin de période d'essai » dans **toute** fiche d'onboarding ; §9.2 et l'annexe C la calculent avec l'art. L1221-19 (2 / 3 / 4 mois), qui vise le **CDI**. Une offre peut être en CDD, alternance, stage ou freelance (§7.1). Pour un CDD, la durée maximale est différente (C. trav., art. L1242-10 : 1 jour par semaine, dans la limite de 2 semaines si le contrat dure 6 mois au plus, 1 mois au-delà) ; un stage ou une prestation n'en ont pas. Par ailleurs, la catégorie (RG-GTA-42) est calculée pour les **collaborateurs du CSV**, alors qu'une recrue du module B n'est **pas** dans le CSV : la catégorie doit venir du « niveau de classification cible » de l'offre, aujourd'hui en texte libre (§7.1).
- **Risque** : Conformité et Démo (scénario B, étape 4 : la fiche d'onboarding exportée doit être « utilisable le jour J »).
- **Proposition** :
  1. « Niveau de classification cible » de l'offre choisi dans la **liste fermée des 9 libellés** de RG-GTA-42 (catégorie connue à coup sûr).
  2. CDI : date de fin = date d'arrivée + 2, 3 ou 4 mois, moins un jour, en mois calendaires (ex. arrivée le lundi 04/01/2027 : Employé → 03/03/2027 ; TAM → 03/04/2027 ; Cadre → 03/05/2027). Mention « durée maximale légale ; la durée réelle est celle du contrat ; renouvellement hors périmètre ».
  3. CDD : mention « Période d'essai selon le contrat (art. L1242-10), non calculée » ; stage et freelance : ligne « Sans objet ».
- **Question fermée** : A. Calcul pour le CDI seulement, mentions pour les autres (recommandé) ; B. Calcul aussi pour le CDD ; C. Calcul identique pour tous (non conforme).

### INC-RH-09 — Le scénario de démonstration B tombe sur un poste absent du fichier
- **Constat** : le scénario B publie une offre « Chargé(e) de paie ». Le §7.3 demande un **comparatif automatique** avec les `competences_cles` des collaborateurs **occupant le poste cible**. Aucun collaborateur n'a l'intitulé « Chargé(e) de paie » ; le plus proche est « Gestionnaire paie » (**1001**, seule).
- **Risque** : Démo (comparatif vide pendant la soutenance).
- **Proposition** : chaque offre porte un **« poste de référence »** choisi dans la liste des intitulés existants (après correction D-034), qui sert au comparatif ; pour la démo : offre « Chargé(e) de paie », service RH, poste de référence « Gestionnaire paie », rattachée au MANAGER **1002** (RH, actif, valideur de 1004). Message prévu si aucun collaborateur actif n'occupe le poste : « Aucun collaborateur actif n'occupe ce poste : comparatif impossible. »
- **Question fermée** : A. Poste de référence choisi dans la liste (recommandé) ; B. Comparatif sur l'intitulé exact de l'offre (risque de résultat vide) ; C. Comparatif avec tout le service.

### INC-RH-10 — Signature de l'entretien : « Vu et pris connaissance » n'est pas « j'approuve »
- **Constat** : §8.3 parle de « Vu et pris connaissance » (collaborateur) + « Finalisé » (manager) ; le scénario C, étape 3, dit « le COLLABORATEUR commente et **valide** ». L'ordre des deux validations et le lien avec les 4 statuts (Brouillon / En cours / Soumis / Signé) ne sont pas définis. Le cas du collaborateur en désaccord n'est pas prévu.
- **Risque** : Jury (la signature d'un compte rendu d'entretien atteste la prise de connaissance, pas l'accord) ; Démo (statuts incohérents).
- **Proposition** de séquence : **Brouillon** (manager rédige) → **En cours** (dès que le manager a commencé, ou que le collaborateur complète ses sections 1 et 4 ; à arbitrer) → **Soumis** (manager soumet ; notification au collaborateur) → le collaborateur ajoute ses commentaires, dont un champ « Mon avis sur cet entretien (accord / désaccord, facultatif) », puis coche « Vu et pris connaissance » → le manager clique sur « Finalisé » → **Signé** (non modifiable, PDF). Libellé du bouton côté collaborateur : « J'ai pris connaissance de cet entretien » (et non « Je valide »).
- **Question fermée** : A. Séquence ci-dessus (recommandé) ; B. Les deux validations dans n'importe quel ordre.

### INC-RH-11 — D-031 « personne n'évalue son propre entretien » à reformuler
- **Constat** : D-031 interdit d'« évaluer son propre entretien ». Or le CDC (§8.2) fait **rédiger** au collaborateur ses sections 1 et 4. Mal lue, D-031 pourrait conduire le développeur à bloquer toute saisie du collaborateur.
- **Risque** : Démo (scénario C, étape 3).
- **Proposition** : reformulation à consigner : « Personne n'est **évaluateur** de son propre entretien (sections 2, 3 et 5) ; l'évalué rédige seulement ses sections 1 et 4 et ses commentaires. »

### INC-RH-12 — Unité des soldes du CSV : jours ouvrés ou ouvrables ?
- **Constat** : le CSV donne `solde_cp` « en jours » sans préciser l'unité. Le décompte des absences se fait en **jours ouvrés** (§5.3, simplification de l'art. L3141-3 qui raisonne en jours ouvrables). Déduire des jours ouvrés d'un solde exprimé en jours ouvrables fausserait le solde (6 jours ouvrables par semaine contre 5 ouvrés).
- **Risque** : Jury ; Conformité (simplification non annoncée).
- **Proposition** : poser par convention que **les soldes du CSV sont exprimés en jours ouvrés**, et l'écrire dans `simplifications.md` et le README dès la spécification des absences.

### INC-RH-13 — Un avertissement d'import cite un RH_ADMIN désigné qui n'existe pas encore
- **Constat** : RG-GTA-23 (validée, en cours de développement en S3) affiche « Aucun manager : absences et entretiens traités par le RH_ADMIN désigné pour le service XXX », alors que la table D-029 est **reportée** à la spécification des absences (S4).
- **Risque** : Démo (message incomplet ou faux au point de suivi du 15/12).
- **Proposition** : A. Fixer la table D-029 maintenant (voir INC-RH-03 ; recommandé) ; B. Message générique en S3 : « Aucun manager : absences et entretiens traités par un RH_ADMIN désigné. »

### INC-RH-14 — Petites incohérences documentaires
- `docs/decisions.md` : **Q-05** figure encore comme question ouverte, alors qu'elle est tranchée par D-034 (Q-09 l'indique). À marquer « Tranchée → D-034 ».
- `docs/rgpd/matrice-droits.md` : le périmètre « Lui-même » est encore « Proposée (CDC) » alors que D-039 a tout validé ; l'en-tête cite « RG-GTA-01 à 30 » alors que l'import compte RG-GTA-01 à **43**. À signaler à rgpd-securite.
- `docs/regles/` : les fichiers prévus `gta.md`, `recrutement.md` et `entretiens.md` **n'existent pas encore** ; seules les règles d'import sont écrites (voir D, recommandation 1).
- **Risque** : Jury (traçabilité entre décisions et documents). **Effort** : faible.

### INC-RH-15 — Tableau de bord manager : « équipe » = équipe directe ou toute la ligne ?
- **Constat** : §5.4 (« qui est absent cette semaine », jours d'absence du mois, **solde moyen de l'équipe**) a été écrit pour l'équipe directe (§5.1). Avec D-006, l'équipe du DG 1094 couvre presque toute l'entreprise active. RG-GTA-27 exclut les freelances du solde moyen ; D-021 en exclut logiquement les stagiaires ; D-024 les inactifs.
- **Risque** : Démo (tableau illisible pour 1094) ; Jury (« solde moyen » de qui ?).
- **Proposition** : par défaut, le tableau de bord porte sur les personnes dont le manager **valide** les absences (INC-RH-01) ; un filtre « Toute ma ligne hiérarchique » élargit la vue. Solde moyen calculé sur les seuls salariés actifs titulaires de CP/RTT (CDI, CDD, alternance).

### INC-RH-16 — Absence « Maladie » : un arrêt de travail ne se « refuse » pas
- **Constat** : §5.3 applique un seul circuit (soumis → validé ou refusé) à tous les types. Pour un arrêt maladie, le manager ne peut pas refuser : l'arrêt s'impose à l'employeur (justifié par un avis d'arrêt de travail). De plus, la maladie est une **donnée de santé** (Q-06 ouverte).
- **Risque** : Jury et Conformité.
- **Proposition** : type « Maladie » : la demande passe directement de « En attente » à « Validée » par une **prise en compte** (bouton « Prendre en compte », sans refus possible), sans déduction de solde ; motif affiché « Absent » au manager si Q-06 le décide. Écart au §5.3 à documenter.
- **Question fermée** : A. Prise en compte sans refus (recommandé) ; B. Circuit du CDC à l'identique, refus permis (simple mais critiquable) ; C. Saisie de la maladie réservée au RH_ADMIN (voir NOUV-RH-12).

---

## B. MANQUES DU PROCESS RH

| N° | Manque | Impact | Lot | Urgence |
|---|---|---|---|---|
| MAN-RH-01 | **Arrivée d'un collaborateur hors import.** Un candidat « Intégré » (module B) n'existe nulle part dans le socle : pas de fiche, pas de compte, pas d'absences, pas d'entretien de 1re année. Le seul moyen est d'ajouter une ligne au CSV et de réimporter (D-015). | Onboarding coupé du reste ; le « lien GTA ↔ module » du §14 (S8) n'est pas couvert. | B, GTA | Moyenne |
| MAN-RH-02 | **Départ anticipé** (démission, rupture de la période d'essai, licenciement, fin de mission d'un freelance). Le statut ne dépend que de `date_fin_contrat` (S-IMP-04) ; un CDI n'a jamais de date de fin dans le fichier. | Impossible de faire sortir un CDI sans réimport ; impossible de clore un onboarding sur une rupture d'essai. | GTA, B | Basse (limite à documenter) |
| MAN-RH-03 | **Changement de manager** (par réimport, ou par la validation d'un manager en incohérence, RG-GTA-35). Que deviennent les demandes d'absence **en attente**, les entretiens **non signés**, les objectifs en cours, les offres rattachées ? | Demandes orphelines ou validées par l'ancien manager ; entretien soumis à la mauvaise personne. | GTA, B, C | Haute (avant absences) |
| MAN-RH-04 | **Délégation (D-023, D-030) non spécifiée** : qui la crée, période (début, fin), une seule délégation active, ce qu'elle couvre (absences seulement, ou aussi entretiens ?), effet si le délégataire devient inactif, trace. Le cas « ses propres demandes » doit être **permanent** (une demande se pose **avant** l'absence) : 1091 et 1014, sans manager et probablement désignés, ne pourraient sinon jamais faire valider leurs congés (D-031). | Blocage des congés des RH_ADMIN désignés ; auto-validation déguisée. | GTA, C | Haute |
| MAN-RH-05 | **Fin de contrat d'un RH_ADMIN (Q-10)** et, plus large, **RH_ADMIN désigné qui devient inactif** : la table D-029 pointe alors vers un compte désactivé. Aucun cas dans le fichier aujourd'hui (5 RH_ADMIN actifs sans date de fin). | Demandes des collaborateurs sans manager bloquées. | GTA | Basse (proposer : à défaut de désigné actif, tout RH_ADMIN actif peut traiter, sauf soi-même ; alerte aux RH_ADMIN 30 jours avant la fin du contrat d'un RH_ADMIN) |
| MAN-RH-06 | **Demande non traitée** : aucune relance ni escalade si le valideur ne répond pas (vacances du manager). Le CDC ne prévoit pas de délai. | Collaborateur sans réponse avant son départ en congé. | GTA | Moyenne (proposer une relance visuelle après 5 jours ouvrés, sans changement de valideur) |
| MAN-RH-07 | **Annulation** : le statut « Annulée » existe (§5.3) mais rien ne dit qui annule, jusqu'à quand, ni si le solde est **recrédité** quand une absence **validée** est annulée. | Solde faux ; question classique du jury. | GTA | Haute |
| MAN-RH-08 | **Absences et fin de contrat** : poser des congés **après** `date_fin_contrat` ou avant `date_embauche` ; demandes en attente d'une personne qui devient inactive (D-014). | Absences hors contrat ; demandes fantômes dans le tableau de bord. | GTA | Haute (proposer : période hors contrat refusée à la saisie ; demandes en attente d'un inactif passées « Annulée » automatiquement, avec trace) |
| MAN-RH-09 | **Temps partiel** (`taux_temps_travail` 0,8 ou 0,5 : 1042, 1044, 1048, 1060…) : aucune règle de décompte. | Calcul contestable en démo. | GTA | Haute (proposer : décompte **identique** à un temps plein, sans proratisation, simplification documentée ; un salarié à temps partiel a les mêmes droits à congés qu'un temps plein) |
| MAN-RH-10 | **Jours fériés, demi-journées, chevauchements, demandes à cheval sur deux années** : prévus dans la mission de rh-metier, pas encore écrits (`gta.md` absent). Lundi de Pentecôte (journée de solidarité) et jours fériés d'Alsace-Moselle à trancher. | Socle GTA (6 pts) bloqué en S4. | GTA | **Haute** |
| MAN-RH-11 | **Acquisition des congés** : les soldes sont figés (sauf déductions) ; aucune acquisition de 2,5 jours par mois ni de RTT ; pas de période de référence (1er juin – 31 mai). | Soldes qui ne bougent pas en janvier ; question du jury. | GTA | Basse (simplification à documenter) |
| MAN-RH-12 | **Saisie par le RH pour le compte d'un collaborateur** (arrêt reçu par courrier, salarié sans accès) : le CDC dit que le RH_ADMIN a accès à « toutes les saisies », sans préciser s'il peut **saisir** pour autrui. | Cas RH quotidien non couvert. | GTA | Moyenne (question fermée : A. le RH_ADMIN peut saisir pour un collaborateur, la demande suit le circuit normal ; B. non) |
| MAN-RH-13 | **Retour d'absence longue** : la loi prévoit un entretien de parcours professionnel au retour de certaines absences longues lorsque le salarié n'en a pas eu dans les 12 mois précédents (C. trav., art. L6315-1, simplifié). Aucun lien GTA → module C. | Bonus réglementaire manqué. | GTA, C | Basse |
| MAN-RH-14 | **Offre d'emploi** : manager rattaché qui devient inactif ou change ; date de clôture dépassée (l'offre reste-t-elle « Publiée » ?) ; nombre de postes à pourvoir (1 par défaut ?) ; passage automatique à « **Pourvue** » quand un candidat est « Intégré » (§7.1 et §7.2 ne sont pas reliés). | Offres « actives » périmées ; statuts incohérents. | B | Moyenne |
| MAN-RH-15 | **Candidat** : désistement du candidat (≠ refus de l'entreprise) ; candidat qui postule à deux offres ; **candidat interne** (mobilité, cooptation) ; Kanban : retours en arrière et accès à « Refusé » (Q-07 ouverte). | Motifs de refus faux ; taux de conversion faussés. | B | Moyenne (proposer une liste de motifs incluant « Désistement du candidat ») |
| MAN-RH-16 | **Conservation des données candidats** : « 2 ans » (CNIL) à compter de quoi ? (dernier contact = dernier mouvement ou dernière note) ; que devient le dossier d'un candidat **intégré** ; candidatures toujours en cours. | Point valorisé en soutenance (§7.3) traité à moitié. | B | Moyenne (à traiter avec rgpd-securite) |
| MAN-RH-17 | **Population des campagnes** : freelances (Q-08), alternants, salariés absents pendant toute la campagne, collaborateur qui part ou change de manager pendant la campagne ; statut final d'un entretien jamais réalisé (il restera « retardataire » à vie). | Taux de complétion faux ; liste de retardataires incohérente. | C | Moyenne (proposer : freelances exclus ; inactifs exclus à la génération ; entretien d'une personne devenue inactive clos « Non réalisé — départ ») |
| MAN-RH-18 | **Objectifs** : quand un nouvel entretien est signé, que deviennent les objectifs du précédent (clôturés, repris ?) ; objectifs d'une campagne « mi-année » ; contenu du formulaire « mi-année » (même formulaire que l'annuel ?). | Suivi §8.4 confus. | C | Moyenne |
| MAN-RH-19 | **Potentiel (9-box)** : qui le saisit (RH_ADMIN, §8.5), quand, avec historique ou non ; quelle note de performance retenir (dernier entretien **annuel signé** uniquement ?) ; un MANAGER voit-il la 9-box de sa ligne ? Correspondance 5 niveaux → 3 colonnes (Q-04 ouverte). | 9-box incohérente en démo (scénario C, étape 4). | C | Moyenne (Q-04 : recommandation Insuffisant + À améliorer → faible ; Atteint → moyen ; Dépasse + Exceptionnel → fort) |
| MAN-RH-20 | **Onboarding** : qui coche quoi (CDC : le MANAGER coche la checklist ; l'« accueil RH » relève pourtant du RH), échéances des tâches par rapport à la date d'arrivée (matériel à J-3, accès à J-1…), décision de fin d'essai (confirmation ou non) consignée ou seulement datée. | PDF « utilisable le jour J » (§7.5) incomplet. | B | Moyenne |

---

## C. NOUVEAUTÉS / FONCTIONNALITÉS proposées

| N° | Proposition | Valeur RH | Effort | Exigé par le CDC ? | Priorité (avec les dates) |
|---|---|---|---|---|---|
| NOUV-RH-01 | **Jeu de données de démonstration** préparé à l'avance, cohérent avec les scénarios : comptes de démo par rôle (proposition : RH_ADMIN **1091**, MANAGER **1002**, COLLABORATEUR **1004**, qui a 13,4 j de CP et dont 1002 est le valideur actif) ; quelques absences passées et en attente ; offre « Chargé(e) de paie » et 3 candidats fictifs (INC-RH-09) ; une campagne VENTES ouverte ; **2 à 3 entretiens historiques signés** pour quelques collaborateurs (sinon le §8.5 « 3 derniers entretiens » est vide). | Démo fluide, scénarios rejouables. | Faible à moyen | **Oui** (§15.2 données pré-chargées ; annexe B « données de démonstration du module créées ») | **1** — comptes de démo avant le 15/12 ; données des modules avant le 10/01 |
| NOUV-RH-02 | **Calendrier des jours fériés 2026-2027** écrit dans les règles, avec cas de test : 25/12/2026 (ven.), 01/01/2027 (ven.), 29/03/2027 (lundi de Pâques), 01/05/2027 et 08/05/2027 (samedis), 06/05/2027 (Ascension), 17/05/2027 (lundi de Pentecôte, à trancher), 14/07/2027 (mer.), 15/08/2027 (dim.), 01/11/2027 (lun.), 11/11/2027 (jeu.), 25/12/2027 (sam.). | Calcul juste, vérifiable par le jury (ex. du lundi 21/12/2026 au lundi 04/01/2027 : 9 jours ouvrés, 25/12 et 01/01 exclus). | Faible | **Oui** (§5.3) | **1** — avant S4 (7/12) |
| NOUV-RH-03 | **Aperçu du décompte avant l'envoi** d'une demande : « 3 jours ouvrés — solde CP actuel 13,4 j — solde après validation 10,4 j », alerte si insuffisant ou si chevauchement. | Moins d'erreurs ; montre la règle « déduction à la validation ». | Faible | Oui en substance (§5.3 : calcul automatique, alertes) | 2 — S4 |
| NOUV-RH-04 | **Écran simple de délégation** (D-023, D-030) : délégataire choisi parmi les RH_ADMIN actifs (hors 1015, INC-RH-04), dates de début et de fin, trace. | Continuité ; règle déjà validée par l'équipe. | Moyen | Non (décision d'équipe) | 3 — S4-S5, après le circuit de validation de base |
| NOUV-RH-05 | **Bannières d'alerte par rôle, dès la connexion** : MANAGER (demandes à valider, entretiens à compléter, entretiens de recrutement des 7 prochains jours, tâches d'onboarding en retard, fin de période d'essai à J-15) ; COLLABORATEUR (entretien à compléter ou à signer). | Pilotage ; relance §8.1 ; « rappel » §7.4. | Moyen | **Recommandé** (§11) ; demandé en partie par §7.4 et §8.1 | 3 — en même temps que chaque module |
| NOUV-RH-06 | **Lien GTA → module B** : lors de la planification d'un entretien de recrutement (§7.4), avertir si un interlocuteur a une **absence validée** ce jour-là. | Démontre le « lien GTA ↔ module » attendu en S8 (§14) à faible coût. | Faible | Implicite (§14 S8 « connexion GTA ↔ module ») | 2 — S6-S7 |
| NOUV-RH-07 | **Lien GTA → module C** : dans le suivi de campagne, signaler les retardataires **absents** (absence validée en cours) pour ne pas relancer à tort ; option : entretien de parcours « dû » au retour d'une absence longue (MAN-RH-13). | Pilotage réaliste. | Faible à moyen | Implicite (§14 S8) | 4 — S8 si le temps le permet |
| NOUV-RH-08 | **Recrue « embauche à venir »** : au passage en « Intégré », création d'une pré-fiche (date d'arrivée, poste, service, manager, catégorie de l'offre), au statut inactif « Embauche à venir » (RG-GTA-26), qui devient active à la date d'arrivée. | Ferme MAN-RH-01 ; onboarding, période d'essai et entretien de 1re année reliés au socle. | **Fort** (compte, e-mail, unicité, droits) | Non (« plus ») | 5 — seulement si les deux modules sont terminés ; sinon limite documentée |
| NOUV-RH-09 | **Modèle PDF commun « document officiel »** : en-tête de l'entreprise fictive, mention « Document fictif — projet pédagogique », date d'édition, zones de signature, pagination ; réutilisé pour l'onboarding et l'entretien signé. | Critères de qualité §7 et §8 (« utilisable le jour J », « document officiel signable »). | Faible | **Oui** (§11 export PDF ; critères §7 et §8) | 2 — au premier PDF (S6) |
| NOUV-RH-10 | **Durée de conservation affichée** sur la fiche candidat (« à supprimer ou anonymiser le JJ/MM/AAAA ») et liste RH « candidats dont la durée de conservation est dépassée ». | RGPD visible ; explicitement « valorisé en soutenance » (§7.3). | Faible | Oui (§7.3, encadré) | 2 — avec la fiche candidat (S5) |
| NOUV-RH-11 | **Journal des actions sensibles consultable** par le RH_ADMIN : validation et refus d'absence, signature d'entretien, saisie du potentiel, déplacement Kanban, refus de candidat. | Traçabilité ; question « sécurité et droits » du jury. | Moyen | **Recommandé** (§11) ; historique horodaté exigé pour le Kanban (§7.2) | 3 — au fil des modules |
| NOUV-RH-12 | **Saisie d'absence par le RH_ADMIN pour un collaborateur** (MAN-RH-12), avec mention « saisie par le RH ». | Cas RH courant (arrêt maladie). | Moyen | Non (interprétation de « toutes les saisies », §5.1) | 4 — S8, facultatif |
| NOUV-RH-13 | **Tableau de suivi règle → test → décision** (une ligne par RG, avec le critère d'acceptation et le PV de testeur-qa). | Preuve de maîtrise métier pour L4 et la soutenance (C3, C4). | Faible | Non (« plus » documentaire) | 3 — à tenir dès S4, consolidé en S8 |
| NOUV-RH-14 | **Indicateur de complétion de campagne par manager** (et non seulement global) avec export PDF ou graphique. | Pilotage DRH (§8 contexte métier). | Faible | Partiellement (§8.1 « % complétés, retardataires ») ; graphique recommandé (§11) | 4 — S7-S8 |

---

## D. TOP 5 des recommandations

1. **Écrire et faire valider maintenant les règles des absences (`docs/regles/gta.md`)**, avec la règle du **valideur effectif unique** (INC-RH-01), la **table D-029** (INC-RH-03, qui débloque aussi le message d'import INC-RH-13), le calendrier des fériés (NOUV-RH-02), le temps partiel (MAN-RH-09), l'annulation et le recrédit (MAN-RH-07), les absences hors contrat (MAN-RH-08), la maladie (INC-RH-16) et l'unité des soldes (INC-RH-12). Raison : socle GTA = 6 pts et prérequis à toute démo ; le développement des absences démarre le 07/12, une semaine avant le point de suivi.
2. **Spécifier la délégation et le changement de manager avant de coder la validation** (MAN-RH-04, MAN-RH-03) : sans délégation **permanente** pour leurs propres demandes, les RH_ADMIN sans manager (1014, 1091…) ne peuvent jamais faire valider leurs congés (D-031). C'est un blocage, pas un confort.
3. **Préparer le jeu de données de démonstration** (NOUV-RH-01), en corrigeant le scénario B (offre « Chargé(e) de paie » avec poste de référence « Gestionnaire paie », rattachée à 1002, INC-RH-09) et en pré-chargeant des entretiens historiques pour le §8.5 et la 9-box. Comptes de démo fixés avant le 15/12.
4. **Mettre le module C en conformité avec la loi de 2025** : formulaire « parcours professionnel » **sans évaluation** (INC-RH-06), règle simplifiée du « dû » (INC-RH-07), signature = **prise de connaissance** (INC-RH-10, INC-RH-11). Question réglementaire probable de l'intervenant RH, effort faible si décidé avant le développement du formulaire.
5. **Fiabiliser l'onboarding** : niveau de classification de l'offre choisi dans la liste fermée et période d'essai calculée **pour le CDI seulement** (INC-RH-08), statut « Pourvue » relié au Kanban (MAN-RH-14), modèle PDF « document officiel » commun (NOUV-RH-09). Le lien complet candidat → collaborateur (NOUV-RH-08) reste un « plus » à ne lancer que si les deux modules sont finis ; sinon, à citer comme limite.

---

## E. Suivi des suites données

**Décision de l'équipe (D-046, 18/11/2026, Q-12 tranchée)** : le **top 5** de la partie D est retenu. Les autres propositions seront reprises au moment de chaque spécification (absences, module B, module C).

| N° | Date de la proposition | Suite donnée (décision D-xxx, règle RG-xx, abandon) | Date |
|---|---|---|---|
| **Top 5, point 1** — règles des absences | 17/11/2026 | Retenu (D-046). Rédigé dans `docs/regles/gta.md` : RG-GTA-50 à 87, **Proposées**, à valider avant le 07/12/2026 ; questions QA-01 à QA-16 | 18/11/2026 |
| **Top 5, point 2** — délégation et changement de manager | 17/11/2026 | Retenu (D-046). RG-GTA-80 (délégation) et RG-GTA-81 (changement de valideur), Proposées | 18/11/2026 |
| **Top 5, point 3** — données de démonstration | 17/11/2026 | Retenu (D-046). Partie absences : RG-GTA-87 (comptes 1091, 1002, 1004), Proposée. Offre « Gestionnaire paie » et entretiens signés : à rédiger avec RG-REC et RG-ENT | 18/11/2026 |
| **Top 5, point 4** — module C conforme à la loi de 2025 | 17/11/2026 | Retenu (D-046). À rédiger dans `docs/regles/entretiens.md` (INC-RH-06, 07, 10, 11) | — |
| **Top 5, point 5** — fiabiliser l'onboarding | 17/11/2026 | Retenu (D-046). À rédiger dans `docs/regles/recrutement.md` (INC-RH-08, MAN-RH-14, NOUV-RH-09) | — |
| INC-RH-01 | 17/11/2026 | Retenu (D-046) → **RG-GTA-72** (valideur unique), Proposée | 18/11/2026 |
| INC-RH-02 | 17/11/2026 | À reprendre avec le module C (même calcul que RG-GTA-72 recommandé) | — |
| INC-RH-03 | 17/11/2026 | Retenu (D-046) → **RG-GTA-73** ; table **revue** : version « croisée » recommandée (QA-10, option A), table d'origine proposée en option B | 18/11/2026 |
| INC-RH-04 | 17/11/2026 | Partiellement repris : 1015 exclu de la table et des délégations (RG-GTA-73, 80 ; QA-11) ; freelance « Autre » = indisponibilité (RG-GTA-64, QA-09) ; 1096 signalé à rgpd-securite | 18/11/2026 |
| INC-RH-05 | 17/11/2026 | Sans règle nouvelle (limite du README, D-018) | — |
| INC-RH-06, 07, 10, 11 | 17/11/2026 | Retenus (D-046, point 4) → module C, à rédiger | — |
| INC-RH-08, 09 | 17/11/2026 | INC-RH-08 retenu (D-046, point 5) ; INC-RH-09 lié aux données de démo (D-046, point 3) → module B, à rédiger | — |
| INC-RH-12 | 17/11/2026 | Retenu (D-046) → **RG-GTA-50** (soldes en jours ouvrés), Proposée | 18/11/2026 |
| INC-RH-13 | 17/11/2026 | Résolu par RG-GTA-73 (point 4 : message d'import avec le nom du désigné), sous réserve de QA-10 | 18/11/2026 |
| INC-RH-14 | 17/11/2026 | `docs/regles/gta.md` créé ; reste `recrutement.md` et `entretiens.md` ; points de `decisions.md` et de la matrice à revoir par l'orchestrateur et rgpd-securite | 18/11/2026 |
| INC-RH-15 | 17/11/2026 | Partiellement repris : RG-GTA-86 (« Demandes à valider » = demandes dont on est valideur) ; reste du tableau de bord à spécifier | 18/11/2026 |
| INC-RH-16 | 17/11/2026 | Retenu (D-046) → **RG-GTA-61, 62** (Maladie prise en compte, jamais refusée), Proposées ; QA-05, QA-06 | 18/11/2026 |
| MAN-RH-03 | 17/11/2026 | Retenu (D-046) → **RG-GTA-81** (absences) ; entretiens et offres à reprendre dans les modules | 18/11/2026 |
| MAN-RH-04 | 17/11/2026 | Retenu (D-046) → **RG-GTA-80** ; le suppléant permanent devient inutile avec la table croisée (QA-10) | 18/11/2026 |
| MAN-RH-05 | 17/11/2026 | Repris en QA-12 (repli si aucun désigné actif) | 18/11/2026 |
| MAN-RH-06 | 17/11/2026 | Non repris (relance) : à reprendre avec le tableau de bord | — |
| MAN-RH-07 | 17/11/2026 | Retenu (D-046) → **RG-GTA-77, 78, 79** ; QA-08 | 18/11/2026 |
| MAN-RH-08 | 17/11/2026 | Repris → **RG-GTA-66, 82** | 18/11/2026 |
| MAN-RH-09 | 17/11/2026 | Retenu (D-046) → **RG-GTA-57** ; QA-03 | 18/11/2026 |
| MAN-RH-10 | 17/11/2026 | Retenu (D-046) → **RG-GTA-52 à 56, 58, 68** ; QA-01, QA-02 | 18/11/2026 |
| MAN-RH-11 | 17/11/2026 | Simplification S-ABS-02 | 18/11/2026 |
| MAN-RH-12 | 17/11/2026 | Non retenu à ce stade : simplification S-ABS-17 | 18/11/2026 |
| MAN-RH-13 à 20 | 17/11/2026 | À reprendre avec les modules B et C (MAN-RH-14 retenu, D-046 point 5) | — |
| NOUV-RH-01 | 17/11/2026 | Retenu (D-046, point 3) → RG-GTA-87 pour les absences | 18/11/2026 |
| NOUV-RH-02 | 17/11/2026 | Retenu (D-046) → **RG-GTA-52** | 18/11/2026 |
| NOUV-RH-03 | 17/11/2026 | Repris → **RG-GTA-69** (aperçu et solde prévisionnel) | 18/11/2026 |
| NOUV-RH-04 | 17/11/2026 | Repris → RG-GTA-80 (écran à concevoir par ux-ui) | 18/11/2026 |
| NOUV-RH-09 | 17/11/2026 | Retenu (D-046, point 5) → module B | — |
| NOUV-RH-05 à 08, 10 à 14 | 17/11/2026 | À reprendre au moment de chaque spécification (D-046) | — |

---

## Sources consultées (vérification réglementaire, 17/11/2026)

- C. trav., art. L6315-1 (version issue de la loi n° 2025-989 du 24/10/2025) : [Légifrance](https://www.legifrance.gouv.fr/codes/id/LEGIARTI000021340649/2026-08-06) ; [code.travail.gouv.fr](https://code.travail.gouv.fr/code-du-travail/l6315-1) ; [Questions-réponses du ministère du Travail](https://travail-emploi.gouv.fr/sites/travail-emploi/files/2026-02/qr-entretien-professionnel.pdf) ; [Centre Inffo, fiche 26-1](https://www.centre-inffo.fr/fiche/entretien-professionnel-formation-qualification-et-evaluation) ; [Éditions Tissot, retour d'arrêt longue durée](https://www.editions-tissot.fr/actualite/sante-securite/un-salarie-de-retour-dun-arret-maladie-longue-duree-doit-il-beneficier-dun-entretien-de-parcours-professionnel).
- Autres articles cités d'après l'annexe C du CDC et les règles déjà validées (L1221-19, L3141-3, L8221-6) ; L1242-10 (période d'essai du CDD) : à revérifier sur Légifrance avant d'en faire une règle.
- Toutes ces références sont utilisées de façon **simplifiée**, comme le prévoit le CDC (§1.2).
