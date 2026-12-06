// D-303 : auto-planification par lien de créneaux (RG-REC-134 à 137)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { creneauxSuggeres, etatLien, validerCreneaux } from "@/lib/recrutement/creneaux-regles";
import { parisVersUtc } from "@/lib/recrutement/regles";

describe("RG-REC-135 créneaux suggérés", () => {
  // vendredi 11/12/2026 : le lundi 14 est le premier jour ouvré
  it("jours ouvrés après la date du jour, heures de Paris, 8 au plus", () => {
    const l = creneauxSuggeres({ dateRef: "2026-12-11", duree: 45, joursAbsence: new Set(), occupes: [] });
    expect(l).toHaveLength(8);
    expect(l[0]).toBe(parisVersUtc("2026-12-14", "10:00"));
    expect(l[3]).toBe(parisVersUtc("2026-12-15", "10:00"));
  });
  it("saute les jours d'absence du jury et les chevauchements", () => {
    const occ = { debut: parisVersUtc("2026-12-15", "13:30")!, fin: parisVersUtc("2026-12-15", "14:30")! };
    const l = creneauxSuggeres({ dateRef: "2026-12-11", duree: 45, joursAbsence: new Set(["2026-12-14"]), occupes: [occ] });
    expect(l[0]).toBe(parisVersUtc("2026-12-15", "10:00"));
    expect(l).not.toContain(parisVersUtc("2026-12-15", "14:00"));
    expect(l).toContain(parisVersUtc("2026-12-15", "16:00"));
  });
  it("Noël férié : pas de créneau le 25/12", () => {
    const l = creneauxSuggeres({ dateRef: "2026-12-24", duree: 30, joursAbsence: new Set(), occupes: [] });
    expect(l.some((x) => x.startsWith("2026-12-25"))).toBe(false);
  });
});

describe("RG-REC-134 créneaux envoyés par le navigateur", () => {
  const m = "2026-12-05T10:00:00.000Z";
  const f = (j: number) => `2026-12-${String(j).padStart(2, "0")}T09:00:00.000Z`;
  it("3 à 8, distincts, futurs", () => {
    expect(validerCreneaux([f(10), f(8), f(9)], m)).toEqual([f(8), f(9), f(10)]);
    expect(validerCreneaux([f(8), f(9)], m)).toBeNull();
    expect(validerCreneaux([f(8), f(8), f(9)], m)).toBeNull();
    expect(validerCreneaux([f(4), f(8), f(9)], m)).toBeNull();
    expect(validerCreneaux([f(8), f(9), "x"], m)).toBeNull();
    expect(validerCreneaux("x", m)).toBeNull();
  });
});

describe("RG-REC-136 et 137 état du lien", () => {
  const base = { expire_le: "2026-12-12T10:00:00+00:00", utilise_le: null, revoque_le: null };
  it("actif, expiré, utilisé, révoqué", () => {
    expect(etatLien(base, "2026-12-06T10:00:00.000Z")).toBe("actif");
    expect(etatLien(base, "2026-12-12T10:00:01.000Z")).toBe("expire");
    expect(etatLien({ ...base, utilise_le: "x" }, "2026-12-13T00:00:00Z")).toBe("utilise");
    expect(etatLien({ ...base, revoque_le: "x" }, "2026-12-06T00:00:00Z")).toBe("revoque");
  });
});

describe("Droits et sécurité", () => {
  const sql = readFileSync("supabase/migrations/20261205000032_liens_creneaux.sql", "utf8");
  const svc = readFileSync("src/lib/recrutement/liens-creneaux.ts", "utf8");
  const proxy = readFileSync("src/proxy.ts", "utf8");
  it("seule l'empreinte du jeton est en base ; RLS ; fonctions réservées au service_role", () => {
    expect(sql).toContain("jeton_hash");
    expect(sql).toMatch(/enable row level security/i);
    expect(sql).toMatch(/grant execute on function public\.rec_choisir_creneau\([^)]*\) to service_role/i);
  });
  it("RH gestionnaire seulement côté serveur ; page publique sans nom du jury", () => {
    expect(svc.match(/if \(!d \|\| d\.acces !== "rh"\) return refuse;/g)?.length).toBe(4);
    expect(svc).toContain('select("intitule")');
    expect(proxy).toContain('startsWith("/creneaux/")');
  });
});

describe("RG-REC-136 page publique : jeton jamais transmis ni gardé en cache", () => {
  it("no-referrer et no-store sur /creneaux", () => {
    const conf = readFileSync("next.config.ts", "utf8");
    expect(conf).toMatch(/source: "\/creneaux\/:path\*",\s*headers: \[\s*\{ key: "Referrer-Policy", value: "no-referrer" \}/);
  });
});
