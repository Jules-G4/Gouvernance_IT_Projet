/** Faux client Supabase en mémoire pour tester les contrôles de droit du module Recrutement sans base (les règles de la base sont testées avec PGlite). */
import { vi } from "vitest";
import type { CtxRec } from "@/lib/recrutement/contexte";

export const OFFRE = "11111111-1111-4111-8111-111111111111";
export const CARTE = "22222222-2222-4222-8222-222222222222";

export interface Monde { tables: Record<string, Record<string, unknown>[]>; appels: { nom: string; args: Record<string, unknown> }[]; reponses: Record<string, unknown> }

export function monde(): Monde {
  return {
    tables: {
      offres_emploi: [{ id: OFFRE, intitule: "Chargé(e) de paie", id_manager: 1002, statut: "publiee", date_publication: "2026-12-14", date_cloture: "2027-01-29" }],
      notes_candidature: [{ id: "n1", candidature_id: CARTE, cree_le: "2027-01-07T14:10:00Z", auteur_id: 1002, auteur_libelle: "Adrien FRANCOIS", texte: "Bonne maîtrise de la paie", entretien_id: null }],
      historique_candidature: [], entretiens_recrutement: [], collaborateurs: [],
      candidatures: [{ id: CARTE, offre_id: OFFRE, cv_type: "pdf", cv_chemin: "o/f.pdf", cv_nom: "cv.pdf", cv_lien: null, refuse_le: null, nom: "MARCHAND", prenom: "Léa", email: "lea.marchand@example.org", telephone: "06 39 98 00 01", source: "LinkedIn", date_candidature: "2026-12-15", colonne: "Nouveau", competences: ["SIRH"] }],
    },
    appels: [],
    reponses: {},
  };
}

export function faussaire(m: Monde) {
  const from = (table: string) => {
    const filtres: ((r: Record<string, unknown>) => boolean)[] = [];
    const b: Record<string, unknown> = {};
    const lignes = () => (m.tables[table] ?? []).filter((r) => filtres.every((f) => f(r)));
    const chaine = () => b;
    b.select = chaine; b.order = chaine; b.limit = chaine;
    b.eq = (c: string, v: unknown) => { filtres.push((r) => r[c] === v); return b; };
    b.gte = (c: string, v: string) => { filtres.push((r) => String(r[c]) >= v); return b; };
    b.lte = (c: string, v: string) => { filtres.push((r) => String(r[c]) <= v); return b; };
    b.in = (c: string, v: unknown[]) => { filtres.push((r) => v.includes(r[c])); return b; };
    b.maybeSingle = async () => ({ data: lignes()[0] ?? null, error: null });
    b.single = async () => ({ data: lignes()[0] ?? null, error: null });
    b.then = (ok: (v: unknown) => unknown) => ok({ data: lignes(), error: null, count: lignes().length });
    return b;
  };
  const storage = { from: () => ({ upload: async () => ({ error: null }), remove: async () => ({ error: null }), createSignedUrl: async (c: string) => ({ data: { signedUrl: `https://stockage.test/${c}?jeton=x` }, error: null }) }) };
  return {
    from, storage,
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
  vi.doMock("@/lib/supabase/admin", () => ({ adminServeur: () => faussaire(m), motDePasseDemo: () => null }));
};
