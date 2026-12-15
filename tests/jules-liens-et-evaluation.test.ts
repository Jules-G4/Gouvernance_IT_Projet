// @vitest-environment node
/**
 * Plan Jules expert, lot L0 (mesure) : (1) chaque lien et chaque cible de chemin guidé que Jules propose existe encore dans l'application ;
 * (2) jeu de questions de référence : taux de reconnaissance par module, avec un seuil minimal (le seuil LLM de D-340 est de 20 % de questions non comprises).
 * Les questions sont fictives et ne contiennent aucune donnée personnelle.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHEMINS } from "@/lib/assistant/accompagnement";
import { TOUTES_FICHES } from "@/lib/assistant/catalogue";
import { estAutorisee } from "@/lib/assistant/intentions";
import { comprendre } from "@/lib/assistant/moteur";
import type { ProfilAssistant, VueAssistant } from "@/lib/assistant/types";
import { JEU_EVALUATION } from "./aides-assistant-evaluation";

const PAIRES: { profil: ProfilAssistant; vue: VueAssistant }[] = [
  { profil: "RH_ADMIN", vue: "rh" }, { profil: "MANAGER", vue: "manager" }, { profil: "COLLABORATEUR", vue: "collaborateur" },
];
const RACINE = join(process.cwd(), "src/app/(app)");
/** L'adresse correspond à une page (ou à la racine) de l'application ; les segments dynamiques ([id]) sont acceptés. */
function pageExiste(href: string): boolean {
  const chemin = href.split("?")[0].split("#")[0];
  const segments = chemin.split("/").filter(Boolean);
  const cherche = (dir: string, i: number): boolean => {
    if (i === segments.length) return existsSync(join(dir, "page.tsx"));
    const direct = join(dir, segments[i]);
    if (existsSync(direct) && cherche(direct, i + 1)) return true;
    // groupes de routes et segments dynamiques
    try {
      return readdirSync(dir, { withFileTypes: true }).some((e) => e.isDirectory() && /^\[.+\]$/.test(e.name) && cherche(join(dir, e.name), i + 1));
    } catch { return false; }
  };
  return cherche(RACINE, 0);
}

describe("Jules : les liens et les chemins guidés mènent à une page qui existe", () => {
  it("lien de chaque fiche, pour chaque rôle autorisé", () => {
    const manquants: string[] = [];
    for (const f of TOUTES_FICHES) for (const p of PAIRES) {
      if (!estAutorisee(f, p.profil, p.vue)) continue;
      const l = f.contenu(p.profil, p.vue).lien;
      if (l && !pageExiste(l.href)) manquants.push(`${f.code} ${p.profil} → ${l.href}`);
    }
    expect(manquants).toEqual([]);
  });
  it("cible de chaque étape des chemins « Y aller »", () => {
    const manquants = Object.values(CHEMINS).flat().filter((e) => !pageExiste(e.cible)).map((e) => `${e.repere} → ${e.cible}`);
    expect(manquants).toEqual([]);
  });
});

describe("Jules : jeu de questions de référence", () => {
  const resultat = JEU_EVALUATION.map((q) => {
    const c = comprendre(q.texte, q.profil, q.vue);
    const code = !c ? null : c.type === "fiche" ? c.fiche.code : c.type === "intention" ? c.intention.code : c.type === "identite" ? c.sujet.code : c.type === "precision" ? "PRECISION" : c.phrase.code;
    return { ...q, code };
  });
  it("chaque question attend un sujet précis : le taux de bonne reconnaissance est suivi par module", () => {
    const parModule: Record<string, { ok: number; total: number }> = {};
    for (const r of resultat) {
      const m = (parModule[r.module] ??= { ok: 0, total: 0 });
      m.total++;
      if (r.code !== null && (r.attendu.includes(r.code) || r.attendu.includes("*"))) m.ok++;
    }
    const lignes = Object.entries(parModule).map(([m, v]) => `${m}: ${v.ok}/${v.total}`);
    console.info(`Reconnaissance Jules : ${lignes.join(" | ")}`);
    // Onboarding et People analytics : mesure de départ seulement ; les lots L1 et L2 y ajoutent leur seuil.
    for (const [m, v] of Object.entries(parModule)) if (!["Onboarding", "People analytics"].includes(m)) expect(v.ok / v.total, m).toBeGreaterThanOrEqual(0.9);
  });
  it("part de questions non comprises (aucun sujet) sous le seuil de 20 % de D-340", () => {
    const non = resultat.filter((r) => r.code === null && !r.attendu.includes("*")).length;
    expect(non / resultat.length).toBeLessThan(0.2);
  });
});
