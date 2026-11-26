# Recrutement, lot C : règle RG-REC-56 (conservation et purge des candidatures refusées)

> **Statut** : Proposée par l'orchestrateur, à valider par l'équipe. Choix par défaut, selon la pratique courante des outils de recrutement et la règle RG-REC-21 (conservation de deux ans).

**RG-REC-56.** Une candidature refusée est conservée **24 mois après son refus**. Cette date est fixée automatiquement au refus. Au terme de ce délai, la candidature est **anonymisée** : nom, prénom, e-mail, téléphone et compétences sont effacés, le CV est supprimé du stockage privé, et les notes d'entretien sont supprimées. La trace du parcours (dates, étapes, motifs, auteurs du journal) reste, sans donnée de personne.

**Exceptions.** Une candidature liée au vivier n'est jamais purgée tant que la fiche vivier existe (elle a son propre cycle de vie, RG-VIV). Une candidature « Intégré » n'est pas purgée : elle fait partie du dossier d'arrivée.

**Pourquoi l'anonymisation et pas la suppression de la ligne** : l'historique et le journal sont immuables par conception (contrôle d'intégrité). Supprimer la ligne casserait la trace. Anonymiser respecte à la fois la conservation légale et la protection des données.

**Échec** : si le fichier CV ne peut pas être supprimé, la carte n'est pas anonymisée et sera reprise le lendemain.

**Tâche** : exécutée chaque nuit à 01 h 30 (Paris), par le serveur, protégée par un secret.
