# Guide : obtenir les vraies intégrations (à faire par Elsa)

Aujourd'hui le SIRH marche **sans** compte externe (D-328, D-329, D-334). Ce guide dit quoi obtenir pour passer aux vraies intégrations, et ce qui est codé ensuite. Les clés vont uniquement dans Vercel (Settings > Environment Variables), jamais dans le repo ni dans le chat.

## 1. Offres sur Indeed et LinkedIn

**Déjà en place** : flux XML public `https://gouvernance-it-projet.vercel.app/carrieres/flux` et données Google for Jobs sur chaque offre.

**À faire**
1. Indeed : créer un compte employeur sur employers.indeed.com, puis demander l'ajout d'un flux XML (« XML feed ») à l'équipe Indeed en leur donnant l'URL du flux ci-dessus. Délai habituel : quelques jours, validation par Indeed.
2. LinkedIn : la publication automatique passe par le programme **LinkedIn Talent Solutions / Job Posting API**, réservé aux partenaires ATS agréés (contrat et validation LinkedIn). Pour un projet d'école, ce n'est pas réaliste : garder la publication manuelle d'une offre LinkedIn avec le lien de la page carrière.
3. Option rapide : Jooble, Talent.com et Welcome to the Jungle acceptent aussi des flux XML sur demande.

**Ce que je code ensuite** : rien d'indispensable pour Indeed (le flux existe) ; ajustement du format si Indeed demande des balises en plus (une heure).

## 2. Agendas Google et Microsoft (synchro dans les deux sens)

**Déjà en place** : lien d'abonnement ICS (lecture seule, mise à jour par le client toutes les quelques heures).

**À faire**
1. Google : console.cloud.google.com > nouveau projet > activer « Google Calendar API » > écran de consentement OAuth (type Externe, mode Test, ajouter les adresses de test) > Identifiants > ID client OAuth (Application Web). URI de redirection : `https://gouvernance-it-projet.vercel.app/api/agenda/google/retour`. Me donner (dans Vercel) `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`.
2. Microsoft : entra.microsoft.com > Inscriptions d'applications > nouvelle > comptes de toute organisation > URI de redirection `.../api/agenda/microsoft/retour` > autorisations déléguées `Calendars.ReadWrite` > secret client. Variables : `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`.
3. Attention : une validation Google est exigée au-delà de 100 utilisateurs de test ; le mode Test suffit pour la démo.

**Ce que je code ensuite** : bouton « Connecter mon agenda », création et mise à jour de l'événement quand un entretien est planifié ou annulé, jeton chiffré, révocation (environ une journée de travail, une migration).

## 3. Signature qualifiée (Yousign)

**Déjà en place** : signature simple dans l'application, preuve par empreinte SHA-256.

**À faire**
1. Créer un compte sandbox sur yousign.com (formule API, environnement « sandbox », gratuit pour tester).
2. Developers > API keys > copier la clé sandbox dans Vercel : `YOUSIGN_API_KEY`, et `YOUSIGN_ENV=sandbox`.
3. Déclarer l'URL de webhook : `https://gouvernance-it-projet.vercel.app/api/signature/yousign`.
4. Pour la production : contrat Yousign (à la charge de l'entreprise) ; hors périmètre du projet d'école.

**Ce que je code ensuite** : envoi du PDF d'offre à Yousign, suivi du statut par webhook, rapatriement du document signé et de la piste d'audit (environ une journée).

## 4. Valeurs de marché

Une première valeur sourcée est prête (migration 37) : délai moyen de recrutement 39 jours (Tellent, via France Travail, 01/07/2025). Les autres indicateurs (turnover, coût, taux d'acceptation) n'ont pas de source primaire vérifiable trouvée : ils restent vides. Pour les remplir avec une vraie source : DARES (mouvements de main-d'œuvre), Apec (pratiques de recrutement, mai 2026), baromètre RH d'un cabinet (Hays, Robert Half). Saisie dans People analytics > Rapports > Références.
