/** RG-GTA-169 (D-154) : les arrêts maladie sont supprimés 2 ans après le départ du collaborateur ; sans date de départ, jamais. */
import { describe, expect, it } from "vitest";
import { arretAPurger, dernierJourConservationArret, ANNEES_CONSERVATION_ARRET_APRES_DEPART } from "@/lib/absences/regles";
import { purgerArretsAvec, type CandidatPurgeArret, type DepotPurgeArrets } from "@/lib/absences/purge-arrets";
import { baseDepuisCsv } from "./aides-collaborateurs";

const fin = (id: number) => baseDepuisCsv().find((c) => c.id_collaborateur === id)?.date_fin_contrat ?? null;

describe("RG-GTA-169 règle pure", () => {
  it("2 ans après le départ ; le jour de l'anniversaire on conserve encore ; le lendemain on supprime", () => {
    expect(ANNEES_CONSERVATION_ARRET_APRES_DEPART).toBe(2);
    expect(dernierJourConservationArret("2026-03-28")).toBe("2028-03-28");
    expect(arretAPurger("2026-03-28", "2028-03-28")).toBe(false);
    expect(arretAPurger("2026-03-28", "2028-03-29")).toBe(true);
    expect(dernierJourConservationArret("2028-02-29")).toBe("2030-02-28"); // 29 février → 28 février
  });
  it("sans date de fin de contrat (CDI) : jamais, quelle que soit la date ; une date illisible ne supprime rien", () => {
    expect(arretAPurger(null, "2099-01-01")).toBe(false);
    expect(arretAPurger("pas-une-date", "2099-01-01")).toBe(false);
  });
  it("données du fichier fictif : 1081 (stage fini le 28/03/2026), 1066 (stage fini le 28/06/2023), 1004 sans date de fin", () => {
    expect(fin(1081)).toBe("2026-03-28");
    expect(fin(1066)).toBe("2023-06-28");
    expect(fin(1004)).toBeNull();
    expect(arretAPurger(fin(1081), "2026-12-15")).toBe(false);
    expect(arretAPurger(fin(1081), "2028-03-29")).toBe(true);
    expect(arretAPurger(fin(1066), "2026-12-15")).toBe(true);
    expect(arretAPurger(fin(1004), "2030-12-15")).toBe(false);
  });
});

function depotFictif(candidats: CandidatPurgeArret[], opts: { fichierRefuse?: string[]; baseRefuse?: string[] } = {}) {
  const trace = { fichiers: [] as string[], bases: [] as string[] };
  const depot: DepotPurgeArrets = {
    async candidats() { return candidats; },
    async supprimerFichier(chemin) { if (opts.fichierRefuse?.includes(chemin)) return false; trace.fichiers.push(chemin); return true; },
    async effacerArret(id) { if (opts.baseRefuse?.includes(id)) return false; trace.bases.push(id); return true; },
  };
  return { depot, trace };
}

describe("RG-GTA-169 orchestration", () => {
  const cands: CandidatPurgeArret[] = [
    { id: "d-1066", chemin: "d-1066/a.pdf", dateFinContrat: fin(1066) },
    { id: "d-1081", chemin: "d-1081/a.pdf", dateFinContrat: fin(1081) },
    { id: "d-1004", chemin: "d-1004/a.pdf", dateFinContrat: fin(1004) },
  ];
  it("le 15/12/2026 : seul 1066 est supprimé (fichier puis base) ; 1081 et 1004 sont conservés", async () => {
    const { depot, trace } = depotFictif(cands);
    expect(await purgerArretsAvec(depot, "2026-12-15")).toEqual({ purges: 1, echecs: 0, conserves: 2 });
    expect(trace.fichiers).toEqual(["d-1066/a.pdf"]);
    expect(trace.bases).toEqual(["d-1066"]);
  });
  it("le 29/03/2028 : 1081 rejoint la purge ; 1004 (sans date de fin) n'est jamais supprimé", async () => {
    const { depot, trace } = depotFictif(cands);
    expect(await purgerArretsAvec(depot, "2028-03-29")).toEqual({ purges: 2, echecs: 0, conserves: 1 });
    expect(trace.bases.sort()).toEqual(["d-1066", "d-1081"]);
  });
  it("si le fichier ne part pas, la base n'est pas touchée (nouvel essai le lendemain) ; si la base échoue, c'est compté", async () => {
    const a = depotFictif(cands, { fichierRefuse: ["d-1066/a.pdf"] });
    expect(await purgerArretsAvec(a.depot, "2026-12-15")).toEqual({ purges: 0, echecs: 1, conserves: 2 });
    expect(a.trace.bases).toEqual([]);
    const b = depotFictif(cands, { baseRefuse: ["d-1066"] });
    expect(await purgerArretsAvec(b.depot, "2026-12-15")).toMatchObject({ purges: 0, echecs: 1 });
  });
  it("départ annulé : la date de fin repoussée ou effacée arrête la suppression", async () => {
    const { depot, trace } = depotFictif([{ id: "d-1066", chemin: "d-1066/a.pdf", dateFinContrat: "2027-06-28" }]);
    expect(await purgerArretsAvec(depot, "2026-12-15")).toEqual({ purges: 0, echecs: 0, conserves: 1 });
    const sans = depotFictif([{ id: "d-1066", chemin: "d-1066/a.pdf", dateFinContrat: null }]);
    expect(await purgerArretsAvec(sans.depot, "2099-01-01")).toEqual({ purges: 0, echecs: 0, conserves: 1 });
    expect(trace.fichiers).toEqual([]);
  });
});

describe("tâche planifiée", () => {
  it("la route est protégée par le secret et planifiée tous les jours", async () => {
    const { readFileSync } = await import("node:fs");
    const route = readFileSync("src/app/api/cron/arrets-purge/route.ts", "utf8");
    expect(route).toContain("CRON_SECRET");
    expect(route).toContain("401");
    expect(route).not.toMatch(/arret_fichier|chemin/); // la réponse ne contient que des nombres
    expect(JSON.parse(readFileSync("vercel.json", "utf8")).crons.map((c: { path: string }) => c.path)).toContain("/api/cron/arrets-purge");
  });
});
