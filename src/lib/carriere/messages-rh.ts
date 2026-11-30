/**
 * Messages des demandes du candidat traitées par le RH_ADMIN (docs/maquettes/site-carriere.md §11.5 et 11.6, M-CAR-65 à M-CAR-77 ; D-124).
 * Écran INTERNE : tutoiement. Liste unique, jamais écrite en dur dans les écrans. Aucun détail technique, aucune valeur de personne dans un message de journal.
 */
import { LIMITES, type MessagesCoordonnees } from "./regles";

export const MSG_RH = {
  // M-CAR-65 : bloc de la fiche
  DEMANDES_TITRE: "Demandes du candidat",
  DEMANDES_CONSIGNE: "À utiliser seulement après une demande écrite reçue depuis l'adresse e-mail de la candidature (référence ou, à défaut, nom, prénom, offre et date).",
  BOUTON_RECTIFIER: "Rectifier les coordonnées",
  BOUTON_SUPPRIMER_CV: "Supprimer le CV à la demande du candidat",
  BOUTON_SUPPRIMER_CARTE: "Supprimer à la demande du candidat",
  // M-CAR-66 : panneau de rectification
  RECT_CONSIGNE: "Corrige ces coordonnées seulement à la demande du candidat, reçue depuis l'adresse e-mail de sa candidature. Les anciennes valeurs ne sont pas conservées.",
  RETOUR_FICHE: "‹ Retour à la fiche",
  LIBELLE_NOM: "Nom",
  LIBELLE_PRENOM: "Prénom",
  LIBELLE_EMAIL: "Adresse e-mail",
  LIBELLE_TELEPHONE: "Téléphone (facultatif)",
  AIDE_EMAIL: "Le candidat devra écrire depuis cette adresse pour ses prochaines demandes.",
  AIDE_TELEPHONE: "Chiffres, espaces, points ou tirets. Le + est accepté au début.",
  ENREGISTRER: "Enregistrer les corrections",
  ANNULER: "Annuler",
  ENREGISTREMENT: "Enregistrement en cours…",
  // M-CAR-67 : erreurs de champ (mêmes règles que M-CAR-11 à 14, au tutoiement)
  NOM_VIDE: "Indique le nom du candidat.",
  PRENOM_VIDE: "Indique le prénom du candidat.",
  EMAIL_VIDE: "Indique l'adresse e-mail du candidat.",
  EMAIL_FORME: "Cette adresse e-mail ne semble pas valide. Elle doit ressembler à prenom.nom@exemple.fr.",
  EMAIL_LONG: "Cette adresse e-mail est trop longue (254 caractères au plus).",
  TELEPHONE: "Ce numéro ne semble pas valide. Utilise des chiffres, des espaces, des points ou des tirets (20 caractères au plus). Le + est accepté au début.",
  FORMULE: "Ce texte ne peut pas commencer par ce signe (= + - @). Retire-le.",
  // Texte ajouté par le développeur (aucun libellé de la maquette pour un caractère de contrôle) : à valider par ux-ui.
  CARACTERE: "Ce champ contient un caractère qui n'est pas accepté. Retire-le.",
  // M-CAR-68
  RIEN_CHANGE: "Tu n'as modifié aucune valeur. Rien n'a été enregistré.",
  // M-CAR-69 (QU-CAR-27, non validée)
  EMAIL_DOUBLON: "Une autre candidature de cette offre utilise déjà cette adresse e-mail. Vérifie l'adresse indiquée par le candidat : une offre ne reçoit qu'une candidature par adresse.",
  // M-CAR-70 : fenêtre de confirmation
  CONFIRMER_ANCIENNES: "Les anciennes valeurs ne seront pas conservées.",
  CONFIRMER_EMAIL: "Le candidat devra écrire depuis sa nouvelle adresse e-mail pour ses prochaines demandes.",
  REVENIR_FORMULAIRE: "Revenir au formulaire",
  VIDE: "(vide)",
  // M-CAR-72 : refus et problèmes de la rectification
  RECT_DISPARUE: "Cette candidature n'existe plus (suppression ou purge). Rien n'a été modifié.",
  RECT_REFUSEE: "Tu n'as pas accès à cette action. Seul le service RH peut corriger les coordonnées d'un candidat.",
  RECT_PROBLEME: "Un problème est survenu : les corrections n'ont pas été enregistrées. Ce que tu as saisi est conservé. Réessaie ; si le problème continue, préviens l'équipe technique.",
  RECT_INTEGRE: "Cette candidature est au statut « Intégré » : la correction ne modifie pas la fiche du collaborateur déjà créée. Corrige-la aussi dans le dossier du salarié.",
  REESSAYER: "Réessayer",
  FERMER: "Fermer",
  // M-CAR-73 : suppression du CV impossible (candidat Intégré)
  CV_INTEGRE: "Impossible : cette candidature est au statut « Intégré ». Ses données ont été reprises dans le dossier du salarié. Pour une demande de suppression, suis la procédure du dossier du salarié.",
  // M-CAR-74 : fenêtre de confirmation de la suppression du CV
  CV_CONSIGNE: "À faire seulement si le candidat l'a demandé par écrit, depuis l'adresse e-mail de sa candidature.",
  CV_CE_QUI_VA: "Ce qui va se passer :",
  CV_PUCE_1: "le fichier du CV est supprimé définitivement : personne ne pourra le rouvrir ni le récupérer ;",
  CV_PUCE_2: "la candidature reste dans le Kanban, avec le nom, l'e-mail, le téléphone et le message ;",
  CV_PUCE_3: "sans CV, tu peux continuer à la traiter ; le service RH peut aussi ne pas poursuivre son examen : dis-le au candidat dans ta réponse ;",
  CV_PUCE_4: "une ligne est ajoutée à l'historique (date et auteur, rien d'autre).",
  CV_CONFIRMER: "Supprimer le CV",
  CV_EN_COURS: "Suppression en cours…",
  // M-CAR-75 : état « Aucun CV »
  AUCUN_CV: "Aucun CV",
  CV_PAS_BLOQUEE: "La candidature n'est pas bloquée : tu peux la déplacer, la refuser et planifier un entretien comme d'habitude.",
  AJOUTER_CV: "Ajouter un CV (PDF)",
  // M-CAR-77 : refus et problèmes de la suppression du CV
  CV_DEJA: "Le CV de cette candidature a déjà été supprimé. Rien n'a été modifié.",
  CV_DISPARUE: "Cette candidature n'existe plus (suppression ou purge). Rien n'a été modifié.",
  CV_REFUSE: "Tu n'as pas accès à cette action. Seul le service RH peut traiter les demandes d'un candidat.",
  CV_PROBLEME: "Le CV n'a pas pu être supprimé. La fiche n'a pas changé. Réessaie ; si le problème continue, préviens l'équipe technique.",
} as const;

export const titreRectification = (prenom: string, nom: string) => `Rectifier les coordonnées de ${prenom} ${nom}`;
/** M-CAR-68 : « 2 champs sont à corriger. » / « 1 champ est à corriger. » */
export const resumeRectification = (n: number) => `Les corrections n'ont pas été enregistrées : ${n === 1 ? "1 champ est à corriger." : `${n} champs sont à corriger.`}`;
export const titreConfirmation = (prenom: string, nom: string) => `Corriger les coordonnées de ${prenom} ${nom} ?`;
export const titreSuppressionCv = (prenom: string, nom: string) => `Supprimer le CV de ${prenom} ${nom} ?`;
/** M-CAR-71 : bannière de succès ; les champs sont les NOMS des champs modifiés (jamais une valeur) */
export const succesRectification = (prenom: string, nom: string, champs: readonly string[]) => `Les coordonnées de ${prenom} ${nom} ont été corrigées (${champs.join(", ")}).`;
export const succesSuppressionCv = (prenom: string, nom: string) => `Le CV de ${prenom} ${nom} a été supprimé définitivement. La candidature reste dans le Kanban.`;
export const cvEfface = (date: string) => `CV effacé à la demande du candidat, ${date}.`;
/** M-CAR-71 et M-CAR-76 : lignes de l'historique de la carte (nominatives, supprimées avec la carte ; jamais une valeur ni un motif) */
export const historiqueCoordonnees = (champs: string | null) => `Coordonnées corrigées${champs ? ` (champs : ${champs})` : ""}`;
export const HISTORIQUE_CV_EFFACE = "CV effacé à la demande du candidat";

/** Jeu de messages du RH pour les mêmes règles que le formulaire public (M-CAR-67). */
export const MESSAGES_RH: MessagesCoordonnees = {
  nomVide: MSG_RH.NOM_VIDE, prenomVide: MSG_RH.PRENOM_VIDE, emailVide: MSG_RH.EMAIL_VIDE, emailForme: MSG_RH.EMAIL_FORME, emailLong: MSG_RH.EMAIL_LONG,
  telephone: MSG_RH.TELEPHONE, formule: MSG_RH.FORMULE, caractere: MSG_RH.CARACTERE,
  nomLong: (n) => `Ce nom fait ${n} caractères : ${n - LIMITES.nom} de trop. Raccourcis-le (${LIMITES.nom} au plus).`,
  prenomLong: (n) => `Ce prénom fait ${n} caractères : ${n - LIMITES.prenom} de trop. Raccourcis-le (${LIMITES.prenom} au plus).`,
};
