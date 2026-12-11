/**
 * D-332, D-333 (RG-ONB-MAT-01 à 03, RG-OFF-01 à 05) : checklist matériel / accès IT d'une arrivée et dossier de départ (offboarding). Calcul PUR.
 * Listes FIXES (aucune saisie libre dans la liste : le navigateur n'envoie que des codes). Références légales : certificat de travail (art. L1234-19),
 * reçu pour solde de tout compte (L1234-20), attestation destinée à France Travail (R1234-9), indemnité compensatrice de congés payés (L3141-28),
 * portabilité de la mutuelle et de la prévoyance (art. L911-8 du Code de la sécurité sociale). Simplifications assumées : S-ONB-05.
 */
import { ajouterJours, estDateIso } from "@/lib/absences/calendrier";

export interface TacheCycle { code: string; libelle: string; /** Jours par rapport à la date de référence (négatif = avant). */ decalage: number; obligatoire: boolean; reference?: string }

/** Arrivée : l'échéance se calcule AVANT la date d'arrivée. */
export const TACHES_MATERIEL: readonly TacheCycle[] = [
  { code: "poste", libelle: "Poste de travail commandé, configuré et prêt", decalage: -5, obligatoire: true },
  { code: "messagerie", libelle: "Compte de messagerie créé", decalage: -3, obligatoire: true },
  { code: "acces_reseau", libelle: "Accès réseau et VPN ouverts", decalage: -3, obligatoire: true },
  { code: "applications", libelle: "Accès aux applications métier ouverts (selon le poste)", decalage: -2, obligatoire: true },
  { code: "badge", libelle: "Badge d'accès et clés préparés", decalage: -2, obligatoire: false },
  { code: "telephone", libelle: "Téléphone ou carte SIM préparés (si le poste en prévoit un)", decalage: -2, obligatoire: false },
  { code: "bureau", libelle: "Bureau ou espace de travail installé", decalage: -1, obligatoire: false },
];

/**
 * D-395 (« mixte » validé par Elsa le 10/12) : mobilité interne. La personne a déjà un compte, un badge et un poste ; on masque ces tâches (le CDC §7.5 n'est pas touché :
 * ses 6 tâches restent) et on ajoute les tâches propres à un changement de poste.
 */
export const TACHES_SANS_SENS_MOBILITE = ["messagerie", "badge"] as const;
export const TACHES_MOBILITE: readonly TacheCycle[] = [
  { code: "passation", libelle: "Passation du poste précédent organisée avec l'ancien manager", decalage: -5, obligatoire: true },
  { code: "acces_nouveau_poste", libelle: "Droits et accès du nouveau poste ouverts (anciens accès inutiles retirés)", decalage: -2, obligatoire: true },
  { code: "presentation_poste", libelle: "Présentation à la nouvelle équipe et point de cadrage avec le manager", decalage: 0, obligatoire: false },
];
/** Liste de l'arrivée selon la nature du dossier : externe = liste d'origine ; mobilité interne = liste adaptée. */
export const tachesArrivee = (interne: boolean): readonly TacheCycle[] =>
  interne ? [...TACHES_MATERIEL.filter((t) => !(TACHES_SANS_SENS_MOBILITE as readonly string[]).includes(t.code)), ...TACHES_MOBILITE] : TACHES_MATERIEL;

/** D-402 : le préavis est calculé (preavis-regles.ts) et la portabilité figure dans le certificat de travail : ces deux étapes ne sont plus à cocher. Les trois documents de sortie se téléchargent depuis le dossier. */
/** Départ : l'échéance se calcule par rapport à la date de départ. */
export const TACHES_DEPART: readonly TacheCycle[] = [
  { code: "transmission", libelle: "Dossiers et missions transmis", decalage: -7, obligatoire: true },
  { code: "entretien", libelle: "Entretien de départ réalisé (facultatif)", decalage: -7, obligatoire: false },
  { code: "solde_cp", libelle: "Solde de congés payés arrêté (indemnité compensatrice s'il en reste)", decalage: -3, obligatoire: true, reference: "L3141-28" },
  { code: "restitution", libelle: "Matériel restitué (ordinateur, badge, téléphone)", decalage: 0, obligatoire: true },
  { code: "acces", libelle: "Comptes et accès désactivés le dernier jour", decalage: 0, obligatoire: true },
  { code: "certificat", libelle: "Certificat de travail signé et envoyé", decalage: 0, obligatoire: true, reference: "L1234-19" },
  { code: "attestation", libelle: "Attestation France Travail transmise (DSN)", decalage: 0, obligatoire: true, reference: "R1234-9" },
  { code: "solde_tout_compte", libelle: "Reçu pour solde de tout compte signé et remis", decalage: 0, obligatoire: true, reference: "L1234-20" },
  { code: "fiche", libelle: "Date de fin renseignée sur la fiche collaborateur", decalage: 0, obligatoire: true },
];

export const MOTIFS_DEPART = [
  { code: "demission", libelle: "Démission" }, { code: "rupture_conventionnelle", libelle: "Rupture conventionnelle" }, { code: "licenciement", libelle: "Licenciement" },
  { code: "fin_cdd", libelle: "Fin de CDD ou de mission" }, { code: "fin_alternance", libelle: "Fin d'alternance (apprentissage ou professionnalisation)" }, { code: "fin_periode_essai", libelle: "Fin de période d'essai" }, { code: "retraite", libelle: "Départ ou mise à la retraite" },
  { code: "mutation", libelle: "Mutation" }, { code: "autre", libelle: "Autre" },
] as const;
export const libelleMotifDepart = (code: string) => MOTIFS_DEPART.find((m) => m.code === code)?.libelle ?? code;

export const echeanceCycle = (t: TacheCycle, reference: string): string => ajouterJours(reference, t.decalage);
export const obligatoiresDepart = () => TACHES_DEPART.filter((t) => t.obligatoire).map((t) => t.code);

export interface TacheVueCycle extends TacheCycle { echeance: string; faite: boolean; enRetard: boolean }
export function vueCycle(liste: readonly TacheCycle[], reference: string, faites: readonly string[], jour: string): TacheVueCycle[] {
  return liste.map((t) => { const echeance = echeanceCycle(t, reference); const faite = faites.includes(t.code); return { ...t, echeance, faite, enRetard: !faite && t.obligatoire && echeance < jour }; });
}
export const avancement = (v: TacheVueCycle[]) => ({ faites: v.filter((t) => t.faite).length, total: v.length, obligatoiresRestantes: v.filter((t) => t.obligatoire && !t.faite).length, enRetard: v.filter((t) => t.enRetard).length });

/** Saisie du formulaire « Ouvrir un départ » : l'identifiant, la date et le motif sont revalidés ici, l'état « actif » est relu en base. */
export function validerDepart(brut: Record<string, unknown>): { ok: true; v: { id: number; date: string; motif: string } } | { ok: false; champs: Record<string, string> } {
  const champs: Record<string, string> = {};
  const id = Number(brut.idCollaborateur);
  const date = typeof brut.date === "string" ? brut.date.trim() : "";
  const motif = typeof brut.motif === "string" ? brut.motif : "";
  if (!Number.isInteger(id) || id <= 0) champs.idCollaborateur = "Choisis la personne qui part.";
  if (!estDateIso(date)) champs.date = "Saisis la date de départ.";
  if (!MOTIFS_DEPART.some((m) => m.code === motif)) champs.motif = "Choisis un motif de la liste.";
  return Object.keys(champs).length ? { ok: false, champs } : { ok: true, v: { id, date, motif } };
}
