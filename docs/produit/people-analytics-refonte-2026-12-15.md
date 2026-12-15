# Refonte People analytics et rapports (D-485, demande d'Elsa PAYAN du 15/12/2026)

Demande : valeur visible sur les points des graphiques ; trois tableaux de bord (Général, Talent, Gestion) puis une section Rapports ; rapports prêts à l'emploi par module, filtrables, téléchargeables avec leurs graphiques ; rapports sur mesure (champs, champs calculés, diffusion) ; rapports internes et externes (benchmark web par Jules).

## Découpage en lots

| Lot | Contenu | Statut |
|---|---|---|
| 1 | Valeur écrite au-dessus de chaque point (courbe) et de chaque barre (entrées/sorties). Une barre « moins de 5 » n'affiche jamais de chiffre (seuil de 5 inchangé). | Livré |
| 2 | Onglets **Général** (ex-Tableau de bord), **Talent** (ex-Recrutement), **Gestion** (ex-Effectifs + People Insights), puis **Rapports**. Anciennes adresses `?onglet=synthese/effectifs/recrutement/insights` conservées par alias (liens de Jules, signets). | Livré |
| 3 | Rapports prêts à l'emploi Talent (6) et Gestion (6), filtre Service (+ période pour Talent), export **Excel .xlsx avec graphique en colonnes (valeurs affichées)** et CSV. Code maison, sans bibliothèque (RG-PA-RAP-08, 09). | Livré |
| 4 | Rapports sur mesure : choix des champs, champs calculés (liste fermée d'opérations), diffusion « moi seul / mon équipe / toute l'entreprise ». Migration à préparer (table `rapports_pa_enregistres` : colonnes `champs`, `calculs`, `diffusion`, RLS). Règle de diffusion à valider (qui est « l'équipe » ?). | Livré (D-486, migration 60 à appliquer) |
| 5 | Rapports internes (société dans le temps : N vs N-1) et externes (benchmark web par Jules). | Livré (D-487) : « Nous dans le temps » + pistes de sources ; lecture web automatique non faite |

## Cadrage du benchmark externe (lot 5, rien de codé)

- Jules ne publie jamais un chiffre de marché sans **source nommée, année et lien** ; aucune donnée personnelle ni donnée de l'entreprise ne sort vers un service externe.
- Sources candidates : DARES, INSEE, Apec, baromètres de branche (chiffres publics). La saisie manuelle existante (« Nous et le marché ») reste la voie sûre ; la recherche web ne fait que **proposer** une valeur que le RH confirme avant enregistrement.
- Fiabilité : afficher date de consultation, périmètre (secteur, taille) et un avertissement de comparabilité.
- Décision attendue d'Elsa : autoriser la recherche web (hors périmètre CDC) ou garder la saisie assistée.

## Droits et confidentialité

RH_ADMIN en vue RH seulement, contrôlé côté serveur (inchangé). Les exports Excel et CSV partent du rapport **déjà confidentialisé** (groupes < 5 réunis ou masqués) : aucun recalcul côté fichier, aucune colonne nominative.

## Réponses d'Elsa (15/12)

- « Mon équipe » = les personnes sous le même responsable que moi.
- Jules autorisé à chercher le benchmark sur le web : livré sous forme de **pistes sourcées** ; la lecture automatique de chiffres demande une clé d'API de recherche (secret Vercel), à décider.
- Kanban par type de contrat : hors de ce périmètre (sujet Offres).
