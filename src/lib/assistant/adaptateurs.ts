/**
 * Branchement serveur de l'assistant : identité, rôle, statut et vue relus côté serveur (contexteAbsences), limite de débit, journal.
 * SERVEUR UNIQUEMENT. Aucune donnée personnelle dans le journal : code de la question, rôle, vue, résultat.
 */
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { adminServeur } from "@/lib/supabase/admin";
import { sourcesDepuisServices, type LecteursIdentite } from "./sources";
import type { ContexteAssistant, JournalAssistant } from "./types";

const limiteur = {
  async consommer(cle: string, max: number): Promise<boolean> {
    const a = adminServeur();
    if (!a) return false; // sans limiteur disponible, on refuse plutôt que de laisser passer sans limite
    const { data, error } = await a.rpc("consommer_debit", { p_cle: cle, p_max: max });
    return !error && data === true;
  },
};

/** Adresses professionnelles des personnes désignées par les calculs d'identité (manager direct, contacts RH) : jamais une autre colonne. */
const lecteurs: LecteursIdentite = {
  async emails(ids) {
    const a = adminServeur();
    const m = new Map<number, string>();
    if (!a || ids.length === 0) return m;
    const { data } = await a.from("collaborateurs").select("id_collaborateur, email").in("id_collaborateur", ids.slice(0, 10));
    for (const r of data ?? []) if (r.email) m.set(r.id_collaborateur, r.email);
    return m;
  },
};

/** Journal minimal vers les journaux du serveur (code, rôle, vue, résultat). Persistance en base : après les migrations. */
const journal: JournalAssistant = {
  async noter(e) {
    console.info(JSON.stringify({ evenement: "assistant", ...e, date: new Date().toISOString() }));
  },
};

export type EtatAssistant = { etat: "actif"; ctx: ContexteAssistant } | { etat: "anonyme" } | { etat: "inactif" } | { etat: "erreur" };

export async function contexteAssistant(): Promise<EtatAssistant> {
  const c = await contexteAbsences();
  if (c.etat !== "actif") return c;
  const { moi, vue, dateRef } = c.ctx;
  const rec: CtxRec = { moi: { id: moi.id, profil: moi.profil, prenom: moi.prenom, nom: moi.nom }, vue, dateRef, libelle: `${moi.prenom} ${moi.nom}`, estRh: moi.profil === "RH_ADMIN" && vue === "rh" };
  return { etat: "actif", ctx: { moi: { id: moi.id, profil: moi.profil }, vue, limiteur, journal, sources: sourcesDepuisServices(c.ctx, rec, lecteurs) } };
}
