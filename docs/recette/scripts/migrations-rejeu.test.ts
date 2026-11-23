// @vitest-environment node
/** testeur-qa : rejoue chaque migration une 2e fois sur PGlite (après les 18) pour dire lesquelles sont rejouables sans erreur (sert à demo-en-ligne.md). */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { it } from "vitest";
it("rejeu", async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid()); create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$; grant usage on schema public, auth to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  const d = path.resolve("supabase/migrations"); const f = readdirSync(d).sort(); const res: string[] = [];
  for (const x of f) await db.exec(readFileSync(path.join(d, x), "utf8"));
  for (const x of f) { try { await db.exec(readFileSync(path.join(d, x), "utf8")); res.push(`${x} : rejouable`); } catch (e) { res.push(`${x} : ERREUR ${(e as Error).message.slice(0, 70)}`); } }
  writeFileSync((process.env.OUT ?? "/tmp") + "/note-rejeu.txt", res.join("\n"));
}, 120000);
