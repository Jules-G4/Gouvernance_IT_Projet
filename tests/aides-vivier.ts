/** Aides des tests du vivier : base PGlite complète, stockage privé en mémoire, offres et cartes fictives (Karim BENALI, Léa MARCHAND, Julie ROUSSEAU). */
import type { PGlite } from "@electric-sql/pglite";
import { expect } from "vitest";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { clientPglite } from "./aides-entretiens";

/** Stockage privé simulé : un dictionnaire par espace ; les adresses temporaires disent leur durée. */
export function stockageMemoire() {
  const espaces = new Map<string, Map<string, Uint8Array>>();
  const de = (b: string) => { if (!espaces.has(b)) espaces.set(b, new Map()); return espaces.get(b)!; };
  const echecsSuppression = new Set<string>();
  const storage = {
    from: (b: string) => ({
      upload: async (chemin: string, octets: Uint8Array) => { if (de(b).has(chemin)) return { error: new Error("existe") }; de(b).set(chemin, octets); return { error: null }; },
      download: async (chemin: string) => { const o = de(b).get(chemin); return o ? { data: new Blob([o as BlobPart]), error: null } : { data: null, error: new Error("absent") }; },
      remove: async (chemins: string[]) => { for (const c of chemins) { if (echecsSuppression.has(`${b}/${c}`)) return { error: new Error("panne") }; de(b).delete(c); } return { error: null }; },
      list: async () => ({ data: [...de(b).keys()].map((name) => ({ name })), error: null }),
      createSignedUrl: async (chemin: string, duree: number) => (de(b).has(chemin) ? { data: { signedUrl: `https://stockage.test/${b}/${chemin}?duree=${duree}` }, error: null } : { data: null, error: new Error("absent") }),
    }),
  };
  return { storage, espaces, de, echecsSuppression };
}

export const PDF = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10]);

/** Les fonctions du vivier reçoivent des tableaux de texte : le vrai service les accepte en JSON, le faux client les écrit comme un tableau PostgreSQL. */
const litteral = (v: unknown) => (Array.isArray(v) ? `{${v.map((x) => `"${String(x).replace(/(["\\])/g, "\\$1")}"`).join(",")}}` : v);

export function brancherClient(db: PGlite) {
  const s = stockageMemoire();
  const base = clientPglite(db);
  const rpc = (nom: string, args: Record<string, unknown>) => base.rpc(nom, Object.fromEntries(Object.entries(args).map(([k, v]) => [k, litteral(v)])));
  (globalThis as unknown as { __client: unknown }).__client = { ...base, rpc, storage: s.storage };
  return s;
}

export const q = async (db: PGlite, sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
export const nb = async (db: PGlite, sql: string, p: unknown[] = []) => Number((await q(db, sql, p))[0].n);

export const ctxRec = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"], dateRef: string): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});

const OFFRE = {
  intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d",
  profil_recherche: "p", competences: ["SIRH"], poste_reference: "Gestionnaire paie", id_manager: "1002", date_cloture: "2099-12-31",
};
export async function offrePubliee(db: PGlite, v: Record<string, unknown> = {}): Promise<string> {
  const o = (await q(db, "select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify({ ...OFFRE, ...v })]))[0].r as { id: string };
  const p = (await q(db, "select rec_publier_offre($1, 1091, 'RH') as r", [o.id]))[0].r as { ok: boolean };
  expect(p.ok).toBe(true);
  return o.id;
}

let n = 0;
/** Une carte Refusée (motif « Compétences insuffisantes », commentaire, note) ; avec un CV PDF dans l'espace des candidatures si `cv`. */
export async function carteRefusee(db: PGlite, s: ReturnType<typeof stockageMemoire>, offre: string, o: { nom?: string; prenom?: string; email?: string; cv?: boolean; lienCv?: string } = {}): Promise<string> {
  n++;
  const email = o.email ?? `c${n}@example.org`;
  const r = (await q(db, "select rec_creer_candidature($1,$2,$3,$4,'06 00 00 00 00','LinkedIn', public.date_du_jour_paris(), array['SIRH','Recrutement'],1091,'RH') as r", [offre, o.nom ?? "BENALI", o.prenom ?? "Karim", email]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  if (o.cv) {
    const chemin = `${offre}/${crypto.randomUUID()}.pdf`;
    s.de("cv-candidats").set(chemin, PDF);
    await db.query("update candidatures set cv_type='pdf', cv_chemin=$2, cv_nom='cv-karim-benali.pdf' where id=$1", [r.id, chemin]);
  }
  if (o.lienCv) await db.query("update candidatures set cv_type='lien', cv_lien=$2 where id=$1", [r.id, o.lienCv]);
  await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1, 'NOTE-SECRETE-ENTRETIEN', 1002, 'Adrien FRANCOIS')", [r.id]);
  const d = (await q(db, "select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Compétences insuffisantes','COMMENTAIRE-SECRET-REFUS',null) as r", [r.id]))[0].r as { ok: boolean };
  expect(d.ok).toBe(true);
  return r.id;
}
