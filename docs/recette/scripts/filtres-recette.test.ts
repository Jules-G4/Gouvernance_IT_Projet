// @vitest-environment node
// Recette locale des filtres et de la recherche par mots (D-111 à D-113) par testeur-qa. Attendus tirés de docs/regles/filtre-candidatures.md (RG-FIL-01 à 18)
// et docs/rgpd/filtre-candidatures.md (CT-FIL-01 à 24), jamais du résultat de l'application. Base PGlite (migrations du dépôt), données fictives uniquement.
//   npx vitest run --config docs/recette/scripts/vitest.recette.config.mts docs/recette/scripts/filtres-recette.test.ts
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "../../../tests/aides-entretiens";
import { brancherClient, ctxRec, nb, offrePubliee, q } from "../../../tests/aides-vivier";

const g = globalThis as unknown as { __client: unknown; __session: { id: number; profil: string; vue: string } | null; __etat?: string };
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("@/lib/absences/adaptateurs", () => ({
  contexteAbsences: async () => {
    const s = g.__session;
    if (g.__etat) return { etat: g.__etat };
    if (!s) return { etat: "anonyme" };
    return { etat: "actif", ctx: { moi: { id: s.id, profil: s.profil, prenom: "P", nom: `N${s.id}` }, vue: s.vue, dateRef: "2027-01-06" } };
  },
}));

import * as A from "@/app/(app)/recrutement/actions";
import { rechercherCandidatures, rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import { saisirCandidat } from "@/lib/recrutement/candidats";
import { ajouterAuVivier, listeVivier, reactiverVersOffre } from "@/lib/recrutement/vivier";
import { kanbanDe } from "@/lib/recrutement/candidats";

let db: PGlite;
let paie: string; let gestion: string; let vide: string;
const INCONNU = "00000000-0000-4000-8000-000000000999";
const J = "2027-01-06";
const RH = ctxRec(1091, "RH_ADMIN", "rh", J);
const M1002 = ctxRec(1002, "MANAGER", "manager", J);
const M1094 = ctxRec(1094, "MANAGER", "manager", J);
const session = (id: number, profil: string, vue: string) => { g.__etat = undefined; g.__session = { id, profil, vue }; };
const PROFILS: [string, number, string, string][] = [
  ["RH 1091 vue RH", 1091, "RH_ADMIN", "rh"], ["manager 1094 (Gestionnaire paie)", 1094, "MANAGER", "manager"], ["manager 1002 (Chargé(e) de paie)", 1002, "MANAGER", "manager"],
  ["collaborateur 1004", 1004, "COLLABORATEUR", "collaborateur"], ["RH 1091 vue manager", 1091, "RH_ADMIN", "manager"], ["RH 1091 vue collaborateur", 1091, "RH_ADMIN", "collaborateur"],
];
const NOMS = async (c: ReturnType<typeof ctxRec>, d: unknown) => { const r = await rechercherCandidatures(c, d); return r.statut === "ok" ? r.liste.lignes.map((l) => l.nom) : `${r.statut}${"code" in r ? ":" + r.code : ""}`; };

async function candidat(offre: string, nom: string, prenom: string, o: { source: string; date: string; colonne?: string; competences: string[] }) {
  const r = (await q(db, "select rec_creer_candidature($1,$2,$3,$4,'06 39 98 00 01','Autre', public.date_du_jour_paris(), $5,1091,'RH') as r", [offre, nom, prenom, `${prenom}.${nom}@example.org`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), o.competences]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  await db.query("update candidatures set date_candidature=$2, source=$3 where id=$1", [r.id, o.date, o.source]);
  if (o.colonne && o.colonne !== "Nouveau") await db.query("update candidatures set colonne=$2 where id=$1", [r.id, o.colonne]);
  return r.id;
}
let repere = 0;
const marquer = async () => { repere = Number((await q(db, "select coalesce(max(id),0) n from journal_recrutement"))[0].n); };
const journal = async () => await q(db, "select evenement, detail, offre_id, candidature_id, auteur_id from journal_recrutement where id > $1 order by id", [repere]);

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  paie = await offrePubliee(db);
  gestion = await offrePubliee(db, { intitule: "Gestionnaire paie", id_manager: "1094" });
  vide = await offrePubliee(db, { intitule: "Offre sans candidat", id_manager: "1002" });
  await candidat(paie, "MARCHAND", "Léa", { source: "LinkedIn", date: "2026-12-15", colonne: "Entretien planifié", competences: ["SIRH", "Paie", "Recrutement", "Excel"] });
  const k = await candidat(paie, "BENALI", "Karim", { source: "Indeed", date: "2026-12-16", colonne: "Refusé", competences: ["SIRH", "Recrutement"] });
  await db.query("update candidatures set motif_refus='Compétences insuffisantes', commentaire_refus='COMMENTAIRE-SECRET' where id=$1", [k]);
  await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1,'NOTE-SECRETE-ENTRETIEN',1002,'Adrien FRANCOIS')", [k]);
  await candidat(paie, "ROUSSEAU", "Julie", { source: "Cooptation", date: "2026-12-17", colonne: "Intégré", competences: ["Microsoft Excel", "Paie", "Négociation"] });
  await candidat(gestion, "TEST", "Samir", { source: "Autre", date: "2027-01-05", competences: ["Paie", "Excel"] });
}, 120000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); g.__etat = undefined; await marquer(); });

describe("QA-2 droits : 6 profils x 9 appels directs (actions serveur)", () => {
  // attendu par les règles : RG-FIL-01 et synthèse des droits
  const appels = (p: number) => ({
    tout: () => A.actionRechercheCandidatures({}),
    mot: () => A.actionRechercheCandidatures({ mots: ["paie"] }),
    offreGestion: () => A.actionRechercheCandidatures({ offres: [gestion] }),
    offreInconnue: () => A.actionRechercheCandidatures({ offres: [INCONNU] }),
    mixte: () => A.actionRechercheCandidatures({ offres: [paie, gestion] }),
    kanbanPaie: () => A.actionRechercheKanban(paie, { mots: ["paie"] }),
    kanbanGestion: () => A.actionRechercheKanban(gestion, { mots: ["paie"] }),
    vivier: () => A.actionListeVivier({}),
    vivierMot: () => A.actionListeVivier({ mots: ["paie"] }),
    _p: p,
  });
  const REFUS = { statut: "refuse" };
  for (const [nom, id, profil, vue] of PROFILS) {
    it(`${nom}`, async () => {
      session(id, profil, vue);
      const a = appels(id);
      const r = { tout: await a.tout(), mot: await a.mot(), offreGestion: await a.offreGestion(), offreInconnue: await a.offreInconnue(), mixte: await a.mixte(), kPaie: await a.kanbanPaie(), kGest: await a.kanbanGestion(), viv: await a.vivier(), vivMot: await a.vivierMot() } as Record<string, any>;
      const lignes = (x: any) => (x.statut === "ok" ? x.liste.lignes.map((l: any) => l.nom) : x.statut);
      if (id === 1091 && vue === "rh") {
        expect(lignes(r.tout)).toEqual(["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]);
        expect(r.tout.liste.total).toBe(4);
        expect(lignes(r.mot)).toEqual(["MARCHAND", "ROUSSEAU", "TEST"]);
        expect(lignes(r.offreGestion)).toEqual(["TEST"]);
        expect(r.offreInconnue).toEqual(REFUS);
        expect(lignes(r.mixte)).toEqual(["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]);
        expect(r.kPaie.statut).toBe("ok"); expect(r.kGest.statut).toBe("ok");
        expect(r.viv.statut).toBe("ok"); expect(r.vivMot.statut).toBe("ok");
      } else if (id === 1002) {
        expect(lignes(r.tout)).toEqual(["BENALI", "MARCHAND", "ROUSSEAU"]); expect(r.tout.liste.total).toBe(3);
        expect(lignes(r.mot)).toEqual(["MARCHAND", "ROUSSEAU"]); expect(r.mot.liste.total).toBe(3); // « 2 sur 3 »
        expect(r.offreGestion).toEqual(REFUS); expect(r.offreInconnue).toEqual(REFUS); expect(r.mixte).toEqual(REFUS);
        expect(r.kPaie.statut).toBe("ok"); expect(r.kGest).toEqual(REFUS);
        expect(r.viv).toEqual(REFUS); expect(r.vivMot).toEqual(REFUS);
      } else if (id === 1094) {
        expect(lignes(r.tout)).toEqual(["TEST"]); expect(r.tout.liste.total).toBe(1);
        expect(r.offreGestion.statut).toBe("ok"); expect(r.offreInconnue).toEqual(REFUS); expect(r.mixte).toEqual(REFUS);
        expect(r.kPaie).toEqual(REFUS); expect(r.kGest.statut).toBe("ok");
        expect(r.viv).toEqual(REFUS); expect(r.vivMot).toEqual(REFUS);
      } else {
        for (const [k, v] of Object.entries(r)) expect(v, `${nom} / ${k}`).toEqual(REFUS);
        expect(JSON.stringify(r)).not.toMatch(/MARCHAND|BENALI|ROUSSEAU|TEST|example|\d/);
      }
      void a;
    });
  }
  it("non connecté : « session » partout ; utilisateur inactif (simulé par le contexte) : « session »", async () => {
    g.__session = null; g.__etat = undefined;
    expect(await A.actionRechercheCandidatures({})).toEqual({ statut: "session" });
    expect(await A.actionRechercheKanban(paie, {})).toEqual({ statut: "session" });
    expect(await A.actionListeVivier({})).toEqual({ statut: "session" });
    g.__etat = "inactif";
    expect(await A.actionRechercheCandidatures({ mots: ["paie"] })).toEqual({ statut: "session" });
    g.__etat = undefined;
  });
  it("CT-FIL-05 : offre hors périmètre = offre inexistante = forme invalide : réponses identiques à l'octet, journal de même nature, sans identifiant ni nom", async () => {
    session(1002, "MANAGER", "manager");
    const formes: unknown[] = [[gestion], [INCONNU], ["pas-un-identifiant"], [123], [paie, gestion], [paie, INCONNU], "texte", {}];
    const reps: string[] = []; const traces: string[] = [];
    for (const f of formes) {
      await db.query("delete from limites_debit"); await marquer();
      reps.push(JSON.stringify(await A.actionRechercheCandidatures({ offres: f as string[] })));
      traces.push(JSON.stringify(await journal()));
    }
    expect(new Set(reps).size).toBe(1);
    expect(reps[0]).toBe('{"statut":"refuse"}');
    expect(new Set(traces).size).toBe(1);
    expect(traces[0]).toMatch(/acces_refuse/);
    expect(traces[0]).not.toMatch(new RegExp(`${gestion}|${INCONNU}|${paie}|Gestionnaire|TEST|Samir`));
    // Kanban : offre de 1094, inexistante, invalide
    const k = [JSON.stringify(await A.actionRechercheKanban(gestion, {})), JSON.stringify(await A.actionRechercheKanban(INCONNU, {})), JSON.stringify(await A.actionRechercheKanban("x", {}))];
    expect(new Set(k).size).toBe(1); expect(k[0]).toBe('{"statut":"refuse"}');
    // la page de l'offre (Kanban) : même refus
    const kg = await kanbanDe(M1002, gestion); const ki = await kanbanDe(M1002, INCONNU);
    expect(JSON.stringify(kg)).toBe(JSON.stringify(ki));
  });
  it("le périmètre précède les critères : une offre interdite avec un mot sensible, une étape fausse ou une date fausse reste un refus, jamais un message de critère", async () => {
    session(1002, "MANAGER", "manager");
    for (const d of [{ offres: [gestion], mots: ["handicap"] }, { offres: [gestion], etapes: ["Zorglub"] }, { offres: [gestion], du: "2026-13-45" }, { offres: [gestion], mots: ["a"] }, { offres: [gestion], tri: "pertinence" }]) {
      await db.query("delete from limites_debit");
      expect(await A.actionRechercheCandidatures(d)).toEqual({ statut: "refuse" });
    }
    session(1004, "COLLABORATEUR", "collaborateur");
    for (const d of [{ mots: ["handicap"] }, { mots: ["a"] }, { etapes: ["Zorglub"] }, { mots: ["a b c d e f g"] }]) expect(await A.actionRechercheCandidatures(d)).toEqual({ statut: "refuse" });
  });
  it("CT-FIL-03 : collaborateur 1004 avec ou sans mot : refus, trace de tentative, aucun candidat", async () => {
    session(1004, "COLLABORATEUR", "collaborateur");
    await A.actionRechercheCandidatures({}); await A.actionRechercheCandidatures({ mots: ["paie"] });
    const j = await journal();
    expect(j.length).toBeGreaterThanOrEqual(1);
    expect(j.every((x) => x.evenement === "acces_refuse" && x.auteur_id === 1004)).toBe(true);
    expect(JSON.stringify(j)).not.toMatch(/paie|MARCHAND/i);
  });
  it("CT-FIL-04 / 06 : appels directs aux SERVICES (sans les actions) par rôle x vue : refus identique", async () => {
    for (const c of [ctxRec(1091, "RH_ADMIN", "manager", J), ctxRec(1091, "RH_ADMIN", "collaborateur", J), ctxRec(1004, "COLLABORATEUR", "collaborateur", J), ctxRec(1002, "MANAGER", "collaborateur", J)]) {
      await db.query("delete from limites_debit");
      expect(await rechercherCandidatures(c, { mots: ["paie"] })).toEqual({ statut: "refuse" });
      expect(await rechercherDansKanban(c, paie, {})).toEqual({ statut: "refuse" });
      expect(await listeVivier(c, {})).toEqual({ statut: "refuse" });
    }
    // un MANAGER (profil) dont la vue active est « collaborateur » n'a aucun accès non plus
  });
  it("CT-FIL-08 : le supérieur 1094 ne retrouve aucun candidat de l'offre de 1002", async () => {
    session(1094, "MANAGER", "manager");
    const r = await A.actionRechercheCandidatures({ mots: ["marchand"] }) as any;
    expect(r.liste.lignes).toEqual([]); expect(r.liste.total).toBe(1);
  });
  it("manager rattaché à une offre vide : « Aucune candidature pour le moment » (total 0) ; 1002 voit les offres de son périmètre seulement dans le filtre Offre", async () => {
    const r = await rechercherCandidatures(M1002, {}) as any;
    expect(r.liste.offres.map((o: any) => o.intitule).sort()).toEqual(["Chargé(e) de paie", "Offre sans candidat"]);
    const r2 = await rechercherCandidatures(M1094, {}) as any;
    expect(r2.liste.offres.map((o: any) => o.intitule)).toEqual(["Gestionnaire paie"]);
  });
  it("réponse du serveur : ni e-mail, ni téléphone, ni note, ni motif, ni CV, ni score, ni rang, ni compétences (RG-FIL-04, 05, 08, CT-FIL-10)", async () => {
    const r = await rechercherCandidatures(RH, { mots: ["sirh"] }) as any;
    const j = JSON.stringify(r);
    expect(j).not.toMatch(/@|example|\b0[1-9][ .]?\d\d|NOTE-SECRETE|COMMENTAIRE|Compétences insuffisantes|cv|score|rang|rank|pertinence|relevance|match|pourcent|competences/i);
    expect(Object.keys(r.liste.lignes[0]).sort()).toEqual(["dateCandidature", "etape", "id", "nom", "offre", "offreId", "ouverte", "prenom", "source"]);
    const k = JSON.stringify(await rechercherDansKanban(RH, paie, { mots: ["sirh"] }));
    expect(k).not.toMatch(/@|example|score|rang|pertinence|NOTE|nom|prenom/i); // seulement des identifiants
  });
});

describe("QA-3 recherche par mots (RG-FIL-02 à 06)", () => {
  const cas: [string, unknown, string[] | string][] = [
    ["excel", { mots: ["excel"] }, ["MARCHAND", "ROUSSEAU", "TEST"]],
    ["EXCEL (casse)", { mots: ["EXCEL"] }, ["MARCHAND", "ROUSSEAU", "TEST"]],
    ["texte brut « excel » (chaîne)", { mots: "excel" }, ["MARCHAND", "ROUSSEAU", "TEST"]],
    ["cel (milieu de mot)", { mots: ["cel"] }, []],
    ["cxel / fautes", { mots: ["exel"] }, []],
    ["recruter (racine)", { mots: ["recruter"] }, []],
    ["recruteme (début)", { mots: ["recruteme"] }, ["BENALI", "MARCHAND"]],
    ["NEGOCIA", { mots: ["NEGOCIA"] }, ["ROUSSEAU"]],
    ["neg", { mots: ["neg"] }, ["ROUSSEAU"]],
    ["negociation / Négociation", { mots: ["Négociation"] }, ["ROUSSEAU"]],
    ["PAIE sirh (ET)", { mots: "PAIE sirh" }, ["MARCHAND"]],
    ["sirh recruteme (ET)", { mots: "sirh recruteme" }, ["BENALI", "MARCHAND"]],
    ["marchand lea (ordre)", { mots: "marchand lea" }, ["MARCHAND"]],
    ["LÉA (accent, casse)", { mots: "LÉA" }, ["MARCHAND"]],
    ["lea.marc (e-mail : cherché comme mots nom)", { mots: "lea.marc" }, ["MARCHAND"]],
    ["paie   excel (espaces multiples)", { mots: "paie   excel" }, ["MARCHAND", "ROUSSEAU", "TEST"]],
    ["example (e-mail)", { mots: ["example"] }, []],
    ["lea.marchand@example.org (e-mail entier)", { mots: "lea.marchand@example.org" }, []],
    ["0639 (téléphone)", { mots: ["0639"] }, []],
    ["98 00 01", { mots: "98 00 01" }, []],
    ["insuffisantes (motif de refus)", { mots: ["insuffisantes"] }, []],
    ["secret / secrete (note, commentaire)", { mots: "secrete" }, []],
    ["entretien (note)", { mots: ["entretien"] }, []],
    ["cv-karim (CV)", { mots: "cv karim" }, []],
    ["samir test", { mots: "samir test" }, ["TEST"]],
    ["null", { mots: ["null"] }, []],
    ["undefined", { mots: ["undefined"] }, []],
    ["%%", { mots: ["%%"] }, ["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]],
    ["' OR 1=1 --", { mots: ["' OR 1=1 --"] }, "echec:FIL_COURT"],
    ["'; DROP TABLE candidatures; --", { mots: "'; DROP TABLE candidatures; --" }, []],
    ["<script>alert(1)</script>", { mots: "<script>alert(1)</script>" }, "echec:FIL_COURT"],
    ["<script> seul", { mots: "<script>" }, []],
    ["unicode ÉÀÇ ñoño (mots de 3 et 4 lettres après accents)", { mots: "ÉÀÇ ñoño" }, []],
    ["emoji", { mots: "😀😀" }, ["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]],
    ["1 lettre « p »", { mots: "p" }, "echec:FIL_COURT"],
    ["« é » seul", { mots: "é" }, "echec:FIL_COURT"],
    ["« C++ »", { mots: "C++" }, "echec:FIL_COURT"],
    ["espaces seuls", { mots: "     " }, ["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]],
    ["6 mots", { mots: "aa bb cc dd ee ff" }, "echec:FIL_TROP_MOTS"],
    ["5 mots", { mots: "aa bb cc dd ee" }, []],
    ["6 mots dont doublons (comptés une fois)", { mots: "excel excel EXCEL excel Excel excel" }, ["MARCHAND", "ROUSSEAU", "TEST"]],
    ["50 caractères exactement", { mots: "abcdefghi bcdefghij cdefghijk defghijkl efghijklmn" }, []],
    ["51 caractères", { mots: "abcdefghi bcdefghij cdefghijk defghijkl efghijklmno" }, "echec:FIL_TROP_LONG"],
    ["500 caractères", { mots: "a".repeat(500) }, "echec:FIL_TROP_LONG"],
    ["mots = nombre", { mots: 42 }, "echec:FIL_CRITERE"],
    ["mots = objet", { mots: { $ne: "x" } }, "echec:FIL_CRITERE"],
    ["mots = tableau mixte", { mots: ["paie", 5] }, "echec:FIL_CRITERE"],
    ["étape hors liste", { etapes: ["Zorglub"] }, "echec:FIL_CRITERE"],
    ["source hors liste", { sources: ["Facebook"] }, "echec:FIL_CRITERE"],
    ["tri hors liste (pertinence)", { tri: "pertinence" }, "echec:FIL_CRITERE"],
    ["dates inversées", { du: "2026-12-20", au: "2026-12-10" }, "echec:FIL_DATES"],
    ["date 2026-13-45", { du: "2026-13-45" }, "echec:FIL_CRITERE"],
    ["date 31/02/2026", { du: "2026-02-31" }, "echec:FIL_CRITERE"],
    ["étape Refusé + source LinkedIn", { etapes: ["Refusé"], sources: ["LinkedIn"] }, []],
    ["étapes Nouveau + Refusé (OU)", { etapes: ["Nouveau", "Refusé"] }, ["BENALI", "TEST"]],
    ["Indeed + paie", { sources: ["Indeed"], mots: ["paie"] }, []],
    ["du 16 au 17/12/2026", { du: "2026-12-16", au: "2026-12-17" }, ["BENALI", "ROUSSEAU"]],
    ["du = au = 16/12/2026", { du: "2026-12-16", au: "2026-12-16" }, ["BENALI"]],
    ["du seul 17/12/2026", { du: "2026-12-17" }, ["ROUSSEAU", "TEST"]],
    ["au seul 15/12/2026", { au: "2026-12-15" }, ["MARCHAND"]],
    ["date future", { du: "2030-01-01" }, []],
    ["sources vide = aucun filtre", { sources: [] }, ["BENALI", "MARCHAND", "ROUSSEAU", "TEST"]],
    ["tri date_desc sur sirh", { mots: ["sirh"], tri: "date_desc" }, ["BENALI", "MARCHAND"]],
    ["tri date_asc sur sirh", { mots: ["sirh"], tri: "date_asc" }, ["MARCHAND", "BENALI"]],
    ["tri nom défaut sur sirh", { mots: ["sirh"] }, ["BENALI", "MARCHAND"]],
    ["offre Gestionnaire + excel", { offres: [gestion as string], mots: ["excel"] }, ["TEST"]],
  ];
  // « gestion » n'est défini qu'après beforeAll : on remplace à l'exécution
  for (const [titre, demande, attendu] of cas) {
    it(`RH : ${titre}`, async () => {
      const d = JSON.parse(JSON.stringify(demande, (_k, v) => (v === undefined ? null : v)));
      if (d.offres) d.offres = [gestion];
      const r = await NOMS(RH, d);
      expect(r).toEqual(attendu);
    });
  }
  it("même résultat à l'octet que l'on passe les mots en chaîne ou en liste ; le tri ne change ni les résultats ni le compteur (RG-FIL-05)", async () => {
    const a = await rechercherCandidatures(RH, { mots: ["sirh"], tri: "date_asc" }) as any; const b = await rechercherCandidatures(RH, { mots: ["sirh"], tri: "date_desc" }) as any;
    expect(a.liste.lignes.length).toBe(b.liste.lignes.length); expect(a.liste.total).toBe(b.liste.total);
    expect(new Set(a.liste.lignes.map((l: any) => l.id))).toEqual(new Set(b.liste.lignes.map((l: any) => l.id)));
  });
  it("1002 : « paie » donne Léa et Julie, pas Samir, « 2 sur 3 » ; « samir », « test » : 0 résultat ; « excel » : Léa et Julie", async () => {
    expect(await NOMS(M1002, { mots: ["paie"] })).toEqual(["MARCHAND", "ROUSSEAU"]);
    const r = await rechercherCandidatures(M1002, { mots: ["paie"] }) as any; expect(r.liste.total).toBe(3);
    expect(await NOMS(M1002, { mots: ["samir"] })).toEqual([]); expect(await NOMS(M1002, { mots: ["test"] })).toEqual([]);
    expect(await NOMS(M1002, { mots: ["excel"] })).toEqual(["MARCHAND", "ROUSSEAU"]);
    expect(JSON.stringify(await rechercherCandidatures(M1002, { mots: ["paie"] }))).not.toMatch(/Samir|TEST|Gestionnaire/);
  });
  it("Kanban de « Chargé(e) de paie » (1002) : « excel » retient Léa et Julie seulement (3 cartes au total) ; étapes refusées (RG-FIL-07)", async () => {
    const r = await rechercherDansKanban(M1002, paie, { mots: ["excel"] }) as any;
    expect(r.statut).toBe("ok"); expect(r.retenus.length).toBe(2); expect(r.total).toBe(3);
    const noms = (await q(db, "select nom from candidatures where id = any($1::uuid[]) order by nom", [`{${r.retenus.join(",")}}`])).map((x) => x.nom);
    expect(noms).toEqual(["MARCHAND", "ROUSSEAU"]);
    expect((await rechercherDansKanban(M1002, paie, { etapes: ["Nouveau"] }) as any).code).toBe("FIL_CRITERE");
    const aucun = await rechercherDansKanban(M1002, paie, { mots: ["zzzz"] }) as any; expect(aucun.retenus).toEqual([]); expect(aucun.total).toBe(3);
  });
  it("barre vide : aucun critère, tout le périmètre ; ouvrir une offre ne pré-remplit aucun filtre et ne recommande aucun candidat (RG-FIL-13)", async () => {
    const k = JSON.stringify(await kanbanDe(M1002, paie));
    expect(k).not.toMatch(/score|pertinen|suggest|similaire|correspond|match|recommand/i);
  });
});

describe("QA-4 mots sensibles (RG-FIL-16)", () => {
  const ACCEPTES = ["Mur d'enceinte", "Enceinte acoustique", "Gestion des arrêts maladie", "Arrêt maladie", "Référent handicap", "Relations syndicales", "Santé au travail", "Syndic de copropriété", "Maladresse", "Santander", "Originalité", "Original", "Religare", "Paie, Excel, Mur d'enceinte", "SIRH"];
  const REFUSES = ["Handicapé", "HANDICAPÉ", "handicape", "Handicap RQTH", "RQTH", "rqth", "Enceinte", "Je suis enceinte", "enceintes", "Syndicat CGT", "Syndicaliste", "Syndicalisme", "Maladie longue durée", "MALADIE", "malades", "Malade", "Santé", "SANTE", "Santé-Pharma", "Grossesse", "Religion", "Religieux", "Ethnie", "Ethnique", "Origine maghrébine", "Origines",
    "Relations syndicales, syndicat CGT", "Non-handicapé", "Maladie", "paie sante", "x".repeat(30) + " handicap " + "y".repeat(10)];
  const CAS_NON_DETECTES = ["R.Q.T.H.", "h a n d i c a p"];
  let n = 0;
  const saisie = (competences: string) => ({ nom: "TESTSENS", prenom: `Qa${n}`, email: `qa-sens-${n++}@example.org`, telephone: "", source: "Autre", dateCandidature: dateDuJourParis(), competences });
  it("saisie candidature par RH (1091) et par manager rattaché (1002) : acceptées / refusées selon la liste, message neutre sans le mot", async () => {
    for (const c of [RH, M1002]) {
      for (const lib of ACCEPTES) { await db.query("delete from limites_debit"); const r = await saisirCandidat(c, paie, saisie(lib)); expect(r.statut, `${c.moi.id} accepté : ${lib} ${JSON.stringify(r)}`).toBe("ok"); }
      for (const lib of REFUSES) {
        await db.query("delete from limites_debit");
        const r = await saisirCandidat(c, paie, saisie(lib)) as any;
        expect(r.statut, `${c.moi.id} refusé : ${lib}`).toBe("echec"); expect(r.code).toBe("FIL_MOT_SENSIBLE");
        expect(r.message).toBe(lib.includes(",") ? "Ce libellé ne semble pas être une compétence professionnelle. Vérifie la compétence n° 2." : "Ce libellé ne semble pas être une compétence professionnelle."); // position seulement si plusieurs libellés
        expect(JSON.stringify(r)).not.toMatch(/handicap|enceinte|syndic|malad|sant|rqth|grossesse|religi|ethni|origine/i);
      }
    }
    expect(await nb(db, "select count(*) n from candidatures where nom='TESTSENS' and (competences::text ~* 'handicap|enceinte|syndicat|rqth|malad|grossesse')")).toBe(0);
  });
  it("non détectés (limite assumée S-FIL-07) : acceptés, comme écrit", async () => {
    for (const lib of CAS_NON_DETECTES) { await db.query("delete from limites_debit"); expect((await saisirCandidat(RH, paie, saisie(lib))).statut).toBe("ok"); }
  });
  it("critère officiel : « Paie, Handicapé » sur la fiche de Samir : refus « … Vérifiez la compétence n° 2 » (version tutoyée), rien d'enregistré", async () => {
    const r = await saisirCandidat(RH, gestion, saisie("Paie, Handicapé")) as any;
    expect(r.statut).toBe("echec"); expect(r.message).toBe("Ce libellé ne semble pas être une compétence professionnelle. Vérifie la compétence n° 2.");
    expect(r.champs.competences).toBe(r.message);
    const r3 = await saisirCandidat(RH, gestion, saisie("Paie, Excel, Syndicat CGT")) as any; expect(r3.message).toMatch(/n° 3\.$/);
    expect(await nb(db, "select count(*) n from candidatures where competences::text ilike '%andicap%' and competences::text not ilike '%férent%'")).toBe(0);
  });
  it("recherche : refus entier, même message, sans mot ; faux positifs acceptés", async () => {
    for (const m of ["handicap", "HANDICAPÉ", "enceinte", "syndicat", "paie handicap", "paie, rqth", "santé", "maladie", "Syndicat CGT"]) {
      await db.query("delete from limites_debit");
      for (const c of [RH, M1002]) {
        const r = await rechercherCandidatures(c, { mots: m }) as any;
        expect(r.statut, m).toBe("echec"); expect(r.code).toBe("FIL_MOT_SENSIBLE"); expect(r.message).toBe("Ce libellé ne semble pas être une compétence professionnelle.");
        expect(r.liste).toBeUndefined(); expect(JSON.stringify(r)).not.toMatch(/MARCHAND|BENALI|nom/);
        const k = await rechercherDansKanban(c, paie, { mots: m }) as any; expect(k.code).toBe("FIL_MOT_SENSIBLE"); expect(k.retenus).toBeUndefined();
      }
      const v = await listeVivier(RH, { mots: m }) as any; expect(v.code, `vivier ${m}`).toBe("FIL_MOT_SENSIBLE"); expect(v.vivier).toBeUndefined();
    }
    for (const m of ["syndic", "maladresse", "santander", "original", "religare", "marchand", "mur enceinte"].slice(0, 6)) {
      await db.query("delete from limites_debit");
      expect((await rechercherCandidatures(RH, { mots: m }) as any).statut, m).toBe("ok");
    }
    for (const m of ["arret maladie", "sante au travail", "referent handicap", "relations syndicales"]) {
      await db.query("delete from limites_debit");
      expect((await rechercherCandidatures(RH, { mots: m }) as any).statut, `toléré à la recherche : ${m}`).toBe("ok");
    }
  });
  it("appel direct d'un manager : « enceinte » → pas de donnée ; collaborateur : refus simple", async () => {
    session(1002, "MANAGER", "manager");
    const r = await A.actionRechercheCandidatures({ mots: ["enceinte"] }) as any;
    expect(r.statut).toBe("echec"); expect(JSON.stringify(r)).not.toMatch(/MARCHAND|BENALI|ROUSSEAU/);
  });
  it("entrée au vivier, réactivation : un libellé sensible déjà en base est refusé, la fiche n'est pas modifiée ; message du point 11 (d)", async () => {
    const c = (await q(db, "select id from candidatures where nom='BENALI'"))[0].id as string;
    await db.query("update candidatures set competences=array['SIRH','Maladie'] where id=$1", [c]);
    const avant = JSON.stringify(await q(db, "select competences from candidatures where id=$1", [c]));
    const r = await ajouterAuVivier(RH, c, { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] }) as any;
    expect(r.statut).toBe("echec"); expect(r.code).toBe("FIL_A_REFORMULER");
    expect(r.message).toMatch(/^Une compétence de cette candidature doit être reformulée avant l.entrée au vivier\./);
    expect(JSON.stringify(await q(db, "select competences from candidatures where id=$1", [c]))).toBe(avant); // rien supprimé en silence
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    await db.query("update candidatures set competences=array['SIRH','Recrutement'] where id=$1", [c]);
  });
  it("journal : lignes en code seulement (mot_exclu), jamais le mot ni le libellé ni le nom", async () => {
    await marquer();
    await db.query("delete from limites_debit");
    await rechercherCandidatures(RH, { mots: "handicap" }); await rechercherCandidatures(M1002, { mots: "enceinte" });
    await saisirCandidat(RH, paie, saisie("Syndicat CGT")); await saisirCandidat(M1002, paie, saisie("HANDICAPÉ"));
    const j = await journal(); const t = JSON.stringify(j);
    expect(j.filter((x) => String(x.detail).startsWith("mot_exclu")).length).toBe(4);
    expect(t).not.toMatch(/handicap|enceinte|syndicat|TESTSENS|MARCHAND/i);
    expect(new Set(j.map((x) => x.detail))).toEqual(new Set(["mot_exclu:recherche", "mot_exclu:saisie"]));
  });
});

describe("QA-5 limite de 30 recherches par minute (RG-FIL-17) et journal (RG-FIL-14)", () => {
  it("1091 : 30 recherches acceptées, la 31e refusée avec le message neutre, sans donnée ; une seule ligne « debit » pour 100 appels", async () => {
    await marquer();
    session(1091, "RH_ADMIN", "rh");
    let ok = 0; let refus = 0; let dernier: any;
    for (let i = 0; i < 100; i++) { dernier = await A.actionRechercheCandidatures({ mots: ["paie"] }); if (dernier.statut === "ok") ok++; else refus++; }
    expect(ok).toBe(30); expect(refus).toBe(70);
    expect(dernier).toEqual({ statut: "echec", code: "FIL_DEBIT", message: "Trop de recherches, réessaie dans un instant." });
    const deb = (await journal()).filter((x) => x.detail === "recherche:debit");
    expect(deb.length).toBe(1);
    expect(JSON.stringify(await journal())).not.toMatch(/paie/i);
  });
  it("30 recherches dont 10 refusées (mot sensible) + 1 : la 31e est refusée ; refus d'un collaborateur compte", async () => {
    session(1002, "MANAGER", "manager");
    const rs: string[] = [];
    for (let i = 0; i < 20; i++) rs.push(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).statut);
    for (let i = 0; i < 5; i++) rs.push(((await A.actionRechercheCandidatures({ mots: ["handicap"] })) as any).statut);
    for (let i = 0; i < 5; i++) rs.push(((await A.actionRechercheCandidatures({ offres: [gestion] })) as any).statut);
    expect(rs.filter((x) => x === "ok").length).toBe(20);
    const r31 = (await A.actionRechercheCandidatures({ mots: ["paie"] })) as any;
    expect(r31.code).toBe("FIL_DEBIT");
    // collaborateur : 30 refus, puis la 31e est un « echec FIL_DEBIT » (et non « refuse »)
    await db.query("delete from limites_debit");
    session(1004, "COLLABORATEUR", "collaborateur");
    let dern: any; for (let i = 0; i < 31; i++) dern = await A.actionRechercheCandidatures({});
    expect(dern).toEqual({ statut: "echec", code: "FIL_DEBIT", message: "Trop de recherches, réessaie dans un instant." });
  });
  it("deux managers distincts : compteurs distincts ; vue RH / vue manager du même RH : même compteur", async () => {
    session(1002, "MANAGER", "manager"); for (let i = 0; i < 30; i++) await A.actionRechercheCandidatures({ mots: ["paie"] });
    expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).code).toBe("FIL_DEBIT");
    session(1094, "MANAGER", "manager"); expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).statut).toBe("ok");
    await db.query("delete from limites_debit");
    session(1091, "RH_ADMIN", "rh"); for (let i = 0; i < 20; i++) await A.actionRechercheCandidatures({ mots: ["paie"] });
    session(1091, "RH_ADMIN", "manager"); for (let i = 0; i < 10; i++) await A.actionRechercheCandidatures({ mots: ["paie"] });
    session(1091, "RH_ADMIN", "rh"); expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).code).toBe("FIL_DEBIT");
  });
  it("vivier et Kanban partagent le même compteur ; un appel sans critère n'est pas compté pour un RH (RG-FIL-17 point 1)", async () => {
    session(1091, "RH_ADMIN", "rh");
    for (let i = 0; i < 50; i++) expect(((await A.actionRechercheCandidatures({})) as any).statut).toBe("ok");
    for (let i = 0; i < 15; i++) await A.actionRechercheKanban(paie, { mots: ["paie"] });
    for (let i = 0; i < 15; i++) await A.actionListeVivier({ mots: ["paie"] });
    expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).code).toBe("FIL_DEBIT");
  });
  it("après la fenêtre (clé de minute dépassée) la recherche redevient possible sans action", async () => {
    session(1091, "RH_ADMIN", "rh");
    for (let i = 0; i < 31; i++) await A.actionRechercheCandidatures({ mots: ["paie"] });
    expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).code).toBe("FIL_DEBIT");
    await db.query("update limites_debit set fenetre = fenetre - interval '61 seconds'");
    expect(((await A.actionRechercheCandidatures({ mots: ["paie"] })) as any).statut).toBe("ok");
  });
  it("ÉCART (c) : la fenêtre est la MINUTE CIVILE (date_trunc), pas 60 s glissantes : le compteur est indexé sur le début de minute", async () => {
    session(1091, "RH_ADMIN", "rh"); await A.actionRechercheCandidatures({ mots: ["paie"] });
    const l = await q(db, "select extract(second from fenetre) s, compteur from limites_debit where cle like 'recherche:%'");
    expect(Number(l[0].s)).toBe(0); // fenêtre alignée sur la minute : 30 appels à 12:00:59 puis 30 à 12:01:00 passent tous
  });
  it("journal des recherches réussies : aucune ligne (RG-FIL-14 point 1), aucun mot", async () => {
    await marquer(); session(1091, "RH_ADMIN", "rh");
    await A.actionRechercheCandidatures({ mots: ["marchand"] }); await A.actionRechercheKanban(paie, { mots: ["marchand"] }); await A.actionListeVivier({ mots: ["marchand"] });
    expect(await journal()).toEqual([]);
    expect(JSON.stringify(await q(db, "select * from journal_acces order by 1 desc limit 50"))).not.toMatch(/marchand/i);
  });
});

describe("QA-6 vivier (RG-FIL-12) et fiches vivier jamais renvoyées aux candidatures", () => {
  let karim = ""; let lea = "";
  beforeAll(async () => {
    await db.query("delete from limites_debit");
    const offreV = await offrePubliee(db, { intitule: "Offre QA bis", id_manager: "1002" });
    const mk = async (nom: string, prenom: string, comps: string[], email: string) => {
      const id = await candidat(offreV, nom, prenom, { source: "Autre", date: "2026-12-15", competences: comps });
      await db.query("update candidatures set email=$2 where id=$1", [id, email]);
      const d = (await q(db, "select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Compétences insuffisantes','COMMENTAIRE-SECRET-REFUS',null) as r", [id]))[0].r as { ok: boolean };
      expect(d.ok).toBe(true);
      const r = await ajouterAuVivier(ctxRec(1091, "RH_ADMIN", "rh", "2026-12-18"), id, { accord: true, mode: "email", etiquettes: [nom === "VIVKARIM" ? "COMPTA" : "RH"] }) as any;
      expect(r.statut).toBe("ok"); return r.id as string;
    };
    karim = await mk("VIVKARIM", "Karim", ["SIRH", "Recrutement"], "vivier-k@example.org");
    lea = await mk("VIVLEA", "Léa", ["SIRH", "Paie", "Recrutement", "Excel"], "vivier-l@example.org");
  }, 60000);
  const noms = async (f: Record<string, unknown>) => { await db.query("delete from limites_debit"); const r = await listeVivier(ctxRec(1091, "RH_ADMIN", "rh", J), f) as any; return r.statut === "ok" ? { n: r.vivier.lignes.map((l: any) => l.nom), tot: r.vivier.total ?? r.vivier.lignes.length } : r.code ?? r.statut; };
  it("« sirh excel » : seule Léa ; « paie » (mot) = Léa ; étiquette COMPTA seule = Karim ; étiquette + mot sirh = Karim", async () => {
    expect((await noms({ mots: "sirh excel" })).n).toEqual(["VIVLEA"]);
    expect((await noms({ mots: "paie" })).n).toEqual(["VIVLEA"]);
    expect((await noms({ etiquettes: ["COMPTA"] })).n).toEqual(["VIVKARIM"]);
    expect((await noms({ etiquettes: ["COMPTA"], mots: "sirh" })).n).toEqual(["VIVKARIM"]);
    expect((await noms({ mots: "excel" })).n).toEqual(["VIVLEA"]);
    expect((await noms({})).n).toEqual(["VIVKARIM", "VIVLEA"]);
  });
  it("ÉCART (a) : deux étiquettes cochées = ET (RG-VIV-07, cas limite « Paie et Cadre → ET ») ; RG-FIL-12 écrit « OU dans le filtre » : texte contradictoire", async () => {
    expect((await noms({ etiquettes: ["COMPTA", "RH"] })).n).toEqual([]); // ET : personne n'a les deux
  });
  it("tri « Date d'entrée » croissant et décroissant ; tri hors liste refusé ; mots sensibles et débit comptent comme pour les candidatures", async () => {
    expect((await noms({ tri: "entree_asc" })).n.length).toBe(2); expect((await noms({ tri: "entree_desc" })).n.length).toBe(2);
    expect(await noms({ tri: "pertinence" })).toBe("FIL_CRITERE");
    expect(await noms({ mots: "p" })).toBe("FIL_COURT");
    expect(await noms({ mots: "handicap" })).toBe("FIL_MOT_SENSIBLE");
  });
  it("réponse du vivier : ni e-mail, ni téléphone, ni note, ni motif, ni CV, ni score", async () => {
    const r = JSON.stringify(await listeVivier(RH, { mots: "sirh" }));
    await db.query("delete from limites_debit");
    expect(r).not.toMatch(/@|example|\b0[1-9][ .]?\d\d|NOTE-SECRETE|COMMENTAIRE|Compétences insuffisantes|cv|score|rang|pertinence/i);
  });
  it("CT-FIL-06 : la recherche de 1002 (manager de l'offre d'origine) ne renvoie jamais de fiche vivier ; l'offre d'origine de 1002 n'ouvre pas le vivier", async () => {
    await db.query("delete from limites_debit");
    const r = JSON.stringify(await rechercherCandidatures(M1002, { mots: "sirh" }));
    expect(r).not.toContain(karim); expect(r).not.toContain(lea); expect(r).not.toMatch(/vivier|consentement|etiquette/i);
    await db.query("delete from limites_debit");
    expect(await listeVivier(M1002, {})).toEqual({ statut: "refuse" });
    expect(await listeVivier(M1002, { mots: ["sirh"], etiquettes: ["RH"] })).toEqual({ statut: "refuse" });
  });
  it("réactivation d'une fiche dont les compétences contiennent un mot sensible : refus, rien d'écrit", async () => {
    await db.query("update vivier_fiches set competences=array['SIRH','Syndicat'] where id=$1", [karim]);
    const r = await reactiverVersOffre(RH, karim, { offreId: paie, interetConfirme: true }) as any;
    expect(r.statut).toBe("echec"); expect(r.code).toBe("FIL_MOT_SENSIBLE");
    await db.query("update vivier_fiches set competences=array['SIRH','Recrutement'] where id=$1", [karim]);
  });
});
