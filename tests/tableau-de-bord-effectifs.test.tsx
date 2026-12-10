// D-142, RG-TBRH-17 à 21 : tableau de bord compact des effectifs (filtres, seuil de 5, export) et stories des absences (RG-GTA-154)
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/app/(app)/export/actions", () => ({ actionExporter: vi.fn() }));
import { lireFiltreEffectifs, tableauEffectifs, versRechercheEffectifs, basculerFiltre, lignesExportEffectifs, anneesRevolues, type PersonneEffectif } from "@/lib/tableau-de-bord-rh/effectifs";
import { lireTableauEffectifs } from "@/lib/tableau-de-bord-rh/effectifs-service";
import VueEffectifs from "@/components/tableau-de-bord-rh/VueEffectifs";
import StoriesAbsences from "@/components/accueil/StoriesAbsences";

const J = "2026-12-15";
let n = 0;
const p = (x: Partial<PersonneEffectif> = {}): PersonneEffectif => ({
  id: ++n, dateNaissance: "1990-06-01", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "RH", categorie: "Employé", taux: 1, ...x,
});
const base = () => [
  ...Array.from({ length: 6 }, () => p()),
  ...Array.from({ length: 5 }, () => p({ codeService: "IT", categorie: "Cadre", dateEmbauche: "2026-03-01" })),
  p({ codeService: "JUR", categorie: "TAM", taux: 0.5 }),
  p({ dateFin: "2026-11-30" }), // sorti : jamais compté
];

describe("RG-TBRH-18 : filtres (codes seulement)", () => {
  it("valeurs inconnues ignorées ; adresse et bascule", () => {
    const f = lireFiltreEffectifs({ directions: "RH,XX", contrats: ["CDI", "<b>"], ages: "25-34" });
    expect(f).toMatchObject({ directions: ["RH"], contrats: ["CDI"], ages: ["25-34"], statuts: [] });
    expect(versRechercheEffectifs(f)).toBe("directions=RH&contrats=CDI&ages=25-34");
    expect(basculerFiltre(f, "directions", "RH").directions).toEqual([]);
    expect(anneesRevolues("1990-12-16", J)).toBe(35);
    expect(anneesRevolues("1990-12-15", J)).toBe(36);
  });
});

describe("RG-TBRH-19 : tuiles et seuil de 5", () => {
  it("12 actifs : effectif, part de cadres, entrées 12 mois ; la direction JUR (1 personne) rejoint « Autres »", () => {
    const t = tableauEffectifs(base(), {}, J);
    expect(t.effectif).toBe(12);
    expect(t.partCadres).toBe(41.7);
    expect(t.entrees12Mois).toBe(5);
    const libelles = t.directions.statut === "ok" ? t.directions.lignes.map((l) => l.libelle) : [];
    expect(libelles).toEqual(["Ressources humaines", "Informatique", "Autres (effectifs réduits)"].filter((x) => libelles.includes(x)));
    expect(libelles).not.toContain("Juridique");
  });
  it("filtre qui laisse moins de 5 personnes : aucun chiffre ni répartition (« trop réduit »)", () => {
    const t = tableauEffectifs(base(), { directions: "JUR" }, J);
    expect(t.effectif).toBeNull();
    expect(t.tropReduit).toBe(true);
    expect(t.statuts).toEqual({ statut: "trop_reduit" });
    expect(lignesExportEffectifs(t).some((l) => l.tuile === "Par statut")).toBe(false);
  });
  it("filtre Informatique : 5 cadres, 100 % de cadres", () => {
    const t = tableauEffectifs(base(), { directions: "IT" }, J);
    expect(t.effectif).toBe(5);
    expect(t.partCadres).toBe(100);
  });
});

describe("Droits", () => {
  const ctx = (profil: string, vue: string) => {
    const traces: unknown[] = [];
    return { traces, c: { moi: { id: 1, profil }, vue, dateRef: J, session: "s", depot: { personnesEffectif: async () => base(), debit: async () => true, tracer: async (...a: unknown[]) => { traces.push(a); } } } };
  };
  it("RH_ADMIN en vue RH : ok ; manager, collaborateur, RH en vue manager : refus tracé sans valeur", async () => {
    expect((await lireTableauEffectifs(ctx("RH_ADMIN", "rh").c)).statut).toBe("ok");
    for (const [pr, v] of [["MANAGER", "manager"], ["COLLABORATEUR", "collaborateur"], ["RH_ADMIN", "manager"]]) {
      const x = ctx(pr, v);
      expect(await lireTableauEffectifs(x.c, { directions: "RH" })).toEqual({ statut: "refuse" });
      expect(x.traces).toEqual([[1, "effectifs", "droit"]]);
    }
  });
});

describe("Écran", () => {
  it("bandeau, chiffre clé, tuiles utiles seulement (D-155), filtres en liens (codes seulement), bouton d'export, aucun nom", () => {
    const h = renderToString(<VueEffectifs t={tableauEffectifs(base(), { statuts: "Cadre" }, J)} activite={[{ libelle: "Offres ouvertes", valeur: "3", href: "/recrutement" }]} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Où en est l&#x27;entreprise ?");
    expect(h).toContain("collaborateurs actifs");
    // D-155 : filtre « Cadre » (5 cadres de l'IT, même âge, même contrat) : aucune tuile n'apprend plus rien, toutes sont masquées
    for (const t of ["Effectifs par direction", "Effectifs par statut"]) expect(h).not.toContain(`aria-label="${t}"`);
    // D-156 : elles restent dites en une ligne discrète (« tous : … »)
    expect(h).toContain("Pyramide des âges</span> : tous : 35 à 44 ans (5)");
    expect(h).toContain("Effectifs par type de contrat</span> : tous : CDI (5)");
    // D-144 : barre de filtres (menus) ; le filtre actif est une pastille retirable
    expect(h).toContain('aria-label="Filtrer le tableau de bord"');
    expect(h).toContain("Statut (1)");
    expect(h).toContain('aria-label="Retirer le filtre Cadre"');
    // Sans filtre : direction (RH 6, Autres 6) et statut (Employé 6, Autres 6) restent ; âge (une seule tranche), contrat (CDI seul)
    // et temps de travail (« Autres » seul après regroupement) sont masqués (D-155). Un clic sur une barre filtre (lien).
    const sans = renderToString(<VueEffectifs t={tableauEffectifs(base(), {}, J)} activite={[]} />).replaceAll("<!-- -->", "");
    for (const t of ["Effectifs par direction", "Effectifs par statut"]) expect(sans).toContain(t);
    for (const t of ["Pyramide des âges", "Effectifs par type de contrat", "Effectifs par temps de travail"]) expect(sans).not.toContain(`aria-label="${t}"`);
    expect(sans).toContain("Effectifs par temps de travail</span> : Temps plein : au moins 90 % ; Autres (effectifs réduits) : au plus 10 %");
    expect(sans).toContain('href="/?directions=RH#tdb-rh"');
    expect(h).not.toContain("<pattern");
    expect(h).toContain("Exporter");
    expect(h).toContain("Offres ouvertes");
  });
  it("RG-GTA-154, D-144 : stories des 2 prochaines semaines : initiales, prénom, dates, « Absent(e) » ; personne d'absent : pas de section", () => {
    const lignes = [{ id: 1004, nom: "FONTAINE", prenom: "Camille", libelle: "Absent(e)", debut: "2026-12-22", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, dates: "22 au 23 déc." }];
    const h = renderToString(<StoriesAbsences absences={[...lignes, { ...lignes[0], prenom: "Léa", nom: "MARTIN", debut: "2026-12-14", fin: "2026-12-16", dates: "14 au 16 déc." }] as never} jour="2026-12-15" />);
    // D-144 : badge « À venir » / « En cours », écrit et lu par les lecteurs d'écran
    expect(h).toContain(">À venir</span>");
    expect(h).toContain(">En cours</span>");
    expect(h).toContain("Léa MARTIN : Absent(e), En cours, 14 au 16 déc.");
    expect(h).toContain('href="/absences/planning?focus=1004&amp;date=2026-12-22&amp;vue=mois"'); // D-172 : la story ouvre le planning d'équipe, focus sur la personne
    expect(h).toContain(">CF<");
    expect(h).toContain("Camille");
    expect(h).toContain("Absent(e), À venir, 22 au 23 déc.");
    expect(h).toContain(">Absences de ton équipe</h2>"); // D-146 : encart, titre court
    expect(renderToString(<StoriesAbsences absences={[]} jour="2026-12-15" />)).toBe("");
    expect(renderToString(<StoriesAbsences absences={null} jour="2026-12-15" />)).toBe("");
  });
});
