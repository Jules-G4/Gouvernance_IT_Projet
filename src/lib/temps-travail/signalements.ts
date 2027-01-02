/**
 * Signalement de charge, de repos ou de déconnexion (RG-GTA-214 à 217, D-706). Sans Next.js ni Supabase : le dépôt est injecté.
 * Le collaborateur signale à son manager direct (ou au RH s'il n'a pas de manager) ; seuls eux lisent le message. Aucun solde ni calcul d'heures.
 * Jamais de signalement pour autrui ; la prise en compte est réservée au destinataire, jamais à l'auteur.
 */
import type { ContexteTT, PersonneTT } from "./services";

export const NATURES = ["charge", "repos", "deconnexion"] as const;
export type NatureSignalement = (typeof NATURES)[number];
export const MESSAGE_MAX = 500;

export interface SignalementLigne { id: string; idCollaborateur: number; nature: NatureSignalement; message: string | null; statut: "nouveau" | "pris_en_compte"; creeLe: string }
export interface DepotSignalement {
  personne(id: number): Promise<(PersonneTT & { idManager: number | null; prenom: string; nom: string; destinataire?: string }) | null>;
  mes(id: number): Promise<SignalementLigne[]>;
  creer(a: { id: number; nature: NatureSignalement; message: string | null }): Promise<{ ok: boolean; code?: string }>;
  signalement(id: string): Promise<SignalementLigne | null>;
  recus(idManager: number | null): Promise<(SignalementLigne & { prenom: string; nom: string; managerInactif?: boolean })[]>;
  prendreEnCompte(a: { id: string; auteur: number }): Promise<{ ok: boolean; code?: string }>;
}
export type ContexteSignalement = Omit<ContexteTT, "depot"> & { depot: DepotSignalement };
const refuse = { statut: "refuse" } as const;
export type Echec = { statut: "echec"; message: string };

export const natureValide = (n: unknown): n is NatureSignalement => typeof n === "string" && (NATURES as readonly string[]).includes(n);

export async function mesSignalements(c: ContexteSignalement): Promise<{ statut: "ok"; lignes: SignalementLigne[] }> {
  return { statut: "ok", lignes: await c.depot.mes(c.moi.id) };
}

export async function creerSignalement(c: ContexteSignalement, nature: unknown, message: unknown): Promise<{ statut: "ok" } | Echec | typeof refuse> {
  if (c.vue !== "collaborateur" || !natureValide(nature)) return refuse; // RG-GTA-221 : le formulaire n'existe que dans la vue Collaborateur
  const m = typeof message === "string" ? message.trim() : "";
  if (m.length > MESSAGE_MAX) return { statut: "echec", message: `Le message fait ${MESSAGE_MAX} caractères au plus.` };
  const p = await c.depot.personne(c.moi.id);
  if (!p) return refuse;
  const r = await c.depot.creer({ id: c.moi.id, nature, message: m || null });
  if (!r.ok) return { statut: "echec", message: r.code === "limite" ? "Tu as déjà envoyé 5 signalements aujourd'hui. Réessaie demain." : "L'envoi n'a pas abouti. Réessaie." };
  return { statut: "ok" };
}

/** Destinataires : manager direct en vue manager ; RH_ADMIN en vue RH pour les personnes sans manager. Jamais ses propres signalements. */
export async function signalementsRecus(c: ContexteSignalement): Promise<{ statut: "ok"; lignes: (SignalementLigne & { prenom: string; nom: string })[] } | typeof refuse> {
  const manager = c.moi.profil === "MANAGER" && c.vue === "manager";
  const rh = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  if (!manager && !rh) return refuse;
  return { statut: "ok", lignes: (await c.depot.recus(manager ? c.moi.id : null)).filter((l) => l.idCollaborateur !== c.moi.id) };
}

export async function prendreEnCompte(c: ContexteSignalement, id: unknown): Promise<{ statut: "ok" } | Echec | typeof refuse> {
  if (typeof id !== "string") return refuse;
  const s = await c.depot.signalement(id);
  if (!s || s.idCollaborateur === c.moi.id) return refuse;
  const p = await c.depot.personne(s.idCollaborateur);
  if (!p) return refuse;
  const ok = (c.moi.profil === "MANAGER" && c.vue === "manager" && p.idManager === c.moi.id) || (c.moi.profil === "RH_ADMIN" && c.vue === "rh" && p.idManager === null);
  if (!ok) return refuse;
  const r = await c.depot.prendreEnCompte({ id, auteur: c.moi.id });
  if (!r.ok) return { statut: "echec", message: r.code === "deja_traite" ? "Ce signalement est déjà pris en compte." : "L'opération n'a pas abouti. Réessaie." };
  return { statut: "ok" };
}

/** RG-GTA-225 : à qui mes signalements sont adressés (texte prêt à afficher) ; null si inconnu. */
export async function destinataireDeMesSignalements(c: ContexteSignalement): Promise<string | null> {
  return (await c.depot.personne(c.moi.id))?.destinataire ?? null;
}
