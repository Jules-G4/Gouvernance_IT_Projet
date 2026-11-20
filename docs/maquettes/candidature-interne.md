# Maquette : candidature interne (écrans RI-01 à RI-05)

> **Auteur** : agent ux-ui, 20/11/2026. **Statut** : proposée, à valider par l'équipe (étape 4). Aucune règle nouvelle : tout vient de `docs/regles/candidature-interne.md` (RG-INT-01 à 16). Style : palette A (action indigo `#3F4C8C`, fond doux `#E4E8F5`, texte sur fond doux `#27305C`), tokens et composants de `design-system.md`. Messages `M-INT-xx` (ils ne s'affichent pas). Tutoiement partout.

| Écran | Qui | Règles |
|---|---|---|
| RI-01 Offre ouverte + bouton « Postuler » | COLLABORATEUR, MANAGER (vue Collaborateur) | RG-INT-01, 02, 03 |
| RI-02 Fenêtre « Postuler » + confirmation | idem | RG-INT-04, 05, 07, 08, 12 |
| RI-03 « Mes candidatures » + retrait | idem (les siennes) | RG-INT-09, 10, 11, 12 |
| RI-04 Carte Kanban « Interne » + bulle de Jules | RH_ADMIN, manager rattaché | RG-INT-06, 08, 14 |
| RI-05 « Créer le collaborateur » refusé | RH_ADMIN | RG-INT-13 |

## RI-01 Offres ouvertes : le bouton « Postuler »

```
┌ Chargé(e) de paie ───────────────────── ✔ Publiée ┐   (+ badge d'état si déjà postulé : « Reçue »)
│ Service RH · CDI · Employé N3 · clôture le 29/01/2027
│ Description … Profil … Compétences : Paie · SIRH · DSN
│ [ Postuler ]  ← primaire indigo, 1 seul par carte
└────────────────────────────────────────────────────┘
```

Une seule zone d'action sous l'offre, **cinq états**. L'information n'est jamais portée par la couleur seule : une icône et une phrase accompagnent chaque état. Une raison est du **texte visible** sous le bouton, pas une infobulle (tablette, lecteur d'écran).

| État | Ce que voit la personne | Message |
|---|---|---|
| **Disponible** | Bouton actif « Postuler » | |
| **Déjà postulé** | Pas de bouton ; badge Information « ✔ Candidature envoyée · Reçue » + lien « Voir mes candidatures » | M-INT-01 « Tu as déjà candidaté à cette offre. » (aussi renvoyé si retrait puis nouvel essai) |
| **Offre close** (clôture dépassée ; Pourvue, Annulée : l'offre n'apparaît pas, RB-03) | Bouton remplacé par badge Inactif « Clôturée » | M-INT-02 « La date limite de cette offre est dépassée. » |
| **Non éligible** (raison en une phrase, bouton absent) | Encart neutre, icône ⓘ | M-INT-03 stagiaire ou freelance : « Les candidatures internes sont réservées aux salariés. Contacte le service RH. » ; M-INT-04 MANAGER en vue Manager : « Pour postuler, passe en vue Collaborateur. » ; M-INT-05 RH_ADMIN : « Les candidatures internes ne sont pas ouvertes au service RH. Demande à un collègue ou passe par la voie externe. » |
| **Conflit d'intérêts** (manager de l'offre, ou manager de l'offre dans ta ligne) | Encart neutre, **sans nommer la raison** | M-INT-06 « Tu ne peux pas postuler à cette offre. Contacte le service RH. » |

Le serveur refuse aussi l'envoi direct avec le même message (le masquage ne protège pas). Message générique d'accès : « Oups, cette page n'est pas pour toi. »

## RI-02 Fenêtre de candidature

Fenêtre modale (≤ 560 px, plein écran sous 1024 px, focus piégé, Échap = annuler, retour sur « Postuler »).

```
┌ Postuler : Chargé(e) de paie ─────────────────── [✕] ┐
│ ⓘ Ton manager actuel n'est pas prévenu par l'application. Parles-en avec lui si tu le souhaites. (M-INT-07)
│ ⚠ (si applicable) Le manager de cette offre fait partie de ta ligne hiérarchique : il verra ta candidature. (M-INT-08)
│
│ Tes informations (lecture seule)
│   Nom : FONTAINE      Prénom : Christophe
│   E-mail : c.fontaine@entreprise.fr
│
│ Tes compétences   (modifiables, 20 au plus, 50 caractères chacune)
│   [Communication ✕] [SIRH ✕] [Recrutement ✕] [GPEC ✕] [Gestion admin RH ✕]   [ Ajouter une compétence ]
│   Indique des compétences professionnelles uniquement : pas d'information de santé, familiale ou syndicale. (M-INT-09)
│
│ Message (facultatif)                                  0 / 300
│ [ zone ≥ 120 px ]
│   Parle de ton intérêt pour le poste. N'indique pas d'information de santé, familiale ou syndicale. (M-INT-10)
│
│ CV (facultatif)   ( ) Aucun  ( ) Fichier PDF, 2 Mo au plus  ( ) Lien https://
│
│ Ce qui est transmis, à qui, combien de temps (texte fixe, M-INT-11) :
│  « Ton nom, ton prénom, ton e-mail, tes compétences, ton message et ton CV sont transmis au service RH
│    et au manager de cette offre, et à eux seuls. Ta fiche collaborateur (salaire, absences, évaluations…)
│    n'est pas transmise. Si ta candidature n'est pas retenue ou si tu la retires, elle est conservée 2 ans. »
│
│                          [ Annuler ]  [ Envoyer ma candidature ]
└──────────────────────────────────────────────────────────────────┘
```

- **Aucune case à cocher** (information, pas consentement, RG-INT-04 point 5). Identité en champs désactivés avec libellé ; une phrase « Ces informations viennent de ta fiche. »
- **Avertissement de ligne** (M-INT-08) : s'il s'applique, il est en bannière Attention en haut, et le bouton d'envoi devient **« Je continue et j'envoie »** à côté d'un bouton « Annuler ». Le test est fait par le serveur ; l'écran l'affiche seulement.
- **Erreurs** (sous le champ, icône + texte, résumé `role="alert"` en haut) : M-INT-12 message de 301 caractères « Ton message fait 312 caractères : 12 de trop. Raccourcis-le (300 au plus). » ; M-INT-13 mot sensible « Ce texte ne semble pas lié au poste. » ; M-INT-14 compétence refusée « Ce libellé ne semble pas être une compétence professionnelle. Retire-le ou reformule. » ; M-INT-15 valeur commençant par `=`, `+`, `-`, `@` « Ce texte ne peut pas commencer par ce signe. Retire-le. » ; CV trop lourd « Ce fichier fait plus de 2 Mo. Choisis un PDF plus léger ou un lien. »
- **États** : envoi en cours = bouton désactivé « Envoi… » (double clic = une seule candidature) ; échec serveur : « Ta candidature n'a pas pu être envoyée. Rien n'a été enregistré. Réessaie dans un instant. » (M-INT-16).
- **Confirmation** : la fenêtre se ferme, toast `role="status"` (reste 8 s) M-INT-17 « C'est envoyé ! Ta candidature à « Chargé(e) de paie » est reçue. Tu peux la suivre dans « Mes candidatures ». » avec lien. L'offre affiche alors « Candidature envoyée · Reçue ».

## RI-03 Mes candidatures

Accès : « Mes candidatures » dans le menu (ordinateur) ou dans « Moi » (téléphone). Un lecteur ne voit que **les siennes**.

```
Mes candidatures
┌───────────────────────────┬──────────────┬──────────────────┬─────────────────┐
│ Offre                     │ Envoyée le   │ État             │ Action          │
│ Chargé(e) de paie         │ 15/12/2026   │ ● Reçue          │ [ Retirer ]     │
│ Gestionnaire formation    │ 03/12/2026   │ ◐ En cours       │ [ Retirer ]     │
│ Assistant(e) RH           │ 20/11/2026   │ ✔ Retenue        │ (aucune)        │
│ Chargé(e) de recrutement  │ 02/11/2026   │ ✖ Non retenue    │ (aucune)        │
│ Responsable SIRH          │ 05/11/2026   │ ○ Retirée        │ (aucune)        │
└───────────────────────────┴──────────────┴──────────────────┴─────────────────┘
ⓘ Pour avoir un retour sur une candidature, parles-en au service RH. (M-INT-18)
```

- États : **Reçue** (Information), **En cours** (Attention), **Retenue** (Succès), **Non retenue** (Neutre), **Retirée** (Inactif) : toujours **mot + icône**. Pas de colonne exacte, pas de motif, pas de nombre de candidats, pas de classement, pas de date d'étape.
- Lignes « Non retenue » et « Retirée » : mention discrète « Conservée jusqu'au 17/12/2028 » (M-INT-19 : « Conservée jusqu'au JJ/MM/AAAA par le service RH. »).
- **Retrait** (seulement Reçue ou En cours) : modale de confirmation, bouton danger **toujours précédé d'une confirmation** :
  « Retirer ta candidature ? Elle sera conservée jusqu'au 12/01/2029 par le service RH. Tu ne pourras plus postuler à cette offre. » [ Garder ma candidature ] [ Oui, retirer ] (M-INT-20). Succès : toast « Ta candidature est retirée. » (M-INT-21). Si un entretien était planifié, il est annulé ; une phrase le dit dans la modale : « Si un entretien est prévu, il sera annulé. » (M-INT-22).
- **État vide** : petit Jules 96 px, « Tu n'as encore postulé à aucune offre. » [ Voir les offres ouvertes ] (M-INT-23). **Chargement** : lignes squelettes. **Erreur** : « Tes candidatures ne s'affichent pas pour le moment. Recharge la page ; si cela continue, préviens le service RH. » (M-INT-24).
- Retrait refusé (déjà traitée) : « Cette candidature ne peut plus être retirée. » (M-INT-25).

## RI-04 Côté RH : carte du Kanban « Interne » et bulle de Jules

```
Nouveau · 2
┌───────────────────────────────────────┐
│ FONTAINE Christophe        [Interne]  │  ← pastille Information, mot « Interne » (pas la couleur seule)
│ Candidature du 15/12/2026             │
│ « Très intéressé par la paie, j'ai    │  ← message du candidat, 2 lignes puis « Lire la suite »
│   déjà géré … »                       │
│ [ Déplacer vers ▾ ]                   │
└───────────────────────────────────────┘
┌ Jules ──────────────────────────────────────────────────────────────────┐
│ 1 candidature interne sur 3 dans cette offre. Je ne trie jamais à ta place. │  (M-INT-26)
└─────────────────────────────────────────────────────────────────────────┘
```

- Carte identique aux autres (glisser-déposer **et** « Déplacer vers »), seule la **pastille « Interne »** et l'extrait de message s'ajoutent. La fiche du panneau latéral montre : identité, e-mail, compétences déclarées, message complet, CV, source « Interne ». **Aucun** salaire, solde, absence, évaluation ni poste actuel ; l'identifiant collaborateur n'est visible que du RH_ADMIN.
- Refus : motif obligatoire comme pour tout candidat. **Pas d'action « Ajouter au vivier »** pour une candidature interne (M-INT-27 : l'action est absente, pas grisée).
- **Bulle de Jules** : phrase **déterministe** (un modèle de phrase, le nombre seul change ; aucune IA, aucun jugement) : « N candidature(s) interne(s) sur T dans cette offre. Je ne trie jamais à ta place. » Absente s'il n'y en a aucune. Elle reprend l'emplacement de la carte astuce du Kanban (RB-05) ; pas de Jules dans la fiche candidat.
- Source « Interne » **absente** de la liste déroulante de saisie manuelle.

## RI-05 « Créer le collaborateur » refusé

Sur la fiche d'onboarding d'un candidat interne « Intégré » :

```
ⓘ Collaborateur interne : fiche existante, identifiant 1004   [ Ouvrir la fiche ]
   Période d'essai : non applicable (candidat interne).
   À faire par le RH : mettre à jour poste, service, manager, contrat par le fichier d'import. (M-INT-28)
   [ Exporter la fiche d'onboarding (PDF) ]       (pas de bouton « Créer le collaborateur »)
```

Le bouton est **absent** ; en appel direct, le serveur répond : « Ce candidat est déjà collaborateur (1004). Il n'y a rien à créer : mets sa fiche à jour par le fichier d'import. » (M-INT-29). Candidat devenu inactif : « Le collaborateur est inactif : sa fiche doit être mise à jour avant la prise de poste. » (M-INT-30).

## Mobile 390 px, tablette, clavier

- **390 px** : offre en carte pleine largeur ; « Postuler » 48 px pleine largeur ; fenêtre en plein écran, boutons empilés (« Envoyer ma candidature » en haut, « Annuler » dessous) ; texte d'information repliable **« Voir qui verra ma candidature »** (ouvert par défaut tant que non lu, jamais retiré) ; « Mes candidatures » en cartes empilées (offre, date, état, [Retirer]) ; compétences en puces qui passent à la ligne ; cartes Kanban : « Déplacer vers » seul (le glisser-déposer reste facultatif). **Tablette 768-1023** : fenêtre plein écran, tableau en cartes.
- **Clavier** : Tab suit l'ordre visuel ; focus visible 2 px indigo ; fenêtre au focus piégé, Échap annule, focus rendu à « Postuler » ; puces de compétences supprimables avec Suppr/Retour arrière (bouton « Retirer la compétence SIRH ») ; compteur de caractères annoncé (`aria-live="polite"`) ; erreurs en `role="alert"` avec lien vers le champ ; chaque champ a son libellé visible ; cibles ≥ 44 px.

## Questions ouvertes (3 au plus)

1. **Visibilité du refus d'éligibilité pour le RH_ADMIN (M-INT-05)** : montrer l'encart explicatif ou **cacher l'offre « Postuler » entière** pour lui ? *Recommandation* : encart court (RG-INT-03 ne dit rien de l'affichage ; l'encart évite le « bouton disparu » incompris).
2. **Conflit de ligne (M-INT-06)** : message **sans nommer la raison** (conforme RG-INT-03 point 4) ; est-ce acceptable pour l'équipe alors que la personne ne sait pas pourquoi ? *Recommandation* : oui, garder le message neutre et renvoyer vers le service RH.
3. **Bulle de Jules (M-INT-26)** : la garder sur le Kanban (nombre seul, sans nom) ou la supprimer pour ne pas signaler la source ? *Recommandation* : la garder, car le nombre n'identifie personne et la pastille « Interne » est déjà sur la carte.

## Points d'attention pour le développeur

Le texte du bouton et les phrases viennent d'une liste unique de messages (jamais écrits en dur dans les écrans). L'état « Reçue / En cours / … » est calculé **côté serveur** et seul cet état est envoyé au collaborateur (jamais la colonne ni le motif). Aucune étape de saisie ne reprend plus que nom, prénom et e-mail de la fiche.
