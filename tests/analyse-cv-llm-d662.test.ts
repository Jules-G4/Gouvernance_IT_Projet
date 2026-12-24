// D-662, RG-REC-IA-01 à 14 : analyse de CV par LLM (règles pures, pipeline avec modèle simulé, extraction PDF, contrôle du dépôt). Aucun appel réseau.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { controlerPdfPublic } from "@/lib/carriere/regles";
import { extraireTexteCv } from "@/lib/cv/extraction-texte";
import { ErreurAnalyse, produireAnalyse, type LlmFn } from "@/lib/cv/analyse-llm";
import {
  MARQUEUR, MOTIF_AUCUN, MOTIF_NON_VERIFIE, SCHEMA_SORTIE, VERSION_PROMPT, coutUsd, extraitPresent, minimiserCv, normaliserExtrait, tronquerCv, validerSortie, verifierSortie,
} from "@/lib/cv/analyse-llm-regles";

const pdf = (n: string) => new Uint8Array(readFileSync(`tests/fixtures/cv/${n}`));
const CV = "Sarah BENALI\nsarah.benali@example.com · 06 12 34 56 78\n12 rue des Lilas\n75011 Paris\nExpériences\nRequêtes SQL sur la base SIRH SAP SuccessFactors pour fiabiliser les données.\nReporting sous Power BI et Excel. 6 ans d'expérience.\nSuivi des DSN avec le service paie.\nNée le 03/04/1990";
const META = { model: "m", prompt_version: VERSION_PROMPT, source_sha256: "x", generated_at: "2026-12-19T09:00:00.000Z" };
const brut = (o: Record<string, unknown> = {}) => ({
  skills: [{ label: "SIRH", category: "metier", evidence: "Requêtes SQL sur la base SIRH SAP SuccessFactors", section: "Expériences", confidence: "haute" }],
  criteria: [
    { criterion: "SIRH", status: "couvert", evidence: "requêtes sql sur la base SIRH SAP SuccessFactors", reason: "ok" },
    { criterion: "DSN", status: "partiel", evidence: "Suivi des DSN avec le service paie.", reason: "Suivi, pas production." },
    { criterion: "Paie", status: "couvert", evidence: "Gestion complète de la paie de 300 salariés", reason: "inventé" },
  ],
  experiences: [], summary: "Profil data orienté RH, 6 ans d'expérience. Expérience SIRH.", interview_questions: ["Étiez-vous en charge du dépôt des DSN ?"], ...o,
});

describe("minimisation (RG-REC-IA-04)", () => {
  const m = minimiserCv(CV, "Sarah", "BENALI");
  it("retire identité, courriel, téléphone, adresse, état civil", () => {
    for (const x of ["Sarah", "BENALI", "@example.com", "06 12", "rue des Lilas", "75011", "03/04/1990"]) expect(m).not.toContain(x);
    expect(m).toContain(MARQUEUR);
  });
  it("garde compétences et expériences", () => { expect(m).toContain("Power BI"); expect(m).toContain("DSN"); });
  it("tronque proprement", () => expect(tronquerCv("a\n".repeat(10000), 12000).length).toBeLessThanOrEqual(12000));
});

describe("vérification des extraits (RG-REC-IA-02, 05)", () => {
  const envoye = minimiserCv(CV, "Sarah", "BENALI");
  const r = verifierSortie(brut() as never, ["SIRH", "DSN", "Paie", "Excel"], envoye, [CV], META);
  it("normalise espaces, apostrophes et casse", () => { expect(extraitPresent("L’EXPÉRIENCE   d'un  ", normaliserExtrait("l'expérience d'un jour"))).toBe(true); });
  it("couvert/partiel avec extrait présent mot pour mot : conservés, avec la page", () => {
    expect(r.criteria[0]).toMatchObject({ criterion: "SIRH", status: "couvert", page: 1 });
    expect(r.criteria[1]).toMatchObject({ status: "partiel", evidence: "Suivi des DSN avec le service paie." });
  });
  it("extrait inventé : bascule en « non repéré » et l'extrait est supprimé", () => {
    expect(r.criteria[2]).toMatchObject({ criterion: "Paie", status: "non_repere", evidence: null, reason: MOTIF_NON_VERIFIE });
  });
  it("critère oublié par le modèle : non repéré (jamais « manquant »)", () => {
    expect(r.criteria[3]).toMatchObject({ criterion: "Excel", status: "non_repere", reason: MOTIF_AUCUN });
    expect(JSON.stringify(r)).not.toMatch(/manquant/i);
  });
  it("un extrait qui franchit une donnée masquée est refusé", () => {
    expect(extraitPresent(`Sarah ${MARQUEUR}`, normaliserExtrait(envoye))).toBe(false);
  });
  it("compétence sans extrait vérifié : non affichée", () => {
    const x = verifierSortie(brut({ skills: [{ label: "Kubernetes", category: "outil", evidence: "Expert Kubernetes", section: "", confidence: "haute" }] }) as never, [], envoye, [CV], META);
    expect(x.skills).toEqual([]);
  });
  it("résumé : chiffre absent du CV ou adjectif de jugement => retiré (RG-REC-IA-08)", () => {
    expect(verifierSortie(brut({ summary: "Profil excellent." }) as never, [], envoye, [CV], META).summary).toBeNull();
    expect(verifierSortie(brut({ summary: "Dix ans en paie, 12 ans de SIRH." }) as never, [], envoye, [CV], META).summary).toBeNull();
    expect(r.summary).toContain("6 ans");
  });
  it("aucun champ de score, de classement ou de recommandation dans le résultat (RG-REC-IA-06)", () => {
    expect(Object.keys(r).sort()).toEqual(["criteria", "experiences", "interview_questions", "meta", "skills", "summary"]);
    expect(JSON.stringify(SCHEMA_SORTIE)).not.toMatch(/score|rank|classement|recommend/i);
  });
});

describe("validation du schéma (RG-REC-IA-03)", () => {
  it("accepte une sortie conforme", () => expect(validerSortie(brut()).ok).toBe(true));
  it("rejette une catégorie inconnue, un statut inconnu, un champ de score, un non-objet", () => {
    expect(validerSortie(brut({ skills: [{ label: "x", category: "autre", evidence: "e", section: "", confidence: "haute" }] })).ok).toBe(false);
    expect(validerSortie(brut({ criteria: [{ criterion: "a", status: "manquant", evidence: null, reason: "" }] })).ok).toBe(false);
    expect(validerSortie({ ...brut(), score: 80 }).ok).toBe(false);
    expect(validerSortie("texte").ok).toBe(false);
  });
});

describe("pipeline avec modèle simulé (RG-REC-IA-11, 13)", () => {
  const base = { texte: CV, pages: [CV], prenom: "Sarah", nom: "BENALI", intitule: "Data Analyst RH", criteres: ["SIRH", "DSN"], sha256: "abc", modele: "claude-sonnet-5-5" };
  const llm = (texte: string, arret: string | null = "end_turn"): LlmFn => async () => ({ texte, jetonsEntree: 3000, jetonsSortie: 800, arret });
  it("n'envoie au modèle ni nom, ni courriel, ni téléphone, ni adresse", async () => {
    let vu = "";
    await produireAnalyse({ ...base, llm: async (p) => { vu = p.utilisateur + p.systeme; return { texte: JSON.stringify(brut()), jetonsEntree: 1, jetonsSortie: 1, arret: "end_turn" }; } });
    for (const x of ["BENALI", "Sarah", "example.com", "06 12 34", "Lilas", "03/04/1990"]) expect(vu).not.toContain(x);
    expect(vu).toContain("Data Analyst RH");
  });
  it("produit le résultat avec méta (modèle, version du prompt, hash) et coût", async () => {
    const r = await produireAnalyse({ ...base, llm: llm(JSON.stringify(brut())) });
    expect(r.resultat.meta).toMatchObject({ model: "claude-sonnet-5-5", prompt_version: VERSION_PROMPT, source_sha256: "abc" });
    expect(r.cout).toBeCloseTo(0.014, 6);
  });
  it("réponse hors schéma, JSON illisible, refus, coupure : erreur affichable, jamais d'exception brute", async () => {
    for (const rep of [llm("pas du json"), llm(JSON.stringify({ skills: 1 })), llm("{}", "refusal"), llm("{", "max_tokens")]) await expect(produireAnalyse({ ...base, llm: rep })).rejects.toBeInstanceOf(ErreurAnalyse);
  });
  it("panne du modèle : l'erreur remonte comme ErreurAnalyse", async () => {
    await expect(produireAnalyse({ ...base, llm: async () => { throw new ErreurAnalyse("indisponible"); } })).rejects.toThrow("indisponible");
  });
});

describe("coût (RG-REC-IA-12)", () => {
  it("calcule en dollars, tarif par défaut pour un modèle inconnu", () => {
    expect(coutUsd("claude-haiku-5-5", 1_000_000, 1_000_000)).toBeCloseTo(0.6, 6);
    expect(coutUsd("inconnu", 1_000_000, 0)).toBeCloseTo(2, 6);
  });
});

describe("extraction du texte, quel que soit le producteur du PDF (RG-REC-IA-10)", () => {
  for (const f of ["cv-sarah-libreoffice.pdf", "cv-sarah-chrome.pdf"]) {
    it(`${f} : texte lu, y compris SIRH, Power BI, DSN`, async () => {
      const t = await extraireTexteCv(pdf(f));
      expect(t.moteur).not.toBe("aucun");
      expect(t.texte).toContain("SuccessFactors");
      expect(t.texte).toContain("Power BI");
      expect(t.texte).toContain("DSN");
    });
  }
  it("PDF sans texte (image) : texte vide, sans exception", async () => { expect((await extraireTexteCv(pdf("cv-image-seule.pdf"))).texte).toBe(""); });
  it("fichier corrompu : texte vide, sans exception", async () => { expect((await extraireTexteCv(new TextEncoder().encode("%PDF-1.4 n'importe quoi"))).texte).toBe(""); });
});

describe("contrôle du PDF au dépôt (RG-CAR-06, D-662)", () => {
  it("un PDF LibreOffice (avec /OpenAction) est accepté", () => {
    const o = pdf("cv-sarah-libreoffice.pdf");
    expect(new TextDecoder("latin1").decode(o)).toContain("/OpenAction");
    expect(controlerPdfPublic("cv.pdf", "application/pdf", o)).toBe("ok");
  });
  it("un PDF Chrome est accepté", () => expect(controlerPdfPublic("cv.pdf", "application/pdf", pdf("cv-sarah-chrome.pdf"))).toBe("ok"));
  it("un « /JS » qui apparaît par hasard dans un flux binaire n'est pas un script", () => {
    const o = new TextEncoder().encode("%PDF-1.4\n1 0 obj\n<< /Length 9 >>\nstream\nab/JS /Launch\nendstream\nendobj\n");
    expect(controlerPdfPublic("cv.pdf", "application/pdf", o)).toBe("ok");
  });
  it("un vrai script ou lancement reste refusé", () => {
    for (const m of ["/JavaScript", "/Launch", "/JS (x)", "/EmbeddedFile"]) expect(controlerPdfPublic("cv.pdf", "application/pdf", new TextEncoder().encode(`%PDF-1.4\n<< /S ${m} >>`))).toBe("actif");
  });
});

// D-662, RG-REC-IA-15 : frise d'expériences sourcées et export PDF
import { genererPdfAnalyseCv } from "@/lib/recrutement/analyse-cv-pdf";

describe("frise d'expériences sourcées (RG-REC-IA-15)", () => {
  const CVX = "Parcours\nAnalyste RH, Groupe Alpha, 2019 - 2022\nResponsable SIRH, Beta SA, mars 2022 - présent\nStagiaire, Gamma, 2017";
  const exp = (o: Record<string, unknown>) => ({ title: "Analyste RH", organisation: "Groupe Alpha", start: "2019", end: "2022", evidence: "Analyste RH, Groupe Alpha, 2019 - 2022", ...o });
  const r = (e: unknown[]) => verifierSortie({ ...(brut() as never as object), experiences: e } as never, [], CVX, [CVX], META);
  it("garde l'étape avec extrait vérifié, trie par année de début, expose la page", () => {
    const x = r([exp({ title: "Responsable SIRH", organisation: "Beta SA", start: "mars 2022", end: "présent", evidence: "Responsable SIRH, Beta SA, mars 2022 - présent" }), exp({})]);
    expect(x.experiences!.map((e) => e.title)).toEqual(["Analyste RH", "Responsable SIRH"]);
    expect(x.experiences![1]).toMatchObject({ start: "mars 2022", end: "présent", page: 1 });
  });
  it("extrait inventé : étape supprimée ; date absente de l'extrait : retirée (jamais déduite)", () => {
    expect(r([exp({ evidence: "Directeur général, Delta, 2010 - 2015" })]).experiences).toEqual([]);
    expect(r([exp({ start: "2015" })]).experiences![0].start).toBeNull();
  });
  it("une ancienne analyse (prompt v1, sans frise) reste lisible", () => { expect(validerSortie(brut()).ok).toBe(true); });
});

describe("export PDF de l'analyse (RG-REC-IA-15)", () => {
  const resultat = verifierSortie(brut({ experiences: [{ title: "Analyste RH", organisation: "Groupe Alpha", start: "2019", end: "2022", evidence: "Requêtes SQL sur la base SIRH SAP SuccessFactors" }] }) as never, ["SIRH", "DSN", "Excel"], minimiserCv(CV, "Sarah", "BENALI"), [CV], META);
  const pdfOctets = genererPdfAnalyseCv({ nomComplet: "Sarah BENALI", numero: "CAN-2026-0001", offre: "Data Analyst RH", genereLe: "2026-12-19T09:00:00.000Z", modele: "claude-sonnet-5-5", versionPrompt: VERSION_PROMPT, resultat });
  it("produit un PDF lisible avec mention « à vérifier », extraits et statuts, sans score", async () => {
    expect(new TextDecoder("latin1").decode(pdfOctets.slice(0, 5))).toBe("%PDF-");
    const t = (await extraireTexteCv(pdfOctets)).texte;
    expect(t).toContain("à vérifier");
    expect(t).toContain("Non repéré");
    expect(t).toContain("Frise d'expériences");
    expect(t).toContain("SuccessFactors");
    expect(t).not.toMatch(/score|manquant|@/i);
  });
});
