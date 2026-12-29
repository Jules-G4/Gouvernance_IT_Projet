# Exigences de cybersécurité (D-463)

> Rôle : exigences **SEC-xx** transverses du SIRH Jules, relevé de l'existant (code `develop` au 15/12/2026) et **écarts à traiter**. Complète `matrice-droits.md` (P-01 à P-13, qui restent la référence des droits) et le CDC §11 (« Sécurité » : exigence BONUS) et son encadré « Protection des données ». Document de spécification : **aucun code modifié** par cette PR. Statut de chaque ligne : **Proposée** (validation de l'équipe attendue, déclencheur n° 1 de CLAUDE.md §7). Skill : `rgpd-securite`.

Statuts du relevé : ✅ présent (vérifié dans le code ou les migrations) · 🟡 partiel · ❌ manquant · ❔ à vérifier hors dépôt (console Vercel / Supabase).

## 1. Principes

1. **Défense en profondeur** : contrôle serveur (services) **et** RLS en base ; jamais le seul masquage de boutons (P-01 à P-05).
2. **Moindre privilège** : le navigateur n'envoie que des choix ; identité, rôle, périmètre relus en base ; clé `service_role` réservée au serveur, après contrôle du rôle (P-06).
3. **Secure by default** : une table sans RLS, une route sans contrôle, une valeur non validée = anomalie bloquante.
4. **Minimisation et traçabilité** : peu de données, journal non modifiable des actions sensibles (P-10, P-11).
5. **Aucun secret dans le dépôt** ; aucune donnée réelle (CLAUDE.md §11.5-6).

## 2. Exigences et relevé

| Réf | Exigence | Relevé (code) | État |
|---|---|---|---|
| SEC-01 | **Contrôle d'accès serveur** sur chaque page, action et route ; refus neutre (`AccesRefuse`) | Couches `services.ts` / `adaptateurs.ts`, `proxy.ts` renvoie vers `/connexion` sans session ; P-01 à P-07 validées | ✅ |
| SEC-02 | **RLS sur toutes les tables**, écritures sensibles par fonction SQL | **D-466** : test `tests/securite-rls-toutes-tables.test.ts` (PGlite, toutes les migrations) : échoue si une table `public` n'a pas la RLS, ou si une table RLS sans policy n'est pas déclarée « serveur seulement » (45 déclarées au 15/12/2026, à relire par `rgpd-securite`). Objets listés dans `supabase/controle-migrations.sql` | ✅ |
| SEC-03 | **Authentification** : mots de passe hachés (Supabase Auth), message unique si e-mail inconnu ou mot de passe faux, compte inactif refusé | `connexion/actions.ts` (D-024, RG-GTA-29) | ✅ |
| SEC-04 | **Politique de mot de passe** (longueur minimale, refus des mots courants) à la création / activation | Activation par jeton (`activer/[jeton]`, D-265) ; la règle exacte n'est pas documentée ici ; réglage Supabase Auth à confirmer | ❔ |
| SEC-05 | **Limitation des tentatives** de connexion, d'activation, de dépôt de candidature public, de création de créneaux | **Connexion (D-464)** : 10 tentatives / 10 min par e-mail et 100 / 10 min par adresse (relevé de 30 à 100 le 29/12/2026, D-713, pour tester plusieurs comptes depuis un même réseau ; la limite par e-mail reste à 10) (compteurs HACHÉS, `consommer_debit_tranche`, repli en mémoire si la base est indisponible, message « Trop de tentatives »). **Dépôt public** : déjà couvert (RG-CAR-11 : 5 envois/h/poste refus compris, champ-piège, jeton signé, délai mini : `car_limite_ip`). Signature : `consommer_debit` (code 5, décision 20). Reste la limite native de Supabase Auth (à confirmer) | 🟡 → ✅ (connexion) |
| SEC-06 | **Sessions** : inactivité 30 min, jeton d'affichage aléatoire par connexion, cookies `httpOnly` / `secure` | `activite.ts`, `session-constantes.ts`, `proxy.ts` (D-038) ; durée absolue de session et révocation globale non définies | 🟡 |
| SEC-07 | **Secrets** hors dépôt (variables Vercel), jamais préfixés `NEXT_PUBLIC_` s'ils sont sensibles ; rotation documentée | `service_role`, `CRON_SECRET`, clé courriel en variables d'environnement ; E2E lit `E2E_MOT_DE_PASSE`. Pas de scan de secrets automatisé (ex. gitleaks) ni procédure de rotation écrite | 🟡 |
| SEC-08 | **Validation des entrées côté serveur** (type, taille, format), y compris fichiers | Limites : import 1 Mo, CV 2 Mo, justificatifs 5 Mo (`next.config.ts`) ; routes CV / documents en `default-src 'none'`. Contrôle du type réel (signature `%PDF`) présent côté CV ; pas d'antivirus ; pas de schéma de validation unifié (ex. zod) | 🟡 |
| SEC-09 | **XSS** : pas de HTML brut issu des données | React échappe par défaut ; un seul `dangerouslySetInnerHTML` (JSON-LD des offres, via `jsonPourScript`) : échappement à tester (`</script>` dans un titre d'offre) | 🟡 |
| SEC-10 | **CSRF** | Server Actions Next.js (contrôle d'origine natif) ; `proxy.ts` refuse les écritures non-action sur `/carrieres` (ANO-CAR-11, 405) ; routes GET sans effet de bord à confirmer | ✅ |
| SEC-11 | **Injection SQL** | Client Supabase (requêtes paramétrées) et fonctions SQL ; pas de SQL concaténé détecté dans `src` (à rejouer en audit) | ✅ |
| SEC-12 | **En-têtes HTTP** : CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `no-store` | **D-465** : CSP globale « compatible » (`src/lib/csp.ts` : `default-src 'self'`, scripts et styles en ligne autorisés pour Next.js, aucune ressource externe, `object-src 'none'`, `form-action 'self'`, `frame-ancestors 'none'`, `'self'` pour l'aperçu de CV), HSTS et Permissions-Policy ajoutés. Vérifié sur build de production (connexion, carrières : 0 violation). Variable `CSP_REPORT_ONLY=1` (Vercel, à la construction) = observation seule si un écran est bloqué. **Reste** : retirer `'unsafe-inline'` des scripts (nonce) = durcissement ultérieur | ✅ (partiel : sans nonce) |
| SEC-13 | **Liens secrets** (agenda `.ics`, activation, créneaux) : jeton aléatoire, empreinte en base, expiration, usage unique si pertinent | Agenda : secret + empreinte (D-329) ; activation et créneaux : jeton dans l'adresse sans référent (D-265, RG-REC-136) | ✅ |
| SEC-14 | **Tâches planifiées** protégées | Routes `/api/cron/*` : 401 sans `CRON_SECRET` | ✅ |
| SEC-15 | **Journalisation** des actions sensibles, non modifiable, sans donnée personnelle superflue ; **alertes** sur anomalies | Fonctions `*_tracer` (P-11, D-039). Pas de journal des **connexions** (succès / échecs), pas d'alerte, durée de conservation du journal à fixer | 🟡 |
| SEC-16 | **RGPD** : registre des traitements, minimisation, durées de conservation, droits des personnes | `docs/rgpd/*` par module, purges (`vivier-purge`, `carrieres-purge`, `arrets-purge`), mentions légales carrière. Pas de registre global unique ni de procédure « droit d'accès / effacement » | 🟡 |
| SEC-17 | **Sauvegarde et reprise** de la base ; test de restauration | Dépend du plan Supabase (❔ sauvegardes quotidiennes, PITR selon plan) ; aucune procédure écrite, aucun test de restauration | ❔ |
| SEC-18 | **Dépendances** : audit régulier, mises à jour | `npm audit --omit=dev` : 0 vulnérabilité (15/12/2026). Pas de Dependabot ni d'étape d'audit en CI | 🟡 |
| SEC-19 | **Environnements** : E2E jamais en écriture sur la base de production ; aperçus protégés | Règle CLAUDE.md §11.7 (`E2E_ECRITURE=1`) ; aperçus Vercel protégés par login | ✅ |
| SEC-20 | **Comptes de démonstration** : mots de passe distincts de la production, désactivés après la soutenance | Mot de passe de démo partagé en chat ; aucune règle écrite de désactivation | ❌ |
| SEC-21 | **Administration** : double authentification (MFA) pour Supabase, Vercel, GitHub | ❔ à confirmer par l'équipe (comptes d'administration) | ❔ |
| SEC-22 | **Production réelle** (hors périmètre pédagogique) : hébergement UE, chiffrement des pièces (CV, justificatifs), sous-traitants (DPA), AIPD pour les données de santé (arrêts maladie) | Mesures « en production » à décrire dans la section RGPD de L4 (CDC §11, encadré) | ❌ (à rédiger) |

## 3. Écarts à traiter (sans les corriger ici), par priorité

| N° | Écart | Réf | Gravité | Piste |
|---|---|---|---|---|
| E-1 | ~~Aucune limitation des tentatives ni anti-bot~~ **Traité (D-464)** : connexion limitée ; le dépôt public l'était déjà (relevé initial corrigé) | SEC-05 | ~~Majeure~~ Traité | Reste à confirmer : limite native Supabase Auth (E-6) |
| E-2 | ~~Pas de CSP globale ni `Permissions-Policy`~~ **Traité (D-465)** ; reste le nonce | SEC-12 | ~~Majeure~~ Traité | Nonce par requête (rendu dynamique) : durcissement ultérieur |
| E-3 | ~~Test automatique « toute table `public` a la RLS » absent~~ **Traité (D-466)** | SEC-02 | ~~Majeure~~ Traité | Relire les 45 tables sans policy (liste dans le test) |
| E-4 | Comptes de démo : règle de rotation et de désactivation après le 13/01/2027 | SEC-20 | Majeure | Décision équipe + ligne dans le README |
| E-5 | Pas de journal des connexions ni d'alertes | SEC-15 | Mineure | Table de traces + page RH_ADMIN (nouvel écran : validation) |
| E-6 | Politique de mot de passe et MFA admin non confirmés | SEC-04, 21 | Majeure | Vérifier la console Supabase / GitHub / Vercel et le consigner |
| E-7 | Pas de scan de secrets ni d'audit de dépendances en CI | SEC-07, 18 | Mineure | Workflow GitHub Actions (`npm audit`, gitleaks), Dependabot |
| E-8 | Sauvegarde / restauration non documentées ni testées | SEC-17 | Majeure | Vérifier le plan Supabase, écrire la procédure, test unique |
| E-9 | Test XSS du JSON-LD des offres et validation de fichiers sans antivirus | SEC-08, 09 | Mineure | Test Vitest sur `jsonPourScript` ; limite assumée dans `simplifications.md` |
| E-10 | Registre RGPD global et procédure droits des personnes | SEC-16, 22 | Mineure | Section RGPD de L4 |

Chaque écart traité devient une branch dédiée (une branch = un sujet) avec test, ligne dans la matrice P-xx et décision D-xxx.

## 4. Critères d'acceptation transverses (qa-e2e)

- CT-SEC-01 : sans session, aucune page ni route (hors `/connexion`, `/carrieres`, `/activer`, `/creneaux`) ne renvoie de donnée.
- CT-SEC-02 : avec les 3 rôles, URL modifiée et appel direct d'action refusés (P-04, P-07).
- CT-SEC-03 : requête directe à l'API Supabase avec la clé publique et un jeton de COLLABORATEUR : aucune ligne hors périmètre.
- CT-SEC-04 : toutes les routes `/api/cron/*` renvoient 401 sans secret.
- CT-SEC-05 : les en-têtes SEC-12 sont présents sur la page de connexion et sur une page connectée.
- CT-SEC-06 : après 30 min d'inactivité, retour à `/connexion`.

## 5. Questions pour l'équipe

- Q-SEC-01 : valider le périmètre (SEC-01 à 22) et la gravité des écarts E-1 à E-10 ? Lesquels avant le gel du 10/01/2027, lesquels restent « mesures en production » dans L4 ?
- Q-SEC-02 : MFA activée sur Supabase, Vercel et GitHub ? Plan Supabase et sauvegardes ?
- Q-SEC-03 : durée de vie des comptes de démo après la soutenance (désactivation le 14/01/2027 ?).
