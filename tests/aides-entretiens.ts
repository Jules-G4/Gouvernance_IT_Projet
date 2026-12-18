/** Aides des tests du module Entretiens : base PGlite avec toutes les migrations et le fichier de collaborateurs fictifs (docs/donnees/collaborateurs.csv). */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { PersonneAbs } from "@/lib/absences/valideur";
import { calculerEvaluateurs } from "@/lib/entretiens/regles";
import { dateDuJourParis } from "@/lib/import/outils";

const RACINE = path.resolve(__dirname, "..");
export const uid = (id: number) => `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`;

export async function baseEntretiens(avecAuth = false): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  const dossier = path.join(RACINE, "supabase", "migrations");
  for (const f of readdirSync(dossier).sort()) await db.exec(readFileSync(path.join(dossier, f), "utf8"));
  await chargerCollaborateurs(db, avecAuth);
  return db;
}

export async function chargerCollaborateurs(db: PGlite, avecAuth: boolean) {
  const lignes = readFileSync(path.join(RACINE, "docs", "donnees", "collaborateurs.csv"), "utf-8").split(/\r?\n/).filter(Boolean).slice(1);
  for (const l of lignes) {
    const c = l.split(",");
    const id = Number(c[0]);
    if (avecAuth) await db.query("insert into auth.users (id) values ($1)", [uid(id)]);
    await db.query(
      `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces,niveau_formation,competences_cles,date_fin_contrat,auth_user_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'Cadre',$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
      [id, c[1], c[2], `${id}@x.fr`, c[4], c[5], c[6], c[7], c[8], c[9], c[10], c[11], c[12] || null, c[13] || null, c[14] || null, c[15], c[16] || null, c[17] || null, c[18] || null, avecAuth ? uid(id) : null],
    );
  }
}

export async function personnesAbs(db: PGlite): Promise<Map<number, PersonneAbs>> {
  const r = (await db.query("select id_collaborateur, id_manager, profil_acces, date_embauche::text, date_fin_contrat::text, code_service, type_contrat from collaborateurs")).rows as Record<string, never>[];
  return new Map(r.map((x) => [x.id_collaborateur as number, {
    id: x.id_collaborateur, idManager: x.id_manager, profil: x.profil_acces, dateEmbauche: x.date_embauche, dateFin: x.date_fin_contrat, codeService: x.code_service, typeContrat: x.type_contrat,
  } as PersonneAbs]));
}

export const evaluateurs = async (db: PGlite) => calculerEvaluateurs(await personnesAbs(db), dateDuJourParis());

/**
 * Faux client Supabase ADOSSÉ à la base PGlite : exécute les mêmes requêtes que le serveur (from/select/eq/in/order/limit, rpc) contre les vraies
 * tables et fonctions des migrations. Les services du module sont ainsi testés de bout en bout, règles de base comprises.
 */
export function clientPglite(db: PGlite) {
  const from = (table: string) => {
    let cols = "*";
    const filtres: string[] = [];
    const vals: unknown[] = [];
    let ordre = "";
    let limite = "";
    let un = false;
    const b: Record<string, unknown> = {};
    const val = (v: unknown) => { vals.push(v); return `$${vals.length}`; };
    b.select = (c = "*") => { cols = c; return b; };
    b.eq = (c: string, v: unknown) => { filtres.push(`${c} = ${val(v)}`); return b; };
    b.in = (c: string, arr: unknown[]) => { filtres.push(arr.length ? `${c} in (${arr.map(val).join(",")})` : "false"); return b; };
    b.neq = (c: string, v: unknown) => { filtres.push(`${c} <> ${val(v)}`); return b; };
    b.gte = (c: string, v: unknown) => { filtres.push(`${c} >= ${val(v)}`); return b; };
    b.lte = (c: string, v: unknown) => { filtres.push(`${c} <= ${val(v)}`); return b; };
    b.order = (c: string, o?: { ascending?: boolean }) => { ordre = ` order by ${c} ${o?.ascending === false ? "desc" : "asc"}`; return b; };
    b.limit = (n: number) => { limite = ` limit ${Number(n)}`; return b; };
    b.maybeSingle = () => { un = true; return exec(); };
    b.single = () => { un = true; return exec(); };
    const exec = async () => {
      try {
        const sql = `select to_jsonb(x) as j from (select ${cols} from public.${table}${filtres.length ? ` where ${filtres.join(" and ")}` : ""}${ordre}${un ? " limit 1" : limite}) x`;
        const r = (await db.query(sql, vals)).rows.map((x) => (x as { j: Record<string, unknown> }).j);
        return { data: un ? r[0] ?? null : r, error: null };
      } catch (e) { return { data: null, error: e as Error }; }
    };
    b.then = (ok: (v: unknown) => unknown, ko?: (e: unknown) => unknown) => exec().then(ok, ko);
    return b;
  };
  const rpc = async (nom: string, args: Record<string, unknown>) => {
    try {
      const cles = Object.keys(args);
      const sql = `select public.${nom}(${cles.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`;
      const params = cles.map((k) => (args[k] !== null && typeof args[k] === "object" ? JSON.stringify(args[k]) : args[k]));
      try {
        const r = await db.query(sql, params);
        return { data: (r.rows[0] as { r: unknown }).r, error: null };
      } catch (e) {
        // PostgREST accepte un tableau JSON pour un paramètre integer[] ; PGlite veut un littéral {1,2} : nouvel essai seulement pour les tableaux de nombres
        if (!cles.some((k) => Array.isArray(args[k]))) throw e;
        const params2 = cles.map((k, i) => (Array.isArray(args[k]) && (args[k] as unknown[]).every((x) => typeof x === "number") ? `{${(args[k] as number[]).join(",")}}` : params[i]));
        const r = await db.query(sql, params2);
        return { data: (r.rows[0] as { r: unknown }).r, error: null };
      }
    } catch (e) { return { data: null, error: e as Error }; }
  };
  return { from, rpc };
}
