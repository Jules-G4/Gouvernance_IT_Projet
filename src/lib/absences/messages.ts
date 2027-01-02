/**
 * Catalogue des messages des absences (docs/maquettes/absences.md §17, codes M-ABS-xx), tutoiement (D-042).
 * Chaque message dit ce qui s'est passé et quoi faire. Dates JJ/MM/AAAA, durées « 3 jours ouvrés », soldes « 13,4 j ».
 * Fichier sans dépendance : utilisable côté serveur et côté navigateur.
 */

export const nombreJours = (n: number): string => n.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const soldeTexte = (n: number): string => `${n < 0 ? "−" : ""}${nombreJours(Math.abs(n))} j`;
const jj = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
export const dateFr = jj;

export const LIBELLES_TYPES = {
  CP: "Congés payés",
  RTT: "RTT",
  Maladie: "Maladie",
  ANR: "Absence non rémunérée",
  Autre: "Autre",
  ACCIDENT_TRAVAIL: "Accident du travail ou de trajet",
  NAISSANCE_ADOPTION: "Congé naissance ou adoption",
  PATERNITE: "Congé paternité",
  EVENEMENT_FAMILIAL: "Congé pour événement familial",
  PROCHE_AIDANT: "Congé de proche aidant",
  DEUIL_ENFANT: "Deuil d'un enfant",
  JOURNEE_ECOLE: "Journée école (alternant)",
  REVISION: "Congé révision (alternant)",
  RESERVE: "Réserve militaire, police ou sapeur-pompier",
  HEURES_SYNDICALES: "Heures syndicales",
  TELETRAVAIL: "Télétravail",
  CONGE_PATHOLOGIQUE: "Congé pathologique avant maternité",
  MECENAT: "Mécénat de compétences",
  ASSOCIATION: "Congé pour association",
  CONGE_EXCEPTIONNEL: "Don du sang ou autre congé exceptionnel",
  INSTANCES_REPRESENTATIVES: "Réunion des instances représentatives",
  CONGE_N1: "Congé annuel N+1 (anticipé)",
  DELEGATION: "Délégation (crédit d'heures, bon de délégation, fonction syndicale)",
} as const;

export const LIBELLES_STATUTS = {
  brouillon: "Brouillon",
  en_attente: "En attente",
  validee: "Validée",
  refusee: "Refusée",
  annulee: "Annulée",
} as const;

export const MOTIFS_REFUS = [
  "Nécessités de service",
  "Solde insuffisant",
  "Période déjà très demandée dans l'équipe",
  "Autre motif",
] as const;
export type MotifRefus = (typeof MOTIFS_REFUS)[number];

/** Titre du fichier .ics (« Absent(e) », sans le type) ; les vues d'équipe affichent le TYPE depuis D-151 (RG-GTA-164). */
export const VUE_PARTAGEE = "Absent(e)";
/** Libellé d'une absence vue par un manager (D-151) : le type, jamais la pièce jointe ni les champs médicaux. */
export const libelleVuePartagee = (type: keyof typeof LIBELLES_TYPES): string => LIBELLES_TYPES[type];
/** Refus neutre pour toute personne qui ne voit pas la demande (M-ABS-36, QR-23) : ne dit jamais si elle existe. */
export const REFUS_NEUTRE = "Oups, cette page n'est pas pour toi. Tu n'as pas les droits pour l'afficher. Si tu penses que c'est une erreur, contacte le service RH.";

export const CODES_ERREUR = [
  "type_manquant", "date_manquante", "fin_avant_debut", "demi_journee", "hors_bornes", "type_inconnu", "type_interdit",
  "commentaire_long", "hors_contrat", "passe", "aucun_jour_ouvre", "chevauchement", "aucun_valideur",
  "teletravail_anciennete", "teletravail_quota", "regul_motif_manquant", "regul_pas_passe", "regul_trop_ancienne", "regul_type_interdit",
  "solde_insuffisant", "arret_prolongation_manquante", "arret_date_effet_manquante", "arret_date_effet_apres_debut", "arret_sortie_manquante",
] as const;
export type CodeErreurSaisie = (typeof CODES_ERREUR)[number];

export const M = {
  // 17.2 Saisie et envoi
  typeManquant: "Choisis un type d'absence pour continuer.",
  // RG-GTA-176 : télétravail (accord collectif de l'entreprise)
  teletravailAnciennete: (date: string) => `Le télétravail est ouvert après 3 mois d'ancienneté : tu pourras en demander à partir du ${jj(date)}.`,
  teletravailQuota: (deja: number, trimestre: number, annee: number) => `Tu as déjà ${String(deja).replace(".", ",")} jours de télétravail au trimestre ${trimestre} de ${annee}, le maximum est 25. Réduis ta demande ou choisis d'autres dates.`,
  accordTeletravail: (prenom: string) => `C'est noté : ton accord est enregistré. La demande de télétravail de ${prenom} part au service RH pour le second accord.`,
  // RG-GTA-167 : régularisation d'une absence passée par le RH
  regulMotifManquant: "Écris le motif de la régularisation (5 caractères au moins). Il est conservé dans le journal ; n'y écris aucune information médicale.",
  regulPasPasse: "Cette absence n'est pas dans le passé. Pour une absence en cours ou à venir, la personne fait sa demande elle-même.",
  regulTropAncienne: (annees: number) => `Tu ne peux pas régulariser une absence de plus de ${annees} ans. Pour une période plus ancienne, contacte l'équipe.`,
  regulTypeInterdit: "Ce type d'absence ne se régularise pas ici (une Maladie suit son propre circuit, avec l'arrêt). Choisis un autre type.",
  regulSoldeInsuffisant: (type: string, solde: number) => `Le solde ${type} de la personne est insuffisant pour cette régularisation (${String(solde).replace(".", ",")} j). Choisis un autre type ou ajuste la période.`,
  regulFaite: (prenom: string) => `C'est enregistré : l'absence de ${prenom} est validée et son solde est mis à jour.`,
  // RG-GTA-165 : trois champs de l'arrêt maladie
  arretProlongationManquante: "Indique si ton arrêt est une prolongation. Le service RH en a besoin pour traiter ton dossier.",
  arretFichierExtension: "Ce format n'est pas accepté. Choisis un PDF, un JPEG ou un PNG.",
  arretFichierVide: "Ce fichier est vide. Choisis ton arrêt de travail.",
  arretFichierTaille: "Ce fichier est trop lourd (5 Mo maximum). Choisis un fichier plus léger.",
  arretFichierContenu: "Ce fichier ne semble pas être un vrai PDF, JPEG ou PNG. Choisis ton arrêt de travail au bon format.",
  arretDepose: "C'est déposé : seul le service RH lit ton arrêt.",
  arretVerifie: "C'est noté : l'arrêt est vérifié.",
  arretDateEffetManquante: "Indique la date d'effet de ton arrêt. Le service RH en a besoin pour traiter ton dossier.",
  arretDateEffetApresDebut: "La date d'effet ne peut pas être après le premier jour de l'arrêt. Corrige la date ou ajuste la période.",
  arretSortieManquante: "Indique si les sorties sont autorisées pendant ton arrêt. Tu trouves cette information sur ton arrêt de travail.",
  dateManquante: "Choisis ton premier jour et ton dernier jour dans le calendrier.",
  finAvantDebut: "La date de fin doit être après la date de début. Touche d'abord ton premier jour, puis ton dernier jour.",
  demiJournee: "Pour une demande d'un seul jour, choisis une seule demi-journée : le matin ou l'après-midi.",
  horsBornes: "Les dates doivent être comprises entre le 01/01/2026 et le 31/12/2027. Pour une absence qui continue en 2028, arrête ta demande au 31/12/2027.",
  typeInterdit: (contrat: string) => `Ce type d'absence n'est pas prévu pour ton contrat. En tant que ${contrat}, tu peux poser uniquement des absences de type « Autre ».`,
  typeInconnu: "Type d'absence inconnu. Choisis un type dans la liste.",
  horsContrat: (borne: "debut" | "fin", date: string) =>
    `Ta demande dépasse la période de ton contrat (${borne === "fin" ? "fin" : "début"} le ${jj(date)}). Arrête ta demande ${borne === "fin" ? "au plus tard" : "au plus tôt"} à cette date.`,
  passe: "Tu ne peux pas poser ce type d'absence dans le passé. Choisis une date à partir d'aujourd'hui, ou contacte ton service RH.",
  aucunJourOuvre: "Ta demande ne contient aucun jour ouvré (week-end ou jour férié). Choisis d'autres dates. Tu peux aussi l'enregistrer en brouillon.",
  chevauchement: (debut: string, fin: string, statut: string) =>
    `Tu as déjà une absence du ${jj(debut)} au ${jj(fin)} (${statut}) sur cette période. Change tes dates, ou annule d'abord l'autre demande.`,
  commentaireLong: (n: number) => `Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte ${n}).`,
  alerteReserve: (annee: number, total: number) => `Cette demande porte la réserve à ${String(total).replace(".", ",")} jours ouvrés en ${annee}, au-delà de 10 : l'accord de l'employeur est nécessaire.`,
  alerteSolde: (type: string, solde: number, duree: number) =>
    `Attention : ton solde ${type} prévisionnel (${soldeTexte(solde)}) est insuffisant pour cette demande (${nombreJours(duree).replace(",0", "")} j). La validation dépend du solde disponible. Tu peux réduire la période, choisir un autre type, ou l'envoyer quand même.`,
  soldeInsuffisantSaisie: (type: string, solde: number, duree: number) =>
    `Ton solde ${type} prévisionnel (${soldeTexte(solde)}) ne couvre pas cette demande (${nombreJours(duree).replace(",0", "")} j). Réduis la période, ou pose une demande « Congé annuel N+1 (anticipé) » dans « Autre motif » (cherche « anticipé »).`,
  rappelMaladie: "Pense à déposer ton arrêt de travail dans le détail de ta demande sous 48 heures. N'écris aucune information médicale dans le commentaire.",
  dejaEnvoyee: "Ta demande est déjà envoyée : elle ne se modifie plus. Pour changer les dates, annule-la puis pose une nouvelle demande.",
  aucunValideur: "Je ne trouve personne pour traiter ta demande pour le moment. Elle n'a pas été envoyée. Enregistre-la en brouillon et préviens ton service RH.",
  // 17.3 Succès
  envoye: (valideur: string) => `C'est envoyé ${valideur} !`,
  brouillonEnregistre: "Brouillon enregistré. Tu es le seul à le voir ; reprends-le quand tu veux dans « Mes absences ».",
  indisponibilite: (debut: string, fin: string) => `C'est noté ! Ton indisponibilité du ${jj(debut)} au ${jj(fin)} est enregistrée. Ton manager verra « Autre ».`,
  arretDeclare: "Ton arrêt est déclaré. Il est En attente de prise en compte par le service RH.",
  accidentDeclare: "Ton accident est déclaré. Il est En attente de prise en compte par le service RH. Préviens aussi ton manager de vive voix.",
  annuleSolde: (type: string, solde: number) => `C'est annulé. Ton solde ${type} est de ${soldeTexte(solde)}.`,
  annuleAttente: (valideur: string) => `C'est annulé. ${valideur} ne verra plus cette demande.`,
  brouillonSupprime: "Brouillon supprimé.",
  valide: (prenom: string, type?: string, solde?: number) =>
    type && solde !== undefined ? `C'est validé ! Le solde ${type} de ${prenom} passe à ${soldeTexte(solde)}. ${prenom} le verra dans ses rappels.` : `C'est validé ! ${prenom} le verra dans ses rappels.`,
  refuse: (prenom: string, motif: string) => `Demande refusée. ${prenom} verra le motif « ${motif} ». Son solde ne change pas.`,
  priseEnCompte: (prenom: string, debut: string, fin: string) => `C'est pris en compte. ${prenom} le verra dans ses demandes ; son manager verra « Maladie » du ${jj(debut).slice(0, 5)} au ${jj(fin).slice(0, 5)}.`,
  toutTraite: "Tout est traité ! Plus aucune demande ne t'attend.",
  // 17.4 Décisions refusées par le serveur
  dejaTraitee: (qui: string, quand: string) => `Cette demande a déjà été traitée par ${qui} le ${quand}. Rien n'a été modifié de ton côté.`,
  soldeInsuffisantValidation: (solde: number, duree: number) =>
    `Solde insuffisant (${soldeTexte(solde)} pour ${nombreJours(duree).replace(",0", "")} j) : la demande n'est pas validée. Tu peux la refuser avec le motif « Solde insuffisant ».`,
  chevauchementValidation: (prenom: string) => `${prenom} a déjà une absence validée sur une partie de ces dates. Cette demande ne peut pas être validée ; tu peux la refuser avec le motif de ton choix.`,
  plusValideur: "Tu n'es plus le valideur de cette demande : elle a été transmise à la personne qui la traite désormais. Rien n'a été modifié.",
  propreDemande: "Tu ne peux pas traiter ta propre demande. Elle est entre les mains de ton valideur.",
  statutDefinitif: (statut: "refusée" | "annulée") => `Cette action n'est pas possible pour une demande ${statut}. Le collaborateur peut poser une nouvelle demande.`,
  maladieNonRefusable: "Un arrêt maladie ne peut pas être refusé. Tu peux seulement le prendre en compte.",
  delegationTerminee: (nom: string) => `Ta délégation pour ${nom} est terminée (ou révoquée) : tu ne peux plus traiter cette demande. Rien n'a été modifié.`,
  // 17.5 Refus
  motifManquant: "Choisis un motif de refus.",
  commentaireManquant: (prenom: string) => `Précise le motif dans le commentaire : ${prenom} le lira.`,
  commentaireRefusLong: "Ton commentaire dépasse 255 caractères. Raccourcis-le.",
  // 17.6 Annulation
  dejaCommencee: "Ton absence a déjà commencé. Contacte ton service RH pour l'annuler.",
  // 17.7 Délégation
  delegataireManquant: "Choisis la personne qui te remplace.",
  datesDelegationManquantes: "Indique la date de début et la date de fin : une délégation a toujours une fin.",
  finDelegationAvantDebut: "La date de fin doit être après la date de début.",
  finDelegationTrop: "La délégation doit se terminer au plus tard le 31/12/2027.",
  delegataireInvalide: "Tu ne peux déléguer qu'à une autre personne RH_ADMIN active. Choisis quelqu'un dans la liste.",
  delegationExistante: (nom: string, fin: string) => `Tu as déjà une délégation à ${nom} jusqu'au ${jj(fin)}. Révoque-la d'abord pour en créer une autre.`,
  delegationCreee: (nom: string, debut: string, fin: string) => `C'est fait ! ${nom} peut traiter tes demandes d'absence du ${jj(debut)} au ${jj(fin)}.`,
  delegationRevoquee: "Délégation révoquée. Tu es de nouveau seul(e) à traiter ces demandes.",
  // 17.8 Annulation par le RH
  motifAnnulationCourt: (prenom: string) => `Indique le motif de l'annulation (5 caractères au moins) : ${prenom} le lira.`,
  motifAnnulationLong: "Le motif dépasse 255 caractères. Raccourcis-le.",
  annulationPropre: "Tu ne peux pas annuler ta propre absence depuis cet écran. Si elle n'a pas commencé, annule-la depuis « Mes absences ».",
  annuleeParRh: (prenom: string, type: string, solde?: number) =>
    solde !== undefined ? `Absence annulée. Le solde ${type} de ${prenom} est de ${soldeTexte(solde)}.` : "Absence annulée.",
  // 17.9 Erreurs générales
  erreurEnvoi: "Oups, ça n'a pas marché : ta demande n'a pas été envoyée. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé.",
  erreurListe: "La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue.",
  sessionExpiree: "Tu as été déconnecté après 30 minutes sans action. Reconnecte-toi : ta demande n'a pas été envoyée.",
} as const;
