# Modification de la fiche collaborateur (D-164)

Skill : rh-metier. Statut : **Validée** par Elsa PAYAN le 01/12/2026 (proposition Q-FICHE-01 acceptée). Les points marqués « choix de Claude » sont à confirmer.

### RG-FIC-01 — Le RH modifie les fiches
Un RH_ADMIN **en vue RH** modifie, sur toute fiche : nom, prénom, e-mail, date de naissance, date d'embauche, fin de contrat, type de contrat, service, poste, catégorie, taux de temps de travail, niveau de formation, compétences, manager. **Jamais** : salaire, soldes de congés, profil d'accès, identifiant (choix de Claude : les soldes sont tenus par le circuit des absences, le profil d'accès change les droits).

### RG-FIC-02 — Chacun corrige sa fiche
Toute personne (collaborateur, manager, RH hors vue RH) modifie, sur **sa propre** fiche : e-mail, niveau de formation, compétences.

### RG-FIC-03 — Le manager ne modifie rien chez les autres
Un manager (ou un RH_ADMIN hors vue RH) ne modifie aucune fiche d'une autre personne : refus neutre, tracé sans valeur (« fiche_modification_refusee »).

### RG-FIC-04 — Contrôle des valeurs
Nom, prénom, poste : 1 à 255 caractères, sans formule (=, +, -, @). E-mail : forme valide, minuscules. Date de naissance : passée. Fin de contrat : facultative, après l'embauche. Type de contrat, service, catégorie : listes fermées. Taux : de 1 % à 100 %. Formation : 255 caractères au plus, libellé professionnel. Compétences : 20 au plus, 50 caractères chacune, libellés professionnels (même filtre que RG-FIL-16). Un champ hors droits est refusé **en bloc** (jamais ignoré).

### RG-FIC-05 — E-mail unique
Une adresse déjà utilisée par une autre fiche est refusée. **L'e-mail de la fiche ne change pas l'identifiant de connexion** (compte d'authentification séparé).

### RG-FIC-06 — Manager
Le manager choisi existe, est actif, est différent de la personne et ne crée **aucune boucle** dans la ligne hiérarchique (on ne peut pas avoir pour manager l'un de ses propres subordonnés).

### RG-FIC-07 — Trace
Chaque modification réussie est tracée dans le journal d'accès (auteur, « fiche_modifiee », identifiant de la fiche et **nombre** de champs). **Aucune valeur** n'est écrite dans le journal. Modification et trace sont faites en une seule opération en base (tout ou rien).

### RG-FIC-08 — Droits relus côté serveur
Le navigateur n'envoie que l'identifiant et les valeurs saisies. Profil, vue, périmètre et champs autorisés sont relus par le serveur ; la base refuse aussi (fonction SQL). Seuls les champs **modifiés** sont envoyés.

**Critères d'acceptation**
- **Étant donné** 1091 (RH_ADMIN) en vue RH, **quand** il change le poste de 1004, **alors** la fiche affiche le nouveau poste et le journal contient « 1004:1 » sans valeur.
- **Étant donné** 1002 (manager), **quand** il appelle la modification de la fiche de 1004, **alors** refus neutre et aucune donnée changée.
- **Étant donné** 1004, **quand** il change son niveau de formation, **alors** c'est enregistré ; **quand** il tente de changer son poste, **alors** refus.
- **Étant donné** 1002, **quand** le RH lui donne pour manager 1004 (son subordonné), **alors** refus « boucle ».

---

### Amendement du 01/12/2026 (D-171)
- **RG-FIC-01 et 02 modifiées** : l'**e-mail n'est modifiable par personne** (RH compris) ; il identifie la personne.
- **Coordonnées ajoutées** : adresse (255 caractères au plus), code postal (5 chiffres), ville (100), téléphone (6 à 20 caractères : chiffres, espaces, + . - ( )). Facultatifs, effaçables. **Visibles de la personne et du RH seulement**, jamais du manager ; modifiables par la personne (sa fiche) et par le RH (vue RH). Données fictives uniquement.
- RG-FIC-05 (e-mail unique) devient sans objet.
