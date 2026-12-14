# Maquette : panneau latéral « Faire une demande d'absence » (RG-GTA-185)

Retour de Marie-Lou (14/12/2026) : « actions possibles sur la droite (⅓ de l'écran) sans qu'une 2e page ne s'ouvre ; absences les plus utilisées grisées si le solde est insuffisant ; enlever les indications et l'historique ». Les images du doc d'origine n'ont pas été extraites : la maquette suit le texte.

```
Mes absences                                                [Faire une demande d'absence]
CP 13,4 j · RTT 2,0 j      Mon solde au [31/12/2026] ☐ Tenir compte de mes demandes en attente
┌──── Calendrier (2/3) : Semaine · Mois · Année ────┐ ┌─ Panneau (1/3) ──────────────────┐
│  lun mar mer jeu ven sam dim                       │ │ Faire une demande d'absence      │
│   14  15 [16] 17  18  .   .   (jour choisi)       │ │ du 16/12 au 17/12/2026           │
│                                                    │ │ 2 jours ouvrés. Un clic envoie.  │
│  fériés et week-ends grisés                        │ │ [ Congés payés          ]        │
│                                                    │ │ [ RTT  (Solde insuffisant) ] grisé│
│                                                    │ │ [ Télétravail           ]        │
│                                                    │ │ [ Absence non rémunérée ]        │
│                                                    │ │ Autre motif, demi-journée…  →    │
└────────────────────────────────────────────────────┘ └───────────────────────────────────┘
```
- Mobile et tablette étroite (≤ 900 px) : le panneau passe sous le calendrier.
- Un clic = envoi en journée entière ; le serveur recalcule durée, solde, valideur (RG-GTA-184). Message de succès dans le panneau, jour désélectionné, liste « À venir » rafraîchie.
- Maladie, demi-journée, commentaire et motifs particuliers (recherche, familles) : lien « Autre motif… » vers le formulaire complet, dates préremplies.
- Non repris : l'historique et les indications citées par Marie-Lou (non visibles sans les captures ; à confirmer à l'écran).
