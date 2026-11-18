# Demandes de recadrage de l'équipe (Équipe 4) — 19/11/2026

> Texte de la demande de l'équipe, reproduit tel quel (hors le dernier paragraphe d'appréciation de la demande, conservé dans le journal de prompts, entrée 16).
> **Règle posée par l'équipe : aucun code avant sa validation.** Les agents analysent, proposent, estiment ; l'équipe arbitre.
> Numérotation des points pour les analyses : chaque agent reprend les intitulés ci-dessous (4.x = « Navigation et structure », 5 = Jules, 6 = Absences, 7 = Import, 8 = Navigation générale, 9 = Identité produit).

---

Reprise du projet SIRH - Recadrage des agents
Avant toute nouvelle production, je veux un état des lieux complet du travail réalisé depuis votre dernier arrêt.

1. Compte-rendu obligatoire des agents
Je veux d'abord un récapitulatif structuré :

Pour chaque agent :
rh-metier
rgpd-securite
ux-ui
developpeur
testeur-qa
Indiquer :

ce qui a été produit depuis le dernier arrêt ;
quels fichiers ont été modifiés ;
quelles décisions ont été prises ;
quels points restent ouverts ;
quelles nouvelles questions nécessitent mon arbitrage.
Je veux également un tableau :

Sujet	Terminé	En cours	Bloqué	Validation requise
2. Nouvelle règle d'organisation des agents
Je constate que le projet devient complexe et que certaines fonctionnalités génèrent trop d'écrans, trop de sous-pages et des parcours parfois peu intuitifs.

À partir de maintenant, je veux qu'un rôle de Product Owner soit ajouté au fonctionnement de l'équipe.

Mission :

challenger systématiquement chaque fonctionnalité avant sa conception ;
réduire le nombre d'écrans ;
réduire le nombre de clics ;
éviter les fonctionnalités inutiles ;
vérifier la cohérence globale du produit ;
s'assurer que l'expérience ressemble davantage à un produit SaaS moderne qu'à un logiciel RH traditionnel.
Le processus devient :

Product Owner ↓ rh-metier ↓ rgpd-securite ↓ ux-ui ↓ Validation humaine ↓ developpeur ↓ testeur-qa

3. Nouvelle mission pour l'agent UX/UI
Je ne suis pas satisfaite du niveau actuel du design.

L'objectif n'est pas de produire un logiciel RH classique.

Je veux une expérience inspirée des outils utilisés dans la vie personnelle :

Instagram
Gmail
Google Agenda
Canva
Notion
Slack
LinkedIn
Objectifs UX :

le moins de clics possible ;
limiter les changements de page ;
regrouper les fonctionnalités ;
privilégier les panneaux latéraux, tiroirs, cartes interactives et modales ;
n'ajouter un écran que lorsqu'il est réellement nécessaire ;
navigation intuitive même sans formation ;
expérience moderne et agréable.
Je veux que UX/UI justifie désormais chaque nouvel écran créé :

pourquoi cet écran est nécessaire ;
pourquoi il ne peut pas être fusionné avec un écran existant.
4. Corrections fonctionnelles et UX à intégrer
Je souhaite que ces points soient analysés par Product Owner, UX/UI, RH Métier et Développeur.

Pour chaque point :

indiquer si c'est déjà corrigé ;
sinon proposer une correction ;
estimer l'effort ;
attendre mon arbitrage avant développement.
Navigation et structure
Supprimer ce texte
Supprimer :

Une vue ne te donne jamais plus de droits : elle limite ce que tu vois et ce que tu peux faire.

Barre latérale
Je veux pouvoir :

réduire la largeur ;
agrandir la largeur ;
la replier si nécessaire.
Réorganisation du menu
L'objectif est d'avoir une navigation beaucoup plus claire.

Je souhaite plusieurs propositions UX pour :

Collaborateurs
Import des collaborateurs
Suivi des collaborateurs
Je suspecte qu'ils peuvent être regroupés.

Je veux au moins 3 propositions de menu avec avantages et inconvénients.

Agenda
Je ne souhaite pas d'onglet Agenda.

Je souhaite :

un widget Agenda directement sur l'accueil ;
une future synchronisation Google Agenda ;
aucun élément "Agenda" dans le menu principal.
5. Jules
Conseils de Jules
Les bulles de conseils de Jules ne doivent plus encombrer la barre latérale.

Je préfère les retrouver :

dans les cartes ;
dans les écrans vides ;
dans les pages d'accueil ;
dans les confirmations d'actions.
Évolution future
À noter dans la roadmap :

Ajouter plus tard :

"Poser une question à Jules"
Jules deviendra un chatbot RH sans IA.

Objectif :

répondre aux questions fréquentes ;
guider les utilisateurs ;
aider à trouver une action ou une information.
Ce point est seulement à noter pour plus tard.

Aucun développement pour le moment.

6. Module Absences
Commentaire facultatif
Quand on clique sur :

"Commentaire (facultatif)"

On peut l'ouvrir mais pas le refermer.

À corriger.

Message RH
Je refuse les formulations du type :

La RH risque de refuser.

C'est politiquement maladroit et cela véhicule un mauvais message.

Je veux une reformulation plus neutre.

Personne qui valide
Quand une validation est nécessaire :

Ne pas afficher uniquement :

RH
Manager
Je veux afficher :

Prénom Nom + Rôle

Exemple :

Marie Dupont Responsable RH

ou

Thomas Martin Manager Commercial

RH référente
Quand le système indique :

envoyé à la RH

Je veux afficher :

envoyé à Marie Dupont (RH référente)

ou le nom de la personne réellement affectée.

Délégations
Déplacer les délégations dans :

Gestion des absences
Contenu :

Poser un congé
Mes demandes
Solde
Délégations
Vue RH
Une personne RH qui pose un congé doit le faire depuis sa vue Collaborateur.

Elle ne doit pas déposer ses propres congés depuis la vue RH.

7. Import collaborateurs
Barre de recherche
La recherche actuelle est insuffisante.

Je souhaite :

Recherche par :

identifiant
nom
prénom
poste
email
Je ne souhaite plus la recherche par numéro de ligne.

La recherche doit être partielle.

Exemples :

"mar"

→ Martin → Martinez

"1"

→ tous les identifiants commençant par 1

Avertissements
Dans le rapport d'import :

les avertissements doivent pouvoir être corrigés par les RH.

Aujourd'hui ils semblent en lecture seule.

Je souhaite une analyse de cette évolution.

Dernier rapport
Le bloc :

"dernier rapport"

semble redondant avec :

"historique des rapports"

Je propose sa suppression.

Aide au format
L'explication actuelle du format attendu n'est pas assez lisible.

Je souhaite remplacer cela par :

Tu te demandes comment avoir des données fiables ?
Puis afficher un tableau clair :

| Donnée | Format attendu | Exemple |

Fusion des écrans
Étudier la fusion :

Historique des imports
Historique des rejets
Incohérences à traiter
Objectif :

réduire le nombre de pages et le nombre de clics.

8. Navigation générale
Onglet Moi
Fusionner :

Moi
avec

le profil utilisateur affichant déjà le nom et le rôle.
Ne conserver qu'un seul accès.

Recherche globale
Depuis la page d'accueil :

un RH ou un manager doit pouvoir rechercher directement un collaborateur.

Objectif :

accéder rapidement :

à son profil ;
à son dossier ;
à son poste.
Tableaux
Je souhaite :

masquer des colonnes ;
afficher des colonnes ;
redimensionner les colonnes ;
personnaliser l'affichage.
Comme Excel, Airtable ou Notion.

Export
Tous les grands tableaux doivent permettre :

export Excel ;
export CSV.
Typographie
Dans l'historique des rejets :

la colonne :

"Valeur en cause"

a une typographie incohérente.

À corriger.

9. Identité produit
Je souhaite remplacer le slogan actuel.

Nouveau slogan :

Trouve-toi un Jules.
L'assistant RH sur qui compter.
Je veux plusieurs propositions d'intégration dans la page d'accueil.

10. Livrables attendus
Je ne veux pas de développement immédiat.

Je veux d'abord :

Le récapitulatif des travaux des agents.
L'analyse de chacune de mes demandes.
Les propositions UX/UI.
Les impacts techniques.
Les arbitrages qui nécessitent ma décision.
Aucun code avant ma validation.
