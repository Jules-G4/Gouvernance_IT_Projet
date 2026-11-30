-- =============================================================================
-- Site carrière : le CV devient obligatoire (D-123) : texte d'information VERSION 2.
-- Fichier IDEMPOTENT : peut être rejoué sans erreur et sans rien changer aux données.
--
--  * Les versions du texte d'information sont IMMUABLES (RG-CAR-08, rgpd CAR-18) : la migration 20261128000001 n'est PAS modifiée ;
--    la version 1 (« CV facultatif ») reste telle quelle et n'est plus proposée par l'application.
--  * Cette migration AJOUTE seulement la version 2 ; aucune candidature existante n'est touchée.
--  * Le texte est identique, mot pour mot, au gabarit de src/lib/carriere/texte-information.ts (un test le vérifie).
-- =============================================================================
insert into public.carriere_textes_information (version, texte) values (2,
'**Qui est responsable de vos données** : [raison sociale de l''organisation]. Contact pour toute question : [adresse e-mail RH].
**Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire, 2 Mo au plus)**. Merci de **ne pas** y indiquer de photo, d''âge, d''informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l''examen de votre candidature.
**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Aucune décision n''est prise automatiquement : pas de score, pas de tri automatique.
**Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].
**Combien de temps** : si votre candidature n''aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
**Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse e-mail RH] **depuis l''adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. Vous pouvez aussi saisir la CNIL (cnil.fr).
**Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l''écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d''autres entreprises.
**Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n''a aucune autre conséquence.
Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n''y est pas prévenu. Par ce site, **le responsable de l''offre peut voir votre nom**.')
on conflict (version) do nothing;
