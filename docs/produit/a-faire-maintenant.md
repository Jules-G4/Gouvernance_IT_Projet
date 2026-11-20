# « À faire maintenant » : proposition détaillée (D-090, priorité 4)

Auteur : product-owner. Date : 19/11/2026. Statut : **proposition**, l'équipe tranche. Aucun code, aucune migration.
Sources lues : accueil actuel, bannières RH, rappels d'entretiens, fil « Jules te rappelle », tableau de bord manager, RG-GTA-114 à 140, RG-REC-26, RG-ENT-09, 12, 15, section 4 de `quick-wins-et-innovation.md`.

---

## 1. Le principe en 6 phrases

1. Une seule carte **« À faire maintenant »** en haut de l'accueil, juste sous le bonjour de Jules : **3 lignes au plus**, chaque ligne = une phrase + **un seul lien**.
2. Elle **remplace** des bannières et blocs existants (liste en section 4) : l'accueil perd des éléments, il n'en gagne pas.
3. Le serveur calcule tout, **à chaque affichage**, avec les services qui nourrissent déjà ces bannières. Il relit le rôle, le statut actif, la vue active et le périmètre. **Aucune nouvelle table, aucune nouvelle requête.**
4. **Ordre figé écrit en règle**, pas de score ni d'IA : on peut l'expliquer au jury en dix secondes. Jamais de classement de personnes.
5. **Nombres seulement** pour le RH et le manager (aucun nom, aucun solde, aucun type d'absence). Le collaborateur ne voit que ses propres demandes.
6. Rien à faire : la carte reste affichée avec **« Tout est à jour. »** (RG-GTA-137), pour que l'accueil ne saute pas et que l'état positif se montre en démo.

**Règle de priorité commune** (elle départage toutes les lignes) : 1) ce qui fait attendre quelqu'un d'autre, 2) ce qui est en retard, 3) ce qui est nouveau, 4) ce qui est seulement à lire. À rang égal, l'ordre des tableaux ci-dessous s'applique. **Les actions passent toujours avant les informations** : une ligne d'information ne cache jamais une action.

**Aucun état mémorisé** (RG-GTA-139) : pas de « lu », pas de « fermé », pas de « plus tard ». Une action disparaît quand sa cause disparaît, pas avant.

---

## 2. Collaborateur (et vue collaborateur d'un manager ou du RH)

### 2.1 Actions affichées

| Rang | Libellé exact | Lien | Condition |
|---|---|---|---|
| 1 | « Ton entretien est prêt à lire. » | « Lire mon entretien » vers `/entretiens` | un entretien dont je suis l'évalué est « soumis » |
| 2 | Texte RG-GTA-134, inchangé : « Adrien FRANCOIS a répondu à ta demande du 04/01 au 05/01 : elle est refusée. Je t'explique dans le détail. » | « Voir le motif » vers la demande | refus reçu depuis 7 jours au plus |
| 3 | « Tu as 2 objectifs en retard. » (singulier : « 1 objectif ») | « Mettre à jour » vers `/entretiens` | objectifs en retard (RG-ENT-15) |
| 4 | Texte RG-GTA-133, inchangé : « Ta demande du 21/12 au 23/12 attend la réponse d'Adrien FRANCOIS. » (ou « du service RH ») | « Voir ma demande » | demande « En attente » |
| 5 | Texte RG-GTA-134, inchangé : « Bonne nouvelle : Adrien FRANCOIS a validé ta demande du 21/12 au 23/12. » | « Voir ma demande » | validation reçue depuis 7 jours au plus |
| Extension | « Tu as une demande de congé commencée mais pas envoyée. » | « Terminer ma demande » | un brouillon existe |

Les libellés actuels des bannières d'entretien vouvoient (« Votre entretien est prêt à lire ») : ils passent au **tutoiement** dans la carte.

### 2.2 Règles de calcul

- **Maximum 3 lignes.** Ordre fixe ci-dessus ; à rang égal, la plus récente d'abord (règle déjà en place dans le fil).
- Une demande Maladie suit les formules neutres existantes (« service RH », aucun type, aucun Jules) : on **réutilise le texte déjà calculé**, on n'en écrit pas un nouveau.
- Rien : « Tout est à jour. » ; le bandeau (soldes) et les deux boutons restent.
- Les lignes 4 et 5 sont des informations : elles ne s'affichent que s'il reste de la place après les actions.

### 2.3 Données

| Ligne | Service existant | Champ |
|---|---|---|
| 1 et 3 | `resumeAccueilEntretiens` (module Entretiens) | « à lire » et « objectifs en retard » |
| 2, 4, 5 | `rappelsCollaborateur` (absences) | genre, dates, valideur ou décideur, prise en compte |
| Extension | demandes de la personne (brouillons) | statut « brouillon » : à confirmer par le développeur, sinon coupée |

### 2.4 Ce que ça remplace
Les bannières « Votre entretien est prêt à lire » et « Objectifs en retard » (`AccueilEntretiens`) **et** le fil « Jules te rappelle » (`RappelsJules`) avec son propre « Tout est à jour ». Écran concerné : l'accueil seulement.

### 2.5 Risques
| Risque | Parade |
|---|---|
| Fuite du type d'absence ou de la Maladie | La carte ne reçoit que les textes finis des rappels ; test « aucun champ type, aucun mot Maladie, arrêt, CP, RTT » conservé |
| Données d'autrui | Aucune : tout vient de la personne connectée (aucun identifiant du navigateur) |
| 9-box, potentiel | Jamais lus : seuls des nombres d'entretiens et d'objectifs |
| Doublon avec la pastille du menu | Pas de pastille collaborateur : aucun doublon |
| Bruit visuel | 1 carte au lieu de 2 bannières et d'un fil de 3 cartes |
| Action obsolète | Recalcul à chaque affichage ; la page cible re-contrôle tout |

### 2.6 Complexité et valeur
**M, 3,5 h** (avec tests). Valeur en démo : **4/5** (le scénario 5.5 tient dans une seule carte : demande envoyée, puis décision).

---

## 3. Manager (vue manager) et RH (vue RH)

### 3.1 Manager : actions affichées

| Rang | Libellé exact | Lien | Condition |
|---|---|---|---|
| 1 | « 2 demandes d'absence attendent ta décision. La plus ancienne a été envoyée le 14/12/2026. » (texte RG-GTA-118) | « Voir les demandes » vers `/absences/a-valider` | au moins 1 demande à valider (jamais Maladie, jamais la mienne) |
| 2 | « Tu as 3 entretiens à traiter, dont 1 en retard. » | « Voir les entretiens » vers `/entretiens?onglet=a_realiser` | entretiens dont je suis l'évaluateur, non signés |
| 3 | « 2 candidatures attendent dans « Nouveau ». » | « Voir le tableau » vers `/recrutement` | candidatures « Nouveau » **de mes offres rattachées** |
| Extension 4 | « Ton entretien est prêt à lire. » | « Lire mon entretien » (`?onglet=mes`) | mon entretien d'évalué est « soumis » |
| Extension 5 | « Tu as 1 objectif en retard. » | « Mettre à jour » | mes objectifs en retard |

### 3.2 RH : actions affichées

| Rang | Libellé exact | Lien | Condition |
|---|---|---|---|
| 1 | « 4 lignes d'import attendent ta correction. » | « Traiter les lignes » (suivi des imports, onglet incohérences) | lignes en attente d'autres personnes |
| 1 bis | « 2 lignes d'import concernent ta propre fiche. » | « Consulter » | toutes les lignes en attente sont les siennes (cas actuel de la bannière d'info) |
| 2 | « 2 demandes d'absence attendent ta décision. » | « Voir les demandes » | RH désigné, délégataire ou repli ; la Maladie est comptée sans être nommée |
| 3 | « Tu as 3 entretiens à traiter, dont 1 en retard. » | « Voir les entretiens » | RH évaluateur (vue de gestion) |
| 4 | « 2 candidatures attendent dans « Nouveau ». » | « Voir le tableau » | toutes les offres |
| 5 | « Le dernier import a rejeté 3 lignes. » | « Voir le rapport » (lien actuel de la bannière) | dernier import terminé avec rejets **et** non fermé (le cookie actuel est conservé) |
| Extension | « Une campagne compte 5 retardataires. » | « Voir le suivi » | à étudier : coût de lecture à mesurer |
| Extension | « Une candidature présélectionnée n'a pas d'entretien. » | « Voir le tableau » | nécessite une nouvelle lecture : non engagée |

**Pourquoi l'import passe avant les demandes** : seul le RH peut le corriger et des données fausses (manager, rôle) faussent les droits et les soldes des autres. Le manager n'a pas ce rang : ce sont des personnes qui attendent, donc ses demandes d'abord.

### 3.3 Règles de calcul (manager et RH)
- **Maximum 3 lignes**, ordre figé des tableaux. Le RH en vue RH n'a **jamais** les lignes du manager, et inversement : la vue active détermine l'ensemble.
- Nombres seulement, aucun nom, aucun solde. Le **solde négatif nominatif** reste dans le tableau de bord manager (RG-GTA-118) : il ne passe pas dans la carte.
- Pluriel et singulier gérés (« 1 demande attend ta décision »).
- Rien : « Tout est à jour. »
- Les remplacements (« Tu remplaces X jusqu'au… ») restent une bannière d'information, hors périmètre.
- **Une source en panne n'efface pas les autres.** Si une source échoue et que rien d'autre n'est à afficher, on n'écrit **jamais** « Tout est à jour. » : on écrit « Ce bloc n'a pas pu être chargé. Recharge la page. » (texte RG-GTA-137) avec « Réessayer ».

### 3.4 Données

| Ligne | Service existant | Champ |
|---|---|---|
| Demandes à valider | résultat déjà calculé du tableau de bord (manager) ; `resumeAccueil` (RH) | nombre à valider, plus ancienne date d'envoi |
| Entretiens | `resumeAccueilEntretiens` | à traiter, en retard, à lire, objectifs en retard |
| Candidatures | `nbNouvellesCandidatures` | nombre « Nouveau » selon les offres visibles |
| Import | `donneesBannieres` | en attente, dont propres, dernier import et rejets |

Pour le manager, on **réutilise les chiffres que la page calcule déjà** : zéro appel de plus.

### 3.5 Ce que ça remplace
- **Manager** : la ligne « demandes en attente » du bloc Alertes du tableau de bord ; les bannières « Entretiens à traiter », « Objectifs en retard », « Entretien prêt à lire » ; la ligne « candidatures dans Nouveau » de la carte « Entretiens de recrutement ». Le bloc « Demandes à valider » (zone de travail) et les alertes nominatives de solde négatif restent.
- **RH** : les bannières d'incohérences (deux variantes), de rejets, de demandes à valider, et les trois bannières d'entretiens. La bannière de remplacement reste.
- **Maintenu** : la carte « Entretiens de recrutement des 7 prochains jours » (CDC §7.4, RG-REC-26 : rappel nominatif imposé). Elle ne s'affiche plus quand il n'y a aucun entretien (le texte vide disparaît).

### 3.6 Risques
| Risque | Parade |
|---|---|
| Droits | Un seul point d'entrée serveur qui relit session, rôle, statut actif et vue, puis n'interroge que les services déjà contrôlés ; jamais de nombre calculé côté navigateur |
| Fuite par agrégat | Le manager ne reçoit que **ses** nombres ; aucun total d'entreprise ; la ligne « plus ancienne demande » ne donne pas de nom |
| Maladie | Jamais nommée ; comptée seulement pour le RH qui la prend en compte (RG-GTA-127), et uniquement pour lui |
| 9-box, potentiel | Jamais : seulement des nombres de statuts |
| Candidats | RH et manager rattaché uniquement ; en vue collaborateur, **aucune** ligne de ce type |
| Doublon pastille du menu | Même fonction de calcul que la pastille : les deux nombres sont **toujours égaux** (test dédié) |
| Performance | Aucune lecture ajoutée ; chaque source est protégée et indépendante |
| Bruit | 3 lignes au plus, une couleur d'accent « attention » seulement si retard |
| Action obsolète | Recalcul à chaque affichage ; la page cible affiche son propre état vide |

### 3.7 Complexité et valeur
Manager : **M, 3,5 h**, valeur démo **5/5**. RH : **M, 3,5 h**, valeur démo **5/5** : l'accueil RH n'est aujourd'hui qu'une pile de bannières, et c'est le seul rôle sans tableau de bord (RG-GTA-127 conditionnelle).

---

## 4. Schémas de l'accueil, avant et après

**Collaborateur : avant**
```
[ Recherche ]
[ Bonjour Jules + soldes + 2 boutons ]
[ Bannière : Votre entretien est prêt à lire ]
[ Bannière : Objectifs en retard ]
[ Jules te rappelle : 0 à 3 cartes, ou « Tout est à jour » ]
[ Agenda ]  [ Slogan ]
```
**Après**
```
[ Recherche ]
[ Bonjour Jules + soldes + 2 boutons ]
[ À faire maintenant : 3 lignes au plus, ou « Tout est à jour. » ]
[ Agenda ]  [ Slogan ]
```

**Manager : avant**
```
[ Recherche ] [ Bonjour ]
[ Alertes : demandes en attente + soldes négatifs ]
[ Demandes à valider ] [ Absents ] [ Jours ] [ Solde ] [ Effectif ]
[ Bannières entretiens (jusqu'à 3) ]
[ Carte Entretiens de recrutement + candidatures Nouveau ]
```
**Après**
```
[ Recherche ] [ Bonjour ]
[ À faire maintenant : demandes, entretiens, candidatures ]
[ Alertes : soldes négatifs seulement, si besoin ]
[ Demandes à valider ] [ Absents ] [ Jours ] [ Solde ] [ Effectif ]
[ Carte Entretiens de recrutement : seulement s'il y en a ]
```

**RH : avant**
```
[ Recherche ] [ Bonjour Jules ]
[ Bannière remplacement ] [ Bannière demandes à valider ]
[ Bannière incohérences ] [ Bannière rejets ]
[ Bannières entretiens (jusqu'à 3) ]
[ Carte Entretiens de recrutement + candidatures ]
[ Agenda ] [ Slogan ]
```
**Après**
```
[ Recherche ] [ Bonjour Jules ]
[ Bannière remplacement ]
[ À faire maintenant : import, demandes, entretiens ]
[ Carte Entretiens de recrutement : seulement s'il y en a ]
[ Agenda ] [ Slogan ]
```

**Gain chiffré** : jusqu'à 9 éléments d'alerte remplacés par 1 carte chez le RH, jusqu'à 5 chez le manager, jusqu'à 5 chez le collaborateur. Nombre d'écrans et de parcours : inchangé (on ne supprime aucune page, on regroupe des entrées). La carte reste un seul bloc sur mobile.

---

## 5. Cas limites

| Cas | Comportement attendu |
|---|---|
| RH sans équipe (vue RH) | Pas de lignes « manager » ; carte RH normale ; pas de tableau de bord (RG-GTA-124 point 2) |
| Manager sans personne active | Tableau de bord « Aucun collaborateur dans ton équipe pour le moment. » ; la carte peut quand même montrer entretiens ou candidatures, sinon « Tout est à jour. » |
| Manager ou RH devenu inactif | Le serveur refuse tout (statut actif relu) : ni carte, ni chiffre |
| Collaborateur sans manager | Ses demandes disent « le service RH » ; aucune ligne manager |
| Freelance | Jamais de demande en attente ni de décision reçue (RG-GTA-64) ; les lignes d'entretien n'apparaissent que s'il y en a ; le plus souvent « Tout est à jour. » |
| Nouvel arrivant | Aucune demande, aucun entretien : « Tout est à jour. » ; **aucune ligne d'onboarding** (données non vérifiées, hors périmètre) |
| Période de congés (fin décembre) | Beaucoup de demandes : la carte montre **un nombre**, pas une liste ; toujours 3 lignes au plus |
| Manager en vue collaborateur | Seulement les lignes collaborateur (ses propres données) ; ses propres demandes ne comptent pas dans « à valider » (D-031) |
| Délégation en cours | Le délégataire RH voit les demandes déléguées dans son nombre ; l'ancien délégant ne les voit plus |
| Import déjà traité entre-temps | Au prochain affichage la ligne disparaît ; pas de mise à jour en direct (S-TB-06) |
| Un service en erreur | Les autres lignes s'affichent ; jamais de faux « Tout est à jour. » |
| Rejets fermés avec le cookie existant | La ligne « rejets » ne revient pas pour cet import |

---

## 6. Tests à écrire

**Pure logique (rapide, sans base)** : ordre et plafond de 3 ; actions avant informations ; pluriel et singulier ; « Tout est à jour. » ; erreur partielle ; erreur totale. Environ 12 tests.

**Matrice rôle × vue × cas** (chaque case = un test de recette, rejouable en ligne) :

| Rôle | Vue | Cas à vérifier |
|---|---|---|
| Collaborateur | collaborateur | rien ; entretien à lire ; refus (motif absent du texte) ; Maladie en attente (aucun mot de santé) ; décision de 8 jours (absente) |
| Collaborateur | tentative d'appel direct des lignes manager ou RH | refus identique à toute autre adresse refusée |
| Manager | manager | 2 demandes dont la plus ancienne ; propre demande exclue ; Maladie exclue ; candidatures d'une offre non rattachée (absentes) ; équipe vide |
| Manager | collaborateur | seulement lignes collaborateur ; aucune candidature, aucune demande à valider |
| RH | rh | incohérences ; propres fiches ; rejets fermés puis non fermés ; délégué ; 4 sources pleines (plafond à 3) ; rien |
| RH | manager (s'il a une équipe) | lignes manager de son périmètre seulement |
| RH | collaborateur | lignes collaborateur seulement |
| Tous | inactif ou date de fin dépassée | aucune carte, aucun nombre |

**Tests de cohérence** : nombre de la carte = nombre de la pastille du menu = nombre de la liste. Aucun nom de personne dans la réponse RH et manager. Aucune mention de type d'absence. Aucun potentiel, aucune 9-box. Mobile 390 px : la carte tient sans défilement horizontal.

---

## 7. Paliers de livraison (heures avec tests)

| Palier | Contenu | Heures | Cumul |
|---|---|---|---|
| 0 | Socle : règle d'ordre, carte, état « Tout est à jour. », erreur partielle, mobile | 3 h | 3 h |
| 1 | **Collaborateur** : lignes 1 à 3, retrait des bannières d'entretien et du fil | 3,5 h | 6,5 h |
| 2 | **Manager** : demandes, entretiens, candidatures ; retrait de la ligne d'alerte et des bannières | 3,5 h | 10 h |
| 3 | **RH** : import, demandes, entretiens ; retrait des bannières | 3,5 h | 13,5 h |
| 4 | Recette en ligne des 3 rôles et des 2 vues, ajustements | 2 h | **15,5 h** |
| 5 | Extensions : brouillon, mon entretien à lire, objectifs, rejets, campagne | 5 h | 20,5 h |

**Correction de mon estimation** : `quick-wins-et-innovation.md` annonçait 7 h. Ce chiffre n'incluait ni les tests, ni le retrait des bannières, ni la recette en ligne : le vrai coût du minimum est **15,5 h**. Il ne tient pas dans les 11 h de la semaine du 30/11 avec les états vides ; voir l'arbitrage 3.

---

## 8. Plan de repli

1. **04/12 : palier 1 (collaborateur) stable en ligne** ou on garde les bannières actuelles, inchangées.
2. **13/12 : palier 2 (manager) stable** ou on revient au tableau de bord actuel pour ce rôle. Collaborateur et manager sont indépendants.
3. **Palier 3 (RH)** : si absent le 27/12, on garde les bannières RH. Un rôle sans carte garde son accueil actuel : jamais de demi-carte.
4. Retour arrière simple : la carte est un bloc isolé et les bannières existent encore dans le code tant que la recette n'est pas passée.
5. Après le 03/01 : aucune extension. Le 10/01 à 23 h 59 : gel.

---

## 9. Évaluation /50

| Critère | Note |
|---|---|
| Réduction des clics | 5 |
| Simplicité | 4 |
| Valeur utilisateur | 5 |
| Respect du CDC (§5.4, §7.4 maintenus) | 4 |
| Respect RGPD (nombres seulement, rien de santé) | 4 |
| Compatibilité mobile | 5 |
| Cohérence avec Jules (carte, état vide, jamais près de la santé) | 4 |
| Cohérence avec le reste du produit | 4 |
| Modernité | 5 |
| Impact soutenance | 5 |
| **Total** | **45 / 50** |

Ce que j'ai écarté : un nouvel écran « Mes tâches » (page de plus), des notifications par courriel (hors cadre), un score de priorité (opaque, risque de profilage), une carte par rôle avec options (complexité).

---

## 10. Points d'arbitrage pour l'équipe (3)

1. **Fusionner le fil « Jules te rappelle » dans la carte ?** Recommandé : oui, textes inchangés, un seul « Tout est à jour. ». Cela modifie RG-GTA-130 (contenu de l'accueil collaborateur) : à consigner dans `docs/decisions.md`. Sinon, on garde le fil et deux blocs coexistent.
2. **Rappel des entretiens de recrutement** : on le garde en carte séparée (rappel nominatif imposé par le CDC §7.4), mais il disparaît quand il est vide et perd sa ligne « candidatures » (déplacée dans la carte). Accord attendu.
3. **Budget et ordre** : 15,5 h au lieu de 7 h. Recommandé : livrer collaborateur (04/12) puis manager (13/12), RH avant le 27/12, quitte à sacrifier V4 (états vides) ou la fiche permissions de l'assistant plutôt que la recette. Trancher aussi l'ordre RH (import avant demandes, ma recommandation) avec le métier.
