# Recette en ligne par testeur-qa (procédure)

**Accès réseau** : l'environnement « gouvernance-it-projet » autorise `gouvernance-it-projet.vercel.app` (production, suit `main`) et l'adresse de prévisualisation de la branche de travail (`gouvernance-it-projet-git-claude-wonderf-b02788-eloiseschmit-ui.vercel.app`). Vérifié le 23/11/2026 : la production répond 200 ; la prévisualisation répond 302 (redirection : protection Vercel ou connexion).

**Ce qui manque encore pour une recette complète en ligne**
1. Un moyen de passer la protection de la prévisualisation Vercel : « Protection Bypass for Automation » (paramètre de projet Vercel) ; le secret se saisit par le formulaire sécurisé (request_credential), jamais dans le chat ni dans le dépôt.
2. Les 21 migrations appliquées sur Supabase, les buckets `cv-candidats` et `cv-vivier`, `CRON_SECRET`, le pré-chargement de démonstration (voir `docs/recette/demo-en-ligne.md`).
3. Un compte de démonstration par rôle (RH 1091, manager 1002/1094, collaborateur 1004 ; les mots de passe sont fournis par l'équipe, jamais écrits dans le dépôt).

**Méthode** : Playwright (déjà installé, `chromium.launch()`) sur l'URL en ligne ; `--trace off` ; captures à `deviceScaleFactor: 1` ; une session par rôle ; parcours dans `docs/recette/demo-en-ligne.md` ; résultat dans le PV du lot, anomalies dans `docs/recette/anomalies.md`. Ne jamais modifier de données réelles ; seulement le jeu fictif.
