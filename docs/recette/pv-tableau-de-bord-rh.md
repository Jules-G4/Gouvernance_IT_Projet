# PV de recette locale : tableau de bord RH (D-103, D-104) et corrections ANO-RG-01 à 04

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit `fad27ea` (local, **pas d'URL publique**). Spécification : `docs/regles/tableau-de-bord-rh.md` (RG-TBRH-01 à 16), `docs/maquettes/tableau-de-bord-rh.md`, section « Tableau de bord RH » de `docs/rgpd/tableau-de-bord-manager.md` (CT-TBRH-01 à 30).
- **Méthode** : lint, tests et build ; scripts à moi (`docs/recette/scripts/tdb-rh-recette.test.ts`, `tdb-rh-jules.test.ts`, `tdb-rh-retest-rendu.js`) appelant les vrais services avec le fichier fictif, les attendus recomptés par mon propre code à partir du CSV ; copie hors dépôt du HEAD (proxy retiré, action serveur remplacée par un bouchon, page d'exemple `/demo-tbrh`, vrais composants et vraies feuilles de style, mode développement) rendue dans Chromium.
- **Limites** : aucune base ni session réelle ; la page d'accueil RH complète n'a pas été rendue (« Mes tâches » vérifié par lecture du diff : seul `page.tsx` ajoute le bloc sous la carte, conditionné par la vue RH) ; le droit réel (RLS, session Supabase, débit SQL `consommer_debit`) n'est couvert que par les services et la lecture du code ; pas de lecture à l'œil ; aucune URL publique.

## Verdict : **Recette KO au sens de la définition de « terminé » (non testé en ligne), mais 0 anomalie bloquante, 0 majeure, 1 mineure**

Sur le périmètre testable en local, tout est conforme. Il manque la condition 3 (test sur l'URL publique) et la validation de l'équipe (condition 4).

## 1. Lint, tests, build

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | OK : 111 fichiers, **1855 tests** passés |
| `npm run build` | OK |
| Scripts QA (`vitest.recette.config.mts`) | 13 + 1 tests à moi : OK. Le script plus ancien `module-c-contournements.test.ts` a 1 test en échec (note non numérique du module C) : **sans lien avec ce chantier**, déjà hors périmètre de ce PV, à re-juger lors de la recette du module C |

## 2. Droits (CT-TBRH-01 à 30, dont les bloquants 02, 03, 10, 14, 16, 20, 28, 29)

| Cas | Résultat |
|---|---|
| RH_ADMIN 1091 en vue RH : les 6 cartes lisibles, aucune trace (CT-01) | OK |
| 1015 (RH_ADMIN freelance) : même droit | OK |
| Refus de 8 profils (manager de la ligne 1094, manager 1002, manager hors ligne 1076, collaborateur 1004, RH 1091 vue manager, RH vue collaborateur, RH sans vue, collaborateur en vue « rh » forgée) × 6 cartes + 6 cartes exclues ou inconnues + 3 entrées forgées | **OK : réponse identique octet pour octet** `{"statut":"refuse"}` (même code, même forme, même texte), **aucune lecture de donnée avant le refus** (CT-02, 03, 06) |
| Appel direct de l'action serveur `actionCarteTableauRh` (contexte simulé) : mêmes 6 profils refusés pareil ; entrée forgée (`{id}`, `{date}`, objet à `toString`) refusée même pour le RH | OK |
| Session absente ou personne inactive : `{"statut":"session"}`, erreur de contexte : `{"statut":"erreur"}` | OK (formes distinctes mais sans donnée ; voir remarque R1) |
| Journal : seulement (auteur, carte, code neutre parmi droit / exclue / inconnue / parametre / debit), aucune valeur, aucun nom | OK (CT-25) |
| Limite : 30 lectures OK, la 31e `limite`, **1 seule trace** ; autre session non gênée ; un manager qui martèle (40 appels) ne reçoit jamais « limite » | OK (CT-27) |
| Panne d'une carte isolée, module retiré (5 ou 4 cartes), base vide | OK (dépend des tests du dépôt, relus) |

Non vérifié en local : accès HTTP réel (une URL `/tableau-de-bord-rh` n'existe pas comme page, seul le bloc de l'accueil et l'action existent) et RLS en base : **à rejouer en ligne** avec les 3 sessions.

## 3. Calculs recomptés indépendamment (CSV conforme, 15/12/2026)

100 lignes lues, 2 rejetées pour e-mail en double (1038, 1100), **98 importées, 73 actifs, 66 dans la population du taux (hors 7 freelances)**, 11 jours ouvrés écoulés (17 au 23/12, 8 au 13/01/2027, 0 au 02/01/2027, avec 25/12 et 01/01 fériés). Entrées 0, sorties 0 en décembre. Tous égaux aux valeurs du service.

**Répartitions vérifiées (à reporter dans RG-TBRH-16 point 2, que je n'ai pas le droit de modifier)** :
- Services (73) : VENTES 15 (20,5 %), IT 14 (19,2 %), LOG 12 (16,4 %), COMPTA 7 (9,6 %), MKT 7 (9,6 %), RH 7 (9,6 %), DIR 5 (6,8 %), **ACHAT 4 et JUR 2 regroupés : « Autres (effectifs réduits) » 6 (8,2 %)**. ACHAT vaut 4 et non 5 car 1100 (ACHAT, active) est rejetée (e-mail en double).
- Contrats (73) : CDI 59 (80,8 %), Alternance 7 (9,6 %), Freelance 7 (9,6 %). **Pas de CDD ni de Stage actif** (19 CDD et 7 Stage dans le fichier, tous échus). RG-TBRH-16 point 2 et RG-TBRH-04 parlent de « 8 lignes Alternance » : 8 dans le fichier, **7 actives importées** (1100 rejetée).
- « 7 services représentés » affiché : exact (la ligne regroupée n'est pas comptée).

| Cas de calcul joués | Résultat |
|---|---|
| Taux : 4 combinaisons de dates et d'absences validées (21 au 23/12, à cheval sur le 15/12, 24 au 28/12 avec férié et week-end, vendredi à lundi) | OK, égal à mon calcul en demi-journées |
| Demi-journée (0,5 j sur 11 × 66) ; 25/12 et 01/01/2027 et samedi : « Jour non ouvré » ; 02/01/2027 : taux « Non applicable » | OK |
| En attente, Refusée, Annulée, Brouillon, freelance : non comptés | OK |
| Entrée le jour J et sortie la veille comptées ; fin de contrat le jour J : encore actif | OK |
| Seuil : modalité < 5 jamais seule (8 jeux de retraits), somme des lignes = total, 4 actifs : « trop réduit », population < 5 : taux **et** absents « Non applicable » | OK |
| Confidentialité : liste des clés de toutes les réponses relevée (actifs, entrees, sorties, mois, lignes{libelle, nombre, pourcent, regroupe}, nbServices, taux{pourcent}, absents{nombre}, etapes, offresOuvertes, delai, pourcentSignes, campagnes, enRetard, enCours, avancementMoyen) | OK : **ni numérateur, ni dénominateur, ni taille de population, aucun identifiant, nom, type d'absence, salaire, solde, potentiel, 9-box** ; aucun découpage par service du taux ni des absents |
| Bulle de Jules : 5 phrases, ordre fixe, même entrée même phrase, aucun nom ni type | OK |

**Risque résiduel : déduction de la Maladie par différence (documenté, non corrigeable à ce stade).** Le serveur n'envoie que le taux et le nombre d'absents, **sans type** : une CP et une Maladie identiques donnent exactement les mêmes chiffres. Mais une personne qui connaît les saisies peut observer le taux et « Absents aujourd'hui » avant et après un événement (ou à deux dates) et en déduire qu'**une absence validée** s'est ajoutée ; elle ne peut pas savoir si c'est une Maladie. Le RH_ADMIN voit déjà les absences nominativement dans l'écran des absences : le gain d'information est nul pour lui ; pour les autres rôles, le bloc est inaccessible. Les dates ne sont pas choisies par le navigateur (pas de requête par jour), donc seule l'observation répétée dans le temps est possible, et la limite 30/min ne l'empêche pas. À mentionner dans la section RGPD de L4 (R2).

## 4. Rendu Chromium (copie hors dépôt, 7 états × 390 / 768 / 1280 px)

| Contrôle | Résultat |
|---|---|
| Grille | **OK : 1 colonne à 390 (6 lignes), 2 à 768 (3 lignes), 3 à 1280 (2 lignes)** ; 0 px de débordement horizontal ; cartes d'une même ligne à hauteur égale |
| États | squelette (6 cartes « Chargement de la carte »), base vide (« Aucune donnée… Importer » sur les 3 cartes concernées), indisponible (« Cette carte est momentanément indisponible. Réessayer », les 5 autres intactes), effectif réduit (« Autres » à 10, sorties 3), non applicable (« Non applicable… », « Jour non ouvré ») : tous OK |
| Hachures | « Autres (effectifs réduits) » : motif hachuré **et** libellé écrit **et** valeur ; lisible en niveaux de gris (capture `gris-390`), la couleur n'est jamais seule |
| Cibles | **0 cible interactive sous 44 × 44 px** aux 3 largeurs (liens « Voir le détail », bouton « Pourquoi ce regroupement ? ») |
| Clavier | Ordre logique, un focus de 2 px visible sur chaque arrêt (« Voir le détail » ×6, info-bulle) ; les arrêts sans nom sont ceux de la barre de développement de ma copie |
| Résumé écrit des graphiques | Présent : « Répartition par service : VENTES 15 (20,5 %), … », « Répartition par type de contrat : … », « Candidats par étape : … » |
| Bulle de Jules | Déterministe : « Des entretiens dépassent la date de clôture… » dans mon jeu, « Les petits groupes sont regroupés… » si Entretiens indisponible |

Captures : `docs/recette/preuves/tdb-rh-retest-normal-1280.png`, `tdb-rh-retest-petits-390.png`, `tdb-rh-retest-indispo-768.png`, `tdb-rh-retest-gris-390.png` (le rond « N » visible est la barre de développement de ma copie, pas de l'application).

## 5. Non-régression

- **Aucun test supprimé ou affaibli** (diff `0a0fee0..HEAD` : 1042 lignes ajoutées, seules 2 assertions retirées). Les deux tests de cibles passent de 24 à **36 px** (liens autonomes et poignée de colonne) : c'est un **resserrement** (ANO-RG-02), le test vérifie la variable `--jules-hauteur-bouton-dense: 36px` et garde les 44 px au tactile : **justifié**.
- **Aucune migration** (`supabase/` inchangé). **Aucun droit élargi** (aucun fichier de droit ni `proxy.ts` modifié ; seul `refus.ts` ajoute des traces, liste fermée). **Tableau de bord manager inchangé** (aucun fichier de `tableau-de-bord/` modifié).
- **ANO-RG-01 à 04** : correction **vérifiée dans le code et les tests** (ancres 44 px, cibles de tableau 36 px, fil d'Ariane en icône, `precedent`/`suivant` sans caractère décoratif) ; rendu des écrans d'import et de la carte Manager **non rejoué** : à voir en ligne (statut : Corrigée, pas encore Vérifiée).

## Anomalies

| Gravité | Nombre |
|---|---|
| Bloquante | 0 |
| Majeure | 0 |
| Mineure | 1 |

### ANO-TBRH-01 — Documents de règles : chiffres de référence inexacts (73 vs 74, Alternance 8 vs 7, ACHAT 5 vs 4)
- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit `fad27ea`, local
- **Rôle / compte** : sans objet (documentation)
- **Étapes** : recompter le CSV à la main (98 lignes importées)
- **Attendu** : RG-TBRH-16 point 2 complétée ; « 8 lignes Alternance (nombre d'actifs à recompter) » devient 7 actifs
- **Obtenu** : les répartitions n'étaient pas encore renseignées (valeurs au § 3). Piège : compter les actifs sur les 100 lignes donne 74, pas 73 ; ACHAT vaut 5 si 1100 n'est pas écartée
- **Gravité** : Mineure
- **Statut** : Ouverte (à reporter par rh-metier ; le code est juste)

## Remarques (non comptées)

- **R1** : session absente ou personne inactive reçoivent `session`, une erreur de contexte `erreur`, et non `refuse` : sans donnée ni indice sur le rôle, donc sans effet sur CT-06 ; l'équipe peut préférer l'uniformité.
- **R2** : mentionner le risque résiduel de la Maladie (§ 3) dans L4.

## Reste à voir à l'œil, en ligne (URL publique)

1. Accueil RH réel : « Mes tâches » inchangé au-dessus, bloc « Où en est l'entreprise ? » dessous, ordre et espacement ; accueil manager et collaborateur **sans** ce bloc.
2. Les 3 sessions réelles : appel direct à l'action et URL modifiée, avec session Supabase réelle, vue active changée (RH vue manager / collaborateur).
3. Chiffres réels après import en ligne : 73 actifs, 66, services et contrats du § 3 ; scénario de démonstration RG-TBRH-16 en 4 temps (petit service qui passe sous 5, Maladie qui fait bouger le taux sans le mot).
4. Rendu sur 13 pouces et tablette réels, focus visible dans le vrai navigateur, lecteur d'écran sur les résumés des graphiques et la bulle (`role="status"`).
5. ANO-RG-01 à 04 sur les vrais écrans (rapport d'import, incohérences, liste des collaborateurs, carte Manager).
6. Limite 30/min sur la vraie base (`consommer_debit`) et trace unique dans le journal.
