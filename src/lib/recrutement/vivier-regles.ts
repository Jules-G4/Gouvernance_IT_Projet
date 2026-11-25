/**
 * Règles du vivier de candidats (RG-VIV-01 à 16) : fonctions pures, sans accès aux données, testées dans tests/vivier-regles.test.ts.
 * Les contrôles décisifs (droits, étiquettes, consentement) sont refaits par le serveur et par la base.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { dateFr, normaliser } from "./regles";

/** RG-VIV-06 : 12 étiquettes fermées = 9 domaines (codes service, D-005) + 3 niveaux du poste visé. Les codes sont stockés, les libellés affichés. */
export const DOMAINES = [
  { code: "RH", libelle: "Ressources humaines" }, { code: "IT", libelle: "Informatique" }, { code: "COMPTA", libelle: "Comptabilité" },
  { code: "VENTES", libelle: "Ventes" }, { code: "LOG", libelle: "Logistique" }, { code: "MKT", libelle: "Marketing" },
  { code: "JUR", libelle: "Juridique" }, { code: "DIR", libelle: "Direction" }, { code: "ACHAT", libelle: "Achats" },
] as const;
export const NIVEAUX_VIVIER = [{ code: "EMPLOYE", libelle: "Employé" }, { code: "TAM", libelle: "TAM" }, { code: "CADRE", libelle: "Cadre" }] as const;
export const ETIQUETTES = [...DOMAINES, ...NIVEAUX_VIVIER];
export const CODES_ETIQUETTES: readonly string[] = ETIQUETTES.map((e) => e.code);
export const libelleEtiquette = (code: string) => ETIQUETTES.find((e) => e.code === code)?.libelle ?? code;
const estNiveau = (c: string) => NIVEAUX_VIVIER.some((n) => n.code === c);

/** RG-VIV-04 : modes d'accord (liste fermée). */
export const MODES_ACCORD = [
  { code: "email", libelle: "Accord par e-mail" }, { code: "courrier", libelle: "Accord par courrier" }, { code: "entretien", libelle: "Accord à l'entretien" },
] as const;
export const estModeAccord = (v: unknown): v is "email" | "courrier" | "entretien" => MODES_ACCORD.some((m) => m.code === v);
export const libelleMode = (code: string) => MODES_ACCORD.find((m) => m.code === code)?.libelle ?? code;

export type CodeEtiquettes = "VIV_DOMAINE" | "VIV_ETIQUETTE_INCONNUE" | "VIV_ETIQUETTES_TROP";
/** RG-VIV-06 : null si valides ; sinon le code d'erreur (même logique que la base). */
export function controlerEtiquettes(e: unknown): CodeEtiquettes | null {
  if (!Array.isArray(e) || e.length === 0) return "VIV_DOMAINE";
  if (e.some((x) => typeof x !== "string" || !CODES_ETIQUETTES.includes(x)) || new Set(e).size !== e.length) return "VIV_ETIQUETTE_INCONNUE";
  const l = e as string[];
  if (l.length > 3 || l.filter(estNiveau).length > 1) return "VIV_ETIQUETTES_TROP";
  if (l.filter((x) => !estNiveau(x)).length < 1) return "VIV_DOMAINE";
  return null;
}

/** RG-VIV-09 : date du consentement + 2 ans, le 29/02 devenant le 28/02. Dates AAAA-MM-JJ. */
export function expirationVivier(consentement: string): string {
  const [a, m, j] = consentement.split("-").map(Number);
  const an = a + 2;
  const bissextile = (an % 4 === 0 && an % 100 !== 0) || an % 400 === 0;
  const jour = m === 2 && j === 29 && !bissextile ? 28 : j;
  return `${an}-${String(m).padStart(2, "0")}-${String(jour).padStart(2, "0")}`;
}

/** RG-VIV-09 point 3 : active jusqu'à l'expiration incluse ; le lendemain, expirée. */
export const estExpiree = (expireLe: string, jour: string) => expireLe < jour;

/** Message après l'ajout au vivier. Sans date de fin renvoyée par le serveur, le message ne cite pas de date (jamais « undefined »). */
export const messageAjoutVivier = (prenom: string, nom: string, expireLe?: string | null) =>
  `${prenom} ${nom} est dans le vivier${expireLe ? ` jusqu'au ${dateFr(expireLe)}` : ""}. Sa candidature d'origine n'a pas changé.`;
/** RG-VIV-10 : « Expire bientôt » dès 30 jours avant l'expiration (jour ≥ expiration − 30 jours) et tant que la fiche n'est pas expirée. */
export const expireBientot = (expireLe: string, jour: string) => !estExpiree(expireLe, jour) && jour >= ajouterJours(expireLe, -30);

/** RG-VIV-07 : compétence par égalité exacte, sans casse, sans accent, sans espaces de début ni de fin. */
export const aCompetence = (competences: string[], cherchee: string) => {
  const k = normaliser(cherchee);
  return k !== "" && competences.some((c) => normaliser(c) === k);
};
/** RG-VIV-07 : nom ou prénom « contient », sans casse ni accent. */
export const contientNom = (nom: string, prenom: string, saisie: string) => {
  const k = normaliser(saisie);
  return k === "" || normaliser(nom).includes(k) || normaliser(prenom).includes(k);
};
/** RG-VIV-07 point 2 : ordre alphabétique (nom, puis prénom), sans aucune pertinence. */
export const comparerAlphabetique = (a: { nom: string; prenom: string }, b: { nom: string; prenom: string }) =>
  a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }) || a.prenom.localeCompare(b.prenom, "fr", { sensitivity: "base" });

/** Texte d'information FIXE montré avant l'enregistrement (RG-VIV-04, avis RGPD §3, V-02 destinataires, V-04 liberté). Vouvoiement : lu ou transmis au candidat. */
export const TEXTE_INFORMATION = {
  titre: "Garder vos coordonnées pour de futurs postes (facultatif)",
  paragraphes: [
    "L'entreprise (responsable du traitement) vous propose de conserver votre dossier dans un vivier, uniquement pour vous contacter si un poste correspondant à votre profil s'ouvre.",
    "Données conservées : nom, prénom, adresse e-mail, téléphone s'il existe, compétences que vous avez déclarées, votre CV, et 1 à 3 étiquettes indiquant le type de poste visé (domaine, niveau). Ni vos notes d'entretien ni le motif de votre refus ne sont conservés dans le vivier.",
    "Durée : 2 ans à partir de votre accord. Ensuite, votre fiche et votre CV sont supprimés, sauf si vous renouvelez votre accord.",
    "Qui y accède : uniquement le service RH. Si une offre vous est proposée et que vous confirmez votre intérêt, votre candidature est transmise au responsable de cette offre, avec la mention que vous êtes issu du vivier.",
    "Aucune décision automatique : aucun score ni classement ; c'est une personne du service RH qui décide de vous contacter.",
    "Vos droits : vous pouvez retirer votre accord à tout moment, sans motif, en écrivant au service RH ; la suppression est immédiate. Vous pouvez aussi demander l'accès, la rectification ou l'effacement de vos données.",
    "Votre choix est libre : refuser n'a aucune conséquence sur le traitement de votre candidature.",
  ],
} as const;
