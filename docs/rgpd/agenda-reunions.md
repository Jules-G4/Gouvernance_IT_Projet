# Agenda commun : réunions et invitations (D-693, RG-CAL-06 à 18)

**Statut** : Proposé, avant développement.

## Données
| Donnée | Contenu | Remarque |
|---|---|---|
| Réunion | organisateur, titre, date, heures, salle ou autre lieu, description (255), état | Texte libre : mention sous le champ « N'écris ni motif d'absence, ni nom de candidat, ni évaluation. » |
| Invitation | personne, réponse, date de réponse | Aucun motif de refus demandé |
| Salle | nom | Données fictives |
| Journal | action (créée, modifiée, annulée, répondue), auteur, date, identifiant | **Jamais** titre, description, lieu ni noms d'invités |

Finalité : organiser des réunions internes. Base légale : intérêt légitime de l'employeur. Aucune donnée sensible attendue ; pas d'envoi externe ni d'e-mail. Conservation : 12 mois (RG-CAL-18).

## Protection
- RLS activée sur les 4 tables, **sans policy** : aucun accès direct depuis le navigateur.
- Écritures par fonctions SQL réservées au serveur (`service_role`) : réunion, invités et journal en une opération ; organisateur vérifié dans la fonction.
- Identité relue depuis la session ; le navigateur n'envoie que des choix. Lecture filtrée dans la requête (organisateur ou invité).
- Refus neutre : « introuvable », que la réunion existe ou non.
- Objets ajoutés à `supabase/controle-migrations.sql`.

## Cas de contournement à tester
| Cas | Attendu |
|---|---|
| 1091 (RH) ou un manager non invité lit une réunion par identifiant | Introuvable |
| Invité qui appelle « modifier » ou « annuler » | Refus |
| Personne non invitée qui répond | Refus |
| Réponse au nom d'un autre (identifiant ajouté à la requête) | Ignoré : la personne de la session répond |
| Invité inactif ou inexistant envoyé au serveur | Refus |
| Deux réservations simultanées de la même salle | Une seule passe |
| Message de conflit | Aucune information sur l'autre réunion |
| `?modules=arrivees` en vue Collaborateur | Aucune arrivée |

## Complément D-708 (29/12/2026)

- La cloche et « À faire maintenant » affichent le titre et la personne qui invite, à la seule personne invitée. `notifications_historique` garde ce texte : un titre ne doit contenir ni motif d'absence, ni nom de candidat, ni évaluation (rappel sous le champ Description, à la charge de l'organisateur).
- Créneaux d'entretien : lus pour les seuls entretiens de ma liste ; réponse par les actions du module C, contrôlées côté serveur (personne évaluée seulement). Le motif de refus n'est jamais affiché par le calendrier.
- Contournements à tester : `?invitation=` avec l'identifiant d'autrui ; en vue de gestion, aucun écran de réponse à un entretien.

## Disponibilité des invités (RG-CAL-21, D-720, 02/01/2027)
- Toute personne qui planifie voit, pour les invités qu'elle a choisis, « Disponible » ou « Pas disponible » sur le créneau saisi : choix d'Éloïse SCHMIT.
- Le serveur ne renvoie que des identifiants : ni source, ni titre, ni motif (y compris santé).
- Limite assumée : en essayant plusieurs créneaux, une personne peut déduire qu'un collègue est indisponible une journée entière, sans en connaître la raison. Lecture limitée aux jours à venir et à 30 personnes par demande ; non journalisée.
- À tester : appel sans session (rien), jour passé (rien), identifiant d'une réunion d'autrui à exclure (ignoré).
