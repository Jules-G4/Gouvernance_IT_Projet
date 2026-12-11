// D-185, RG-REC-82, 83 : analyse du CV d'une candidature (lecture du PDF, compétences repérées, enregistrement par fonction SQL)
import { describe, expect, it, vi } from "vitest";

const appels: { nom: string; args: Record<string, unknown> }[] = [];
const pdf = new TextEncoder().encode("%PDF-1.4\n4 0 obj\n<</Length 70>>\nstream\nBT /F1 12 Tf (Gestion de la paie avec SIRH et Excel) Tj ET\nendstream\nendobj\n%%EOF");
let carte: Record<string, unknown> | null = { id: "c1", offre_id: "o1", cv_type: "pdf", cv_chemin: "o1/x.pdf" };
let octets: Uint8Array | null = pdf;

vi.mock("@/lib/recrutement/contexte", () => {
  const requete = (table: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "limit"]) q[m] = () => q;
    q.maybeSingle = async () => ({ data: table === "candidatures" ? carte : { competences: ["SIRH", "Recrutement"] }, error: null });
    return q;
  };
  return {
    admin: () => ({ from: requete, storage: { from: () => ({ download: async () => (octets ? { data: new Blob([octets as BlobPart]), error: null } : { data: null, error: { message: "absent" } }) }) } }),
    rpc: async (nom: string, args: Record<string, unknown>) => { appels.push({ nom, args }); return { ok: true }; },
    droitSurCarte: async () => null, droitSurOffre: async () => null, refuse: { statut: "refuse" },
  };
});
import { analyserCvCarte, competencesPourMatching } from "@/lib/recrutement/analyse-cv";

describe("RG-REC-82 : analyse d'un CV", () => {
  it("repère les compétences de l'offre et du référentiel présentes dans le texte, les enregistre par la fonction SQL, sans enregistrer le texte", async () => {
    appels.length = 0;
    const r = await analyserCvCarte("c1", 1012, "RH");
    expect(r).toEqual(expect.arrayContaining(["SIRH", "Excel"]));
    expect(r).not.toContain("Recrutement");
    expect(appels).toHaveLength(1);
    expect(appels[0].nom).toBe("rec_enregistrer_analyse_cv");
    expect(appels[0].args.p_statut).toBe("lu");
    expect(JSON.stringify(appels[0].args)).not.toContain("Gestion de la paie"); // le texte lu n'est jamais enregistré
  });
  it("pas de CV PDF, fichier absent ou illisible : null ou liste vide, jamais d'exception", async () => {
    carte = { id: "c1", offre_id: "o1", cv_type: "lien", cv_chemin: null };
    expect(await analyserCvCarte("c1", 1, "RH")).toBeNull();
    carte = { id: "c1", offre_id: "o1", cv_type: "pdf", cv_chemin: "o1/x.pdf" };
    octets = null;
    expect(await analyserCvCarte("c1", 1, "RH")).toBeNull();
    octets = new TextEncoder().encode("pas un pdf");
    expect(await analyserCvCarte("c1", 1, "RH")).toEqual([]);
  });
});

describe("RG-REC-83 : matching", () => {
  it("les compétences du CV priment ; à défaut, les compétences déclarées", () => {
    expect(competencesPourMatching(["Paie"], ["SIRH"])).toEqual(["SIRH"]);
    expect(competencesPourMatching(["Paie"], [])).toEqual(["Paie"]);
    expect(competencesPourMatching(null, null)).toEqual([]);
  });
});
