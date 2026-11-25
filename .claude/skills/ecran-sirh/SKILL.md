---
name: ecran-sirh
description: "Checklist de conception d'un écran ou d'un parcours du SIRH « Jules » : quatre états (vide, chargement, erreur, succès), responsive 13 pouces, tablette et téléphone, alertes dès la connexion, Kanban utilisable sans formation, rapport d'import lisible, PDF officiels, 9-box jamais visible d'un collaborateur, accessibilité, vocabulaire RH du CDC et tutoiement. À utiliser pour toute maquette, tout libellé ou tout message d'erreur. Agent : ux-ui."
---

# Concevoir un écran du SIRH

## 1. Sources

- Charte, composants : `docs/charte-graphique.md`, `docs/maquettes/design-system.md`.
- Vocabulaire et ton (tutoiement, D-042) : `docs/maquettes/messages-tutoiement.md`.
- Jules (dès qu'il apparaît à l'écran) : `docs/maquettes/charte-jules/`, `docs/regles/jules-contenu-process.md`, `docs/produit/jules-*.md`.
- Règles, droits et maquette existante de la fonctionnalité : `docs/INDEX.md` §1 à §3.

## 2. Checklist par écran

**États**
- [ ] Vide (avec un message qui dit quoi faire ; Jules peut y conseiller)
- [ ] Chargement
- [ ] Erreur (ce qui se passe, pourquoi, quoi faire)
- [ ] Succès (confirmation)
- [ ] Différences par rôle : RH_ADMIN, MANAGER (y compris N+2, D-006), COLLABORATEUR ; vue active quand une personne a plusieurs vues

**Formats** (CDC §11, D-035)
- [ ] Écran de 13 pouces
- [ ] Tablette (boutons utilisables au doigt, pas seulement au glisser-déposer)
- [ ] Téléphone

**Exigences du CDC propres à certains écrans**
- [ ] Alertes visibles dès la connexion, sur l'accueil de chaque rôle : demandes en attente (manager), entretiens des 7 prochains jours (§7.4), entretiens à compléter et relances (§8.1), formulaire à signer (collaborateur)
- [ ] Kanban (§7.2) : colonnes fixes **Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré / Refusé** ; glisser-déposer **et** boutons de déplacement ; motif demandé au refus ; compteur par colonne ; utilisable sans formation
- [ ] Rapport d'import (§4.2, D-002) : synthèse (importées, rejetées, avertissements, conversions), puis tableau filtrable « ligne · colonne · valeur · raison · conséquence »
- [ ] Entretien (§8) : sections 1 à 5 sur un seul parcours, somme des poids des objectifs affichée en direct (doit faire 100 %)
- [ ] PDF : fiche d'onboarding utilisable le jour J (§7.5) ; entretien signé ayant la forme d'un document officiel signable (§8.3) ; ni Jules ni décor
- [ ] 9-box, évaluations, potentiel : **jamais** affichés à un COLLABORATEUR, pas même un lien grisé (§8.5)
- [ ] Jules : jamais dans la barre latérale, les menus ni les zones de travail ; seulement cartes, écrans vides, accueil, confirmations, tiroir validé (D-075, D-100)

**Accessibilité** (bonus §11)
- [ ] Contrastes suffisants
- [ ] Navigation au clavier, ordre de tabulation logique
- [ ] Chaque champ a un libellé visible
- [ ] L'information n'est jamais portée par la seule couleur

**Vocabulaire**
- [ ] Termes du CDC, identiques partout : collaborateur, demande d'absence, congés payés (CP), RTT, solde, jours ouvrés, Valider / Refuser, motif de refus, offre d'emploi, candidature, vivier, période d'essai, campagne d'entretiens, entretien annuel d'évaluation, entretien de parcours professionnel, évaluateur, « Vu et pris connaissance »
- [ ] Statuts **exactement** ceux du CDC (ex. Brouillon / En attente / Validée / Refusée / Annulée)
- [ ] Aucun jargon technique (« erreur 403 », « null », « payload »)
- [ ] Tutoiement ; pas d'humour sur un sujet sensible (refus, santé, accès refusé)

## 3. Gabarit d'un message d'erreur

Ce qui se passe + pourquoi + quoi faire. Exemples :
- ❌ « Erreur de validation »
- ✅ « Ton solde de CP (2 jours) ne suffit pas pour cette demande de 3 jours ouvrés. Réduis la période ou choisis un autre type d'absence. »
- ✅ « Ligne 37 : le nom est vide. Cette ligne n'a pas été importée ; les autres l'ont été. »
- ✅ « Tu n'as pas accès à cette fiche. Tu peux consulter uniquement ta propre fiche. »

Un message qui touche une règle reprend le texte de la règle quand elle en donne un.
