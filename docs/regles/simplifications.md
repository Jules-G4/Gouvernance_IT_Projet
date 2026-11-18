# Simplifications et écarts assumés — liste consolidée

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Création** : 17/11/2026.
> **Objet** : liste unique des simplifications réglementaires et des écarts au cahier des charges, **à reprendre dans le README et le rapport final (L4)**.
> **Statut** : simplifications de l'import validées par l'équipe le 17/11/2026 (validation de la spécification complète de l'import, D-039).
> **Mise à jour** : cette liste sera complétée au fil des spécifications suivantes (absences et congés, module B Recrutement, module C Entretiens). La numérotation est stable : une simplification abandonnée garde son numéro.

## 1. Import CSV des collaborateurs (socle GTA)

Source détaillée : `docs/regles/import-csv.md` (section 5).

1. **S-IMP-01 — Fichier hors format converti au lieu d'être rejeté.** Un fichier en Windows-1252, à point-virgule ou avec des dates JJ/MM/AAAA est converti automatiquement et la conversion est signalée. **Écart au CDC §4.2**, qui cite « 01/09/2015 » comme anomalie.
   *Règles* : RG-GTA-05, 06, 10. *Décision* : D-002.
2. **S-IMP-02 — Deux encodages seulement.** Seuls UTF-8 et Windows-1252 sont reconnus ; un texte doublement encodé n'est pas réparé.
   *Règle* : RG-GTA-05. *Référence* : CDC §4.2.
3. **S-IMP-03 — Deux formats de date seulement.** Seuls AAAA-MM-JJ et JJ/MM/AAAA sont reconnus ; le format américain MM/JJ n'est jamais supposé.
   *Règle* : RG-GTA-10. *Décision* : D-002.
4. **S-IMP-04 — Statut actif / inactif calculé à partir des seules dates du contrat**, recalculé chaque jour (pas de démission, licenciement, suspension ni longue maladie).
   *Règle* : RG-GTA-26. *Décisions* : D-004, D-014.
5. **S-IMP-05 — Soldes CP et RTT repris tels quels** pour les salariés, sans recalcul de l'acquisition.
   *Règles* : RG-GTA-17, 18. *Référence* : C. trav., art. L3141-3 (simplifié).
6. **S-IMP-06 — Freelances présents dans le SIRH** avec un manager et un rôle ; leurs soldes du fichier sont ignorés ; ils ne posent que des absences « Autre ».
   *Règle* : RG-GTA-27. *Décisions* : D-008, D-019. *Référence* : C. trav., art. L8221-6.
7. **S-IMP-07 — Aucun contrôle des durées légales** (CDD, stage) ni des exceptions à l'âge minimal d'embauche.
   *Règles* : RG-GTA-20, 21. *Décision* : D-018. *Références* : C. trav., art. L1242-8, L1242-8-1, L4153-1, L6222-1 ; C. éduc., art. L124-5.
8. **S-IMP-08 — Catégorie déduite par une table fixe.** `niveau_classification` reste un texte libre ; la catégorie Employé / TAM / Cadre est déduite d'une table fixe de 9 libellés, sans grille conventionnelle.
   *Règle* : RG-GTA-42. *Décisions* : D-020, D-037. *Référence* : C. trav., art. L1221-19.
9. **S-IMP-09 — Liste fixe de 9 codes service**, non paramétrable dans l'application.
   *Règle* : RG-GTA-15. *Décision* : D-005.
10. **S-IMP-10 — Mot de passe de démo commun**, écrit dans le README seulement, non modifiable.
    *Règle* : RG-GTA-29. *Décision* : D-026. *Référence* : CDC §4.
11. **S-IMP-11 — Contrôle de forme de l'e-mail uniquement** (pas de vérification que l'adresse existe).
    *Règle* : RG-GTA-13. *Décision* : aucune (règle validée globalement, D-039).
12. **S-IMP-12 — Lignes « en incohérence ».** Valeurs inconnues (type de contrat, profil, code service), manager inexistant, taux et salaire impossibles → la ligne attend la **décision manuelle d'un RH_ADMIN**, au lieu du rejet automatique ou de l'avertissement prévus. **Écart au CDC §4.2.**
    *Règles* : RG-GTA-31, 32. *Décisions* : D-016, D-022, D-025, D-028, D-036.
13. **S-IMP-13 — Correction des intitulés de poste mal formés à l'import** par une liste fermée de 14 correspondances (23 lignes → 11 intitulés) ; le fichier conforme n'est pas modifié. **Écart à D-003.**
    *Règle* : RG-GTA-41. *Décision* : D-034.
14. **S-IMP-14 — Stagiaires sans CP ni RTT** ; les congés prévus par la convention de stage sont posés en « Autre », sans solde.
    *Règle* : RG-GTA-43. *Décision* : D-021. *Référence* : C. éduc., art. L124-13 (simplifié).
15. **S-IMP-15 — Incohérences du fichier fictif non contrôlées** (3 PDG, stagiaires managers, durées de contrat, genre des intitulés).
    *Règle* : section 2 de `docs/regles/import-csv.md`. *Décision* : D-018.
16. **S-IMP-16 — 1100 (alternante active) non importée** à cause de son e-mail en double avec 1082.
    *Règle* : RG-GTA-13. *Décision* : D-013.
17. **S-IMP-17 — Limites techniques** : 255 caractères par valeur, 1 Mo et 5 000 lignes par fichier.
    *Règles* : RG-GTA-37, 38. *Décision* : D-026.
