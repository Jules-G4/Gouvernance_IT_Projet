# Demandes de l'équipe — recadrage produit (18/11/2026)

> Source : messages de l'équipe du 18/11/2026. **Aucun développement avant analyse et validation.** Chaque point doit être qualifié : déjà corrigé ? sinon quelle correction, quel effort, quel impact ; l'équipe arbitre ensuite.

## A. Cadre produit (priorité absolue)

- Slogan : **Trouve-toi un Jules. L'assistant RH sur qui compter.** Ambition : un assistant RH moderne, simple, humain, facile à adopter, inspiré de Gmail, Google Agenda, Canva, Notion, Slack, LinkedIn, Linear (comprendre pourquoi ils sont adoptés : peu de clics, peu de friction, information visible, navigation intuitive ; ne pas copier).
- Risque principal désormais : la complexité (écrans, menus, perte de simplicité).
- Nouveau rôle **Product Owner** : challenge chaque fonctionnalité, écran, menu, parcours ; limite la complexité ; défend l'utilisateur. Circuit : Product Owner → rh-metier → rgpd-securite → ux-ui → validation humaine → développeur → testeur-qa.
- Principe : « un besoin utilisateur = une expérience », pas « une fonctionnalité = une page ». Avant tout écran : pourquoi nécessaire, pourquoi non fusionnable, alternatives étudiées.
- **Audit UX global** : écrans fusionnables, menus simplifiables, parcours raccourcis, clics inutiles, redondances. **Objectif : −20 à −30 % d'écrans et de parcours** sans perte de fonctionnalité.
- Chaque proposition est notée /5 sur : réduction des clics, simplicité, valeur utilisateur, respect du CDC, respect RGPD, compatibilité mobile, cohérence avec Jules, cohérence avec le reste du produit, modernité, impact soutenance jury (**total /50**).
- Jules : jamais décoratif ; utile pour aide, accompagnement, pédagogie, rappel, onboarding, confirmation ; **plus de bulles de conseils dans la barre latérale** ni dans les menus et zones de travail : les placer dans les cartes, écrans vides, accueil, confirmations. **Roadmap seulement : « Poser une question à Jules »** (chatbot RH sans IA, ni ChatGPT) — aucun développement.
- UX/UI doit monter en niveau design : réseaux sociaux, applis grand public, SaaS modernes ; peu de clics, panneaux latéraux, tiroirs, cartes interactives, modales ; un écran n'est ajouté que s'il est nécessaire et justifié.

## B. Demandes précises à qualifier (déjà corrigé ? correction ? effort ? attendre arbitrage)

### Navigation et structure
1. **Supprimer** le texte « Une vue ne te donne jamais plus de droits : elle limite ce que tu vois et ce que tu peux faire. »
2. **Barre latérale** : réduire la largeur, l'agrandir, la replier.
3. **Menu** : au moins **3 propositions** (avantages et inconvénients) pour regrouper/clarifier *Collaborateurs*, *Import des collaborateurs*, *Suivi des collaborateurs* (suspicion qu'ils peuvent être regroupés).
4. **Agenda** : pas d'onglet « Agenda » ; **widget Agenda sur l'accueil** ; future synchronisation Google Agenda ; aucun élément « Agenda » dans le menu principal.
5. **Jules** : conseils hors barre latérale (voir A) ; roadmap « Poser une question à Jules ».

### Module Absences
6. « **Commentaire (facultatif)** » : on peut l'ouvrir mais pas le refermer → à corriger.
7. Message RH du type « La RH risque de refuser » : **refusé** (politiquement maladroit) → formulation neutre.
8. **Personne qui valide** : ne plus afficher seulement « RH » / « Manager » mais **Prénom Nom + rôle** (ex. « Marie Dupont, Responsable RH » ; « Thomas Martin, Manager Commercial »).
9. **RH référente** : « envoyé à la RH » → « envoyé à Marie Dupont (RH référente) » ou le nom de la personne réellement affectée.
10. **Délégations** : les déplacer dans **« Gestion des absences »** (Poser un congé, Mes demandes, Solde, Délégations, Vue RH).
11. Une personne RH qui pose un congé le fait **depuis sa vue Collaborateur**, pas depuis la vue RH.

### Import collaborateurs
12. Recherche : identifiant, nom, prénom, poste, e-mail ; **plus de recherche par numéro de ligne** ; recherche **partielle** (« mar » → Martin, Martinez ; « 1 » → identifiants commençant par 1).
13. **Avertissements** du rapport corrigeables par les RH (aujourd'hui lecture seule ?) → analyse.
14. Supprimer le bloc **« dernier rapport »** (redondant avec l'historique).
15. **Aide au format** : « Tu te demandes comment avoir des données fiables ? » puis tableau | Donnée | Format attendu | Exemple |.
16. **Fusion** historique des imports + historique des rejets + incohérences à traiter (moins de pages, moins de clics).

### Navigation générale
17. **Moi** fusionné avec le profil utilisateur (nom et rôle) : un seul accès.
18. **Recherche globale** depuis l'accueil pour RH et manager : accès rapide à profil, dossier, poste (le sens retenu : Profil seulement, D-057).
19. **Tableaux** : masquer/afficher/redimensionner les colonnes, personnaliser l'affichage (comme Excel, Airtable, Notion).
20. **Export** : tous les grands tableaux en **Excel et CSV**.
21. Historique des rejets : colonne « Valeur en cause », typographie incohérente.

### Identité
22. Nouveau slogan (voir A) : **plusieurs propositions d'intégration sur la page d'accueil**.

## C. Livrables attendus (avant tout code)

1. Récapitulatif du travail des agents depuis le dernier arrêt (par agent : produit, fichiers, décisions, points ouverts, arbitrages).
2. Tableau Sujet / Terminé / En cours / Bloqué / Validation requise.
3. Analyse de chaque demande (B), propositions UX/UI, impacts techniques, estimation d'effort.
4. Audit UX global, liste des écrans fusionnables, liste des menus simplifiables.
5. Notation /50 des propositions.
6. Liste des arbitrages nécessitant la décision de l'équipe.
