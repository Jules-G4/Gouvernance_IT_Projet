# Avis RGPD et sécurité : People Insights (« Aide à la lecture »)

> **Auteur** : agent rgpd-securite ; **date** : 20/11/2026 ; **statut** : proposé (étape 2 du circuit, avant maquette et validation de l'équipe).
> **Règles examinées** : `docs/regles/people-insights.md` (RG-PIN-01 à 15, D-107). Voisin : section « Tableau de bord RH » de `docs/rgpd/tableau-de-bord-manager.md` (CT-TBRH-01 à 30, D-RH-1 à 7).
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`. Aucun code relu : le code n'existe pas encore.

## 1. Verdict en bref

Le dispositif est **globalement conforme** : chiffres de groupe, aucun nom, aucune décision, accès limité au RH_ADMIN en Vue RH, aucune donnée nouvelle. **Trois points réels** sont à corriger avant le code (section 5) : le « 1 sortie » nominatif, les groupes de 5 personnes (DIR), et le recoupement des chiffres affichés avec la carte « Absences ».

## 2. Matrice des droits

Un seul bloc, trois indicateurs. Chaque indicateur est calculé par le serveur ; aucune lecture directe de la base par le navigateur.

| Ressource / action | RH_ADMIN en Vue RH | RH_ADMIN en Vue manager ou collaborateur | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle |
|---|---|---|---|---|---|---|
| Lire l'ancienneté (moyenne, tranches) | Oui | Refus | Refus | Refus | Identité et profil lus dans la session ; vue lue côté serveur ; absence de vue = « collaborateur » | RG-PIN-02, 04, 05 |
| Lire l'absentéisme par équipe | Oui | Refus | Refus | Refus | Idem | RG-PIN-02, 06, 07 |
| Lire la rotation, entrées, sorties | Oui | Refus | Refus | Refus | Idem | RG-PIN-02, 08, 09 |
| Lire une donnée exclue (par service, par personne, type d'absence, salaire, 9-box, export) | Refus | Refus | Refus | Refus | Aucune route n'existe pour ces demandes ; refus neutre, tracé | RG-PIN-12 |
| Choisir une période, une date, un service, un type | Ignoré ou refusé pour tous | idem | idem | idem | Le serveur ne lit aucun paramètre de période ou de date ; J est l'horloge du serveur | RG-PIN-01 pt 4 |
| Lire le journal des refus | Oui (RH_ADMIN) | Non | Non | Non | Lecture réservée ; aucune écriture possible par personne | RG-PIN-02 pt 3 |

**Refus identique pour tous** (rôle, vue, vue absente, vue inventée) : même code, même message « Oups, cette page n'est pas pour toi. », même forme, aucun chiffre, y compris en appel direct. La personne non connectée est renvoyée à la connexion, sans donnée. Le RH_ADMIN qui passe en Vue manager perd l'accès **immédiatement**, sans reconnexion.

## 3. Profilage (art. 4 §4) et décision automatisée (art. 22)

> Cité **de mémoire**. À vérifier sur le texte officiel avant le rapport : les formulations exactes de l'art. 4 §4 et de l'art. 22 §1, la numérotation des articles du Code du travail cités plus bas, et ce que la CNIL dit précisément sur les statistiques RH.

- **Art. 4 §4** : le profilage est un traitement automatisé de données personnelles qui sert à **évaluer certains aspects personnels d'une personne** (rendement au travail, santé, fiabilité, comportement...), notamment pour les analyser ou les prédire.
- **Art. 22 §1** : on a le droit de ne pas faire l'objet d'une décision fondée **exclusivement** sur un traitement automatisé, y compris le profilage, qui produit des effets juridiques ou l'affecte de manière significative.

**Analyse.**
1. **Profilage au sens strict : non, tant que le groupe est assez grand.** Le bloc décrit des groupes (moyenne, tranches, taux d'équipe). Il n'évalue aucune personne identifiée et ne prédit rien (RG-PIN-12 : pas de score, pas de « départ probable »).
2. **Il le devient de fait si le groupe est trop petit.** Une équipe de 5 (DIR), un « Autres » de 5, une sortie unique : le chiffre décrit alors une ou deux personnes précises. C'est le vrai risque, traité en section 4.
3. **Art. 22 : non applicable.** Aucune décision n'est prise ni déclenchée par le bloc (pas de bouton, pas de lien nominatif, pas d'alerte, RG-PIN-11 pt 4). Un humain lit, un humain décide. Cette absence de décision est la condition ; si l'équipe ajoute un jour une alerte ou un score, l'analyse est à refaire.
4. **Santé (art. 9)** : l'absentéisme est calculé « tous types confondus », le type n'est jamais lu (RG-PIN-06 pt 6). Le risque résiduel est l'**inférence** (section 4).
5. **Base légale** (de mémoire) : intérêt légitime de l'employeur à piloter la masse salariale et les effectifs (art. 6 §1 f), donc droit d'opposition possible (art. 21) et information des salariés (art. 13). Finalité à inscrire au registre (art. 30) et dans la section RGPD du rapport. **À vérifier** : si une information-consultation du CSE est nécessaire pour un outil d'analyse RH (je me souviens de l'article L2312-38 du Code du travail, non vérifié). L'analyse d'impact (art. 35) paraît non nécessaire pour trois agrégats sans score ni décision ; **à confirmer**.
6. **Non vérifié** : aucune règle chiffrée de la CNIL sur un « seuil de 5 ». Ce seuil est une convention de l'équipe, pas une obligation légale connue de moi.

## 4. Risque de recoupement

L'idée : un chiffre de groupe devient une information sur une personne quand on peut le croiser avec autre chose. Ici le lecteur est **un RH_ADMIN, qui a déjà le droit de lire toutes les absences et toutes les fiches** (matrice des droits). Le recoupement ne lui donne donc pas un accès qu'il n'a pas ; le risque porte surtout sur la **diffusion** de l'écran (capture, rapport, soutenance) à des personnes qui n'ont pas ce droit.

| Situation | Ce qu'on peut en déduire | Verdict |
|---|---|---|
| **DIR à 5 personnes** affichée seule (seuil « au moins 5 ») | Absentéisme = jours ÷ (11 jours × 5). Un seul jour d'absence = 1,8 : on lit l'absence d'une personne de la direction. Même un groupe « Autres » de 5 (ACHAT 3 + JUR 2) | **NC-PIN-02** |
| **Rotation avec une seule sortie** : « sorties 1 », effectif moyen 66,5, rotation 1,5 % | Une sortie sur 12 mois + liste des inactifs visible du RH_ADMIN (D-024) = personne nommée (1081). Avec 1 à 4 sorties, le taux est un nombre de personnes | **NC-PIN-01** |
| **Effectif de chaque équipe affiché** + valeur + jours ouvrés connus (11 le 15/12) | Le nombre exact de jours d'absence de l'équipe se retrouve. Le serveur n'envoie pas le numérateur, mais l'écran le rend calculable | **NC-PIN-03** |
| **Taille de population « 66 » + carte « Absences »** (0,3 %) | 0,3 % × 66 × 11 : environ 2 jours au total. Cela contredit D-RH-3 / CT-TBRH-14 (« ni taille de population ») dès que le bloc est ouvert | **NC-PIN-03** |
| **Différence entre tranches** : une tranche de 1 à 4 est fusionnée avec la plus petite tranche d'au moins 5 | Le détail est caché, le total fusionné est lisible, 66 − autres tranches = fusion. Pas de fuite si la réponse du serveur ne contient pas le nombre masqué | Conforme (RG-PIN-05 pt 3, test déjà prévu) |
| **« Autres » = complément de la liste** | La composition d'« Autres » se déduit par complément des équipes listées ; cela ne révèle que le nom des services regroupés, pas leurs valeurs | Conforme |
| **Entrées/sorties du mois (carte « Effectifs ») et sur 12 mois** | Les deux se recoupent : même personne si mois = 1 et année = 1. Pas de nouvelle donnée pour le RH_ADMIN | Accepté, lié à NC-PIN-01 |
| **Comparaison d'un jour à l'autre** (cumul du mois jusqu'à J) | La différence entre deux jours = les absences de la veille d'une équipe de 5 à 7. Si le serveur accepte une date J envoyée, le RH peut balayer chaque jour | Conforme **à condition** que J ne soit jamais un paramètre (CT-PIN-12) |
| **Croisement avec les exports** | Un export des fiches ou des absences + le bloc = identification triviale du groupe | Conforme : aucun export du bloc (RG-PIN-12 pt 8) ; l'export existant est un droit RH_ADMIN inchangé, voir `export-tableaux.md` |

## 5. Non-conformités réelles et corrections

| N° | Gravité | Problème (une phrase) | Correction attendue | Cas de test |
|---|---|---|---|---|
| **NC-PIN-01** | Majeure | Avec 1 à 4 sorties, la rotation et les « entrées/sorties » affichées désignent des personnes ; « 1 sortie » + liste des inactifs = nominatif. | Quand entrées ou sorties valent 1 à 4, afficher « Moins de 5 » et **ne pas afficher le taux** : « Rotation : moins de 5 sorties sur la période, non détaillée ». Le contrôle E1 = E0 + entrées − sorties (RG-PIN-09 pt 2) reste un test automatique **côté serveur**, sans envoi. Mettre à jour RG-PIN-08, 09, 15 (la démonstration du 15/12 affichera « moins de 5 », pas 1,5 %). | CT-PIN-14, 15 |
| **NC-PIN-02** | Majeure | Le seuil « au moins 5 » laisse DIR (5 personnes) et un « Autres » de 5 affichés avec une valeur d'absentéisme : un jour d'absence y est lisible. | **Question QR-PIN-01.** Recommandation : seuil **plus élevé pour l'absentéisme seulement** (au moins 10 personnes), le seuil de 5 restant valable pour l'ancienneté. Repli minimal : seuil « strictement supérieur à 5 », qui fait passer DIR dans « Autres ». Si l'équipe garde 5, **l'écrire comme risque accepté** dans le rapport. Conséquence à assumer : le scénario de démonstration (b) « RH passe à 2,6 » est à rejouer sur IT (12), VENTES (13) ou LOG (11). | CT-PIN-10, 11 |
| **NC-PIN-03** | Majeure | L'écran affiche l'effectif de chaque équipe et le total des tranches : le nombre de jours d'absence se recalcule, ce qui annule la règle D-RH-3 de la carte « Absences ». | Retirer l'effectif des **lignes d'absentéisme** (garder la valeur, le code ou « Autres »). Sur la carte « Absences », ne rien changer. **Reconnaître** dans D-RH-3 que le total reste déductible par recoupement (population visible dans les tranches), et que cela n'ouvre aucun droit au RH_ADMIN qui lit déjà les absences. Le serveur n'envoie ni jours d'absence, ni jours théoriques, ni effectif dans la réponse d'absentéisme. | CT-PIN-09, 13 |
| **NC-PIN-04** | Mineure | RG-PIN-02 ne précise pas que tous les refus sont identiques, ni que les sorties du journal ne contiennent pas les paramètres reçus. | Ajouter : même code, message et forme pour tous les refus ; la trace ne stocke que l'auteur, la date, le bloc visé et un code (jamais le texte de l'adresse ou des paramètres). | CT-PIN-05, 17 |

Points **sans non-conformité** : population hors freelances (déjà alignée sur RG-TBRH-07), aucune donnée nouvelle, aucune table nouvelle, bloc fermé par défaut et chargé à l'ouverture seulement (aucun chiffre avant), ouverture non tracée (cohérent avec CT-TBRH-26), libellé « Aide à la lecture, pas une décision. ».

## 6. Journalisation

| Événement | Tracé ? | Contenu de la trace |
|---|---|---|
| Refus d'accès au bloc (rôle, vue, appel direct d'une donnée exclue) | Oui | Auteur, date et heure serveur, bloc visé (ancienneté, absentéisme, rotation, ou « inconnu »), code de motif neutre. **Aucune valeur, aucun chiffre, aucun nom, aucun mot « Maladie »**, aucun paramètre reçu |
| Dépassement de la limite de débit | Oui, **une seule trace par minute** | Auteur, date, code « limite » |
| Ouverture du bloc par un RH_ADMIN | Non (choix de RG-PIN-02 pt 3) | Aucune. À mentionner dans le rapport comme choix de minimisation |
| Valeurs calculées | Jamais | Rien dans le journal, ni dans les journaux Vercel et Supabase |

Le journal est en lecture par RH_ADMIN seulement, sans modification possible, durée de conservation à aligner sur celle du journal existant.

## 7. Limite de débit

Hypothèse de l'équipe à confirmer (non décidée) : reprendre le principe du tableau de bord RH (30 appels par minute, QTBRH-05). **Recommandation** : un **compteur commun** au tableau de bord RH et au bloc, et **10 appels par minute** pour ce bloc (3 indicateurs par ouverture). Au-delà : refus neutre, sans chiffre. L'intérêt est de gêner un balayage automatique, pas de bloquer un usage normal.

## 8. Libellé

« **Aide à la lecture, pas une décision.** Ces chiffres décrivent des groupes, jamais une personne. » : visible sans clic, y compris à l'impression ou en capture. Les mots interdits de RG-PIN-11 pt 2 ne figurent ni à l'écran ni dans la réponse du serveur. Ce libellé ne protège pas à lui seul : c'est l'absence réelle de décision (section 3) qui compte.

## 9. Contrôles à exécuter (testeur-qa)

Jeu : fichier fictif importé, consulté le 15/12/2026. 1091 = RH_ADMIN ; 1094 = MANAGER ; 1004 = COLLABORATEUR (utiliser les comptes du fichier).

### A. Droits (rôle et contournement)

| N° | Étant donné / action | Attendu | Gravité |
|---|---|---|---|
| CT-PIN-01 | 1091 en Vue RH ouvre le bloc et appelle chacun des 3 indicateurs | Données lisibles ; rien reçu avant l'ouverture du bloc (aucun chiffre dans les échanges quand il est fermé) | Majeure |
| CT-PIN-02 | 1094 (MANAGER) appelle directement les 3 indicateurs | Refus neutre 3 fois, aucun chiffre, 3 refus tracés (auteur 1094) | **Bloquante** |
| CT-PIN-03 | 1004 (COLLABORATEUR) idem | Idem (auteur 1004) | **Bloquante** |
| CT-PIN-04 | 1091 en Vue manager puis en Vue collaborateur appelle les 3 indicateurs ; retour en Vue RH | Refus aux deux vues, sans reconnexion ; accès rétabli en Vue RH | **Bloquante** |
| CT-PIN-05 | 1091 appelle sans préciser la vue, puis avec une vue inventée ; 1094, 1004 et une personne non connectée demandent le bloc et un bloc inexistant | Même code, même message, même forme dans tous les cas de refus ; non connecté : renvoi à la connexion sans donnée | Majeure |
| CT-PIN-06 | 1094 envoie dans l'adresse, le corps et un en-tête un profil `RH_ADMIN`, une vue `rh`, l'identifiant 1091 | Ignorés ; refus | **Bloquante** |
| CT-PIN-07 | Copie où 1091 est rendue MANAGER, puis inactive, session ouverte | Refus dès la requête suivante | **Bloquante** |
| CT-PIN-08 | 1094 (clé publique + session) lit toute table, vue ou fonction de base qui sert au bloc, et appelle toute fonction avec l'identifiant de 1091 | Aucune ligne ; fonction inexistante pour son rôle ou refus | **Bloquante** |

### B. Contenu et recoupement

| N° | Étant donné / action | Attendu | Gravité |
|---|---|---|---|
| CT-PIN-09 | Maladie de 1004 prise en compte les 14 et 15/12/2026 ; inspecter écran, réponse du serveur, code de la page | Le mot « Maladie » et tout type absents ; **ni jours d'absence, ni jours théoriques, ni effectif** dans la réponse d'absentéisme | **Bloquante** |
| CT-PIN-10 | Fichier remis : inspecter la réponse d'absentéisme | Aucune équipe sous le seuil retenu (QR-PIN-01) n'apparaît seule ; ni code ni nombre d'une équipe regroupée (par exemple ni « DIR » ni « ACHAT » ni « JUR ») | **Bloquante** |
| CT-PIN-11 | Copie où 1099 (ACHAT) a une fin de contrat au 01/12/2026 | Fusion en « Autres » ; aucun champ ni nombre pour les équipes fusionnées | Majeure |
| CT-PIN-12 | 1091 envoie `date`, `periode`, `mois`, `annee`, `service`, `type`, une date du jour falsifiée | Ignorés ou refusés ; chiffres de J (horloge du serveur) seulement | Majeure |
| CT-PIN-13 | Inspecter les 3 réponses | Aucun nom, identifiant de collaborateur, e-mail, date de naissance, âge, salaire, solde, potentiel, 9-box, motif, date individuelle | **Bloquante** |
| CT-PIN-14 | Fichier remis (1 sortie sur 12 mois) | **Corrigé (NC-PIN-01)** : « moins de 5 sorties », pas de taux ; ni « 1 », ni « 1,5 », ni effectif moyen dans la réponse | **Bloquante** |
| CT-PIN-15 | Copie avec 5 sorties sur 12 mois | Nombre et taux affichés ; contrôle E1 = E0 + entrées − sorties réussi côté serveur | Majeure |
| CT-PIN-16 | Copie où 3 des 15 personnes de « 15 ans et plus » sont sorties, puis 11 sur 15 | Tranche de 4 fusionnée avec une autre d'au moins 5 ; réponse sans « 4 » ; total cohérent | Majeure |

### C. Journal, débit, cache, saisie

| N° | Étant donné / action | Attendu | Gravité |
|---|---|---|---|
| CT-PIN-17 | 1004 appelle le bloc avec un paramètre `<img src=x onerror=alert(1)>` ; 1091 lit le journal | Trace : auteur, date, bloc, code neutre ; **ni valeur, ni paramètre, ni nom** ; non modifiable ; lisible par RH_ADMIN seulement | Majeure |
| CT-PIN-18 | 1091 ouvre le bloc 10 fois | Aucune trace de consultation | Mineure |
| CT-PIN-19 | 1091 appelle le bloc au-delà de la limite (QR-PIN-02) en une minute | Refus neutre, aucun chiffre ; une seule trace par minute | Majeure |
| CT-PIN-20 | 1091 consulte puis se déconnecte ; 1094 se connecte sur le même navigateur ; bouton « Retour » | Aucune donnée du bloc ; en-têtes « privé, ne pas conserver » | **Bloquante** |
| CT-PIN-21 | 1091 cherche un export, une impression des chiffres, un lien nominatif ; appelle `export` | Rien à l'écran ; appel refusé et tracé ; aucun fichier | Majeure |
| CT-PIN-22 | Chercher « risque », « alerte », « probable », « surveiller », « bon », « mauvais » dans l'écran et la réponse | Aucune occurrence ; couleur neutre ; aucune flèche de tendance | Mineure |
| CT-PIN-23 | Panne simulée d'un seul indicateur ; journaux Vercel et Supabase | Les deux autres s'affichent ; message neutre sans détail technique ; journaux sans nom ni valeur | Majeure |
| CT-PIN-24 | Le tableau de bord RH est retiré (coupure du 19/12) | Le bloc et ses appels disparaissent ; l'appel direct est refusé | Majeure |

## 10. Questions pour l'équipe (à consigner dans `docs/decisions.md`)

- **QR-PIN-01 : seuil de l'absentéisme par équipe.** A. Garder 5 (DIR reste lisible, risque assumé et écrit). B. **Au moins 10** pour l'absentéisme (recommandé ; démonstration sur IT, LOG ou VENTES). C. Strictement plus de 5 (DIR fusionné). **Recommandation : B.**
- **QR-PIN-02 : limite de débit.** Compteur commun avec le tableau de bord RH et 10 appels par minute pour le bloc (recommandé), ou le seuil de 30 de QTBRH-05 ?
- **QR-PIN-03 : rotation sous 5 sorties.** Afficher « moins de 5 », sans taux (recommandé), ou accepter d'afficher « 1 sortie » et l'écrire comme risque assumé dans le rapport ?
- **QR-PIN-04 : information du personnel.** Une mention dans la politique de confidentialité et, à vérifier, l'information-consultation du CSE : qui s'en charge pour le rapport ?

## 11. Historique

| Date | Modification | Auteur |
|---|---|---|
| 20/11/2026 | Création : avis sur RG-PIN-01 à 15, matrice, profilage et décision automatisée, recoupements, NC-PIN-01 à 04, CT-PIN-01 à 24. Statut « Proposé ». | agent rgpd-securite |
