/**
 * Dossier d'arrivée de la personne recrutée : règles PURES (aucun accès base ni Next.js).
 * RG-REC-109 à 115, D-265. Contrôle de l'état du dossier, des fichiers (type par signature, 5 Mo), des informations modifiables, des alertes DPAE.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { ageA } from "./creation";

export const TAILLE_MAX_JUSTIFICATIF = 5 * 1024 * 1024;
export const VALIDITE_LIEN_JOURS = 7;
export const ESSAIS_CODE_MAX = 5;

export type TypeJustificatif = "contrat" | "identite" | "secu" | "rib" | "sejour";
/** D-680 : état d'une pièce déposée (le RH valide ou refuse ; seul un humain décide). */
export type StatutPiece = "deposee" | "validee" | "refusee";
export const LIBELLE_STATUT_PIECE: Record<StatutPiece, string> = { deposee: "Déposée, en attente de vérification", validee: "Validée", refusee: "Refusée" };
export type StatutDossier = "non_transmis" | "transmis" | "dpae_faite";

export const TYPES_JUSTIFICATIF: { type: TypeJustificatif; libelle: string }[] = [
  { type: "contrat", libelle: "Contrat de travail signé" },
  { type: "identite", libelle: "Pièce d'identité" },
  { type: "secu", libelle: "Justificatif de sécurité sociale" },
  { type: "rib", libelle: "RIB" },
  { type: "sejour", libelle: "Titre de séjour" },
];
export const estTypeJustificatif = (v: unknown): v is TypeJustificatif => TYPES_JUSTIFICATIF.some((t) => t.type === v);
export const libelleJustificatif = (t: TypeJustificatif) => TYPES_JUSTIFICATIF.find((x) => x.type === t)!.libelle;

/** Pièces obligatoires : identité, sécurité sociale, RIB ; le titre de séjour seulement si la personne coche la case (RG-REC-112). */
export const piecesObligatoires = (sejourConcerne: boolean): TypeJustificatif[] => (sejourConcerne ? ["contrat", "identite", "secu", "rib", "sejour"] : ["contrat", "identite", "secu", "rib"]);

/** Type réel du fichier d'après son CONTENU (jamais son nom ni le type annoncé par le navigateur). */
export function typeDuFichier(o: Uint8Array): "pdf" | "jpg" | "png" | null {
  if (o.length >= 5 && o[0] === 0x25 && o[1] === 0x50 && o[2] === 0x44 && o[3] === 0x46 && o[4] === 0x2d) return "pdf";
  if (o.length >= 3 && o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) return "jpg";
  if (o.length >= 8 && o[0] === 0x89 && o[1] === 0x50 && o[2] === 0x4e && o[3] === 0x47 && o[4] === 0x0d && o[5] === 0x0a && o[6] === 0x1a && o[7] === 0x0a) return "png";
  return null;
}
export const TYPE_MIME = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" } as const;

export function controlerFichier(octets: Uint8Array): { ok: true; genre: "pdf" | "jpg" | "png" } | { ok: false; code: "ONB_FICHIER_VIDE" | "ONB_FICHIER_TROP_GROS" | "ONB_FICHIER_TYPE" } {
  if (octets.length === 0) return { ok: false, code: "ONB_FICHIER_VIDE" };
  if (octets.length > TAILLE_MAX_JUSTIFICATIF) return { ok: false, code: "ONB_FICHIER_TROP_GROS" };
  const genre = typeDuFichier(octets);
  return genre ? { ok: true, genre } : { ok: false, code: "ONB_FICHIER_TYPE" };
}

/** Informations que la personne peut corriger : nom, prénom, date de naissance (RG-REC-111). */
export interface InfosModifiables { nom: string; prenom: string; naissance: string }
export function controlerInfos(b: Record<string, unknown>, arrivee: string): { erreurs: Record<string, string>; valeurs: InfosModifiables | null } {
  const texte = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");
  const nom = texte(b.nom); const prenom = texte(b.prenom); const naissance = texte(b.naissance);
  const erreurs: Record<string, string> = {};
  for (const [cle, v, libelle] of [["nom", nom, "Le nom"], ["prenom", prenom, "Le prénom"]] as const) {
    if (!v) erreurs[cle] = `${libelle} est obligatoire.`;
    else if (v.length > 100) erreurs[cle] = `${libelle} ne peut pas dépasser 100 caractères.`;
    else if (/^[=+\-@\t\r]/.test(v)) erreurs[cle] = `${libelle} ne peut pas commencer par = + - ou @.`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(naissance) || Number.isNaN(Date.parse(`${naissance}T00:00:00Z`)) || new Date(`${naissance}T00:00:00Z`).toISOString().slice(0, 10) !== naissance) erreurs.naissance = "La date de naissance n'est pas valide.";
  else if (naissance > arrivee || ageA(naissance, arrivee) < 16) erreurs.naissance = "À la date d'arrivée, tu dois avoir au moins 16 ans. Vérifie ta date de naissance ou contacte le service RH.";
  else if (ageA(naissance, arrivee) > 100) erreurs.naissance = "La date de naissance n'est pas valide.";
  return Object.keys(erreurs).length ? { erreurs, valeurs: null } : { erreurs, valeurs: { nom, prenom, naissance } };
}

/** Alerte DPAE (RG-REC-114) : J-7 attention, J-3 urgent, J-1 et au-delà bloquant ; rien une fois la DPAE faite. */
export type NiveauAlerteDpae = "attention" | "urgent" | "bloquant";
export function alerteDpae(arrivee: string, dateRef: string, statut: StatutDossier): { niveau: NiveauAlerteDpae; jours: number } | null {
  if (statut === "dpae_faite") return null;
  const jours = Math.round((Date.parse(`${arrivee}T00:00:00Z`) - Date.parse(`${dateRef}T00:00:00Z`)) / 86400000);
  if (jours <= 1) return { niveau: "bloquant", jours };
  if (jours <= 3) return { niveau: "urgent", jours };
  if (jours <= 7) return { niveau: "attention", jours };
  return null;
}

/** Fin de validité du lien : 7 jours après l'envoi et jamais après la date d'arrivée (RG-REC-110 point 3). Date ISO jour. */
export function finValiditeLien(envoiJour: string, arrivee: string): string {
  const sept = ajouterJours(envoiJour, VALIDITE_LIEN_JOURS);
  return arrivee <= envoiJour || sept < arrivee ? sept : arrivee;
}

/** Libellé de l'état du dossier pour le RH (RG-REC-113) : texte, jamais la couleur seule. */
export function etatDossier(o: { accesEnvoye: boolean; statut: StatutDossier }): "acces_non_donne" | "en_cours" | "transmis" | "dpae_faite" {
  if (o.statut === "dpae_faite") return "dpae_faite";
  if (o.statut === "transmis") return "transmis";
  return o.accesEnvoye ? "en_cours" : "acces_non_donne";
}
export const LIBELLE_ETAT_DOSSIER = { acces_non_donne: "Accès non donné", en_cours: "En cours", transmis: "Dossier transmis", dpae_faite: "DPAE faite" } as const;

/** D-316 (RG-ONB-DOC-01) : documents d'accueil à lire par la personne recrutée (accusé de lecture : case et date). */
export const DOCUMENTS_ACCUEIL = [
  { id: "reglement_interieur", libelle: "Règlement intérieur" },
  { id: "charte_informatique", libelle: "Charte informatique" },
  { id: "livret_accueil", libelle: "Livret d'accueil" },
] as const;
export type DocumentAccueil = (typeof DOCUMENTS_ACCUEIL)[number]["id"];
export const estDocumentAccueil = (v: unknown): v is DocumentAccueil => DOCUMENTS_ACCUEIL.some((d) => d.id === v);
export interface AccuseVue { id: DocumentAccueil; libelle: string; luLe: string | null }
/** RG-ONB-DOC-02 : un accusé par document, jamais retiré ; le résumé donne « n / total ». */
export function accuses(lus: { document: string; lu_le: string }[]): AccuseVue[] {
  return DOCUMENTS_ACCUEIL.map((d) => ({ id: d.id, libelle: d.libelle, luLe: lus.find((l) => l.document === d.id)?.lu_le ?? null }));
}
export const resumeAccuses = (a: AccuseVue[]) => `${a.filter((x) => x.luLe).length} / ${a.length}`;

/** D-680 (RG-ONB-PIE-04) : compteur « n pièces sur m » (déposées non refusées / validées) ; une pièce refusée compte comme manquante. */
export function compteurPieces(obligatoires: TypeJustificatif[], pieces: { type: TypeJustificatif; statut: StatutPiece | null }[]): { deposees: number; validees: number; total: number; refusees: number } {
  const d = obligatoires.map((t) => pieces.find((p) => p.type === t)?.statut ?? null);
  return { total: obligatoires.length, deposees: d.filter((x) => x === "deposee" || x === "validee").length, validees: d.filter((x) => x === "validee").length, refusees: d.filter((x) => x === "refusee").length };
}
/** Échéance par défaut des pièces : J-7 avant l'arrivée (jamais avant aujourd'hui pour l'affichage). */
export const echeancePieces = (arrivee: string): string => ajouterJours(arrivee, -7);
export const MOTIF_REFUS_MAX = 200;
