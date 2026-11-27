# Recrutement, lot N : éditeur des questions de présélection et envoi réel des messages

> **Statut** : Proposée par l'orchestrateur, à valider.

- **Éditeur** : sur la page de modification d'une offre enregistrée, le RH crée, ordonne et retire jusqu'à 10 questions oui/non ; il coche « éliminatoire » si besoin. Impossible de modifier dès qu'une réponse a été reçue.
- **Envoi réel** : la file des messages au candidat part par e-mail (accusé, refus poli), toutes les 15 minutes, **seulement si** `ENVOI_CANDIDATS_ACTIF=oui` et `RESEND_API_KEY` sont configurés. Sans cela, rien n'est envoyé.

**Non traité** : bannière « envoyé » dans la fiche candidat ; relance en cas d'échec ; envoi de la convocation.
