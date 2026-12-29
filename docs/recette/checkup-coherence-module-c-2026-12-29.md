# Check-up de cohérence du module C (29/12/2026)

Passage en lecture des règles (rh-metier), des droits (rgpd-securite), de l'état produit (product-owner), des écrans (ux-ui) et de la recette (qa-e2e), demandé par Éloïse SCHMIT. Seules des corrections de **documentation** ont été faites ; aucune règle « Validée » n'a été modifiée.

## 1. Corrigé pendant le check-up
| Où | Incohérence | Correction |
|---|---|---|
| `README.md` | Citait RG-ENT-57 (abandonnée) parmi les ajouts | « RG-ENT-55 et 56 » |
| `README.md` | « L'auto-évaluation (E-07) n'est pas développée » alors qu'elle est livrée (préparation par compétence, RG-ENT-67, D-457, D-460) | Limite réécrite |
| `README.md` | « Tests E2E écrits mais jamais exécutés » alors que 56 tests ont été exécutés le 16/12 sur un aperçu | Précisé : exécutés le 16/12, à rejouer sur les lots suivants et sur l'URL publique après la release |
| `docs/regles/module-c-entretiens.md` | RG-ENT-76 à 79 (abandonnées) avaient deux lignes « Validation » dont une périmée (« non validée Q-DISP-01 ») | Ligne périmée retirée |
| `docs/maquettes/module-c-dispositifs.md` | Maquette d'une idée abandonnée sans mention | Bandeau « ABANDONNÉE le 28/12/2026 (D-673), ne pas coder » |

## 2. Idées abandonnées : traces restantes et cohérence
- **Onglet Dispositifs, catalogue modifiable par la RH, Mes pistes, tutorat, bilan des formations** (D-673) : **aucune trace dans l'interface, dans Jules ni dans le suivi Excel** (ligne « Abandonné » explicite). Vérifié par recherche dans `src/`.
- **Traces volontaires** : `src/lib/entretiens/dispositifs.ts` reste et c'est **cohérent** : D-673 conserve les pistes calculées sous la section 4 de l'entretien (RG-ENT-55, 56, 68, validées) ; seul l'onglet et le catalogue modifiable sont abandonnés. Le suivi d'une piste (À lancer / En cours / Fait) fait partie des pistes conservées.
- **Écarts d'évaluation écartés** (RG-ENT-81 performance pondérée, RG-ENT-82 potentiel proposé) : statut « Abandonnée » avec la raison (le CDC prime) ; rien dans le code.
- **À vérifier avant la soutenance** : les liens officiels du catalogue de 13 dispositifs (CPF, VAE, bilan de compétences…), déjà signalé dans le README.

## 3. Règles : couverture du CDC §8 et statuts
Ensemble de 100 règles RG-ENT (numérotation continue, aucun trou) : 51 « Validée » (dont 4 avec une précision de décision écrite dans le statut), 41 « Proposée », 7 « Abandonnée », 1 « Remplacée ».
- **Point à décider par l'équipe** : 41 règles sont encore « Proposée » alors que la plupart sont **codées, testées et en démonstration** (RG-ENT-01 à 26 : socle du module ; 50 à 54 : succession ; 61 à 68 ; 72 ; 80). Plusieurs n'ont **aucune ligne « Validation »**. Cela se voit dans le dossier de soutenance (« règle jamais validée »). Recommandation : une **validation groupée** par Éloïse (une ligne dans `docs/decisions.md` listant les règles, après relecture d'un résumé par thème). Je n'ai rien changé : « Validée » est un déclencheur de validation humaine.
- **RG-ENT-100** (fiche de fin de mission des stagiaires) : « Proposée », non développée, limite connue écrite dans le README.
- **Couverture du CDC §8** : campagnes, formulaire en 5 sections, objectifs à 100 %, statuts Brouillon → Signé, signature non modifiable, PDF signé, historique, 9-box et droits : tous codés. Écarts assumés et écrits : auto-évaluation sans note (§8.2, D-457), export des objectifs sans PDF (RG-ENT-95), pas de Google Agenda direct (invitation `.ics`).

## 4. Droits et RGPD
- Matrice des droits : lignes TAL, PIL, AVI, RAP à jour avec « Validée / codée ». Aucune ligne pour les dispositifs abandonnés.
- Recette externe du 29/12 : aucun contournement trouvé (refus propres par URL, aucune fuite de nom ou de donnée).
- **Non décidé** : la purge des données (« à voir »), mentionnée dans `docs/decisions.md` ; à ne pas oublier dans la section RGPD du rapport (L4).

## 5. Tests
- Fichiers du module C, exports, sujets Jules et RLS de toutes les tables : **81 fichiers, 1 099 tests réussis** aujourd'hui.
- Hors module C, 4 échecs préexistants (GTA, Carrière, dates fixes) et 2 fichiers qui ne se chargent pas ici faute du paquet `@anthropic-ai/sdk` (analyse de CV, autre module) : non touchés.
- E2E : 56 réussis le 16/12 ; lots suivants écrits mais non rejoués sur URL publique (`E2E_MOT_DE_PASSE` à fournir). Recette externe manuelle du 29/12 : voir `pv-2026-12-29-qa-externe-module-c.md`.

## 6. Reste à faire (ordre proposé)
1. Retour de la recette externe (visuel) puis maquettes à valider.
2. Release `develop` → `main` par l'équipe ; revérifier le numéro D-673 avant fusion.
3. Rejouer les E2E sur l'URL publique après la release.
4. Décider : validation groupée des 41 règles « Proposée » ; sort de la purge ; vérification des liens du catalogue de dispositifs.
5. Dossier : décisions → rapport (L1), RGPD (L4), journal (L3) à compléter par l'équipe, script de démo de la chaîne souhait → pistes → succession → candidature interne.

## 7. Nettoyage documentaire (suite, 29/12/2026)
- `docs/rgpd/matrice-droits.md` : 22 lignes PIL-01 à 12 et AVI-01 à 10 disaient « À coder » alors qu'elles sont codées, testées et en démonstration → « Codée et testée le 28/12/2026 ».
- `docs/regles/module-c-entretiens.md` : trois bandeaux de section périmés corrigés (section Dispositifs → abandonnée ; RG-ENT-81 à 88 → statuts à jour ; RG-ENT-97 à 100 → statuts à jour). Aucune règle modifiée.
- Rien n'a été **supprimé** : les documents d'idées abandonnées restent comme trace, marqués comme tels. Le journal de prompts n'est pas touché.

## 8. Validation groupée (D-692, 29/12/2026)
Sur demande d'Éloïse SCHMIT, 39 règles passent de « Proposée » à « Validée » (RG-ENT-01 à 15, 17 à 26, 50 à 54, 61 à 68, 72), critère : codée, testée, en démonstration. L'ancienne mention de validation est conservée sur chaque règle. Restent « Proposée » : RG-ENT-80 (dépend de la purge, non décidée) et RG-ENT-100 (non développée). Aucune règle n'est modifiée, seul le statut change.
