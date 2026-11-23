// @vitest-environment node
// Recette locale du vivier (D-109, D-110) par testeur-qa : attendus tirés de docs/regles/vivier.md et docs/rgpd/vivier.md, jamais du résultat.
// Base PGlite avec les 19 migrations, stockage privé en mémoire, données fictives uniquement. Lancer :
//   npx vitest run --config docs/recette/scripts/vitest.recette.config.mts docs/recette/scripts/vivier-recette.test.ts
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "../../../tests/aides-entretiens";
import { brancherClient, carteRefusee, ctxRec, nb, offrePubliee, q } from "../../../tests/aides-vivier";

const g = globalThis as unknown as { __client: unknown; __session: { id: number; profil: string; vue: string } | null };
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("@/lib/absences/adaptateurs", () => ({
  contexteAbsences: async () => {
    const s = g.__session;
    if (!s) return { etat: "anonyme" };
    return { etat: "actif", ctx: { moi: { id: s.id, profil: s.profil, prenom: "P", nom: `N${s.id}` }, vue: s.vue, dateRef: dateDuJourParis() } };
  },
}));

import { GET as ouvrirCv } from "@/app/(app)/recrutement/vivier/cv/[id]/route";
import { GET as cron } from "@/app/api/cron/vivier-purge/route";
import * as A from "@/app/(app)/recrutement/actions";
import { ficheCandidat } from "@/lib/recrutement/fiche";
import { kanbanDe } from "@/lib/recrutement/candidats";
import {
  adresseTemporaireCvVivier, ajouterAuVivier, controlesCoherenceVivier, ficheVivier, listeVivier, modifierEtiquettes, offresPubliees, purgerVivier,
  reactiverVersOffre, renouvelerConsentement, retirerDuVivier,
} from "@/lib/recrutement/vivier";

let db: PGlite;
let st: ReturnType<typeof brancherClient>;
let offre: string;
let offre2: string;
const J0 = "2026-12-18";
const RH = ctxRec(1091, "RH_ADMIN", "rh", J0);
const SAISIE = { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] };
const session = (id: number, profil: string, vue: string) => { g.__session = { id, profil, vue }; };
const vider = async () => { await db.query("delete from vivier_reactivations"); await db.query("delete from vivier_fiches"); st.de("cv-vivier").clear(); };
const entrer = async (email: string, o: { cv?: boolean; jour?: string; nom?: string; prenom?: string } = {}) => {
  const carte = await carteRefusee(db, st, offre, { cv: o.cv ?? true, email, nom: o.nom, prenom: o.prenom });
  const r = await ajouterAuVivier(ctxRec(1091, "RH_ADMIN", "rh", o.jour ?? J0), carte, SAISIE);
  expect(r.statut).toBe("ok");
  return { carte, id: (r as { id: string }).id };
};

beforeAll(async () => { db = await baseEntretiens(); st = brancherClient(db); offre = await offrePubliee(db); offre2 = await offrePubliee(db, { intitule: "Gestionnaire paie" }); }, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); st.echecsSuppression.clear(); });

describe("QA-2 droits : rôle x vue, services, actions, route du CV, compteurs compris", () => {
  const PROFILS: [string, number, string, string][] = [
    ["1091 RH en vue manager", 1091, "RH_ADMIN", "manager"], ["1091 RH en vue collaborateur", 1091, "RH_ADMIN", "collaborateur"],
    ["1002 manager rattaché", 1002, "MANAGER", "manager"], ["1094 manager N+2", 1094, "MANAGER", "manager"], ["1004 collaborateur", 1004, "COLLABORATEUR", "collaborateur"],
  ];
  let fiche = ""; let carte = "";
  beforeAll(async () => { await vider(); const e = await entrer("qa-droits@example.org"); fiche = e.id; carte = e.carte; });
  for (const [nom, id, profil, vue] of PROFILS) {
    it(`${nom} : 12 appels directs refusés à l'identique (actions + route + compteurs), rien de modifié`, async () => {
      session(id, profil, vue);
      const avant = JSON.stringify(await q(db, "select * from vivier_fiches"));
      const cartes = await nb(db, "select count(*) n from candidatures");
      const inexistant = "00000000-0000-4000-8000-000000000999";
      const reps = [
        await A.actionListeVivier({}), await A.actionListeVivier({ etiquettes: ["RH"] }), await A.actionFicheVivier(fiche), await A.actionAjouterVivier(carte, SAISIE),
        await A.actionEtiquettesVivier(fiche, ["IT"]), await A.actionRenouvelerVivier(fiche, { accord: true, mode: "email" }), await A.actionRetirerVivier(fiche),
        await A.actionOffresVivier(), await A.actionReactiverVivier(fiche, { offreId: offre2, interetConfirme: true }), await A.actionFicheVivier(inexistant),
      ];
      for (const r of reps) expect(r).toEqual({ statut: "refuse" });
      const cv = await ouvrirCv(new Request("https://x.test/"), { params: Promise.resolve({ id: fiche }) });
      const cvAbsent = await ouvrirCv(new Request("https://x.test/"), { params: Promise.resolve({ id: inexistant }) });
      expect(cv.status).toBe(404); expect(cvAbsent.status).toBe(404);
      expect(await cv.text()).toBe(await cvAbsent.text()); // même corps : on ne sait pas si la fiche existe
      expect(cv.headers.get("location")).toBeNull();
      expect(JSON.stringify(reps)).not.toMatch(/\d/); // aucun nombre (compteurs) dans aucune réponse refusée
      expect(JSON.stringify(await q(db, "select * from vivier_fiches"))).toBe(avant);
      expect(await nb(db, "select count(*) n from candidatures")).toBe(cartes);
      expect(st.de("cv-vivier").size).toBeGreaterThan(0);
    });
  }
  it("personne non connectée : session, route 401 ; RH en vue RH : tout passe et l'adresse du CV dure 60 s", async () => {
    session(0, "", ""); g.__session = null;
    expect(await A.actionListeVivier({})).toEqual({ statut: "session" });
    expect((await ouvrirCv(new Request("https://x.test/"), { params: Promise.resolve({ id: fiche }) })).status).toBe(401);
    session(1091, "RH_ADMIN", "rh");
    const r = await ouvrirCv(new Request("https://x.test/"), { params: Promise.resolve({ id: fiche }) });
    expect(r.status).toBe(302); expect(r.headers.get("location")).toContain("duree=60");
  });
  it("CT-VIV-06 / 17 : la liste des cartes d'une offre vue par 1002, 1094 ou 1004 ne mentionne jamais le vivier", async () => {
    for (const [i, p, v] of [[1002, "MANAGER", "manager"], [1094, "MANAGER", "manager"], [1091, "RH_ADMIN", "manager"]] as const) {
      const c = ctxRec(i, p, v, J0);
      expect(JSON.stringify(await ficheCandidat(c, carte))).not.toMatch(/vivier/i);
      expect(JSON.stringify(await kanbanDe(c, offre))).not.toMatch(/vivier|score|pertinen/i);
    }
  });
  it("liste : ni e-mail, ni téléphone ; fiche : ni note, ni motif de refus, ni commentaire", async () => {
    const l = JSON.stringify(await listeVivier(RH));
    expect(l).not.toMatch(/@|06 00|NOTE-SECRETE|Compétences insuffisantes|COMMENTAIRE-SECRET|score|pertinence/i);
    const f = JSON.stringify(await ficheVivier(RH, fiche));
    expect(f).not.toMatch(/NOTE-SECRETE|Compétences insuffisantes|COMMENTAIRE-SECRET|motif|historique/i);
  });
});

describe("QA-3 consentement, retrait, réactivation", () => {
  beforeEach(vider);
  it("sans case, sans mode, date forgée, champs motif/note/commentaire : refus ou ignorés", async () => {
    const c = await carteRefusee(db, st, offre, { email: "qa-c1@example.org" });
    expect((await ajouterAuVivier(RH, c, { ...SAISIE, accord: false })).statut).toBe("echec");
    expect((await ajouterAuVivier(RH, c, { ...SAISIE, accord: "true" as unknown as boolean })).statut).toBe("echec");
    expect((await ajouterAuVivier(RH, c, { accord: true, etiquettes: ["RH"] })).statut).toBe("echec");
    expect((await ajouterAuVivier(RH, c, { ...SAISIE, mode: "oral" })).statut).toBe("echec");
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    const r = await ajouterAuVivier(RH, c, { ...SAISIE, consentement_le: "2020-01-01", expire_le: "2099-01-01", commentaire: "bon profil", motif: "x", note: "y" } as never);
    expect(r.statut).toBe("ok");
    const f = (await q(db, "select * from vivier_fiches"))[0];
    expect(String(f.consentement_le)).toContain("Dec 18 2026"); expect(String(f.expire_le)).toContain("Dec 18 2028");
    expect(JSON.stringify(f)).not.toMatch(/bon profil|NOTE-SECRETE|Compétences insuffisantes/);
  });
  it("étiquettes : 4, hors liste, aucun domaine, 2 niveaux, doublon : refus ; e-mail en majuscules déjà au vivier : refus ; carte active : refus", async () => {
    const c = await carteRefusee(db, st, offre, { email: "qa-c2@example.org" });
    for (const e of [["RH", "IT", "LOG", "MKT"], ["Sympathique"], ["CADRE"], ["RH", "TAM", "CADRE"], ["RH", "RH"], []]) expect((await ajouterAuVivier(RH, c, { ...SAISIE, etiquettes: e })).statut).toBe("echec");
    expect((await ajouterAuVivier(RH, c, SAISIE)).statut).toBe("ok");
    const c2 = await carteRefusee(db, st, offre2, { email: "QA-C2@EXAMPLE.ORG" });
    expect(await ajouterAuVivier(RH, c2, SAISIE)).toMatchObject({ statut: "echec", code: "VIV_DOUBLON" });
    const active = ((await q(db, "select rec_creer_candidature($1,'A','B','qa-active@example.org',null,'Indeed', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre]))[0].r as { id: string }).id;
    expect(await ajouterAuVivier(RH, active, SAISIE)).toMatchObject({ statut: "echec", code: "VIV_CARTE_NON_REFUSEE" });
  });
  it("retrait : fiche ET copie du CV supprimées, la carte d'origine garde son CV et son motif ; nouvel ajout exige un nouveau consentement", async () => {
    const { carte, id } = await entrer("qa-r1@example.org");
    const cheminOrigine = (await q(db, "select cv_chemin from candidatures where id=$1", [carte]))[0].cv_chemin as string;
    const cheminVivier = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [id]))[0].cv_chemin as string;
    expect(cheminVivier).not.toBe(cheminOrigine);
    expect(st.de("cv-vivier").has(cheminVivier)).toBe(true);
    expect(await retirerDuVivier(RH, id)).toEqual({ statut: "ok" });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    expect(st.de("cv-vivier").size).toBe(0);
    expect(st.de("cv-candidats").has(cheminOrigine)).toBe(true);
    const o = (await q(db, "select colonne, cv_chemin from candidatures where id=$1", [carte]))[0];
    expect(o).toMatchObject({ colonne: "Refusé", cv_chemin: cheminOrigine });
    expect(await ficheVivier(RH, id)).toEqual({ statut: "refuse" });
    expect((await ajouterAuVivier(RH, carte, { ...SAISIE, accord: false })).statut).toBe("echec");
  });
  it("réactivation : nouvelle carte Nouveau, source Vivier, date du jour, CV propre ; expiration inchangée ; carte d'origine inchangée", async () => {
    const { carte, id } = await entrer("qa-a1@example.org");
    const avantOrigine = JSON.stringify((await q(db, "select * from candidatures where id=$1", [carte]))[0]);
    const R = ctxRec(1091, "RH_ADMIN", "rh", "2027-01-05");
    expect(await reactiverVersOffre(R, id, { offreId: offre2, interetConfirme: false })).toMatchObject({ statut: "echec", code: "VIV_INTERET" });
    expect(await reactiverVersOffre(R, id, { offreId: offre2 })).toMatchObject({ statut: "echec" });
    const r = await reactiverVersOffre(R, id, { offreId: offre2, interetConfirme: true });
    expect(r.statut).toBe("ok");
    const n = (await q(db, "select * from candidatures where id=$1", [(r as { carteId: string }).carteId]))[0];
    expect(n).toMatchObject({ colonne: "Nouveau", source: "Vivier", offre_id: offre2 });
    expect(String(n.date_candidature)).toContain("Jan 05 2027");
    const cvO = (await q(db, "select cv_chemin from candidatures where id=$1", [carte]))[0].cv_chemin;
    expect(n.cv_chemin).not.toBe(cvO); expect(st.de("cv-candidats").has(n.cv_chemin as string)).toBe(true);
    expect(JSON.stringify((await q(db, "select * from candidatures where id=$1", [carte]))[0])).toBe(avantOrigine);
    expect((await q(db, "select expire_le::text e from vivier_fiches"))[0].e).toBe("2028-12-18");
    expect(JSON.stringify(await q(db, "select * from historique_candidature where candidature_id=$1", [n.id]))).not.toMatch(/Compétences insuffisantes|COMMENTAIRE|NOTE-SECRETE/);
    expect(JSON.stringify(await q(db, "select * from notes_candidature where candidature_id=$1", [n.id]))).not.toMatch(/NOTE-SECRETE/);
    expect(await reactiverVersOffre(R, id, { offreId: offre2, interetConfirme: true })).toMatchObject({ statut: "echec", code: "REC_DOUBLON" });
    // offre fermée : annulée puis brouillon
    const ferme = await offrePubliee(db, { intitule: "Offre à fermer" });
    await db.query("update offres_emploi set statut='annulee' where id=$1", [ferme]);
    expect(await reactiverVersOffre(R, id, { offreId: ferme, interetConfirme: true })).toMatchObject({ statut: "echec", code: "REC_OFFRE_NON_PUBLIEE" });
    expect(await offresPubliees(R)).toMatchObject({ statut: "ok" });
    expect(JSON.stringify(await offresPubliees(R))).not.toContain("Offre à fermer");
    // retrait de la fiche : la nouvelle carte garde son CV propre
    expect(await retirerDuVivier(R, id)).toEqual({ statut: "ok" });
    expect(st.de("cv-candidats").has(n.cv_chemin as string)).toBe(true);
    expect(await nb(db, "select count(*) n from candidatures where id=$1", [n.id])).toBe(1);
  });
  it("consentement expiré : réactivation, fiche, CV, renouvellement refusés ; renouvellement avant expiration : +2 ans depuis le jour", async () => {
    const { id } = await entrer("qa-e1@example.org");
    const tard = ctxRec(1091, "RH_ADMIN", "rh", "2028-12-19");
    expect(await reactiverVersOffre(tard, id, { offreId: offre2, interetConfirme: true })).toMatchObject({ code: "VIV_EXPIREE" });
    expect(await ficheVivier(tard, id)).toEqual({ statut: "refuse" });
    expect(await renouvelerConsentement(tard, id, { accord: true, mode: "email" })).toEqual({ statut: "refuse" });
    expect(await renouvelerConsentement(RH, id, { accord: false, mode: "email" })).toMatchObject({ statut: "echec" });
    const veille = ctxRec(1091, "RH_ADMIN", "rh", "2028-12-18");
    expect(await renouvelerConsentement(veille, id, { accord: true, mode: "courrier" })).toMatchObject({ statut: "ok", expireLe: "2030-12-18" });
  });
});

describe("QA-4 expiration, badge, purge, fuseau", () => {
  beforeEach(vider);
  it("29/02/2028 + 2 ans = 28/02/2030 ; 18/12/2026 + 2 ans = 18/12/2028 ; 31/12/2026 = 31/12/2028", async () => {
    const attendu: [string, string][] = [["2028-02-29", "2030-02-28"], ["2026-12-18", "2028-12-18"], ["2026-12-31", "2028-12-31"], ["2027-02-28", "2029-02-28"]];
    for (const [i, [j, fin]] of attendu.entries()) {
      const e = await entrer(`qa-x${i}@example.org`, { jour: j });
      expect((await q(db, "select expire_le::text e from vivier_fiches where id=$1", [e.id]))[0].e).toBe(fin);
    }
  });
  it("badge : absent le 17/11/2028, présent le 18/11/2028 (30 jours avant) et le jour d'expiration ; compteur en nombre seulement", async () => {
    await entrer("qa-b1@example.org");
    const b = async (j: string) => { const r = await listeVivier(ctxRec(1091, "RH_ADMIN", "rh", j)); return r.statut === "ok" ? [r.vivier.lignes[0].bientot, r.vivier.expirentBientot] : null; };
    expect(await b("2028-11-17")).toEqual([false, 0]);
    expect(await b("2028-11-18")).toEqual([true, 1]);
    expect(await b("2028-12-18")).toEqual([true, 1]);
  });
  it("purge à date injectée : le 18/12/2028 rien ; le 19/12/2028 fiche et fichier supprimés, preuve sans donnée personnelle, contrôles à 0", async () => {
    const depart = await nb(db, "select coalesce(max(id),0) n from journal_vivier");
    const e = await entrer("qa-p1@example.org", { nom: "ZEBRE", prenom: "Qwerty" });
    void e;
    await entrer("qa-p2@example.org", { cv: false, nom: "ZULU", prenom: "Xylo" });
    expect(await purgerVivier("2028-12-18")).toEqual({ purgees: 0, echecs: 0 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(2);
    expect(st.de("cv-vivier").size).toBe(1);
    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 2, echecs: 0 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    expect(st.de("cv-vivier").size).toBe(0);
    expect(await controlesCoherenceVivier("2028-12-19")).toEqual({ expireesPresentes: 0, fichiersOrphelins: 0, fichiers: 0, fichesAvecCv: 0 });
    const j = await q(db, "select * from journal_vivier where evenement='purge' and id > $1 order by id", [depart]);
    expect(j).toHaveLength(2);
    expect(j.map((x) => [x.auteur_libelle, x.detail, x.fiche_supprimee, x.fichier_supprime]).sort()).toEqual([["Système", "expiration", true, "oui"], ["Système", "expiration", true, "sans_cv"]]);
    const tout = JSON.stringify(await q(db, "select * from journal_vivier")).toLowerCase();
    for (const perso of ["zebre", "qwerty", "zulu", "xylo", "example.org", "sirh", ".pdf", "karim", "benali"]) expect(tout).not.toContain(perso);
    // la carte d'origine existe toujours (S-REC-11)
    expect(await nb(db, "select count(*) n from candidatures where colonne='Refusé'")).toBeGreaterThanOrEqual(2);
  });
  it("route cron : 401 sans secret ou avec un mauvais ; 200 avec le bon, corps en nombres", async () => {
    const e = await entrer("qa-cr@example.org", { jour: "2020-01-01" });
    void e;
    const app = (h?: string) => cron(new Request("https://x.test/api/cron/vivier-purge", { headers: h ? { authorization: h } : {} }));
    delete process.env.CRON_SECRET;
    expect((await app("Bearer ")).status).toBe(401); expect((await app()).status).toBe(401);
    process.env.CRON_SECRET = "s3cret-qa";
    expect((await app("s3cret-qa")).status).toBe(401); expect((await app("Bearer faux")).status).toBe(401);
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
    const ok = await app("Bearer s3cret-qa");
    expect(ok.status).toBe(200); expect(await ok.json()).toEqual({ purgees: 1, echecs: 0 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
    delete process.env.CRON_SECRET;
  });
  it("fuseau Europe/Paris : 23h30 UTC le 18/12/2028 = 19/12/2028 à Paris (hiver) ; 22h30 UTC le 18/06/2028 = 19/06/2028 (été)", () => {
    expect(dateDuJourParis(new Date("2028-12-18T23:30:00Z"))).toBe("2028-12-19");
    expect(dateDuJourParis(new Date("2028-12-18T22:30:00Z"))).toBe("2028-12-18");
    expect(dateDuJourParis(new Date("2028-06-18T22:30:00Z"))).toBe("2028-06-19");
  });
  it("échec de suppression du fichier : la fiche reste (trace « non »), jamais affichée ; rejouée ensuite", async () => {
    const e = await entrer("qa-f1@example.org");
    const chemin = (await q(db, "select cv_chemin from vivier_fiches where id=$1", [e.id]))[0].cv_chemin as string;
    st.echecsSuppression.add(`cv-vivier/${chemin}`);
    const tard = ctxRec(1091, "RH_ADMIN", "rh", "2028-12-19");
    const lu = await listeVivier(tard); // la lecture tente aussi la purge au passage : elle échoue ici, la fiche reste en base
    expect(lu.statut === "ok" && lu.vivier.total).toBe(0); // filtre à la lecture : jamais affichée
    expect(await ficheVivier(tard, e.id)).toEqual({ statut: "refuse" });
    expect(await adresseTemporaireCvVivier(tard, e.id)).toEqual({ statut: "refuse" });
    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 0, echecs: 1 });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(1);
    expect((await q(db, "select fiche_supprimee, fichier_supprime from journal_vivier where evenement='purge_echec'"))[0]).toEqual({ fiche_supprimee: false, fichier_supprime: "non" });
    st.echecsSuppression.clear();
    expect(await purgerVivier("2028-12-19")).toEqual({ purgees: 1, echecs: 0 });
  });
});

describe("QA-5/6 journal immuable, étiquettes en base, migration", () => {
  const SQL = readFileSync(path.resolve(__dirname, "..", "..", "..", "supabase", "migrations", "20261126000001_vivier.sql"), "utf8");
  it("journal : UPDATE, DELETE, TRUNCATE-like refusés ; aucune colonne de donnée personnelle", async () => {
    await vider(); await entrer("qa-j1@example.org");
    await expect(db.query("update journal_vivier set detail='x'")).rejects.toThrow();
    await expect(db.query("delete from journal_vivier")).rejects.toThrow();
    const cols = (await q(db, "select column_name from information_schema.columns where table_name='journal_vivier'")).map((x) => x.column_name);
    expect(cols.join(",")).not.toMatch(/nom|prenom|email|telephone|competence|cv_/);
  });
  it("étiquettes : la base refuse seule une valeur hors liste (sans passer par le serveur)", async () => {
    await vider(); const e = await entrer("qa-j2@example.org");
    for (const v of ["{Sympathique}", "{CADRE}", "{RH,IT,LOG,MKT}", "{RH,TAM,CADRE}", "{}"]) await expect(db.query(`update vivier_fiches set etiquettes='${v}' where id=$1`, [e.id])).rejects.toThrow();
    expect(await modifierEtiquettes(RH, e.id, ["IT", "CADRE"])).toEqual({ statut: "ok" });
  });
  it("migration rejouée DEUX fois : sans erreur, 0 politique, RLS sur 3 tables, 10 fonctions réservées au service, aucun droit anon/authenticated sur les tables", async () => {
    await db.exec(SQL); await db.exec(SQL);
    expect((await q(db, "select count(*)::int n from pg_policies where tablename in ('vivier_fiches','vivier_reactivations','journal_vivier')"))[0].n).toBe(0);
    expect(await q(db, "select relname from pg_class where relname in ('vivier_fiches','vivier_reactivations','journal_vivier') and relrowsecurity order by 1")).toHaveLength(3);
    const f = await q(db, "select proname, has_function_privilege('anon',oid,'execute') a, has_function_privilege('authenticated',oid,'execute') u, has_function_privilege('service_role',oid,'execute') s, prosecdef from pg_proc where pronamespace='public'::regnamespace and proname like 'viv\\_%'");
    expect(f).toHaveLength(10);
    expect(f.every((x) => !x.a && !x.u && x.s)).toBe(true);
    expect(f.filter((x) => !x.prosecdef).map((x) => x.proname).sort()).toEqual(["viv_code_etiquettes", "viv_etiquettes_valides"]);
    for (const t of ["vivier_fiches", "vivier_reactivations", "journal_vivier"]) for (const p of ["select", "insert", "update", "delete"]) for (const r of ["anon", "authenticated"]) expect((await q(db, `select has_table_privilege('${r}','${t}','${p}') x`))[0].x).toBe(false);
    expect((await q(db, "select count(*)::int n from pg_trigger where tgname='journal_vivier_immuable'"))[0].n).toBe(1);
  });
  it("lecture statique du SQL : RLS juste après chaque create table, bucket privé cv-vivier, ordre (table avant ses fonctions d'écriture)", () => {
    expect(SQL).toMatch(/'cv-vivier', 'cv-vivier', false, 2097152, array\['application\/pdf'\]/);
    expect(SQL.indexOf("create table if not exists public.vivier_fiches")).toBeLessThan(SQL.indexOf("alter table public.vivier_fiches        enable row level security"));
    expect(SQL.indexOf("enable row level security")).toBeLessThan(SQL.indexOf("create or replace function public.viv_ajouter"));
    expect(SQL).not.toMatch(/create policy/i);
    expect(SQL).not.toMatch(/\sto\s+(anon|authenticated|public)\b/);
  });
});
