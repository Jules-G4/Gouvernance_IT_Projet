# Maquette — Avis interne d'une tierce personne (module C, RG-ENT-99)

> **Statut : proposition ux-ui du 28/12/2026, rien n'est codé, à valider par l'équipe** (nouvel écran : vue limitée de la personne sollicitée). Règle : RG-ENT-99 (Validée, D-673). Droits : `docs/rgpd/matrice-droits.md` § 11.15 ; risques R-AVI-01 à 12. Maquette visuelle : `docs/maquettes/module-c-avis-interne-2026-12-28.html`.
> Lu avant conception : `docs/charte-graphique.md`, `docs/maquettes/design-system.md`, `docs/maquettes/messages-tutoiement.md`, maquette `module-c-mes-entretiens-objectifs-pilotage.html` (même gabarit). Titres au gabarit des autres modules, sans pastille d'icône ; mot + icône, jamais la couleur seule ; aucun onglet de plus ; aucun commentaire explicatif sous les cartes.

## 1. Principe
Un seul besoin : « j'aimerais l'avis d'une autre personne avant de conclure ». L'évaluateur demande, la personne sollicitée répond en une zone de texte, l'évaluateur lit. Rien d'autre.

## 2. Parcours par rôle
| Rôle | Parcours |
|---|---|
| **Évaluateur** (MANAGER ou RH évaluateur, vue de gestion, entretien Brouillon ou En cours) | Panneau de l'entretien → carte « Avis d'une autre personne » → « Demander un avis » → choisit la personne (recherche à la frappe) → « Envoyer la demande ». Ensuite : « Avis demandé à X le JJ/MM » et « Annuler la demande » ; à la réponse : « Avis reçu de X le JJ/MM » avec « Lire l'avis » (replié) |
| **Personne sollicitée** (MANAGER ou RH_ADMIN) | Cloche « Avis demandé » → vue limitée → écrit son avis (1 000 caractères) → « Envoyer mon avis » ; peut le modifier tant que l'entretien n'a pas reçu « Vu et pris connaissance » (Q-RGPD-C-09 A) |
| **Personne évaluée** | Ne voit jamais la demande ni l'avis ; une **ligne fixe** dans son entretien : « Ton évaluateur peut demander l'avis d'un manager ou de la RH sur ton bilan. » (Q-RGPD-C-12 A) |

## 3. Écrans
1. **Carte « Avis d'une autre personne »** (panneau de l'entretien, sous les sections, vue évaluateur) : états *vide* (bouton « Demander un avis »), *choix* (champ « À qui ? » en recherche comme « Changer d'évaluateur », boutons « Envoyer la demande » et « Annuler »), *en attente* (badge « Avis demandé à Hugo LEROY le 28/12 » + lien « Annuler la demande »), *reçu* (badge « Avis reçu de … » + bloc replié « Lire l'avis »). La liste ne propose que des MANAGER ou RH_ADMIN actifs, hors personne évaluée et hors soi-même.
2. **Cloche** de la personne sollicitée : « **Avis demandé** — [Nom] te demande ton avis sur un entretien. » + lien « Donner mon avis ». Aucun contenu d'évaluation dans le texte.
3. **Vue limitée** : titre « Avis sur l'entretien de [Nom] », sous-titre campagne et demandeur ; bandeau « Tu ne vois que le bilan et les souhaits ; tu ne peux rien modifier. » ; bilan de la personne évaluée ; souhaits d'évolution **seulement** si la personne sollicitée est dans la ligne hiérarchique ou RH_ADMIN (Q-RGPD-C-11 B ; sinon bandeau « Tu ne vois que le bilan ; … ») ; zone « Ton avis » (1 000 caractères, compteur « 92 / 1 000 ») ; bouton « Envoyer mon avis ». Rien d'autre : ni notes, ni évaluation, ni objectifs, ni potentiel.
4. **Avis reçu** : chez l'évaluateur seulement, dans la carte, replié par défaut ; jamais dans le PDF signé ni les exports.
5. **Ligne d'information** de la personne évaluée (icône cadenas + texte fixe, sans nom ni date).

## 4. Libellés et messages (tutoiement)
- Boutons : « Demander un avis », « Envoyer la demande », « Annuler », « Annuler la demande », « Envoyer mon avis », « Lire l'avis ».
- Succès : « Avis envoyé le 29/12. Marc PAGE peut le lire. » ; « Demande envoyée à Hugo LEROY. »
- Annulation : « Cette demande a été annulée : tu n'as plus rien à faire. »
- Erreurs : « L'avis n'a pas été envoyé : la personne évaluée a déjà fait « Vu et pris connaissance ». Rien n'a été enregistré. » ; « Une demande est déjà en attente pour cet entretien. » ; « Cette personne ne peut pas être sollicitée : choisis un manager ou un membre de la RH en poste. »
- Vide : « Aucune personne ne correspond à « xyz ». »
- Chargement : « Chargement de l'avis… » (annoncé aux lecteurs d'écran).

## 5. Responsive et accessibilité
- 13 pouces : carte pleine largeur, vue limitée en une colonne de 760 px au plus. Tablette et téléphone : une seule colonne, zone de texte pleine largeur, bouton « Envoyer mon avis » pleine largeur.
- Champ de recherche en combobox ARIA (comme `ChangerEvaluateur.tsx`) : flèches, Entrée, Échap ; zones tactiles de 44 px ; contrastes des jetons `--jules-*` ; badges toujours avec mot + icône ; messages d'erreur en `role="alert"`.

## 6. Sélecteurs stables pour les tests
`avis-interne`, `bouton-demander-avis`, `select-avis-personne`, `avis-envoyer-demande`, `avis-interne-attente`, `avis-annuler`, `avis-interne-recu`, `avis-lecture`, `notif-avis`, `avis-bilan`, `avis-souhaits`, `avis-commentaire`, `avis-envoyer`, `info-avis`.

## 7. Fichiers du module C à modifier au développement
`PanneauEntretien.tsx` (carte et ligne d'information), nouveau `AvisInterne.tsx` (carte) et `PageAvis.tsx` (vue limitée, route dédiée sous `/entretiens`), `ChangerEvaluateur.tsx` (réutiliser la recherche `filtrerEvaluateurs`), `actions.ts`, nouveau service `avis-service.ts` + fonction SQL et table avec RLS (migration), cloche (`rappels.ts`), `libelles.ts`, `docs/rgpd/matrice-droits.md`.

## 8. Questions pour l'équipe
- **Q-UX-AVI-01** — Où placer la carte dans le panneau ? A : sous la section 4, avant la signature · B : en tête du panneau. **Recommandation : A** (l'avis porte sur le bilan et les souhaits).
- **Q-UX-AVI-02** — La personne sollicitée voit-elle le nom de la personne évaluée dans la cloche ? A : non, « un entretien » · B : oui. **Recommandation : A** (la cloche peut être vue par d'autres sur un écran partagé) ; le nom apparaît dans la vue limitée.
- **Q-UX-AVI-03** — Faut-il un message facultatif de l'évaluateur à la personne sollicitée (300 caractères) ? A : non · B : oui. **Recommandation : A** (moins de données ; la règle ne le prévoit pas).
