/**
 * Textes et mises en forme des écrans d'absences (maquette docs/maquettes/absences.md §3 à §13, §17). Tutoiement (D-042).
 * Sans dépendance : utilisable côté serveur et côté navigateur. Rien ici ne décide d'un droit.
 */
import { deOuD, tantQueOuQu } from "../elision";
import { jourSemaineIso, type DateIso } from "./calendrier";
import { LIBELLES_TYPES, dateFr, nombreJours, soldeTexte } from "./messages";
import type { StatutDemande, TypeAbsence } from "./regles";

const JOURS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const JOURS_LONGS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « lun. 21/12 » */
export const jourCourt = (d: DateIso) => `${JOURS[jourSemaineIso(d) - 1]} ${d.slice(8, 10)}/${d.slice(5, 7)}`;
/** « lun. 21/12/2026 » */
export const jourComplet = (d: DateIso) => `${JOURS[jourSemaineIso(d) - 1]} ${dateFr(d)}`;
/** « lundi 21 décembre 2026 » */
export const jourEnToutesLettres = (d: DateIso) => `${JOURS_LONGS[jourSemaineIso(d) - 1]} ${Number(d.slice(8, 10))} ${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
export const nomMois = (annee: number, mois: number) => `${MOIS[mois - 1][0].toUpperCase()}${MOIS[mois - 1].slice(1)} ${annee}`;
export const nomJourComplet = (d: DateIso) => {
  const j = JOURS_LONGS[jourSemaineIso(d) - 1];
  return `${j[0].toUpperCase()}${j.slice(1)} ${Number(d.slice(8, 10))} ${MOIS[Number(d.slice(5, 7)) - 1]}`;
};
export const ENTETES_JOURS = ["L", "M", "M", "J", "V", "S", "D"];

/** « du lun. 21/12/2026 (journée entière) au mer. 23/12/2026 (journée entière) » ou « le mar. 22/12/2026 (matin seulement) ». */
export function periodeTexte(p: { debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }, detaillee = false): string {
  if (p.debut === p.fin) {
    const moment = p.debutApresMidi ? " (après-midi seulement)" : p.finAMidi ? " (matin seulement)" : detaillee ? " (journée entière)" : "";
    return `le ${jourComplet(p.debut)}${moment}`;
  }
  const d = `${jourComplet(p.debut)}${p.debutApresMidi ? " (à partir de l'après-midi)" : detaillee ? " (journée entière)" : ""}`;
  const f = `${jourComplet(p.fin)}${p.finAMidi ? " (jusqu'à midi)" : detaillee ? " (journée entière)" : ""}`;
  return `du ${d} au ${f}`;
}

/**
 * D-146 (carte « Demandes à valider », retour d'Elsa PAYAN : « pas très lisible ») : période en deux morceaux courts.
 * principal : « 09/12 → 15/12/2026 » ou « mar. 22/12/2026 » ; precision : « mer. → mar. », complété d'une demi-journée seulement s'il y en a une.
 */
export function periodeLisible(p: { debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }): { principal: string; precision: string } {
  const jj = (d: DateIso) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  const jour = (d: DateIso) => jourComplet(d).split(" ")[0];
  if (p.debut === p.fin) {
    return { principal: jourComplet(p.debut), precision: p.debutApresMidi ? "Après-midi seulement" : p.finAMidi ? "Matin seulement" : "Journée entière" };
  }
  const demi = [p.debutApresMidi ? "début l'après-midi" : "", p.finAMidi ? "fin à midi" : ""].filter(Boolean).join(", ");
  return { principal: `${jj(p.debut)} → ${jj(p.fin)}/${p.fin.slice(0, 4)}`, precision: `${jour(p.debut)} → ${jour(p.fin)}${demi ? ` · ${demi}` : ""}` };
}

const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/** RG-GTA-232 : période narrative d'une ligne de file : « 5 → 9 janvier », « 29 décembre → 2 janvier », « 5 janvier (après-midi) ». */
export function periodeNarrative(p: { debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }): string {
  const j = (d: DateIso) => String(Number(d.slice(8, 10)));
  const m = (d: DateIso) => MOIS_LONGS[Number(d.slice(5, 7)) - 1];
  if (p.debut === p.fin) return `${j(p.debut)} ${m(p.debut)}${p.debutApresMidi ? " (après-midi)" : p.finAMidi ? " (matin)" : ""}`;
  const demi = p.debutApresMidi || p.finAMidi ? ` (${[p.debutApresMidi ? "début l'après-midi" : "", p.finAMidi ? "fin à midi" : ""].filter(Boolean).join(", ")})` : "";
  return p.debut.slice(0, 7) === p.fin.slice(0, 7) ? `${j(p.debut)} → ${j(p.fin)} ${m(p.fin)}${demi}` : `${j(p.debut)} ${m(p.debut)} → ${j(p.fin)} ${m(p.fin)}${demi}`;
}

/** Forme courte pour un tableau : « 21/12 → 23/12/2026 », « ven. 18/12/2026 ». */
export function periodeCourte(p: { debut: DateIso; fin: DateIso; debutApresMidi: boolean; finAMidi: boolean }): string {
  const m = p.debutApresMidi && p.debut === p.fin ? " (après-midi)" : p.finAMidi && p.debut === p.fin ? " (matin)" : "";
  if (p.debut === p.fin) return `${jourComplet(p.debut)}${m}`;
  const memeAnnee = p.debut.slice(0, 4) === p.fin.slice(0, 4);
  return `${memeAnnee ? p.debut.slice(8, 10) + "/" + p.debut.slice(5, 7) : dateFr(p.debut)} → ${dateFr(p.fin)}${p.debutApresMidi ? " (début l'après-midi)" : ""}${p.finAMidi ? " (fin à midi)" : ""}`;
}

export const dureeCourte = (n: number) => `${nombreJours(n).replace(/,0$/, "")} j`;
export { LIBELLES_TYPES, soldeTexte, nombreJours, dateFr };
export const libelleType = (t: TypeAbsence) => LIBELLES_TYPES[t];

export const NOM_STATUT: Record<StatutDemande, string> = {
  brouillon: "Brouillon", en_attente: "En attente", validee: "Validée", refusee: "Refusée", annulee: "Annulée",
};

/** Date et heure de Paris : « 15/12/2026 à 10:41 ». */
export function dateHeure(iso: string): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}/${p.year} à ${p.hour}:${p.minute}`;
}
export const dateSeule = (iso: string) => dateHeure(iso).slice(0, 10);

/** « tant que Paul » / « tant qu'Adrien » (élision devant voyelle ou h muet). */
function tantQue(v: string | null): string {
  const n = v ?? "le service RH";
  return tantQueOuQu(n);
}

const ECRAN_ACCUEIL_SANS_SOLDE = "Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible.";

export const ECRAN = {
  titreMesAbsences: "Mes absences",
  titreOngletMesAbsences: "Mes absences",
  titreOngletPose: "Faire une demande d'absence",
  titreOngletDemande: "Demande d'absence",
  titreOngletAValider: "Demandes à valider",
  titreOngletDecisions: "Mes décisions",
  titreOngletHistorique: "Historique des absences",
  ongletHistorique: "Historique",
  titreOngletAgenda: "Agenda",
  titreOngletDelegation: "Délégations",
  poser: "Faire une demande d'absence",
  absences: "Absences et congés",
  etiquetteOnglets: "Absences et congés",
  mesAbsences: "Mes absences",
  aValider: (n: number) => `À faire (${n})`,
  mesDecisions: "Mes décisions",
  demandes: "Demandes",
  demandesTitre: "Demandes d'absence",
  titreOngletDemandes: "Demandes d'absence",
  demandesRh: "Toutes les demandes des 12 derniers mois et à venir.",
  demandesManager: "Les absences validées de ton équipe, sur les 12 derniers mois et à venir.",
  nonApplicable: (contrat: string) => `Non applicable (${contrat === "Stage" ? "stagiaire" : "freelance"})`,
  soldeNegatif: "solde négatif",
  aVenir: "À venir et en cours",
  sommaire: "Aller à une section",
  lienSolde: "Solde",
  lienAVenir: "À venir",
  lienBrouillons: "Brouillons",
  lienHistorique: "Historique",
  brouillons: "Brouillons (visibles par toi seul)",
  aucunBrouillon: "Aucun brouillon.",
  masquerSection: "Masquer",
  afficherSection: "Afficher",
  videTitre: "Rien de prévu pour l'instant",
  videTexte: "Quand tu poseras un congé, tu suivras ici son avancement.",
  voirDetail: "Voir le détail",
  annulerDemande: "Annuler ma demande",
  reprendre: "Reprendre",
  supprimerBrouillon: "Supprimer le brouillon",
  chezPrefixe: "chez",
  chezRh: "chez le service RH",
  parToiLe: (qui: string, le: string) => `par ${qui} le ${le}`,
  motifPrefixe: "Motif :",
  apresValidation: (type: string, v: number) => `Après validation : ${type} ${soldeTexte(v)}`,
  commencee: "Ton absence a déjà commencé. Pour l'annuler, contacte ton service RH.",
  prisEnCompte: "Prise en compte par le service RH",
  indisponibiliteDeclaree: "Indisponibilité déclarée",
  annuleeParToi: "par toi",
  annuleeParRh: "par le service RH",
  annuleeAuto: "automatiquement",
  voirQuiAbsent: "Voir qui est absent ces jours-là",
  erreurChargement: "Tes absences n'ont pas pu être chargées. Vérifie ta connexion, puis réessaie. Rien n'a été modifié.",
  // Fenêtres de confirmation (§5.4)
  annulerAttenteTitre: (p: string) => `Annuler ta demande ${p} ?`,
  annulerAttenteTexte: (valideur: string) => `${valideur} ne la verra plus. Ton solde ne change pas.`,
  annulerValideeTitre: (p: string) => `Annuler ton congé ${p} ?`,
  annulerValideeTexte: (type: string, de: string, a: string) =>
    type ? `Ton solde ${type} repassera de ${de} à ${a}. Ton valideur verra que tu l'as annulé. Cette action est définitive : pour repartir, il faudra poser une nouvelle demande.`
      : "Ton valideur verra que tu l'as annulé. Cette action est définitive : pour repartir, il faudra poser une nouvelle demande.",
  garderDemande: "Garder ma demande",
  garderConge: "Garder mon congé",
  confirmerAnnulerDemande: "Annuler la demande",
  confirmerAnnulerConge: "Annuler le congé",
  supprimerTitre: "Supprimer ce brouillon ?",
  supprimerTexte: "Il n'a jamais été envoyé ; il disparaîtra sans laisser de trace.",
  garder: "Garder",
  supprimer: "Supprimer",
  // Détail
  detailSuivi: "Suivi",
  detailDuree: (n: number) => `${nombreJours(n).replace(",0", "")} ${n >= 2 ? "jours ouvrés décomptés" : "jour ouvré décompté"}`,
  detailSolde: (type: string, avant: number, apres: number) => `Solde ${type} : ${soldeTexte(avant)} → ${soldeTexte(apres)}`,
  detailCommentaire: "Commentaire",
  aucunCommentaire: "—",
  refuseeAide: "Tu peux poser une nouvelle demande.",
  possibleJusquau: (d: string) => `Possible jusqu'au ${dateFr(d)}.`,
  recredite: (de: string, a: string) => `Ton solde a été recrédité : ${de} → ${a}.`,
  // Formulaire
  titrePose: "Faire une demande d'absence",
  fermer: "Fermer sans enregistrer",
  typeEtiquette: "Type",
  autresMotifs: "Autres motifs",
  ongletCourants: "Courants",
  ongletParticuliers: "Situations particulières",
  ongletsTypes: "Catégorie de motif",
  // RG-GTA-181 (retour Marie-Lou 14/12) : recherche du motif et justificatif d'arrêt dès la saisie
  soldeAuTitre: "Mon solde à une date",
  soldeAuDate: "Solde au",
  ouvrirSelecteurDate: "Ouvrir le calendrier",
  /** RG-GTA-248 : r et f sont des nombres SANS unité (« 1,0 », « 8,0 »), l'unité « j » n'est écrite qu'ici. */
  reserveCp: (r: string, f: string) => `CP : ${r} j réservé${Number(r.replace(",", ".")) > 1 ? "s" : ""} sur ${f} j.`,
  reserveRtt: (r: string, f: string) => `RTT : ${r} j réservé${Number(r.replace(",", ".")) > 1 ? "s" : ""} sur ${f} j.`,
  debitesValidation: "Débités à la validation.",
  dateHorsLimites: "Date invalide : choisis une date entre le 01/01/2026 et le 31/12/2027.",
  soldeInclureDemandes: "Tenir compte de mes demandes en attente",
  soldeDateInvalide: "Choisis une date à partir d'aujourd'hui.",
  soldesTitre: "Mes soldes",
  masquerDetail: "Masquer le détail",
  comprendreSolde: "Comprendre son solde",
  masquerComprendreSolde: "Masquer l'explication du solde",
  jours: "jours",
  soldeN1: "Solde N+1",
  soldeN1Note: "pris par anticipation",
  motifAutre: "Autre motif",
  motifAutreVide: "Aucun motif ne correspond.",
  panneauEnvoyee: "C'est envoyé. Tu retrouves ta demande dans « À venir ».",
  /** RG-GTA-241 : après l'envoi d'un CP/RTT, jours réservés et disponible restant. */
  envoyeeReserve: (n: string, pluriel: boolean, type: string, dispo: string) => `C'est envoyé. ${n} ${pluriel ? "jours réservés, débités" : "jour réservé, débité"} à la validation. Il te reste ${dispo} j de ${type} disponibles.`,
  panneauDu: "Du",
  panneauAu: "Au",
  panneauTempsTravail: "Temps de travail (pas une absence)",
  recapJours: (n: string, pluriel: boolean) => `${n} ${pluriel ? "jours" : "jour"}`,
  recapApres: (apres: string, type: string) => `solde ${type} après la demande : ${apres} j`,
  panneauSoldeInsuffisant: "Solde insuffisant",
  panneauAutreMotif: "Autre motif",
  panneauAutreMotifAide: "Arrêt maladie, famille, demi-journée…", // RG-GTA-199 : sous-titre de la carte « Autre motif »
  panneauTitre: "Demande d'absence", // RG-GTA-199
  mouvementsTitre: "Acquis, jours pris, jours réservés et solde", // RG-GTA-201 : « Voir le détail » du solde
  mouvementsLigne: (acquis: string, pris: string, reserve: string, solde: string) => `acquis ${acquis} · pris ${pris} · réservé ${reserve} · solde ${solde}`,
  soldeInchange: "Aucune demande en attente avant cette date : le solde reste celui du fichier (aucune acquisition de droits n'est projetée).",
  soldeAuTexte: (d: string) => `Soldes calculés au ${d}, demandes en attente déduites.`,
  soldeRevenir: "Revenir à aujourd'hui",
  detailTitre: "Ma demande", // RG-GTA-200 : détail d'une absence déjà posée, ouvert au clic
  detailType: "Motif",
  detailPeriode: "Période",
  detailLaDuree: "Durée",
  detailStatut: "Statut",
  detailBrouillon: "Brouillon : tu peux l'envoyer depuis « Brouillons », plus bas.",
  panneauMotif: "Motif",
  panneauDuree: "Durée",
  panneauDuDebutAuFin: (debut: string, fin: string) => `Du ${debut} au ${fin}`,
  panneauFormulaireComplet: "Arrêt maladie ou autre cas : formulaire complet",
  panneauCommentaire: "Commentaire (facultatif)",
  panneauFermer: "Fermer",
  panneauChoisirJour: "Choisis un jour dans le calendrier.",
  panneauOk: "OK, envoyer la demande",
  panneauEnvoyerMotif: "Envoyer la demande",
  ongletRegularisations: "Régularisations",
  regulTitre: "Régularisations",
  regulIntro: "Enregistre une régularisation sur la fiche d'une personne : elle reste tracée avec ton nom et son motif. Cet écran ne calcule aucun solde ni élément de paie.",
  regulPersonne: "Personne",
  regulChoisirPersonne: "Choisir une personne",
  regulType: "Type de régularisation",
  regulChoisirType: "Choisir un type",
  regulDate: "Date d'effet",
  regulValeur: (unite: string) => `Valeur en ${unite} (négative pour retirer)`,
  regulMotifRh: "Motif (obligatoire)",
  regulEnregistrer: "Enregistrer la régularisation",
  regulFaite: (prenom: string) => `Régularisation enregistrée pour ${prenom}.`,
  regulHistorique: "Dernières régularisations",
  regulAucune: "Aucune régularisation enregistrée pour l'instant.",
  rechercherMotif: "Rechercher un motif",
  rechercherAide: "Tape quelques lettres : « deuil », « naissance », « délégation »…",
  aucunMotifTrouve: "Aucun motif ne correspond. Efface la recherche pour revoir la liste.",
  effacerRecherche: "Effacer la recherche",
  arretFichierEchec: "Ta demande est envoyée, mais le fichier n'a pas pu être déposé. Dépose-le depuis le détail de la demande, sous 48 heures.",
  // RG-GTA-165 : arrêt maladie
  arretTitre: "Ton arrêt de travail",
  arretProlongation: "Prolongation",
  arretDateEffet: "Date d'effet",
  arretSortie: "Sortie autorisée",
  arretAide: "Seul le service RH lit ces informations. N'écris aucune information médicale dans le commentaire.",
  oui: "Oui",
  non: "Non",
  // RG-GTA-177 : télétravail en deux temps
  donnerAccord: "Donner mon accord",
  demanderTeletravail: "Demander du télétravail (ce n'est pas une absence)",
  retourAbsences: "← Revenir aux absences",
  teletravailEnvoye: "Ton télétravail est envoyé à ton manager, puis au service RH.",
  teletravailSansManager: "Ton télétravail est envoyé au service RH.",
  // RG-GTA-167 : régularisation d'une absence passée par le RH
  regulariser: "Régulariser une absence passée",
  regulariserTitre: (nom: string) => `Régulariser une absence passée de ${nom}`,
  regulariserConfirmer: "Enregistrer la régularisation",
  regulariserAide: "Ces dates sont dans le passé. L'absence est validée tout de suite, son solde est mis à jour et ton nom figure au journal.",
  regulMotif: "Motif de la régularisation",
  regulMotifAide: (prenom: string) => `Conservé dans le journal, visible des RH. N'écris aucune information médicale sur ${prenom}.`,
  regulPremierJour: "Premier jour",
  regulDernierJour: "Dernier jour",
  // RG-GTA-166 : pièce jointe de l'arrêt (le RH seul la lit)
  arretPieceJointe: "Ton arrêt de travail",
  arretChoisir: "Choisir un fichier",
  arretDeposer: "Déposer mon arrêt",
  arretAucun: "Tu n'as pas encore déposé ton arrêt. Dépose-le sous 48 heures : seul le service RH le lit.",
  arretAucunRh: "Aucun arrêt déposé pour l'instant.",
  arretDeposeLe: (quand: string) => `Arrêt déposé le ${quand}`,
  arretVerifieLe: (quand: string) => `vérifié le ${quand}`,
  arretNonVerifie: "pas encore vérifié",
  arretOuvrir: "Ouvrir l'arrêt",
  arretMarquerVerifie: "Marquer comme vérifié",
  arretClore: "Clôturer le suivi",
  arretCloreAide: "Aucun justificatif n'est déposé. Tant qu'il manque, l'alerte reste sur ton accueil. Tu peux clôturer le suivi (justificatif reçu hors de l'outil ou non exigé) : l'absence reste en place, rien n'est annulé.",
  arretFormats: "PDF, JPEG ou PNG, 5 Mo au maximum. Dépose le volet destiné à ton employeur, celui qui ne mentionne pas le motif médical.",
  paterniteAnomalie: "Anomalie : ce congé de paternité n'est pas accolé au congé de naissance ou d'adoption. Vérifie les dates avec la personne ; la demande n'est pas refusée pour autant.",
  arretAnomalie: (jours: number) => `Anomalie : cet arrêt dure ${jours} jours continus, au-delà de 184 jours. Fais le point avec la personne ; la demande n'est pas refusée pour autant.`,
  autreMotifChoisir: "Choisir un autre motif",
  soldesInfo: "Soldes",
  freelanceAide: (contrat: string) => `En tant que ${contrat === "Stage" ? "stagiaire" : "freelance"}, tu peux poser uniquement des absences de type « Autre ».`,
  aucuneDate: "Choisis ton premier jour, puis ton dernier jour. Je fais le calcul.",
  demiJournee: "Demi-journée",
  demiAide: "Pour une demi-journée au milieu, fais deux demandes.",
  jeCommence: (j: string) => `Je commence le ${j}`,
  jeTermine: (j: string) => `Je termine le ${j}`,
  matinEntier: "Le matin (journée entière)",
  apresMidi: "L'après-midi",
  soirEntier: "Le soir (journée entière)",
  aMidi: "À midi",
  journeeEntiere: "Journée entière",
  matinSeulement: "Matin seulement",
  apresMidiSeulement: "Après-midi seulement",
  commentaire: "Commentaire (facultatif)",
  ajouterCommentaire: "Ajouter un commentaire (facultatif)",
  retirerCommentaire: "Retirer le commentaire",
  aideCommentaire: "Facultatif. N'écris aucune information médicale.",
  maladieSansCommentaire: "Pas de commentaire pour un arrêt : n'écris aucune information médicale ici.",
  commentaireEfface: "Le commentaire n'est pas disponible pour un arrêt maladie : je l'ai effacé.",
  brouillonBouton: "Enregistrer en brouillon",
  envoyerA: (prenom: string | null) => (prenom ? `Envoyer à ${prenom}` : "Envoyer au service RH"),
  envoyerQuandMemeA: (prenom: string | null) => (prenom ? `Envoyer quand même à ${prenom}` : "Envoyer quand même au service RH"),
  declarerArret: "Déclarer mon arrêt",
  declarerIndispo: "Déclarer mon indisponibilité",
  envoiEnCours: "Envoi…",
  jourFerie: "férié",
  jourNonCompte: "non compté",
  legende: "Légende : début et fin entourés · jours inclus teintés · week-ends et fériés non comptés.",
  legendeAujourdhui: "Aujourd'hui",
  legendePeriode: "Période choisie",
  legendeFerie: "Férié",
  legendeIndisponible: "Indisponible",
  joursOuvres: "jours ouvrés",
  calendrierTitre: "Mon calendrier",
  // Maquette de Marie-Lou (16/12/2026), RG-GTA-198
  allerADate: "Aller à une date",
  aujourdhuiBouton: "Aujourd'hui",
  afficherLegende: "Afficher la légende",
  legendeWeekEnd: "Week-end",
  nouvelleDemande: "Nouvelle demande",
  aVenirListe: "Mes absences à venir et en cours",
  etapeEnvoyee: "Demande envoyée",
  etapeDecidee: "Décision rendue",
  jourOuvre: "jour ouvré",
  // Vues du calendrier (RG-GTA-160)
  vueEtiquette: "Affichage du calendrier",
  vueSemaine: "Semaine",
  vueMois: "Mois",
  vueAnnee: "Année",
  anneePrecedente: "Année précédente",
  anneeSuivante: "Année suivante",
  periodeSemaine: (debut: string, fin: string) => `Semaine du ${debut} au ${fin}`,
  vueAnneeAide: "Choisis un mois pour sélectionner des jours.",
  voirCeMois: (mois: string) => `Voir ${mois} en détail`,
  legendeValidee: "Absence validée",
  legendeAttente: "En attente",
  legendeBrouillon: "Brouillon",
  marqueValidee: "validée",
  marqueTeletravail: "télétravail",
  legendeTeletravail: "Télétravail (case bleue ; pointillés si en attente)",
  marqueAttente: "attente",
  marqueBrouillon: "brouillon",
  poserCes: (debut: string, fin: string) => (debut === fin ? `Faire une demande d'absence le ${debut}` : `Faire une demande d'absence du ${debut} au ${fin}`),
  calculPeriode: (du: string, au: string | null, duree: string) => `${au ? `Du ${du} au ${au}` : `Le ${du}`}, ça fait ${duree}.`,
  ilEnReste: (reste: string) => `Il en reste ${reste} après ta demande.`,
  historique: "Historique (12 derniers mois)",
  aucunHistorique: "Aucune absence sur les 12 derniers mois.",
  voirDetailCalcul: "Voir le détail",
  calculFait: (duree: string) => `J'ai fait le calcul : ${duree}.`,
  soldeActuel: (type: string) => `Solde ${type} actuel`,
  soldeApres: "Après validation",
  dejaDemande: (n: string) => `Déjà demandé (en attente) : ${n}`,
  ceSoldeNeBougePas: (v: string | null) => `Ton solde ne bouge pas ${tantQue(v)} n'a pas validé.`,
  sansSolde: "Ce type d'absence ne touche pas tes soldes.",
  // RG-GTA-190 : le congé N+1 (anticipé) diminue le solde de l'année suivante, pas le solde CP en cours
  impactN1: (reste: string) => `Ce congé est pris sur ton solde de l'année suivante : il en restera ${reste} après validation.`,
  freelanceBulle: "Ton indisponibilité sera enregistrée tout de suite ; ton manager verra « Autre ».",
  maladieEncart: (duree: string) => `${duree}. Un arrêt maladie ne touche pas tes soldes. Il sera pris en compte par le service RH. Ton manager voit le motif de ton absence, jamais ton arrêt.`,
  aucunJourBulle: "Ces dates ne contiennent aucun jour ouvré (week-end ou jour férié). Choisis d'autres dates.",
  jourNonCompteExplication: (t: string) => `${t} : je ne le compte pas.`,
  jeRecupere: "Je récupère tes soldes…",
  jeCompte: "Je compte…",
  succesTitre: (valideur: string | null) => (valideur ? `C'est envoyé à ${valideur} !` : "C'est envoyé au service RH !"),
  /** RG-GTA-248 : « 1 jour réservé, débité à la validation » et le disponible après la demande (CP/RTT seulement). */
  reserveDebite: (n: string, pluriel: boolean) => `${n} ${pluriel ? "jours réservés, débités" : "jour réservé, débité"} à la validation`,
  succesTexte: (p: string, d: string, reserve: string | null, dispo: string | null) =>
    `Ta demande ${p} (${d}) est En attente.${reserve ? ` ${reserve}.` : ""}${dispo ? ` Disponible après la demande : ${dispo}.` : ""}`,
  succesIndispoTitre: "C'est noté !",
  succesMaladieTitre: "Ton arrêt est déclaré.",
  voirMesDemandes: "Voir mes demandes",
  retourAccueil: "Retour à l'accueil",
  confirmerFermerTitre: "Fermer sans enregistrer ta demande ?",
  confirmerFermerTexte: "Ce que tu as saisi sera perdu. Tu peux aussi l'enregistrer en brouillon.",
  continuer: "Continuer ma demande",
  fermerSansEnregistrer: "Fermer sans enregistrer",
  // Calendrier
  moisPrecedent: "Mois précédent",
  moisSuivant: "Mois suivant",
  // À valider
  titreAValider: "Demandes à valider",
  titreATraiter: "Demandes à traiter",
  triees: "triées par date de début",
  valider: "Valider",
  refuser: "Refuser",
  prendreEnCompte: "Prendre en compte",
  validation: "Validation…",
  arretNeSeRefusePas: "Un arrêt maladie ne se refuse pas. Le justificatif se suit hors de l'application.",
  aucunSoldeUtilise: "Aucun solde utilisé.",
  soldeActuelApres: (type: string, a: number, b: number) => `Solde ${type} actuel ${soldeTexte(a)} → après validation ${soldeTexte(b)}`,
  soldeInsuffisantApres: (type: string, a: number, b: number) => `Solde ${type} actuel ${soldeTexte(a)} → après validation : insuffisant (${soldeTexte(b)})`,
  alerteInsuffisant: (a: number, d: number) => `Solde insuffisant (${soldeTexte(a)} pour ${nombreJours(d).replace(",0", "")} j) : la validation dépend du solde disponible. Tu peux refuser la demande avec le motif « Solde insuffisant ».`,
  envoyeeLe: (d: string) => `Envoyée le ${d}`,
  declareeLe: (d: string) => `Déclarée le ${d}`,
  parDelegation: (nom: string) => `par délégation de ${nom}`,
  traiteParDelegataire: (nom: string) => `traitée par ${nom}, ton délégataire, pour ton compte`,
  parDelegationJusqu: (nom: string, d: string) => `par délégation de ${nom} (jusqu'au ${dateFr(d)})`,
  refuserAvecSolde: "Refuser avec le motif « Solde insuffisant »",
  aucuneDemandeAValider: "Rien à valider",
  aucuneDemandeTexte: "Tout est à jour. Je te préviens dès qu'une demande arrive.",
  aucuneDemandeRh: "Aucune demande à traiter.",
  voirAgenda: "Voir l'agenda de l'équipe",
  toutTraiteTitre: "Tout est traité !",
  toutTraiteTexte: "Plus aucune demande ne t'attend.",
  bandeauRepli: (services: string) => `Aucun RH_ADMIN désigné n'est actif pour ${services} : tout RH_ADMIN actif peut traiter ces demandes.`,
  remplaces: (nom: string, d: string) => `Tu remplaces ${nom} pour les absences jusqu'au ${dateFr(d)}.`,
  // Refus
  refuserTitre: (prenom: string) => `Refuser la demande de ${prenom} ?`,
  motifRefus: "Motif du refus",
  obligatoire: "obligatoire",
  commentaireRefus: "Commentaire (facultatif ; obligatoire si « Autre motif »)",
  refusLecteur: (prenom: string) => `${prenom} lira ce motif et ce commentaire.`,
  neRienRefuser: "Ne pas refuser",
  // Décisions
  decColonnes: { collaborateur: "Collaborateur", type: "Type", dates: "Dates", duree: "Durée", decision: "Ma décision" },
  decisionsNote: "Si une absence que tu as validée est ensuite annulée, elle s'affiche ici « Annulée ».",
  aucuneDecision: "Tu n'as encore pris aucune décision.",
  // Agenda
  titreAgenda: "Agenda de l'équipe",
  titreMonAgenda: "Mon agenda",
  semaineDu: (d: string) => `Semaine du ${d.slice(8, 10)}/${d.slice(5, 7)}`,
  aujourdhui: "Aujourd'hui",
  semainePrecedente: "Semaine précédente",
  semaineSuivante: "Semaine suivante",
  personnePasAbsent: "Personne n'est absent.",
  personneCetteSemaine: "Personne n'est absent cette semaine.",
  agendaNote: "Seules les absences validées s'affichent, avec leur type.",
  monAgendaNote: "Seules tes absences validées s'affichent.",
  voirFiche: "Voir la fiche",
  matin: "matin",
  apresMidiMention: "après-midi",
  // Fiche
  blocAbsences: "Absences",
  soldesFiche: (cp: string, rtt: string) => `Soldes : CP ${cp} · RTT ${rtt}`,
  absencesValidees: "Absences validées (12 derniers mois et à venir)",
  noteManager: "Seules les absences validées sont affichées (sans leur type).",
  aucuneAbsenceValidee: "Aucune absence validée sur les 12 derniers mois.",
  aucuneAbsence: "Aucune absence sur les 12 derniers mois.",
  annulerAbsence: "Annuler l'absence",
  journal: "Journal",
  noteBrouillons: "Les brouillons du collaborateur ne sont visibles que par lui.",
  // Annulation RH
  annulerAbsenceTitre: (nom: string) => `Annuler l'absence de ${nom} ?`,
  motifAnnulation: "Motif de l'annulation (obligatoire, 5 à 255 caractères)",
  motifAnnulationAide: (prenom: string) => `${prenom} lira ce motif. Son manager verra seulement « Annulée ». N'écris aucune information médicale.`,
  actionDefinitive: "Cette action est définitive.",
  nePasAnnuler: "Ne pas annuler",
  journalTitre: "Journal de la demande",
  // Délégation
  titreDelegation: "Délégation (absences)",
  poserEnVueCollaborateur: "Pour poser ton propre congé, choisis la Vue collaborateur dans le sélecteur de vue.",
  delegationAutreVue: "Passe en Vue RH pour gérer ta délégation.",
  delegationAstuce: "Pense à révoquer ta délégation si tu reviens plus tôt.",
  delegationIntro: (services: string) => `Tu traites les demandes d'absence des services ${services}. Pendant ton absence, une autre personne RH_ADMIN peut les traiter à ta place. Tu gardes toi aussi le droit de les traiter.`,
  delegataire: "Délégataire",
  choisisPersonne: "Choisis une personne",
  aideDelegataire: "Seules les personnes RH_ADMIN actives peuvent recevoir une délégation.",
  du: "Du",
  au: "Au",
  aideDates: "Les deux dates sont obligatoires. La délégation s'arrête toute seule le soir de la date de fin. Elle porte sur les absences uniquement.",
  creerDelegation: "Créer la délégation",
  enCours: "En cours",
  aVenirBadge: "À venir",
  terminee: "Terminée",
  revoquee: "Révoquée",
  traiteTesDemandes: (nom: string, d: string, f: string) => `${nom} traite tes demandes d'absence du ${jourComplet(d)} au ${jourComplet(f)}.`,
  uneSeuleDelegation: "Une seule délégation à la fois. Pour changer de personne ou de dates, révoque celle-ci puis crée-en une nouvelle.",
  revoquer: "Révoquer",
  historiqueDelegations: "Historique : délégations terminées ou révoquées (lecture seule)",
  revoquerTitre: (nom: string) => `Révoquer la délégation à ${nom} ?`,
  revoquerTexte: "À partir de maintenant, la personne ne pourra plus traiter tes demandes d'absence. Les décisions déjà prises restent valables.",
  garderDelegation: "Garder la délégation",
  // Accueil
  accueilSolde: (cp: string, rtt: string) => `Ton solde : ${cp} de CP et ${rtt} de RTT.`,
  accueilSansSolde: ECRAN_ACCUEIL_SANS_SOLDE,
  /** Bulle de l'accueil : freelance et stagiaire n'ont pas de solde (RG-GTA-50), donc jamais de chiffres ni « Non applicable ». */
  accueilTexte: (contrat: string, soldes: { cp: number | null; rtt: number | null }): string =>
    contrat === "Freelance" || contrat === "Stage" || soldes.cp === null || soldes.rtt === null
      ? ECRAN_ACCUEIL_SANS_SOLDE
      : `Ton solde : ${soldeTexte(soldes.cp)} de CP et ${soldeTexte(soldes.rtt)} de RTT.`,
  accueilATraiter: (n: number) => `${n} ${n > 1 ? "demandes d'absence t'attendent" : "demande d'absence t'attend"}.`,
  voirLesDemandes: (n: number) => `Voir les demandes (${n})`,
  voirMesAbsences: "Voir mes absences",
  // Fil « Jules te rappelle » de l'accueil collaborateur (A-01, A-06, QD-09)
  rappelsTitre: "Jules te rappelle",
  rappelsTousAJour: "Tout est à jour.",
  rappelAttente: (periode: string, valideur: string | null) => `Ta demande du ${periode} attend la réponse ${valideur ? deOuD(valideur) : "du service RH"}.`,
  rappelValidee: (periode: string, prenom: string | null) => `Félicitations ! Ta demande d'absence du ${periode} a été acceptée (par ${prenom ?? "le service RH"}).`,
  rappelPriseEnCompte: (periode: string) => `Le service RH a pris en compte ta demande du ${periode}.`,
  rappelRefusee: (periode: string, prenom: string | null) => `Ta demande d'absence du ${periode} a été refusée (par ${prenom ?? "le service RH"}).`,
  voirMaDemande: "Voir ma demande",
  voirLeMotif: "Voir le motif",
  // Erreurs
  erreurGenerale: "Oups, ça n'a pas marché. Vérifie ta connexion, puis réessaie. Rien n'a été modifié.",
} as const;
