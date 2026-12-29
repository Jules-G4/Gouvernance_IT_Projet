/**
 * Messages du site carrière public (docs/maquettes/site-carriere.md §11, M-CAR-xx). Liste unique : jamais écrits en dur dans les écrans.
 * Vouvoiement côté candidat. Aucun détail technique, aucune cause exacte d'un refus.
 */
export const MSG_CAR = {
  // Pages (M-CAR-01 à 09)
  TITRE_LISTE: "Nos offres d'emploi",
  AUCUNE_OFFRE: "Aucune offre ouverte pour le moment.",
  AUCUNE_OFFRE_2: "Revenez nous voir un peu plus tard.",
  AUCUN_RESULTAT: "Aucune offre ne correspond à votre recherche.",
  EFFACER_FILTRES: "Effacer la recherche et les filtres",
  ERREUR_CHARGEMENT: "Cette page ne s'affiche pas pour le moment. Rechargez la page. Si le problème continue, réessayez un peu plus tard.",
  RECHARGER: "Recharger la page",
  // Formulaire (M-CAR-10 à 30)
  OBLIGATOIRES: "Les champs marqués d'une étoile (*) sont obligatoires.",
  NOM_VIDE: "Indiquez votre nom.",
  PRENOM_VIDE: "Indiquez votre prénom.",
  EMAIL_VIDE: "Indiquez votre adresse e-mail.",
  EMAIL_FORME: "Cette adresse e-mail ne semble pas valide. Elle doit ressembler à prenom.nom@exemple.fr.",
  EMAIL_LONG: "Cette adresse e-mail est trop longue (254 caractères au plus).",
  TELEPHONE: "Ce numéro ne semble pas valide. Utilisez des chiffres, des espaces, des points ou des tirets (20 caractères au plus).",
  FORMULE: "Ce texte ne peut pas commencer par ce signe. Retirez-le.",
  // Texte ajouté par le développeur (aucun libellé de la maquette pour un caractère de contrôle) : à valider par ux-ui.
  CARACTERE: "Ce champ contient un caractère qui n'est pas accepté. Retirez-le.",
  CV_TYPE: "Seuls les fichiers PDF sont acceptés (2 Mo au plus).",
  CV_ILLISIBLE: "Ce fichier ne peut pas être lu. Choisissez un autre PDF, sans mot de passe.",
  CV_ACTIF: "Ce PDF contient un script ou un fichier joint que nous ne pouvons pas accepter. Réexportez votre CV depuis votre traitement de texte (Fichier, puis Exporter en PDF) et réessayez.",
  // M-CAR-15 (a) : aucun fichier à l'envoi (D-123) ; (b) = M-CAR-23 : le champ fichier est revenu vide, le CV est à rechoisir.
  // D-662 (RG-REC-IA-13, AI Act) : information du candidat au moment du dépôt
  ANALYSE_AUTO: "Votre CV fait l'objet d'une analyse automatisée pour aider le recruteur à le lire. La décision est prise par une personne.",
  CV_MANQUANT: "Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature.",
  CV_RETIRE: "Votre CV n'a pas été conservé. Choisissez-le à nouveau : il est obligatoire pour envoyer votre candidature.",
  MESSAGE_SENSIBLE: "Ce texte ne semble pas lié au poste. Reformulez votre message ou laissez ce champ vide.",
  CASE: "Pour envoyer votre candidature, cochez la case ci-dessus.",
  CASE_LIBELLE: "J'ai lu et j'accepte les conditions générales de candidature.", // D-160 : conditions regroupées, une seule case à cocher
  CONDITIONS_RESUME: "Conditions générales de candidature", // D-166 : intitulé seul (retour d'Elsa PAYAN)
  SOUS_BOUTON: "Vous ne créez pas de compte. Aucun e-mail de confirmation n'est envoyé : un accusé s'affiche à l'écran après l'envoi.",
  // Accusé (M-CAR-31 à 34)
  RECU_TITRE: "Candidature reçue",
  DOUBLON_NEUTRE: "Si une candidature existe déjà pour cette offre avec cette adresse, elle est conservée et aucune nouvelle candidature n'a été créée.",
  AUCUN_EMAIL: "Aucun e-mail de confirmation n'est envoyé. Conservez cette page ou notez la référence.",
  PAS_DE_SUIVI: "Il n'y a pas de suivi en ligne de votre candidature.",
  UNE_FOIS: "Cette page ne s'affiche qu'une seule fois, juste après l'envoi. Si vous avez envoyé votre candidature, elle est bien enregistrée.",
  // Refus (M-CAR-40 à 44)
  OFFRE_FERMEE_ENVOI: "Cette offre n'est plus disponible. Votre candidature n'a pas été enregistrée.",
  TROP_DE_DEMANDES: "Trop de demandes. Réessayez dans quelques minutes.",
  PROBLEME: "Un problème est survenu, votre candidature n'a pas été enregistrée. Réessayez.",
  OFFRE_INTROUVABLE: "Cette offre n'est plus disponible.",
  PAGE_INCONNUE: "Cette page n'existe pas.",
  // Dépôt non ouvert, pour TOUS les motifs (M-CAR-81, 82 ; D-124) : jamais un mot sur la cause ni sur la configuration.
  INDISPONIBLE: "Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard.",
  INDISPONIBLE_ENVOI: "Le dépôt de candidature n'est pas ouvert pour le moment. Votre candidature n'a pas été enregistrée. Revenez nous voir un peu plus tard.",
  VOIR_OFFRES: "Voir les offres ouvertes",
  // Contact RH pour un candidat qui ne peut pas déposer de CV (M-CAR-80, D-124) : l'adresse est celle de la configuration, jamais une adresse écrite ici.
  CONTACT_CV_AVANT: "Vous ne pouvez pas déposer de CV ? Ce site n'accepte pas de candidature sans CV. Pour toute question, écrivez à ",
  CONTACT_CV_APRES: ".",
  // Pied de page, bandeau (M-CAR-50, 51)
  MENTIONS: "Mentions légales et confidentialité",
  PIED_DEMO: "Projet M2 SIRH 2026-2027 · données fictives",
  BANDEAU_DEMO: "Démonstration : offres et candidatures fictives. N'envoyez aucune donnée réelle.",
} as const;
