/** Faux client Supabase en mémoire pour tester les contrôles de droit du module Recrutement sans base (les règles de la base sont testées avec PGlite). */
import { vi } from "vitest";
import type { CtxRec } from "@/lib/recrutement/contexte";

export const OFFRE = "11111111-1111-4111-8111-111111111111";
export const ONBOARDING = "55555555-5555-4555-8555-555555555555";
export const CARTE = "22222222-2222-4222-8222-222222222222";

export interface Monde { tables: Record<string, Record<string, unknown>[]>; appels: { nom: string; args: Record<string, unknown> }[]; reponses: Record<string, unknown> }

export function monde(): Monde {
  return {
    tables: {
      offres_emploi: [{ id: OFFRE, intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", id_manager: 1002, statut: "publiee", date_publication: "2026-12-14", date_cloture: "2027-01-29", cree_par: 1091 }],
      notes_candidature: [{ id: "n1", candidature_id: CARTE, cree_le: "2027-01-07T14:10:00Z", auteur_id: 1002, auteur_libelle: "Adrien FRANCOIS", texte: "Bonne maîtrise de la paie", entretien_id: null }],
      historique_candidature: [], entretiens_recrutement: [], collaborateurs: [],
      onboardings: [{ id: ONBOARDING, candidature_id: CARTE, date_arrivee: "2027-01-04", integre_le: "2026-12-22T10:00:00Z", niveau_retenu: null, id_collaborateur: null, collaborateur_cree_le: null, collaborateur_cree_par_libelle: null }],
      taches_onboarding: [1, 2, 3, 4, 5, 6].map((n) => ({ onboarding_id: ONBOARDING, numero: n, cochee: n === 2, coche_le: n === 2 ? "2027-01-04T08:00:00Z" : null, coche_par_libelle: n === 2 ? "Adrien FRANCOIS" : null })),
      candidatures: [{ id: CARTE, offre_id: OFFRE, cv_type: "pdf", cv_chemin: "o/f.pdf", cv_nom: "cv.pdf", cv_lien: null, refuse_le: null, nom: "MARCHAND", prenom: "Léa", email: "lea.marchand@example.org", telephone: "06 39 98 00 01", source: "LinkedIn", date_candidature: "2026-12-15", colonne: "Nouveau", competences: ["SIRH"] }],
    },
    appels: [],
    reponses: {},
  };
}

export const appelsAuth: { nom: string; args: Record<string, unknown> }[] = [];

export function faussaire(m: Monde) {
  const from = (table: string) => {
    const filtres: ((r: Record<string, unknown>) => boolean)[] = [];
    const b: Record<string, unknown> = {};
    const lignes = () => (m.tables[table] ?? []).filter((r) => filtres.every((f) => f(r)));
    const chaine = () => b;
    b.select = chaine; b.order = chaine; b.limit = chaine;
    b.eq = (c: string, v: unknown) => { filtres.push((r) => r[c] === v); return b; };
    b.ilike = (c: string, v: string) => {
      // motif SQL minimal : « % » = suite quelconque, « \\x » = caractère littéral
      const re = new RegExp(`^${v.toLowerCase().replace(/\\(.)/g, "\u0000$1").split("").map((ch, i, a) => (a[i - 1] === "\u0000" ? ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : ch === "\u0000" ? "" : ch === "%" ? ".*" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("")}$`);
      filtres.push((r) => re.test(String(r[c]).toLowerCase())); return b;
    };
    b.gte = (c: string, v: string) => { filtres.push((r) => String(r[c]) >= v); return b; };
    b.lte = (c: string, v: string) => { filtres.push((r) => String(r[c]) <= v); return b; };
    b.not = (c: string, op: string, v: unknown) => { filtres.push((r) => op === "is" ? (v === null ? r[c] != null : r[c] !== v) : !String(v).replace(/[()]/g, "").split(",").includes(String(r[c]))); return b; };
    b.in = (c: string, v: unknown[]) => { filtres.push((r) => v.includes(r[c])); return b; };
    b.maybeSingle = async () => ({ data: lignes()[0] ?? null, error: null });
    b.single = async () => ({ data: lignes()[0] ?? null, error: null });
    b.upsert = (row: Record<string, unknown>) => { m.tables[table] = [...(m.tables[table] ?? []).filter((r) => r.cle !== row.cle), row]; return b; };
    let suppression = false;
    b.delete = () => { suppression = true; return b; };
    b.then = (ok: (v: unknown) => unknown) => {
      if (suppression) { const a = lignes(); m.tables[table] = (m.tables[table] ?? []).filter((r) => !a.includes(r)); return ok({ data: null, error: null }); }
      return ok({ data: lignes(), error: null, count: lignes().length });
    };
    return b;
  };
  const storage = { from: () => ({ upload: async () => ({ error: null }), remove: async () => ({ error: null }), createSignedUrl: async (c: string) => ({ data: { signedUrl: `https://stockage.test/${c}?jeton=x` }, error: null }) }) };
  return {
    from, storage,
    auth: { admin: {
      createUser: async (a: Record<string, unknown>) => { appelsAuth.push({ nom: "createUser", args: a }); return { data: { user: { id: "44444444-4444-4444-8444-444444444444" } }, error: null }; },
      deleteUser: async (id: string) => { appelsAuth.push({ nom: "deleteUser", args: { id } }); return { error: null }; },
      updateUserById: async (id: string, a: Record<string, unknown>) => { appelsAuth.push({ nom: "updateUserById", args: { id, ...a } }); return { error: null }; },
    } },
    rpc: async (nom: string, args: Record<string, unknown>) => {
      m.appels.push({ nom, args });
      if (nom === "consommer_debit") return { data: true, error: null };
      return { data: m.reponses[nom] ?? { ok: true }, error: null };
    },
  };
}

export const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: "N" }, vue, dateRef: "2026-12-16", libelle: `P N`, estRh: profil === "RH_ADMIN" && vue === "rh",
});

export const brancher = (m: Monde) => {
  vi.doMock("@/lib/supabase/admin", () => ({ adminServeur: () => faussaire(m), motDePasseDemo: () => "demo-test" }));
};
