// @vitest-environment node
/**
 * Plan Jules expert L10 (D-486) : garde-fous statiques de l'assistant, tous fichiers confondus (sujets, intentions, services, sources, actions N2).
 *  (1) aucun client réseau ni aléa dans le moteur ni dans les textes ; (2) toute action N2 passe par une action serveur d'un écran (aucun droit propre) ;
 *  (3) les intentions de lecture de données RH (onboarding, offres, diagnostic) ne sont ouvertes qu'aux profils prévus ; (4) le journal ne reçoit jamais le texte tapé.
 * RG-PIN-02, D-248, RGPD art. 22 (aide à la décision), AI Act (pas de décision automatisée).
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INTENTIONS } from "@/lib/assistant/intentions";

const DOSSIER = "src/lib/assistant";
const fichiers = readdirSync(DOSSIER).filter((f) => f.endsWith(".ts"));
const lire = (f: string) => readFileSync(`${DOSSIER}/${f}`, "utf8");

describe("Aucune IA externe, aucun aléa (tous les fichiers de l'assistant)", () => {
  it.each(fichiers)("%s", (f) => {
    expect(lire(f), f).not.toMatch(/\bfetch\(|openai|anthropic|axios|XMLHttpRequest|Math\.random/i);
  });
});

describe("Actions N2 : mêmes actions serveur que les écrans, aucun droit propre", () => {
  const client = readFileSync("src/components/jules/ActionsJules.tsx", "utf8");
  it("le composant n'appelle que des actions serveur des écrans, jamais d'accès base ni de service", () => {
    expect(client).toMatch(/from "@\/app\/\(app\)\/absences\/actions"/);
    expect(client).toMatch(/from "@\/app\/\(app\)\/recrutement\/actions"/);
    expect(client).not.toMatch(/supabase|admin\(\)|service_role|@\/lib\/recrutement\/(candidats|onboarding)"/);
  });
  it("chaque type d'action déclaré est traité par le composant", () => {
    const types = [...readFileSync(`${DOSSIER}/types.ts`, "utf8").matchAll(/interface ActionJules \{\s*type: ([^;]+?);/g)].flatMap((m) => [...m[1].matchAll(/"([a-z-]+)"/g)].map((x) => x[1]));
    expect(types.length).toBeGreaterThan(0);
    for (const t of types.filter((x) => x !== "valider-absence")) expect(client, t).toContain(t);
  });
  it("aucune action ne supprime, n'envoie à l'extérieur ni ne refuse un candidat", () => {
    expect(client).not.toMatch(/Supprimer|supprimer|actionEnvoyerMessageCandidat|actionEnvoyerAcces|vers: "Refusé"|vers: "Offre envoyée"|vers: "Intégré"/);
  });
});

describe("Droits des intentions de données", () => {
  const droitsDe = (code: string) => INTENTIONS.find((i) => i.code === code)?.droits ?? [];
  it("onboarding et campagnes : RH en vue RH seulement (D-248)", () => {
    for (const c of ["ONBOARDING_A_FAIRE", "CAMPAGNES_INCOMPLETES"]) expect(droitsDe(c), c).toEqual([{ profil: "RH_ADMIN", vue: "rh" }]);
  });
  it("recrutement : jamais le collaborateur ni le RH en vue Manager (RG-REC-12, D-270)", () => {
    for (const c of ["RECRUTEMENTS_EN_COURS", "CANDIDATS_ATTENTE_ENTRETIEN", "RECRUTEMENT_A_FAIRE", "OFFRES_DIAGNOSTIC"]) {
      const d = droitsDe(c);
      expect(d.length, c).toBeGreaterThan(0);
      expect(d.some((x) => x.profil === "COLLABORATEUR"), c).toBe(false);
      expect(d.some((x) => x.profil === "RH_ADMIN" && x.vue === "manager"), c).toBe(false);
    }
  });
});

describe("Journal : jamais le texte tapé", () => {
  it("noter() ne reçoit que code, rôle, vue et résultat", () => {
    const service = lire("service.ts");
    for (const m of service.matchAll(/journal\.noter\(([^)]*)\)/g)) expect(m[1], m[0]).not.toMatch(/\btexte\b|\bquestion\b|\bphrase\b/);
  });
});
