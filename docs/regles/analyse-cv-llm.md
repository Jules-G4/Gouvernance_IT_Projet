# Analyse de CV par LLM : règles RG-REC-IA (D-662)

Statut : **Équipe / Agent RH à valider**. Origine : spécification d'Elsa PAYAN du 19/12/2026 (`spec-analyse-cv-llm-jules.md`). Aide à la lecture du recruteur ; la décision reste humaine.

| RG | Règle |
|---|---|
| RG-REC-IA-01 | L'analyse ne note pas, ne classe pas, ne rejette rien, ne produit aucun score global, aucune recommandation. Aucun seuil n'écarte une candidature ; le tri manuel et le tri à l'aveugle restent les seuls tris. |
| RG-REC-IA-02 | Chaque extrait cité est vérifié **mot pour mot** dans le texte envoyé (espaces, apostrophes, tirets, casse normalisés). Introuvable : le critère devient « Non repéré, à vérifier » et l'extrait est supprimé ; une compétence sans extrait vérifié n'est pas affichée. |
| RG-REC-IA-03 | Sortie JSON validée par un schéma strict (catégories, statuts, confiance). Hors schéma : analyse « échouée » avec message clair, fiche intacte. |
| RG-REC-IA-04 | Minimisation : le modèle ne reçoit ni prénom, ni nom, ni courriel, ni téléphone, ni lien, ni adresse, ni ligne d'état civil, ni photo. Texte tronqué à 12 000 caractères. |
| RG-REC-IA-05 | Statuts autorisés : Couvert, Partiel, Non repéré, à vérifier. Jamais « Manquant » : un CV ne prouve pas une absence. |
| RG-REC-IA-06 | Le modèle ne calcule aucun pourcentage ; le % de correspondance reste celui du code (D-179). |
| RG-REC-IA-07 | Pas de déduction sur la personne (âge, genre, origine, santé, famille, opinion), pas d'analyse de personnalité ni d'émotion. Le prompt le interdit ; tout texte qui contient un jugement ou un terme sensible est retiré du résultat. |
| RG-REC-IA-08 | Résumé : 3 phrases au plus, sans adjectif de jugement, sans chiffre absent du CV (sinon retiré). 2 à 3 questions d'entretien. |
| RG-REC-IA-09 | États : en attente, en cours, terminée, échouée, PDF sans texte ; « non configurée » et « désactivée » sont affichés sans rien casser. Le dépôt ne dépend jamais de l'analyse (tâche de fond après l'enregistrement). |
| RG-REC-IA-10 | Extraction : tout PDF avec couche de texte est lu (pdf.js, repli maison). Refus au dépôt réservé aux vrais cas : fichier corrompu, > 2 Mo, PDF protégé, script ou fichier joint. `/OpenAction` en forme « destination » est bénin. |
| RG-REC-IA-11 | Relance manuelle idempotente (une seule analyse en cours par candidature), historique conservé (modèle, version du prompt, hash, date). Cache : même hash et même version de prompt = pas de nouvel appel. Le résultat n'est jamais appliqué aux compétences déclarées. |
| RG-REC-IA-12 | Journalisation du coût par analyse (jetons, dollars) ; compteur du mois et plafond mensuel (20 US$ par défaut) visibles du RH ; plafond atteint = analyse non lancée, message clair. |
| RG-REC-IA-13 | Information du candidat au dépôt : « Votre CV fait l'objet d'une analyse automatisée pour aider le recruteur à le lire. La décision est prise par une personne. » |
| RG-REC-IA-14 | Désactivation par un réglage RH (`reglages_ia.analyse_cv_active`) sans perdre les candidatures. |
| RG-REC-IA-15 | **Frise d'expériences** : étapes (poste, organisation, début, fin) dont chacune porte un extrait vérifié mot pour mot ; dates telles qu'écrites dans le CV, retirées si absentes de l'extrait, jamais déduites ; aucune durée ni ancienneté calculée. **Export PDF** de l'analyse (droit de lecture du CV relu côté serveur, généré à la demande, non conservé). Prompt `cv-analysis-v2`. |

AI Act (règlement UE 2024/1689, annexe III, point 4 a) : système à haut risque ; obligations lourdes applicables au 2 décembre 2027. Mesures déjà en place : supervision humaine (facteurs visibles, extraits cliquables, pas de décision), journalisation, désactivation, information des candidats.

Écarts à la spécification : valeur d'énumération `non_repere` (sans accent) dans le JSON ; le statut « Manquant » reste interdit en attendant la décision d'Elsa (garder « Non repéré, à vérifier » ou l'autoriser avec réserve) ; le bouton « Ajouter aux compétences » (§7) n'est pas livré (écriture sur la fiche à spécifier) ; le texte d'information versionné du site carrière (v6, « pas de tri automatique ») est à mettre à jour par une nouvelle version validée par l'équipe.
