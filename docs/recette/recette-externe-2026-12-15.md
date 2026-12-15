# Recette externe du 15/12/2026 — triage (7 anomalies, J01 à J07)

Source : rapport « jules. | Recette fonctionnelle du 15 décembre 2026 » (fichier remis par Éloïse SCHMIT). Aucune anomalie ne concerne le module C (entretiens et performance). Triage fait par la session principale ; **aucune correction appliquée** tant que l'équipe n'a pas dit qui corrige quoi (règle : ne pas écraser le travail des autres modules).

| Id | Priorité | Sujet | Module / propriétaire probable | Fichier(s) d'entrée |
|---|---|---|---|---|
| J01 | P1 | People Analytics : « Voir le détail » perd le filtre service (93 au lieu de 9) | People Analytics (tableau de bord RH) | `src/components/tableau-de-bord-rh/SyntheseDashboard.tsx`, `src/lib/tableau-de-bord-rh/` |
| J02 | P2 | Liens « Filtrer sur… » pointent vers `/` au lieu d'Effectifs | People Analytics | `GraphiquesSynthese.tsx`, `EvolutionEffectifs.tsx` |
| J03 | P2 | Jules : la bulle « Toi » remplace la question saisie | Assistant Jules (lots Jules expert) | `src/lib/assistant/`, `src/components/jules/` |
| J04 | P2 | Jules : ne sait pas orienter vers le suivi d'une demande d'absence | Assistant Jules / GTA (nouveau sujet à écrire, règle rh-metier) | `src/lib/assistant/sujets-gta.ts` |
| J05 | P2 | Accueil RH : « Tes tâches sont à jour » malgré une candidature à trier | Accueil | `src/components/accueil/AccueilCopilote.tsx:76` (`toutEstFait`) |
| J06 | P2 | Onboarding : « Prochaine tâche : Aucune » masque le suivi à 90 jours | Onboarding | `src/lib/recrutement/` (liste onboardings) |
| J07 | P2 | CV : SQL et Power BI non reconnus | Recrutement (extraction CV) | `src/lib/cv/` |

Irritants notés : première connexion RH lente (≈ 20 s, échantillon unique) ; libellé « total de l'année figure dans le turnover » ; décimales de « Sources de recrutement » (`54.8` sous une en-tête en %).

Remarque : J03 et J04 touchent `src/lib/assistant/`, en cours de modification par le lot Jules expert (D-467 à D-471) ; à coordonner avec Elsa PAYAN avant tout changement. J04 est un nouveau sujet Jules : nouvelle règle, donc validation humaine.

## Corrigées le 15/12/2026 (correctifs minimaux, tests existants adaptés)
- **J01** : l'onglet Effectifs reprend `service=XX` comme filtre « Direction » (`people-analytics/page.tsx`).
- **J02** : les liens « Filtrer sur… » restent dans `/people-analytics?onglet=effectifs` et conservent l'onglet dans l'adresse (`VueEffectifs.tsx`, paramètre `base`).
- **J05** : l'intro RH devient « Ta liste « À faire maintenant » est à jour. » (elle ne couvre pas les chiffres du jour).
- **J06** : la colonne devient « Aucune tâche de checklist » + « Suivi des 90 jours : voir la fiche ».

- **J03** : la bulle « Toi » garde les mots tapés pendant l'échange (`ContexteJules.tsx`) ; à la fermeture du tiroir, seule la question de la liste fermée est conservée (`fil.ts`, D-101 inchangé : le texte tapé n'est jamais écrit). **Non traité** : répondre aux deux demandes d'une question composée, ou dire laquelle n'est pas comprise (nouveau comportement de Jules, à décider avec Elsa PAYAN).
- **J04** : pas de nouveau sujet ; le sujet J-GTA-09 (suivi d'une demande) reçoit 6 formulations (test `jules-suivi-demande-absence-j04.test.ts`, 3 vues). « ma demande d'absence a-t-elle été validée » est écartée : elle déclenche une question de précision avec un autre sujet.
- **J07** : liste `OUTILS_USUELS_CV` (SQL, Power BI, Tableau, VBA, DSN…) cherchée dans le CV en plus du référentiel (`competences-cv.ts`), référentiel des offres inchangé. Le 75 % (3 critères sur 4) n'est pas un bug de calcul.

Reste en échec hors de ces correctifs : `J-PA-10` (conflit entre la fiche People analytics et l'intention « diagnostic des offres » pour « goulot de mon recrutement »).

## v2 (J08 à J13 et « nombre de postes ») — traitées le 15/12/2026
- **J08** (module C) : « À réaliser » ne montre plus que les entretiens à traiter ; les signés sont dans un bloc replié « Déjà signés (n) » ; le raccourci d'accueil dit « annuels, mi-année et parcours ».
- **J09** : « Voir l'agenda de l'équipe » mène à `/absences/planning`.
- **J10** : mention visible « contient des noms de candidats » à côté de l'export .ics ponctuel (le fichier n'est pas anonymisé : décision à prendre ; le fuseau des horaires n'a pas été vérifié).
- **J11** : aide des champs date = « Saisis une date ou choisis-la dans le calendrier. ».
- **J12** : le message de solde insuffisant nomme « Autre motif » (cherche « anticipé »).
- **Nombre de postes** : `min=1`, `max=20` et aide « Entre 1 et 20. » ; le serveur rejetait déjà hors de 1 à 20 (`demandes.ts`).
- **J13 et connexion lente** : **non traités**, il faut des mesures à froid et à chaud sur l'environnement en ligne ; le code lu (`preparerFormulaire`) ne montre pas de boucle évidente.

## Recette v3 (J14 à J18)
- J14 : onglet « Annulées » = demande annulée + demande acceptée dont l'offre est annulée ; somme des onglets = total (`DemandesClient.tsx`).
- J15 : non reproduit dans le code (le bouton « Soumettre » n'existe qu'à l'état En cours ; Brouillon → En cours se fait à l'enregistrement). À reproduire avec l'équipe.
- J16 : constat, entretien rattaché à un manager inactif (réaffectation RH à décider, nouvelle règle).
- J17 : conforme à RG-ENT-15 (retard = échéance dépassée et statut Non démarré / En cours) ; la fiche de Sophie n'est pas « en retard » si son statut est Atteint ou Non atteint.
- J18 : le lien porte « Retour aux demandes » ; le libellé « Retour à l'accueil » vient du retour intelligent (écran précédent), à traiter dans `RetourIntelligent`.
