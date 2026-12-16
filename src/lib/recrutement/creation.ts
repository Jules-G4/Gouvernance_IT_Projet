/**
 * Formulaire « Créer le collaborateur » (D-071, RG-REC-42, 43, 45) : contrôles de saisie PURS, refus immédiat (rien n'est créé tant qu'un champ est faux).
 * Le profil d'accès n'est ni lu ni accepté : il est toujours COLLABORATEUR (fixé par la base). Idem identifiant, date d'embauche, contrat, service.
 */
import { estDateIso } from "@/lib/absences/calendrier";
import { mensuelDepuisHoraire, messageSmic } from "./smic";
import { categorieDuNiveau, commenceParFormule, estEmail, lireCompetences, NIVEAUX } from "./regles";

export interface SaisieCreation {
  nom: string; prenom: string; email: string; dateNaissance: string; salaire: string; modeSalaire: "mois" | "heure"; taux: string; soldeCp: string; soldeRtt: string;
  niveau: string; intitule: string; competences: string; niveauFormation: string; dateFinContrat: string;
  /** Identifiant du manager choisi (obligatoire seulement si celui de l'offre est inactif) ; « aucun » = « Aucun manager » confirmé. */
  idManager: string; confirmeSansManager: boolean; confirmation: boolean;
}

export interface ValeursCreation {
  nom: string; prenom: string; email: string; date_naissance: string | null; salaire: number; taux: number; solde_cp: number; solde_rtt: number;
  niveau_classification: string; categorie: string; intitule_poste: string; competences_cles: string; niveau_formation: string; date_fin_contrat: string;
}

const nombre = (t: string) => (/^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(",", ".")) : NaN);
const decimales = (t: string) => (t.trim().replace(",", ".").split(".")[1] ?? "").length;

export const lireSaisieCreation = (b: Record<string, unknown>): SaisieCreation => {
  const t = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  return {
    nom: t("nom"), prenom: t("prenom"), email: t("email"), dateNaissance: t("dateNaissance"), salaire: t("salaire"), modeSalaire: t("modeSalaire") === "heure" ? "heure" : "mois", taux: t("taux"),
    soldeCp: t("soldeCp"), soldeRtt: t("soldeRtt"), niveau: t("niveau"), intitule: t("intitule"), competences: t("competences"),
    niveauFormation: t("niveauFormation"), dateFinContrat: t("dateFinContrat"), idManager: t("idManager"),
    confirmeSansManager: b.confirmeSansManager === true, confirmation: b.confirmation === true,
  };
};

export function controlerCreation(s: SaisieCreation, ctx: { arrivee: string; typeContrat: string; soldesForces: boolean }): { erreurs: Record<string, string>; avertissements: string[]; valeurs: ValeursCreation | null; smicRefuse: boolean } {
  const e: Record<string, string> = {};
  const avert: string[] = [];
  const texte = (k: string, v: string, max: number, libelle: string, obligatoire = true) => {
    if (!v) { if (obligatoire) e[k] = `Saisis ${libelle}.`; return; }
    if (v.length > max) e[k] = `Ce champ fait ${max} caractères au plus.`;
    else if (commenceParFormule(v)) e[k] = "Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère.";
  };
  texte("nom", s.nom, 255, "le nom"); texte("prenom", s.prenom, 255, "le prénom"); texte("intitule", s.intitule, 100, "l'intitulé du poste");
  texte("niveauFormation", s.niveauFormation, 255, "", false);
  // D-190 : adresse laissée vide = adresse créée automatiquement (initiale du prénom + nom @entreprise.fr, suffixe 1, 2, 3… si prise)
  if (s.email && !estEmail(s.email)) e.email = "Cette adresse e-mail n'est pas valide. Vérifie-la (exemple : prenom.nom@entreprise.fr).";
  /* D-569 : facultative, le salarié la renseigne dans son parcours d'arrivée ; contrôlée seulement si saisie */
  if (s.dateNaissance && !estDateIso(s.dateNaissance)) e.dateNaissance = "Date de naissance invalide.";
  else if (s.dateNaissance && s.dateNaissance >= ctx.arrivee) e.dateNaissance = `La date de naissance doit être avant le ${ctx.arrivee.split("-").reverse().join("/")} (date d'arrivée).`;
  else if (s.dateNaissance && ageA(s.dateNaissance, ctx.arrivee) < 16) avert.push("Âge à l'embauche inférieur à 16 ans : vérifie les dates.");
  const saisi = nombre(s.salaire);
  const taux = nombre(s.taux);
  const tauxOk = taux > 0 && taux <= 1 && !/%/.test(s.taux);
  if (!tauxOk) e.taux = "Saisis un taux entre 0 et 1, par exemple 0,8.";
  let sal = saisi;
  let smicRefuse = false;
  if (!(saisi > 0) || decimales(s.salaire) > 2) e.salaire = s.modeSalaire === "heure" ? "Saisis un taux horaire supérieur à 0, avec deux décimales au plus." : "Saisis un salaire supérieur à 0, avec deux décimales au plus.";
  else if (tauxOk) {
    // RG-REC-51 pt 6 : le serveur recalcule la conversion ; RG-REC-50 : plancher SMIC (CDI et CDD)
    if (s.modeSalaire === "heure") sal = mensuelDepuisHoraire(saisi, taux);
    const m = messageSmic({ typeContrat: ctx.typeContrat, arrivee: ctx.arrivee, taux, salaireMensuel: sal });
    if (m) { e.salaire = m; smicRefuse = true; }
  }
  const cp = ctx.soldesForces ? 0 : nombre(s.soldeCp);
  const rtt = ctx.soldesForces ? 0 : nombre(s.soldeRtt);
  if (!(cp >= 0) || decimales(s.soldeCp) > 1 && !ctx.soldesForces) e.soldeCp = "Saisis un solde de 0 ou plus, au dixième (par exemple 2,5).";
  if (!(rtt >= 0) || decimales(s.soldeRtt) > 1 && !ctx.soldesForces) e.soldeRtt = "Saisis un solde de 0 ou plus, au dixième (par exemple 2,5).";
  if (!(NIVEAUX as readonly string[]).includes(s.niveau)) e.niveau = "Choisis un niveau de la liste.";
  const comp = lireCompetences(s.competences).join("|");
  if (comp.length > 255) e.competences = "Les compétences font 255 caractères au plus en tout.";
  if (s.dateFinContrat) {
    if (!estDateIso(s.dateFinContrat)) e.dateFinContrat = "La date de fin de contrat n'est pas une date valide.";
    else if (s.dateFinContrat < ctx.arrivee) e.dateFinContrat = "La date de fin de contrat doit être le jour de l'arrivée ou après.";
  } else if (ctx.typeContrat === "CDD" || ctx.typeContrat === "Stage") avert.push(`${ctx.typeContrat === "CDD" ? "CDD" : "Stage"} sans date de fin : tu peux continuer, mais pense à la renseigner.`);
  if (!s.confirmation) e.confirmation = "Confirme la création pour continuer.";
  if (Object.keys(e).length) return { erreurs: e, avertissements: avert, valeurs: null, smicRefuse };
  const cat = categorieDuNiveau(s.niveau) ?? "Non déterminée";
  return {
    erreurs: {}, avertissements: avert, smicRefuse: false,
    valeurs: {
      nom: s.nom.trim().toLocaleUpperCase("fr-FR"), prenom: s.prenom, email: s.email.toLowerCase(), date_naissance: s.dateNaissance || null, salaire: sal, taux, solde_cp: cp, solde_rtt: rtt,
      niveau_classification: s.niveau, categorie: cat, intitule_poste: s.intitule, competences_cles: comp, niveau_formation: s.niveauFormation, date_fin_contrat: s.dateFinContrat,
    },
  };
}

/** Âge en années entières à une date donnée. */
export function ageA(naissance: string, jour: string): number {
  const [an, mn, jn] = naissance.split("-").map(Number);
  const [a, m, j] = jour.split("-").map(Number);
  return a - an - (m < mn || (m === mn && j < jn) ? 1 : 0);
}


export const DOMAINE_EMAIL_AUTO = "entreprise.fr";
const sansAccents = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Racine de l'adresse automatique : première lettre du prénom + nom de famille, sans accents, espaces ni tirets (« Élodie Le Gall » → « elegall »). */
export const racineEmailAuto = (prenom: string, nom: string): string => `${sansAccents(prenom).slice(0, 1)}${sansAccents(nom)}`;

/** Adresse automatique : racine@entreprise.fr ; si elle est prise (casse ignorée), racine1@entreprise.fr, racine2@entreprise.fr… La liste des adresses prises vient de la base. */
export function genererEmailAuto(prenom: string, nom: string, prises: ReadonlySet<string>): string {
  const racine = racineEmailAuto(prenom, nom) || "collaborateur";
  for (let n = 0; n < 10000; n++) {
    const adresse = `${racine}${n === 0 ? "" : n}@${DOMAINE_EMAIL_AUTO}`;
    if (!prises.has(adresse)) return adresse;
  }
  throw new Error("adresse");
}
