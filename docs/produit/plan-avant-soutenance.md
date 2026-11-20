# Plan avant soutenance (D-099) — Product Owner, 20/11/2026

Principe : GTA > modules B et C complets > le reste (CDC). Goulot réel = circuit + recette en ligne (accès Supabase/Vercel côté équipe), pas le code. Chaque chantier doit être démontrable en 1 à 2 min, avec Jules dans les cartes/écrans vides seulement.

## Chantiers (ordre recommandé)

| # | Chantier | (1) Minimal démontrable / exclu | (2) Dépend de l'équipe | (3) Risque majeur | (4) /50 |
|---|---|---|---|---|---|
| 1 | Barre latérale redimensionnable | Poignée + mémoire de la largeur par utilisateur, repli mobile. Exclu : menus personnalisables | Rien | Aucun (préférence d'affichage) | 31 |
| 2 | Refonte graphique | Jetons de design (couleurs, polices, espacements) + 5 écrans clés (accueil, liste, fiche, Kanban, absences). Exclu : animations, thème sombre | Validation visuelle de l'équipe | Régression visuelle/accessibilité sur écrans déjà recettés | 36 |
| 3 | Export d'autres tableaux | CSV/PDF de 3 listes (absences, candidats, entretiens) selon droits. Exclu : exports paramétrables | Rien | Export hors périmètre de droits : filtrer côté serveur + journaliser | 34 |
| 4 | Tableau de bord RH | 6 indicateurs (effectifs, absences, recrutement, entretiens) en cartes. Exclu : requêtes libres, comparaisons N-1 | Base Supabase accessible pour recette | Données individuelles via petits effectifs : seuil d'agrégation (min. 5) | 41 |
| 5 | Envoi réel d'e-mails | 3 e-mails seulement : décision d'absence, invitation entretien, bienvenue onboarding, via fournisseur unique. Exclu : relances auto, modèles éditables | Compte fournisseur (Resend/Brevo), clé API, domaine/expéditeur vérifié ; adresses de test uniquement | Envoi à de vraies adresses : liste blanche de test, aucune donnée sensible dans le corps | 33 |
| 6 | People Insights | 3 indicateurs sur CSV fictif (ancienneté, absentéisme par équipe, turnover). Exclu : prédictions/scores individuels | Rien | Profilage/décision automatisée : agrégats uniquement, libellé « aide à la lecture » | 38 |
| 7 | Vivier avancé | Statut « vivier », étiquettes, recherche + réactivation vers une offre. Exclu : matching automatique | Rien | Durée de conservation des candidats (RGPD) : date d'expiration + purge visible | 35 |
| 8 | Skills & Mobility | Compétences par collaborateur (saisie + lecture), 1 vue « qui sait faire quoi ». Exclu : cartographie, recommandations de poste | Rien | Compétences = données d'appréciation : visibilité limitée (soi, manager, RH) | 34 |
| 9 | Assistant conversationnel (V2) | Questions guidées (menu de questions + réponses issues des données/droits), sans IA générative. Exclu : texte libre non cadré, historique côté serveur ; **mémoire locale limitée** autorisée (D-100, D-101 : fil de l'onglet et 10 questions récentes en codes, 30 jours au plus, dans le navigateur) | Décision sur IA externe (non recommandée) | Fuite via la réponse : même filtrage serveur que les écrans | 40 |
| 10 | Career Copilot | 1 carte « pistes de carrière » dans la fiche, fondée sur Skills & Mobility. Exclu : scénarios, parcours chiffrés | Dépend du 8 | Recommandation perçue comme décision RH : formulation « suggestion » | 29 |
| 11 | Agenda Google (OAuth) | Lecture seule + création d'1 événement d'entretien dans l'agenda de l'utilisateur connecté. Exclu : synchro bidirectionnelle, agendas d'équipe | Projet Google Cloud, écran de consentement OAuth, ID/secret client, URI de redirection Vercel, comptes de test déclarés | Jeton OAuth stocké = secret : chiffrer, portée minimale, révocable | 30 |

## Calendrier (dernier jour de modification : 03/01 ; recette et corrections réservées)

| Semaine | Développement | Circuit / recette |
|---|---|---|
| 23/11 – 29/11 | 1, 2 (jetons + écrans clés) | Règles/RGPD/maquettes des chantiers 3 à 6 en parallèle ; équipe : ouvre compte e-mail |
| 30/11 – 06/12 | 3, 4 | Recette en ligne des 1 à 3 (équipe nécessaire) |
| 07/12 – 13/12 | 5, 6 ; **refonte figée le 12/12** | Recette 4 ; préparer point du 15/12 (app en ligne, GTA OK) |
| 14/12 – 20/12 | 7, 9 (début) | Recette 5 et 6 ; point de suivi 15/12 |
| 21/12 – 27/12 | 9 (fin), 8 | Recette 7 et 9 ; **coupure du 8 : 23/12** |
| 28/12 – 03/01 | 10 et 11 uniquement si 8 et 9 recettés ; sinon correction seule | Recette finale 3 rôles en ligne ; **aucune nouvelle fonction après le 29/12** |

## Dates de coupure (non terminé = retiré, masqué des menus, consigné dans decisions.md)

- Agenda Google : **12/12** si les clés Google ne sont pas fournies ; sinon 29/12.
- E-mails : **12/12** sans fournisseur ni expéditeur validé (repli : aperçu de l'e-mail dans l'écran).
- Career Copilot : **23/12** ou dès que Skills & Mobility n'est pas recetté.
- Skills & Mobility, assistant : **23/12**. Vivier, People Insights, tableau de bord RH : **19/12**.
- Tout chantier sans recette en ligne OK au **30/12** est retiré. 31/12 – 03/01 : corrections uniquement.

## 3 arbitrages indispensables

1. **Accès recette en ligne** : l'équipe doit fournir à un humain la recette sur Vercel/Supabase chaque fin de semaine (1 à 2 h). Recommandation : créneau fixe le vendredi ; sans cela, plafonner à 6 chantiers (1 à 6).
2. **Refonte graphique : périmètre et date** : recommandation : jetons + 5 écrans, figée au 12/12, pour ne pas invalider les recettes.
3. **Assistant et IA** : recommandation : assistant à questions guidées, sans IA générative externe (RGPD, coût, imprévisibilité devant le jury) ; texte libre en roadmap. Corollaire : Career Copilot et agenda Google sont les premiers sacrifiés en cas de retard.
