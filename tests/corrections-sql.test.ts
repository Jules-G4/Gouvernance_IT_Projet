/**
 * Fonction SQL de correction d'un avertissement, jouée sur une vraie base PostgreSQL embarquée (PGlite) avec les migrations du dépôt.
 * Elle porte « fiche, trace, journal et nouveaux avertissements changent ensemble, une seule fois » (RG-GTA-91 point 5, CT-COR-06, 07, 08).
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const erreur = async (sql: string, p: unknown[] = []) => { try { await db.query(sql, p); return null; } catch (e) { return (e as Error).message; } };
let importId = "";

const personne = (id: number, naissance = "1997-03-25", fin: string | null = null, mgr: number | null = null) =>
  db.query(
    `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces,date_fin_contrat)
     values ($1,'N','P',$2,$3,'2016-03-01','CDI','RH','x','x','Cadre',3000,1,10,2,$5,'COLLABORATEUR',$4)`,
    [id, `${id}@x.fr`, naissance, fin, mgr],
  );
const anomalie = async (id: number, code = "M-IMP-51") =>
  Number((await q(`insert into anomalies_import (import_id, ordre, ligne, id_collaborateur, colonne, valeur, niveau, code, raison, action) values ($1, 1, 2, $2, 'date_naissance', 'valeur masquée', 'avertissement', $3, 'r', 'a') returning id`, [importId, id, code]))[0].id);
const appliquer = async (a: number, type: string, auteur: number, id: number, colonnes: object, attendu: object, extra: { journal?: object[]; nouveaux?: object[]; motif?: string | null } = {}) =>
  (await q(`select appliquer_correction_avertissement($1,$2,$3,'Auteur',$4,$5::jsonb,$6::jsonb,$7::jsonb,$8,null,$9::jsonb,$10::jsonb) as r`, [
    a, type, auteur, id, JSON.stringify(colonnes), JSON.stringify(attendu), JSON.stringify([{ colonne: "x", avant: "a", apres: "b" }]), extra.motif ?? null,
    JSON.stringify(extra.journal ?? []), JSON.stringify(extra.nouveaux ?? []),
  ]))[0].r as Record<string, unknown>;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  importId = String((await q("insert into imports (auteur_libelle, nom_fichier, taille_octets, empreinte_sha256, statut) values ('x','f.csv',1,'h','en_cours') returning id"))[0].id);
  await personne(1077, "2005-03-25");
  await personne(1054, "1967-04-21", null);
  await personne(1004, "1986-12-22", null, null);
});
afterAll(async () => { await db.close(); });

describe("appliquer_correction_avertissement (RG-GTA-90 à 92)", () => {
  it("correction : fiche mise à jour, trace écrite, journal sensible (valeurs réelles pour le RH seulement), solde intact", async () => {
    const a = await anomalie(1077);
    const r = await appliquer(a, "corrige", 1091, 1077, { date_naissance: "1997-03-25" }, { date_naissance: "2005-03-25" }, { journal: [{ champ: "date_naissance", ancienne: "2005-03-25", nouvelle: "1997-03-25" }] });
    expect(r.statut).toBe("ok");
    expect((await q("select date_naissance::text as d, solde_cp from collaborateurs where id_collaborateur = 1077"))[0]).toEqual({ d: "1997-03-25", solde_cp: "10.00" });
    expect(await q("select type, auteur_id, id_collaborateur from corrections_avertissements where anomalie_id = $1", [a])).toEqual([{ type: "corrige", auteur_id: 1091, id_collaborateur: 1077 }]);
    expect((await q("select champ, origine from journal_modifications where id_collaborateur = 1077"))[0].champ).toBe("date_naissance");
  });
  it("RG-GTA-91 point 5 : une seconde correction du même avertissement est refusée « deja » (une seule trace)", async () => {
    const a = await anomalie(1077);
    expect((await appliquer(a, "corrige", 1093, 1077, { date_naissance: "1990-01-01" }, { date_naissance: "1997-03-25" })).statut).toBe("ok");
    const r = await appliquer(a, "corrige", 1091, 1077, { date_naissance: "1991-01-01" }, { date_naissance: "1990-01-01" });
    expect(r).toMatchObject({ statut: "deja", par_id: 1093 });
    expect(await q("select 1 from corrections_avertissements where anomalie_id = $1", [a])).toHaveLength(1);
    expect((await q("select date_naissance::text as d from collaborateurs where id_collaborateur = 1077"))[0].d).toBe("1990-01-01");
  });
  it("CT-COR-08 : la fiche a bougé entre-temps (valeur attendue différente) : refus « modifiee », rien d'écrit", async () => {
    const a = await anomalie(1054, "M-IMP-49");
    const r = await appliquer(a, "corrige", 1091, 1054, { date_fin_contrat: "2027-03-31" }, { date_fin_contrat: "2026-01-01" });
    expect(r.statut).toBe("modifiee");
    expect(await q("select 1 from corrections_avertissements where anomalie_id = $1", [a])).toHaveLength(0);
    expect((await q("select date_fin_contrat from collaborateurs where id_collaborateur = 1054"))[0].date_fin_contrat).toBeNull();
  });
  it("RG-GTA-91 : la date de fin peut être supprimée (null) et l'id_manager changé ; nouveaux avertissements ajoutés au rapport « issus d'une correction »", async () => {
    const a = await anomalie(1004, "M-IMP-45");
    const r = await appliquer(a, "corrige", 1091, 1004, { id_manager: 1077 }, { id_manager: null }, {
      motif: "Autre", journal: [{ champ: "id_manager", ancienne: null, nouvelle: "1077" }],
      nouveaux: [{ colonne: "id_manager", valeur: "1077", code: "M-IMP-47", raison: "Le manager 1077 n'a pas le profil MANAGER.", action: "Importé ; profil inchangé." }],
    });
    expect(r.statut).toBe("ok");
    expect((await q("select id_manager from collaborateurs where id_collaborateur = 1004"))[0].id_manager).toBe(1077);
    const nouv = await q("select code, issu_correction from anomalies_import where import_id = $1 and issu_correction", [importId]);
    expect(nouv).toEqual([{ code: "M-IMP-47", issu_correction: true }]);
    expect((await q("select motif from corrections_avertissements where anomalie_id = $1", [a]))[0].motif).toBe("Autre");
  });
  it("vérification : aucune valeur modifiée ; une seconde vérification est refusée ; la correction reste possible après", async () => {
    const a = await anomalie(1054, "M-IMP-49");
    expect((await appliquer(a, "verifie", 1091, 1054, {}, {})).statut).toBe("ok");
    expect((await appliquer(a, "verifie", 1093, 1054, {}, {})).statut).toBe("deja");
    expect((await q("select date_fin_contrat from collaborateurs where id_collaborateur = 1054"))[0].date_fin_contrat).toBeNull();
    expect((await appliquer(a, "corrige", 1093, 1054, { date_fin_contrat: "2027-03-31" }, { date_fin_contrat: null })).statut).toBe("ok");
  });
  it("avertissement d'une autre fiche, ou inexistant : « introuvable », rien d'écrit", async () => {
    const a = await anomalie(1077);
    expect((await appliquer(a, "corrige", 1091, 1004, { date_naissance: "1990-01-01" }, {})).statut).toBe("introuvable");
    expect((await appliquer(999999, "corrige", 1091, 1077, {}, {})).statut).toBe("introuvable");
  });
});

describe("Base : traces non modifiables, droits fermés (RG-GTA-92, CT-COR-06, 11)", () => {
  it("la trace ne peut être ni modifiée ni supprimée, même avec les pleins droits", async () => {
    expect(await erreur("update corrections_avertissements set auteur_id = 1")).toMatch(/non modifiable/);
    expect(await erreur("delete from corrections_avertissements")).toMatch(/non modifiable/);
  });
  it("le rapport reste non modifiable (une anomalie existante ne peut pas être réécrite)", async () => {
    expect(await erreur("update anomalies_import set raison = 'autre'")).toMatch(/non modifiable/);
  });
  it("RLS activée sur la table des corrections ; la fonction n'est pas appelable par un utilisateur connecté", async () => {
    expect((await q("select relrowsecurity from pg_class where relname = 'corrections_avertissements'"))[0].relrowsecurity).toBe(true);
    const droits = await q("select has_function_privilege('authenticated', 'appliquer_correction_avertissement(bigint,text,integer,text,integer,jsonb,jsonb,jsonb,text,text,jsonb,jsonb)', 'execute') as a, has_function_privilege('service_role', 'appliquer_correction_avertissement(bigint,text,integer,text,integer,jsonb,jsonb,jsonb,text,text,jsonb,jsonb)', 'execute') as s");
    expect(droits[0]).toEqual({ a: false, s: true });
  });
  it("motif hors liste et commentaire de plus de 255 caractères refusés par la base", async () => {
    const a = await anomalie(1077);
    expect(await erreur("insert into corrections_avertissements (anomalie_id, import_id, id_collaborateur, type, motif, auteur_id, auteur_libelle) values ($1,$2,1077,'corrige','Divers',1,'x')", [a, importId])).toMatch(/check/);
    expect(await erreur("insert into corrections_avertissements (anomalie_id, import_id, id_collaborateur, type, commentaire, auteur_id, auteur_libelle) values ($1,$2,1077,'corrige',$3,1,'x')", [a, importId, "x".repeat(256)])).toMatch(/check/);
  });
});
