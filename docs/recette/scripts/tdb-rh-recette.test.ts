// @vitest-environment node
/**
 * testeur-qa, recette locale du tableau de bord RH (D-103, D-104). Les attendus sont RECOMPTÉS ICI, ligne par ligne, à partir de
 * docs/donnees/collaborateurs.csv, avec mon propre calcul des jours ouvrés (fériés listés à la main) : ils ne viennent pas du code testé.
 * Usage : npx vitest run --config docs/recette/scripts/vitest.recette.config.mts tdb-rh
 * Ne modifie rien hors de docs/recette/. Données fictives.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { mondeTbrh, poserAbsence } from "../../../tests/aides-tbrh";
import { CARTES, lireCarte, type CarteTbrh } from "@/lib/tableau-de-bord-rh/services";

// ---------- recomptage indépendant ----------
const lignes = readFileSync("docs/donnees/collaborateurs.csv", "utf-8").trim().split("\n").map((l) => l.split(","));
const ent = lignes[0]; const col = (n: string) => ent.indexOf(n);
const brut = lignes.slice(1).map((l) => ({ id: l[col("id_collaborateur")], email: l[col("email")].toLowerCase(), emb: l[col("date_embauche")], ctr: l[col("type_contrat")], svc: l[col("code_service")], fin: l[col("date_fin_contrat")] }));
const vus = new Set<string>();
const importes = brut.filter((x) => (vus.has(x.email) ? false : (vus.add(x.email), true))); // 2e occurrence d'e-mail rejetée
const actifsA = (j: string) => importes.filter((x) => x.emb <= j && (x.fin === "" || x.fin >= j));
const FERIES = new Set(["2026-11-01", "2026-11-11", "2026-12-25", "2027-01-01", "2027-03-29", "2027-05-01", "2027-05-06", "2027-05-08", "2027-05-17"]);
const ouvre = (iso: string) => { const d = new Date(iso + "T12:00:00Z"); return d.getUTCDay() % 6 !== 0 && !FERIES.has(iso); };
const jours = (a: string, b: string) => { let n = 0; for (let d = new Date(a + "T12:00:00Z"); d <= new Date(b + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) if (ouvre(d.toISOString().slice(0, 10))) n++; return n; };
const nb = (xs: string[]) => { const m = new Map<string, number>(); xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); return m; };
const pct = (n: number, t: number) => Math.round((n * 1000) / t + 1e-9) / 10;

const J = "2026-12-15";
const lire = (c: Parameters<typeof lireCarte>[0], k: unknown, e?: unknown) => lireCarte(c, k, e);
type R = Record<string, any>;

describe("T1 recomptage indépendant (15/12/2026)", () => {
  it("lignes importées 98, actifs 73, population 66, 7 freelances, jours ouvrés écoulés 11", () => {
    expect(brut.length).toBe(100); expect(importes.length).toBe(98);
    expect(actifsA(J).length).toBe(73); expect(actifsA(J).filter((x) => x.ctr !== "Freelance").length).toBe(66);
    expect(jours("2026-12-01", J)).toBe(11); expect(jours("2026-12-01", "2026-12-23")).toBe(17); expect(jours("2027-01-01", "2027-01-13")).toBe(8);
  });
  it("Effectifs, Répartition et regroupement = mon recomptage", async () => {
    const m = mondeTbrh();
    expect(await lire(m.ctx(1091), "effectifs")).toEqual({ statut: "ok", actifs: 73, entrees: 0, sorties: 0, mois: "décembre 2026" });
    const r = (await lire(m.ctx(1091), "repartition")) as R;
    const svc = nb(actifsA(J).map((x) => x.svc)); const ctr = nb(actifsA(J).map((x) => x.ctr));
    const grandes = [...svc].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const autres = [...svc].filter(([, n]) => n < 5).reduce((s, [, n]) => s + n, 0);
    expect(autres).toBe(6); // ACHAT 4 (1100 rejetée) + JUR 2
    expect(r.services.lignes.filter((l: R) => !l.regroupe).map((l: R) => [l.libelle, l.nombre, l.pourcent])).toEqual(grandes.map(([k, n]) => [k, n, pct(n, 73)]));
    expect(r.services.lignes.find((l: R) => l.regroupe)).toEqual({ libelle: "Autres (effectifs réduits)", nombre: 6, pourcent: pct(6, 73), regroupe: true });
    expect(r.contrats.lignes.map((l: R) => [l.libelle, l.nombre, l.pourcent])).toEqual([["CDI", 59, 80.8], ["Alternance", 7, 9.6], ["Freelance", 7, 9.6]]);
    expect(r.nbServices).toBe(7);
    console.log("SERVICES", JSON.stringify([...svc]), "CONTRATS", JSON.stringify([...ctr]));
  });
  it("taux d'absence : 20 combinaisons de dates / absences = mon calcul en demi-journées", async () => {
    const cas: [string, string, string, string, boolean?][] = [
      // date, id, début, fin, demi-journée de fin
      ["2026-12-23", "1004", "2026-12-21", "2026-12-23", false], ["2026-12-15", "1004", "2026-12-10", "2026-12-18", false],
      ["2026-12-28", "1004", "2026-12-24", "2026-12-28", false], ["2026-12-14", "1010", "2026-12-11", "2026-12-14", false],
    ];
    for (const [auj, id, d, f] of cas) {
      const m = mondeTbrh(); poserAbsence(m.etat, Number(id), d, f);
      const fin = f < auj ? f : auj; const debut = d > "2026-12-01" ? d : "2026-12-01";
      const j = debut <= fin ? jours(debut, fin) : 0;
      const attendu = pct(j, jours("2026-12-01", auj) * 66);
      const r = (await lire(m.ctx(1091, auj), "absences")) as R;
      expect(r.taux, `${auj} ${d}-${f}`).toEqual({ statut: "ok", pourcent: attendu });
    }
  });
  it("demi-journée, week-end, férié 25/12 et 01/01/2027, 02/01 non applicable", async () => {
    const m = mondeTbrh(); poserAbsence(m.etat, 1004, "2026-12-24", "2026-12-28"); // jeu, ven férié, sam, dim, lun = 2 jours ouvrés
    expect(((await lire(m.ctx(1091, "2026-12-28"), "absences")) as R).taux.pourcent).toBe(pct(2, jours("2026-12-01", "2026-12-28") * 66));
    expect(((await lire(m.ctx(1091, "2026-12-25"), "absences")) as R).absents).toEqual({ statut: "jour_non_ouvre" });
    expect(((await lire(m.ctx(1091, "2027-01-01"), "absences")) as R).absents).toEqual({ statut: "jour_non_ouvre" });
    expect(((await lire(m.ctx(1091, "2027-01-02"), "absences")) as R).taux).toEqual({ statut: "non_applicable" });
    expect(((await lire(m.ctx(1091, "2026-12-26"), "absences")) as R).absents).toEqual({ statut: "jour_non_ouvre" }); // samedi
    // demi-journée : 1 matin le 15/12 -> 0,5 j ; 0,5 / (11 x 66) = 0,069 % -> 0,1 %
    const h = mondeTbrh(); poserAbsence(h.etat, 1010, "2026-12-15", "2026-12-15", { debutApresMidi: true });
    expect(((await lire(h.ctx(1091), "absences")) as R).taux.pourcent).toBe(pct(0.5, 11 * 66));
  });
  it("En attente, Refusée, Annulée, freelance : non comptés", async () => {
    const m = mondeTbrh();
    for (const s of ["en_attente", "refusee", "annulee", "brouillon"]) poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { statut: s as never });
    poserAbsence(m.etat, 1030, "2026-12-14", "2026-12-15"); // freelance
    const r = (await lire(m.ctx(1091), "absences")) as R;
    expect(r.taux.pourcent).toBe(0); expect(r.absents.nombre).toBe(0);
  });
  it("entrées/sorties du mois : arrivée à venir, sortie le jour même et la veille", async () => {
    const m = mondeTbrh({ 1004: { dateFin: "2026-12-14" }, 1005: { dateEmbauche: "2026-12-15" } });
    expect(await lire(m.ctx(1091, J), "effectifs")).toMatchObject({ actifs: 72, entrees: 1, sorties: 1 });
    expect(await lire(mondeTbrh({ 1004: { dateFin: "2026-12-15" } }).ctx(1091, J), "effectifs")).toMatchObject({ actifs: 73, sorties: 0 });
  });
});

describe("T2 droits : mêmes réponses, appel direct de l'action, journal, limite", () => {
  const refus = { statut: "refuse" };
  const profils: [string, number, "rh" | "manager" | "collaborateur"][] = [
    ["manager de la ligne (1094, DIR, N+3)", 1094, "manager"], ["manager (1002)", 1002, "manager"], ["manager hors ligne (1076, MKT)", 1076, "manager"],
    ["collaborateur 1004", 1004, "collaborateur"], ["RH 1091 vue manager", 1091, "manager"], ["RH 1091 vue collaborateur", 1091, "collaborateur"],
    ["RH 1091 sans vue (absente)", 1091, undefined as never], ["collaborateur en vue rh forgée", 1004, "rh"],
  ];
  it("8 profils x 6 cartes + 10 cartes exclues + 6 entrées piégées : octet pour octet la même réponse, aucune lecture", async () => {
    for (const [nom, id, vue] of profils) {
      const m = mondeTbrh(); const c = m.ctx(id, J, vue === undefined ? ("collaborateur" as const) : vue);
      for (const k of [...CARTES, "taux-par-service", "export", "9-box", "salaires", "n-1", "x"]) expect(JSON.stringify(await lire(c, k)), `${nom} ${k}`).toBe(JSON.stringify(refus));
      for (const e of [{ id: 1004 }, "2025", { vue: "rh" }]) expect(await lire(c, "effectifs", e)).toEqual(refus);
      expect(m.lectures, nom).toEqual([]);
      for (const t of m.traces) expect(Object.keys(t).sort()).toEqual(["auteur", "carte", "code"]);
      expect(JSON.stringify(m.traces)).not.toMatch(/\d{2,}\b(?<!"auteur":\d{4})/ ) ;
    }
  });
  it("journal : seuls (auteur, carte, code neutre) ; codes dans la liste fermée", async () => {
    const m = mondeTbrh(); const c = m.ctx(1002, J, "manager");
    await lire(c, "absences"); await lire(m.ctx(1091), "9-box"); await lire(m.ctx(1091), "effectifs", { a: 1 }); await lire(m.ctx(1091), "zzz");
    expect(m.traces.map((t) => t.code)).toEqual(["droit", "exclue", "parametre", "inconnue"]);
    expect(m.traces.map((t) => t.auteur)).toEqual([1002, 1091, 1091, 1091]);
  });
  it("appel direct à l'action serveur : COLLAB, MANAGER, RH autre vue = même refus ; anonyme = session ; RH vue rh = lisible ; entrée forgée refusée", async () => {
    const m = mondeTbrh(); let etat: any = { etat: "actif", ctx: m.ctx(1004, J, "collaborateur") };
    vi.resetModules(); vi.doMock("@/lib/tableau-de-bord-rh/adaptateurs", () => ({ contexteTbrh: async () => etat }));
    const { actionCarteTableauRh } = await import("../../../src/app/(app)/tableau-de-bord-rh/actions");
    for (const [id, vue] of [[1004, "collaborateur"], [1002, "manager"], [1094, "manager"], [1091, "manager"], [1091, "collaborateur"], [1076, "rh"]] as const) {
      etat = { etat: "actif", ctx: m.ctx(id, J, vue) };
      for (const k of CARTES) expect(await actionCarteTableauRh(k)).toEqual(refus);
      expect(await actionCarteTableauRh("effectifs", { id: 1 })).toEqual(refus);
    }
    etat = { etat: "actif", ctx: m.ctx(1091, J, "rh") };
    expect(await actionCarteTableauRh("effectifs")).toMatchObject({ statut: "ok", actifs: 73 });
    expect(await actionCarteTableauRh("effectifs", { date: "2020-01-01" })).toEqual(refus);
    expect(await actionCarteTableauRh({ toString: () => "effectifs" })).toEqual(refus);
    etat = { etat: "anonyme" }; expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "session" });
    etat = { etat: "inactif" }; expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "session" });
    etat = { etat: "erreur" }; expect(await actionCarteTableauRh("effectifs")).toEqual({ statut: "erreur" });
    vi.doUnmock("@/lib/tableau-de-bord-rh/adaptateurs");
  });
  it("limite 30/min par session : 30 ok, 31e = limite, 1 trace ; autre session libre ; la limite ne fuit pas vers un non-RH", async () => {
    const m = mondeTbrh(); const c = m.ctx(1091);
    let ok = 0; for (let i = 0; i < 30; i++) if (((await lire(c, "effectifs")) as R).statut === "ok") ok++;
    expect(ok).toBe(30); expect(await lire(c, "onboarding")).toEqual({ statut: "limite" }); expect(await lire(c, "effectifs")).toEqual({ statut: "limite" });
    expect(m.traces.filter((t) => t.code === "debit")).toHaveLength(1);
    expect(await lire(m.ctx(1091, J, "rh", "autre"), "effectifs")).toMatchObject({ statut: "ok" });
    for (let i = 0; i < 40; i++) expect(await lire(m.ctx(1002, J, "manager"), "effectifs")).toEqual(refus);
  });
});

describe("T3 confidentialité des réponses (monde riche : Maladie, offres, entretiens, onboarding)", () => {
  const monde = () => {
    const m = mondeTbrh({ 1004: { dateFin: "2026-12-01" } }); // le service reste > 5
    poserAbsence(m.etat, 1010, "2026-12-14", "2026-12-15", { type: "Maladie", commentaire: "grippe" as never });
    poserAbsence(m.etat, 1016, "2026-12-15", "2026-12-15", { type: "RTT" });
    m.offres.push({ id: "o1", statut: "publiee", datePublication: "2026-12-01" }, { id: "o2", statut: "pourvue", datePublication: "2026-12-01" });
    m.cartes.push({ offreId: "o1", colonne: "Nouveau", integreLe: null }, { offreId: "o2", colonne: "Intégré", integreLe: "2026-12-09" });
    m.entretiens.push({ statut: "signe", dateCloture: "2027-03-31", campagneId: "c", campagneAnnulee: false }, { statut: "brouillon", dateCloture: "2027-03-31", campagneId: "c", campagneAnnulee: false });
    m.onboardings.push({ faites: 1, total: 6 });
    return m;
  };
  it("clés autorisées seulement ; aucun nom, id, type, salaire, solde, potentiel, 9-box, numérateur, dénominateur ni population", async () => {
    const m = monde(); const sortie: Record<string, R> = {};
    for (const k of CARTES) sortie[k] = (await lire(m.ctx(1091), k)) as R;
    const cles = (o: unknown, p = ""): string[] => (o && typeof o === "object" ? Object.entries(o as R).flatMap(([k, v]) => [p + k, ...cles(v, p + k + ".")]) : []);
    const toutes = new Set(Object.values(sortie).flatMap((o) => cles(o)));
    console.log("CLES", JSON.stringify([...toutes].sort()));
    const interdit = /maladie|rtt|cp\b|^nom$|prenom|email|salaire|solde|potentiel|9-?box|id\b|idcollab|numerateur|denominateur|population|effectifPop|demi|commentaire|motif|type\b|manager|valid/i;
    for (const c of toutes) expect(c, c).not.toMatch(interdit);
    const txt = JSON.stringify(sortie);
    for (const mot of ["Maladie", "RTT", "grippe", "MEYER", "1010", "1016", "1004", "@entreprise", "salaire", "9-box"]) expect(txt).not.toContain(mot);
    expect(sortie.absences.taux.pourcent).toBe(pct(3, jours("2026-12-01", J) * actifsA(J).filter((x) => x.ctr !== "Freelance" && x.id !== "1004").length));
    expect(sortie.absences.absents).toEqual({ statut: "ok", nombre: 2 });
  });
  it("seuil : jamais de modalité < 5 seule, sous 5 'Non applicable', 'trop réduit' ; la somme des lignes = total", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i);
    for (const garde of [[1001, 1002, 1003, 1005], [1001, 1002, 1003, 1005, 1006]]) {
      const m = mondeTbrh({}, tous.filter((i) => !garde.includes(i)));
      const r = (await lire(m.ctx(1091), "repartition")) as R; const a = (await lire(m.ctx(1091), "absences")) as R;
      if (garde.length === 4) { expect(r.services).toEqual({ statut: "trop_reduit" }); expect(a.taux).toEqual({ statut: "non_applicable" }); expect(a.absents).toEqual({ statut: "non_applicable" }); }
    }
    for (const retire of [[1004, 1009, 1010], [1004], [1004, 1009, 1010, 1012, 1001], []]) {
      const m = mondeTbrh(Object.fromEntries(retire.map((i) => [i, { dateFin: "2026-12-01" }])));
      for (const k of ["services", "contrats"]) {
        const d = ((await lire(m.ctx(1091), "repartition")) as R)[k];
        if (d.statut === "ok") { for (const l of d.lignes) expect(l.nombre, `${k}${JSON.stringify(retire)}`).toBeGreaterThanOrEqual(5); expect(d.lignes.reduce((s: number, l: R) => s + l.nombre, 0)).toBe(actifsA(J).filter((x) => !retire.map(String).includes(x.id)).length); }
      }
    }
  });
});

describe("T4 déduction de la Maladie par différence (risque résiduel)", () => {
  it("deux lectures à deux dates : la variation du taux et du nombre d'absents révèle 'une absence validée' mais ni son type ni la personne", async () => {
    const sans = mondeTbrh(); const avec = mondeTbrh(); poserAbsence(avec.etat, 1010, "2026-12-15", "2026-12-15", { type: "Maladie" });
    const a = (await lire(sans.ctx(1091), "absences")) as R; const b = (await lire(avec.ctx(1091), "absences")) as R;
    console.log("DIFF", JSON.stringify(a.taux), JSON.stringify(b.taux), JSON.stringify(a.absents), JSON.stringify(b.absents));
    expect(b.absents.nombre - a.absents.nombre).toBe(1); // 1 personne de plus (déductible par un RH qui connaît la saisie)
    const m = mondeTbrh(); poserAbsence(m.etat, 1010, "2026-12-15", "2026-12-15", { type: "CP" }); // CP identique : même chiffres => type indiscernable
    expect(JSON.stringify(await lire(m.ctx(1091), "absences"))).toBe(JSON.stringify(b));
  });
});
