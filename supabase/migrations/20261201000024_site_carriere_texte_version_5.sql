-- =============================================================================
-- Site carrière : texte d'information VERSION 5 (D-185, 02/12/2026). Fichier IDEMPOTENT.
--  * Les versions du texte d'information sont IMMUABLES (RG-CAR-08) : les versions 1 à 4 ne sont pas modifiées ; aucune candidature existante n'est touchée.
--  * Changement par rapport à la version 4 : seul le paragraphe « Qui les voit » (lecture du texte du CV pour repérer des compétences, texte non conservé).
--  * Le texte est identique, mot pour mot, au gabarit de src/lib/carriere/texte-information.ts (un test le vérifie).
-- =============================================================================
insert into public.carriere_textes_information (version, texte) values (5,
'**Qui est responsable de vos données** : [raison sociale de l''organisation]. Contact pour toute question : [adresse e-mail RH].
**Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire, 2 Mo au plus)**. Merci de **ne pas** y indiquer de photo, d''âge, d''informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l''examen de votre candidature. **Le CV est obligatoire : ce site ne propose pas d''autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à [adresse e-mail RH]. Ce message ne remplace pas une candidature.**
**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. **Aucune décision n''est prise automatiquement** : une personne examine chaque candidature et décide. Pour l''aider à lire les candidatures, l''application **lit le texte de votre CV** pour y repérer des compétences professionnelles (le texte lu n''est pas conservé : seules les compétences repérées le sont), les compare avec celles de l''offre et affiche un **pourcentage de correspondance** ; ce pourcentage n''est qu''une aide, il ne décide de rien, n''écarte aucune candidature et n''entre pas dans un classement. Vous pouvez demander des précisions sur ce calcul à [adresse e-mail RH].
**Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].
**Combien de temps** : si votre candidature n''aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
**Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse e-mail RH] **depuis l''adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. **Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.** Vous pouvez aussi saisir la CNIL (cnil.fr).
**Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l''écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d''autres entreprises.
**Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n''a aucune autre conséquence.
Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n''y est pas prévenu. Par ce site, **le responsable de l''offre peut voir votre nom**.')
on conflict (version) do nothing;
