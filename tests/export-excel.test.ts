/**
 * Export Excel (RG-GTA-104 à 109 ; EXP-01 à 06, CT-EXP) : le fichier est calculé par le serveur, colonnes interdites exclues,
 * formules neutralisées, plafonds, limite de débit, trace sans contenu. Source : le CSV fictif conforme.
 */
import { describe, expect, it } from "vitest";
import { preparerListe } from "@/lib/collaborateurs/export";
import { MENTION, nomFichier, produireExport, type DepotExport, type Preparation, type TraceExport } from "@/lib/export/moteur";
import { construireXlsx, lireZip, ressembleFormule, serieExcel } from "@/lib/export/xlsx";
import { preparerAvertissements, preparerHistoriqueImports, preparerRejets } from "@/lib/import/export-import";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const MAINTENANT = new Date("2026-12-15T13:30:00Z"); // 14 h 30 à Paris

function fausseDepot(limite = 5, echecTrace = false) {
  const traces: TraceExport[] = [];
  let n = 0;
  const depot: DepotExport = {
    async tracer(t) { if (echecTrace) return false; traces.push(t); return true; },
    async consommer() { return ++n <= limite; },
  };
  return { depot, traces };
}
const feuille = (octets: Uint8Array, i = 1) => lireZip(octets)[`xl/worksheets/sheet${i}.xml`];
/** Lignes de la feuille : tableau de cellules « t » (texte) ou « v » (nombre) */
function lignes(octets: Uint8Array, i = 1): string[][] {
  return [...feuille(octets, i).matchAll(/<row [^>]*>(.*?)<\/row>/gs)].map((r) =>
    [...r[1].matchAll(/<c [^>]*?(?:\/>|>(.*?)<\/c>)/gs)].map((c) => (c[1] ?? "").replace(/<[^>]+>/g, "")),
  );
}
const tout = (octets: Uint8Array) => Object.values(lireZip(octets)).join("\n");

const colonnesRh = ["id", "nom", "prenom", "poste", "service", "contrat", "statut", "email", "cp", "rtt", "taux", "embauche", "manager"];
async function exporter(qui: number, demande: Record<string, unknown>, options: { limite?: number; vue?: string; echecTrace?: boolean } = {}) {
  const { depot, traces } = fausseDepot(options.limite, options.echecTrace);
  const { ctx } = contexteDe(base, qui, { vue: options.vue });
  const r = await produireExport("collaborateurs", () => preparerListe(ctx), depot, { tableau: "collaborateurs", colonnes: colonnesRh, ...demande }, MAINTENANT);
  return { r, traces, depot };
}

describe("Fichier Excel : formules neutralisées et formats (RG-GTA-107)", () => {
  it("RG-GTA-107 : =, +, -, @ (même précédés d'espaces ou de caractères invisibles) sont des TEXTES à apostrophe, jamais des formules", () => {
    for (const t of ["=1+1", "+33", "-5", "@SOMME(A1)", "  =1+1", "​=HYPERLINK(\"http://x\")", "\t=1"]) expect(ressembleFormule(t), t).toBe(true);
    for (const t of ["Sophie", "1+1", "a=b", ""]) expect(ressembleFormule(t), t).toBe(false);
    const x = construireXlsx([{ nom: "T", colonnes: [{ titre: "A" }], lignes: [["=1+1"], ["  -2"], ["Sophie"]] }]);
    const f = feuille(x);
    expect(f).not.toContain("<f>");
    expect(f).toContain('t="inlineStr" s="1"><is><t xml:space="preserve">=1+1</t>');
    expect(f).toContain('s="1"><is><t xml:space="preserve">  -2</t>');
    expect(f).toContain('s="0"><is><t xml:space="preserve">Sophie</t>');
    expect(lireZip(x)["xl/styles.xml"]).toContain('quotePrefix="1"');
  });
  it("RG-GTA-107 : un solde négatif reste un NOMBRE ; une date est une vraie date Excel ; décimale et pourcentage en formats", () => {
    const x = construireXlsx([{ nom: "T", colonnes: [{ titre: "CP", format: "decimal" }, { titre: "Date" }, { titre: "Taux", format: "pourcentage" }], lignes: [[-2, { date: "2022-02-01" }, 0.8]] }]);
    const f = feuille(x);
    expect(f).toContain('s="3"><v>-2</v>');
    expect(f).toContain(`s="2"><v>${serieExcel("2022-02-01")}</v>`);
    expect(serieExcel("2022-02-01")).toBe(44593);
    expect(f).toContain('s="5"><v>0.8</v>');
  });
  it("le classeur n'est jamais .xlsm : aucune macro, aucun lien externe, propriétés génériques sans nom de personne", () => {
    const z = lireZip(construireXlsx([{ nom: "T", colonnes: [{ titre: "A" }], lignes: [["x"]] }]));
    expect(Object.keys(z).join()).not.toMatch(/vba|macro|externalLink|\.bin/i);
    expect(z["docProps/core.xml"]).toContain("<dc:creator>jules.</dc:creator>");
    expect(z["[Content_Types].xml"]).not.toMatch(/macroEnabled/);
  });
  it("caractères de contrôle et balises d'un texte sont neutralisés dans le XML", () => {
    const f = feuille(construireXlsx([{ nom: "T", colonnes: [{ titre: "A" }], lignes: [["<img src=x onerror=alert(1)>\u0001"]] }]));
    expect(f).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(f).not.toContain("\u0001");
  });
});

describe("RG-GTA-108 : nom du fichier", () => {
  it("D-212 : « Liste des collaborateurs - 2026-12-15 14h30.xlsx » (heure de Paris) ; « Absents de la semaine - 2026-12-14 09h05.xlsx »", () => {
    expect(nomFichier("collaborateurs", MAINTENANT)).toBe("Liste des collaborateurs - 2026-12-15 14h30.xlsx");
    expect(nomFichier("absents-semaine", new Date("2026-12-14T08:05:00Z"))).toBe("Absents de la semaine - 2026-12-14 09h05.xlsx");
  });
});

describe("Liste des collaborateurs exportée par le RH_ADMIN (RG-GTA-105, 106)", () => {
  it("RG-GTA-105 : filtre Statut « Actif » → 73 lignes + en-têtes ; CP de 1004 = 13,4 (nombre) ; 1062 freelance « Non applicable (freelance) »", async () => {
    const { r } = await exporter(1091, { filtres: { statut: "Actif" } });
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    expect(r.nbLignes).toBe(73);
    const l = lignes(r.octets);
    expect(l).toHaveLength(74);
    const ligne1004 = l.find((x) => x[0] === "1004")!;
    expect(ligne1004[8]).toBe("13.4");
    expect(l.find((x) => x[0] === "1062")![8]).toBe("Non applicable (freelance)");
  });
  it("RG-GTA-106 : jamais de salaire, de date de naissance, d'âge ni de profil : colonnes absentes et valeurs absentes", async () => {
    const { r } = await exporter(1091, { filtres: { statut: "Actif" } });
    if (r.statut !== "ok") throw new Error("refus");
    const contenu = tout(r.octets);
    expect(contenu).not.toMatch(/salaire|naissance|Âge|Profil d'accès|5850|1981-11-24|24\/11\/1981/i);
    expect(lignes(r.octets)[0]).not.toContain("Salaire");
  });
  it("RG-GTA-105, D-212 : la recherche « fon » filtre toutes les pages ; « fon » n'apparaît ni dans le tableau ni dans la trace (seulement dans la feuille « Informations »)", async () => {
    const { r, traces } = await exporter(1091, { filtres: { statut: "Actif" }, recherche: "fon" });
    if (r.statut !== "ok") throw new Error("refus");
    const l = lignes(r.octets).slice(1);
    expect(l.length).toBeGreaterThan(0);
    expect(l.length).toBeLessThan(73);
    expect(l.find((x) => x[0] === "1004")).toBeTruthy();
    // D-212 : le texte de recherche est rappelé dans la feuille « Informations » (filtres exacts), jamais dans le tableau ni dans la trace
    expect(feuille(r.octets, 1).toLowerCase()).not.toMatch(/\bfon\b(?!taine)/);
    expect(feuille(r.octets, 2)).toContain("fon");
    expect(JSON.stringify(traces)).not.toContain("fon");
    expect(traces[0].filtres).toEqual({ statut: "Actif", recherche: true });
  });
  it("RG-GTA-105 : une colonne masquée à l'écran n'est pas exportée (E-mail)", async () => {
    const { r } = await exporter(1091, { colonnes: colonnesRh.filter((c) => c !== "email"), filtres: { statut: "Actif" } });
    if (r.statut !== "ok") throw new Error("refus");
    expect(lignes(r.octets)[0]).not.toContain("E-mail");
    expect(tout(r.octets)).not.toContain("@entreprise.fr");
  });
  it("RG-GTA-105 : tri demandé respecté (nom Z→A)", async () => {
    const { r } = await exporter(1091, { filtres: { statut: "Actif" }, tri: { cle: "nom", sens: "desc" } });
    if (r.statut !== "ok") throw new Error("refus");
    const noms = lignes(r.octets).slice(1).map((x) => x[1]);
    expect(noms).toEqual([...noms].sort((a, b) => b.localeCompare(a, "fr", { sensitivity: "base" })));
  });
  it("feuille « Informations » (D-212) : rapport, auteur (profil), date et heure, vue, périmètre, filtres exacts, recherche, tri, colonnes, nombre de lignes et mention", async () => {
    const { r } = await exporter(1091, { filtres: { statut: "Actif" }, recherche: "fon" });
    if (r.statut !== "ok") throw new Error("refus");
    const info = lignes(r.octets, 2).flat().join(" | ");
    expect(info).toContain("Liste des collaborateurs");
    expect(info).toContain("15/12/2026 14:30");
    expect(info).toContain("Vue RH");
    expect(info).toContain(MENTION);
    for (const t of ["Exporté par | RH", "Périmètre | Toute l'entreprise", "Filtre : Statut | Actif", "Recherche | fon", "Colonnes exportées |", "Format | Excel"]) expect(info, t).toContain(t);
    expect(info).not.toMatch(/LEFEVRE|Isabelle|1091/); // sans nom d'auteur fourni par la source, jamais un identifiant
  });
});

describe("Droits : ce que le manager et le collaborateur peuvent exporter (RG-GTA-104, 106 ; CT-EXP)", () => {
  it("RG-GTA-106 : 1002 exporte sa ligne sans e-mail, catégorie, taux, fin de contrat, formation ni compétences, et sans inactif", async () => {
    const { r, traces } = await exporter(1002, { colonnes: ["id", "nom", "prenom", "poste", "service", "contrat", "embauche", "manager", "cp", "rtt"] });
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const l = lignes(r.octets);
    expect(l.slice(1).map((x) => x[0]).sort()).toEqual(["1002", "1004", "1009", "1010"]);
    expect(tout(r.octets)).not.toMatch(/@entreprise|1008|1011/);
    expect(feuille(r.octets, 2)).toContain("Vue manager");
    expect(traces[0]).toMatchObject({ profil: "MANAGER", vue: "manager", resultat: "reussi", nbLignes: 4 });
  });
  it("RG-GTA-106 critère 3 : 1002 ajoute la colonne e-mail par appel direct : TOUT l'export est refusé, aucun fichier, tentative tracée", async () => {
    const { r, traces } = await exporter(1002, { colonnes: ["id", "nom", "email"] });
    expect(r).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
    expect("octets" in r).toBe(false);
    expect(traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "colonne_interdite", auteurId: 1002 });
  });
  it("CT-EXP-03 : salaire, date de naissance, profil, âge, colonne inconnue : refusés même pour le RH_ADMIN", async () => {
    for (const interdite of ["salaire", "salaire_brut_mensuel", "date_naissance", "naissance", "age", "profil_acces", "inconnue", "__proto__"]) {
      const { r } = await exporter(1091, { colonnes: ["id", "nom", interdite] });
      expect(r, interdite).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
    }
    const { r } = await exporter(1091, { colonnes: ["id"], filtres: { salaire: "1" } });
    expect(r).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
  });
  it("RG-GTA-104 : 1004 (COLLABORATEUR) : refus, aucun fichier, « Export refusé — 1004 — droits insuffisants » tracé, aucune lecture de la liste", async () => {
    const { depot, traces } = fausseDepot();
    const { ctx, espions } = contexteDe(base, 1004);
    const r = await produireExport("collaborateurs", () => preparerListe(ctx), depot, { tableau: "collaborateurs", colonnes: ["id"] }, MAINTENANT);
    expect(r).toMatchObject({ statut: "refus", motif: "droits" });
    expect(traces).toEqual([expect.objectContaining({ auteurId: 1004, profil: "COLLABORATEUR", resultat: "refuse", motif: "droits" })]);
    expect(espions.lectures).toEqual([]);
  });
  it("RG-GTA-104 point 3 : 1091 en vue collaborateur : l'export de la liste est refusé", async () => {
    const { r, traces } = await exporter(1091, { colonnes: ["id"] }, { vue: "collaborateur" });
    expect(r).toMatchObject({ statut: "refus", motif: "droits" });
    expect(traces.at(-1)).toMatchObject({ auteurId: 1091, resultat: "refuse" });
  });
  it("RG-GTA-104 : 1091 en vue manager (sans équipe) n'a pas cette vue : refus ; une vue périmée est signalée", async () => {
    const { r } = await exporter(1091, { colonnes: ["id"] }, { vue: "manager" });
    expect(r.statut).toBe("refus");
  });
  it("RG-GTA-104 : un nom de tableau inconnu est refusé", async () => {
    const { depot } = fausseDepot();
    const r = await produireExport("salaires", async () => ({ ok: false, motif: "droits" }), depot, { tableau: "salaires", colonnes: ["id"] }, MAINTENANT);
    expect(r.statut).toBe("refus");
  });
});

describe("Plafonds, débit, trace (RG-GTA-105 point 4, RG-GTA-109 ; QD-21)", () => {
  const preparation = (n: number): Preparation => ({
    ok: true, auteurId: 1091, profil: "RH_ADMIN", vue: "rh",
    colonnes: [{ cle: "id", titre: "Identifiant" }],
    lignes: Array.from({ length: n }, (_, i) => ({ valeurs: { id: i + 1 }, textes: { id: String(i + 1) } })),
  });
  it("5 001 lignes : « Trop de lignes… », aucun fichier, refus tracé avec le nombre ; 5 000 lignes passent", async () => {
    const a = fausseDepot();
    const r = await produireExport("collaborateurs", async () => preparation(5001), a.depot, { tableau: "collaborateurs", colonnes: ["id"] }, MAINTENANT);
    expect(r).toMatchObject({ statut: "refus", motif: "plafond" });
    expect(r.statut === "refus" && r.message).toContain("Trop de lignes : affine ta recherche ou tes filtres.");
    expect(a.traces[0]).toMatchObject({ resultat: "refuse", motif: "plafond", nbLignes: 5001 });
    const b = fausseDepot();
    expect((await produireExport("collaborateurs", async () => preparation(5000), b.depot, { tableau: "collaborateurs", colonnes: ["id"] }, MAINTENANT)).statut).toBe("ok");
  });
  it("aucune ligne après filtre : « Aucune ligne à exporter. » refusé et tracé", async () => {
    const { r, traces } = await exporter(1091, { filtres: { statut: "Actif" }, recherche: "zzzzzz" });
    expect(r).toMatchObject({ statut: "refus", motif: "vide", message: "Aucune ligne à exporter." });
    expect(traces.at(-1)).toMatchObject({ motif: "vide", nbLignes: 0 });
  });
  it("QD-21 : 5 exports par tranche de 10 minutes, le 6e est refusé « Trop d'exports »", async () => {
    const { depot } = fausseDepot(5);
    const { ctx } = contexteDe(base, 1091);
    const lancer = () => produireExport("collaborateurs", () => preparerListe(ctx), depot, { tableau: "collaborateurs", colonnes: ["id"], filtres: { statut: "Actif" } }, MAINTENANT);
    for (let i = 0; i < 5; i++) expect((await lancer()).statut).toBe("ok");
    const sixieme = await lancer();
    expect(sixieme).toMatchObject({ statut: "refus", motif: "debit" });
    expect(sixieme.statut === "refus" && sixieme.message).toContain("Trop d'exports");
  });
  it("RG-GTA-109 : la trace dit qui, vue, tableau, colonnes, nombre de lignes, et ne contient ni nom, ni solde, ni e-mail", async () => {
    const { traces } = await exporter(1091, { filtres: { statut: "Actif", service: "RH" } });
    const t = traces[0];
    expect(t).toMatchObject({ auteurId: 1091, profil: "RH_ADMIN", vue: "rh", tableau: "collaborateurs", resultat: "reussi", motif: null });
    expect(t.filtres).toEqual({ statut: "Actif", service: "RH" });
    expect(t.colonnes).toEqual(colonnesRh);
    expect(JSON.stringify(t)).not.toMatch(/FONTAINE|Christophe|@entreprise|13[.,]4/);
  });
  it("si la trace ne peut pas être écrite, aucun export (échec technique)", async () => {
    const { r } = await exporter(1091, { filtres: { statut: "Actif" } }, { echecTrace: true });
    expect(r).toMatchObject({ statut: "refus", motif: "journal" });
    expect("octets" in r).toBe(false);
  });
  it("le tableau « Qui est absent cette semaine ? » n'existe pas encore : refus propre, point d'extension (tableau de bord manager)", async () => {
    const { depot } = fausseDepot();
    const r = await produireExport("absents-semaine", async () => ({ ok: false, motif: "indisponible", auteurId: 1002, profil: "MANAGER" }), depot, { tableau: "absents-semaine", colonnes: ["nom"] }, MAINTENANT);
    expect(r).toMatchObject({ statut: "refus", motif: "indisponible" });
  });
});

describe("Tableaux de l'import exportés (RG-GTA-104, 106 ; D-059)", () => {
  const moi = { id: 1091 };
  it("avertissements : valeur en cause masquée pour le salaire et la naissance, formule neutralisée, aucun nom", async () => {
    const prep = preparerAvertissements(moi, [
      { id: 1, ordre: 1, ligne: 5, id_collaborateur: 1004, colonne: "nom", valeur: "=1+1", niveau: "rejet", code: "M-IMP-37", raison: "Valeur interdite (formule)", action: "x", issu_correction: false },
      { id: 2, ordre: 2, ligne: 78, id_collaborateur: 1077, colonne: "date_naissance", valeur: "2005-03-25", niveau: "avertissement", code: "M-IMP-51", raison: "Âge", action: "x", issu_correction: false },
      { id: 3, ordre: 3, ligne: 9, id_collaborateur: 1005, colonne: "salaire_brut_mensuel", valeur: "abc", niveau: "rejet", code: "M-IMP-32", raison: "Nombre attendu", action: "x", issu_correction: false },
    ], () => "À corriger");
    const { depot } = fausseDepot();
    const r = await produireExport("import-avertissements", async () => prep, depot, { tableau: "import-avertissements", colonnes: ["ligne", "id", "colonne", "valeur", "raison", "niveau", "etat"] }, MAINTENANT);
    if (r.statut !== "ok") throw new Error("refus");
    const f = feuille(r.octets);
    expect(f).toContain('s="1"><is><t xml:space="preserve">=1+1</t>'); // texte à apostrophe : Excel ne le calcule pas
    expect(f).not.toContain("<f>");
    expect(tout(r.octets)).not.toMatch(/2005-03-25|abc/);
    expect(lignes(r.octets).flat().filter((x) => x.startsWith("valeur masquée"))).toHaveLength(2);
    expect(lignes(r.octets)[1][2]).toBe("Nom"); // libellé métier seul (D-083 point 1)
  });
  it("rejets et corrections : auteur par identifiant, aucun commentaire libre, valeurs sensibles masquées", () => {
    const prep = preparerRejets(moi, [
      { id: 1, import_id: "i", ligne: 5, id_collaborateur: 1004, type: "rejet_manuel", details: [{ colonne: "salaire_brut_mensuel", valeur: "9999", raison: "r" }], corrections: null, auteur_id: 1091, auteur_libelle: "Isabelle LEFEVRE", decide_le: "2026-11-30T09:00:00Z", motif: "Doublon", commentaire: "appelé sa mère", imports: { debute_le: "2026-11-30T08:00:00Z", nom_fichier: "f.csv" } },
    ], []);
    expect(prep.ok).toBe(true);
    if (!prep.ok) return;
    const texte = JSON.stringify(prep.lignes);
    expect(texte).not.toMatch(/9999|appelé|LEFEVRE|Isabelle/);
    expect(texte).toContain("valeur masquée (salaire)");
    expect(prep.colonnes.map((c) => c.cle)).not.toContain("commentaire");
  });
  it("historique des imports : compteurs en nombres", () => {
    const prep = preparerHistoriqueImports(moi, [{ id: "i", numero: 1, debute_le: "2026-11-30T08:00:00Z", termine_le: null, auteur_id: 1091, auteur_libelle: "Isabelle LEFEVRE", nom_fichier: "f.csv", taille_octets: 1, statut: "termine", motif_refus: null, conversions: null, compteurs: { lues: 98, importees: 90, rejetees: 3, incoherences: 5, avertissements: 61 } as never, modifie_fiche_auteur: null }]);
    expect(prep.ok && prep.lignes[0].valeurs.lues).toBe(98);
  });
});
