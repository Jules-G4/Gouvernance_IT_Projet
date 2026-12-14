# Récapitulatif de la réglementation retenue : GTA et absences

> **À mettre à jour à chaque évolution réglementaire du GTA** (règle de CLAUDE.md §11). Source de vérité : le code (`src/lib/absences/regles.ts`) et `docs/decisions.md`. Rien n'est inventé ici : une ligne sans source est une question ouverte.
> **Mise à jour : 14/12/2026 (4e vague de Marie-Lou).**
> Statuts : **Équipe** = validé par l'équipe (Elsa PAYAN / Marie-Lou SIMON) ; **Agent RH** = confirmation de l'agent RH **à obtenir** (aucune confirmation reçue à ce jour).

## 1. Paramètres modifiables (constantes dans `regles.ts`)

| Paramètre | Valeur | Constante | Règle | Origine | Statut |
|---|---|---|---|---|---|
| Rétroactivité (saisie dans le passé par le RH seul) | 2 ans | `ANNEES_RETROACTIVITE_RH` | RG-GTA-167, 67 | Hypothèse QGR-09 de l'équipe, D-152, confirmée 14/12 | Équipe ; **Agent RH à valider** |
| Arrêt maladie continu : anomalie au-delà de | 184 jours calendaires | `PLAFOND_ARRET_JOURS` | RG-GTA-168 | Choix de l'entreprise (D-168) ; pas une règle légale | Équipe ; **Agent RH à valider** |
| Délai d'envoi de l'arrêt (sinon « à vérifier ») | 48 heures | `DELAI_ARRET_HEURES` | RG-GTA-166 | Document de suivi de l'équipe (CSS R321-2 simplifié) | Équipe ; **Agent RH à valider** |
| Conservation de l'arrêt après le départ | 2 ans | `ANNEES_CONSERVATION_ARRET_APRES_DEPART` | RG-GTA-169 | D-169, référentiel CNIL non lu (QGR-14) | Équipe ; **Agent RH à valider** |
| Réserve (militaire, police, pompier) : plafond par année civile | 10 jours ouvrés, alerte non bloquante | `PLAFOND_RESERVE_JOURS` | RG-GTA-174 | Code du travail L3142-89 (le « 15 j » du doc de suivi n'y correspond pas) | Équipe ; **Agent RH à valider** |
| Télétravail : ancienneté minimale | 3 mois, tous contrats sauf freelance | `ANCIENNETE_TELETRAVAIL_MOIS` | RG-GTA-176, 193 | Accord collectif rapporté par Marie-Lou ; L1222-9 ne fixe rien | Équipe ; **Agent RH : texte écrit de l'accord à fournir** |
| Télétravail : plafond | 25 jours ouvrés par trimestre civil (bloquant) | `PLAFOND_TELETRAVAIL_TRIMESTRE` | RG-GTA-176 | idem | idem |
| Relance du valideur | 7 jours calendaires | `DELAI_RELANCE_VALIDEUR_JOURS` | RG-GTA-183 | Document de recette 01/12 | Équipe ; **Agent RH à valider** |
| Taille maximale de la pièce jointe d'arrêt | 5 Mo | `TAILLE_MAX_ARRET` | RG-GTA-166 | Choix technique | Équipe |
| Commentaire | 255 caractères | `MAX_COMMENTAIRE` | RG-GTA-70 | Choix technique | Équipe |

## 2. Règles de calcul et de saisie

| Sujet | Règle retenue | RG | Statut |
|---|---|---|---|
| Unité des soldes | Jours ouvrés, au dixième | RG-GTA-50, 51 | Équipe |
| Jours fériés et demi-journées | Calendrier 2026-2027 ; demi-journée = 0,5 | RG-GTA-52 à 54 | Équipe |
| Solde insuffisant | **Bloquant dès la saisie** (CP, RTT) : solde − demandes en attente ; piste « Congé annuel N+1 (anticipé) » | RG-GTA-184 | Équipe (Elsa, 14/12) |
| Congé annuel N+1 | Décompté de `solde_cp_n1` à la validation, restitué à l'annulation ; remise à zéro à la nouvelle année **à définir** | RG-GTA-190 | Équipe ; **Agent RH à valider** |
| Passé | Le collaborateur ne pose jamais dans le passé (sauf arrêt maladie) ; le RH régularise jusqu'à 2 ans, avec motif tracé | RG-GTA-67, 167 | Équipe |
| Chevauchement | Refusé | RG-GTA-68 | Équipe |
| Types selon le contrat | Alternants : journée école, révision ; freelances et stagiaires : « Autre » seul | RG-GTA-60, 163 | Équipe |
| Maladie | Jamais refusée ; trois champs obligatoires ; pièce jointe lisible du seul RH ; le manager voit le type, jamais la pièce | RG-GTA-61, 164 à 166 | Équipe |
| Paternité | Les 4 premiers jours doivent suivre le congé de naissance (premier jour ouvré suivant) ; sinon anomalie au RH ; seule la 1re demande est contrôlée | RG-GTA-175 | Équipe ; **Agent RH : article exact à confirmer** |
| Télétravail : circuit | Accord du manager, puis du RH désigné ; jamais les deux par la même personne ; refus motivé (L1222-9) | RG-GTA-177 | Équipe ; **Agent RH à valider** |
| Circuit de validation | Valideur unique ; auto-validation interdite ; refus avec motif ; recrédit du solde à l'annulation | RG-GTA-72 à 82 | Équipe |
| Régularisations RH (version légère) | Enregistrement tracé, **sans calcul** de solde, majoration ni paie (D-186) | RG-GTA-186 | Équipe ; **Agent RH : types réellement utilisés** |
| Traçabilité et historique | Journal des actions ; historique 12 mois (bouton replié) | RG-GTA-83, 84, 188 | Équipe |

## 3. Abandonné ou reporté

| Sujet | Décision | Raison |
|---|---|---|
| Repos compensateur de nuit (21h30-6h30) et d'astreinte : génération automatique | **Abandonné** (RG-GTA-178) | Barème précis requis, trop proche de la paie |
| Compte épargne-temps, heures supplémentaires, forfait en jours : soldes et calculs | Reporté (D-186) | Hors périmètre paie ; seule la trace est enregistrée |
| Initialisation des compteurs et des forfaits d'un nouvel arrivant ; plusieurs forfaits de travail | À revoir plus tard | Idées de Marie-Lou |

## 4. Questions ouvertes pour l'agent RH

1. Valider les valeurs de la section 1 (2 ans, 184 j, 48 h, 7 j, 10 j).
2. Fournir le texte écrit de l'accord collectif de télétravail (date, signataires).
3. Confirmer : ancienneté télétravail continue en cas de changement de contrat ; ancienneté appréciée au 1er jour de télétravail.
4. Définir la remise à zéro du solde N+1 à la nouvelle année.
5. Préciser les régularisations réellement utilisées et les absences à activer à l'embauche selon le profil.
