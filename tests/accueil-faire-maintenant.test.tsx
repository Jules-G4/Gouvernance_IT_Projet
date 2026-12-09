// @vitest-environment node
/**
 * Carte « Mes tâches » (D-091, docs/produit/a-faire-maintenant.md sections 1, 2.2, 3.3, 6) : règles d'ordre et de plafond (fonction pure)
 * et trois états d'affichage. Règles : RG-GTA-137 (« Tout est à jour. », « Ce bloc n'a pas pu être chargé »), RG-GTA-139 (aucun état mémorisé).
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/" }));
import CarteFaireMaintenant from "@/components/accueil/CarteFaireMaintenant";
import { composerCarte, MAX_LIGNES_FAIRE, ordonner, sourceOk, sourcePanne, type LigneFaire } from "@/lib/accueil-faire-maintenant";

const rendu = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
const l = (id: string, ordre: number, extra: Partial<LigneFaire> = {}): LigneFaire => ({ id, ordre, texte: `Texte ${id}.`, lien: { href: `/${id}`, libelle: `Lien ${id}` }, ...extra });

describe("Carte « Mes tâches » : ordre et plafond", () => {
  it("RG-GTA-137 (accueil v2, D-102) : 5 lignes au plus PAR GROUPE, même avec 7 sources pleines", () => {
    const c = composerCarte([sourceOk([l("a", 1), l("b", 2), l("c", 3), l("d", 4), l("e", 5), l("f", 6), l("g", 7)])]);
    expect(MAX_LIGNES_FAIRE).toBe(5);
    expect(c).toMatchObject({ etat: "lignes", autres: 2 });
    expect(c.etat === "lignes" && c.lignes.map((x) => x.id)).toEqual(["a", "b", "c", "d", "e"]);
  });
  it("ordre figé : l'ordre du tableau, quel que soit l'ordre de réception des sources", () => {
    expect(ordonner([l("c", 3), l("a", 1), l("b", 2)]).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
  it("les actions passent toujours avant les informations", () => {
    const o = ordonner([l("info", 1, { information: true }), l("action", 5)]);
    expect(o.map((x) => x.id)).toEqual(["action", "info"]);
  });
  it("une information ne cache jamais une action : les groupes ont chacun leur plafond, les actions viennent d'abord", () => {
    const c = composerCarte([sourceOk([l("i1", 1, { information: true }), l("i2", 2, { information: true }), l("a1", 3), l("a2", 4), l("a3", 5), l("a4", 6), l("a5", 7), l("a6", 8)])]);
    expect(c.etat === "lignes" && c.lignes.map((x) => x.id)).toEqual(["a1", "a2", "a3", "a4", "a5", "i1", "i2"]);
    expect(c).toMatchObject({ autres: 1 });
  });
  it("à ordre égal, l'ordre de réception est conservé (rappels plus récent d'abord)", () => {
    expect(ordonner([l("r1", 4), l("r2", 4), l("r3", 4)]).map((x) => x.id)).toEqual(["r1", "r2", "r3"]);
  });
  it("plusieurs sources : les lignes sont fusionnées puis ordonnées ensemble", () => {
    const c = composerCarte([sourceOk([l("x", 3)]), sourceOk([l("y", 1)]), sourceOk([null, l("z", 2)])]);
    expect(c.etat === "lignes" && c.lignes.map((x) => x.id)).toEqual(["y", "z", "x"]);
  });
  it("RG-GTA-139 : aucun état mémorisé, deux calculs identiques donnent le même résultat et n'altèrent pas les lignes reçues", () => {
    const src = [sourceOk([l("b", 2), l("a", 1)])];
    const avant = JSON.stringify(src);
    expect(composerCarte(src)).toEqual(composerCarte(src));
    expect(JSON.stringify(src)).toBe(avant);
  });
});

describe("Carte « Mes tâches » : états", () => {
  it("RG-GTA-137 : tout est lu et vide : « Tout est à jour. »", () => {
    expect(composerCarte([sourceOk(), sourceOk()])).toEqual({ etat: "a_jour" });
    const h = rendu(<CarteFaireMaintenant carte={{ etat: "a_jour" }} />);
    expect(h).toContain("Mes tâches");
    expect(h).toContain("Tout est à jour.");
  });
  it("une source en panne n'efface pas les autres", () => {
    const c = composerCarte([sourcePanne, sourceOk([l("a", 1)])]);
    expect(c).toMatchObject({ etat: "lignes" });
  });
  it("une source en panne et rien d'autre : jamais « Tout est à jour. », mais « Ce bloc n'a pas pu être chargé »", () => {
    const c = composerCarte([sourcePanne, sourceOk()]);
    expect(c).toEqual({ etat: "panne" });
    const h = rendu(<CarteFaireMaintenant carte={c} />);
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).toContain("Réessayer");
    expect(h).not.toContain("Tout est à jour");
  });
  it("toutes les sources en panne : même message, jamais un faux « Tout est à jour. »", () => {
    expect(composerCarte([sourcePanne, sourcePanne])).toEqual({ etat: "panne" });
  });
  it("aucune source : « Tout est à jour. » (rien à lire, rien en panne)", () => {
    expect(composerCarte([])).toEqual({ etat: "a_jour" });
  });
  it("accessibilité : région nommée par son titre, liste de lignes, un seul lien par ligne, retard annoncé par un mot", () => {
    const h = rendu(<CarteFaireMaintenant carte={{ etat: "lignes", lignes: [l("a", 1, { attention: true }), l("b", 2)] }} />);
    expect(h).toContain('aria-labelledby="titre-faire-maintenant"');
    expect(h).toContain('id="titre-faire-maintenant"');
    expect(h).toContain("<ul");
    expect(h.match(/<li/g)).toHaveLength(2);
    for (const li of h.split("<li").slice(1)) expect(li.split("</li>")[0].match(/<a /g)).toHaveLength(1);
    expect(h).toContain("Attention : ");
    expect(h).toContain("Texte a.");
  });
});

describe("D-141 : tâches du rôle et case « C'est fait » (RG-GTA-150 à 152)", () => {
  it("RG-GTA-151 : le dernier import avec rejets ne crée plus de ligne ; les lignes à corriger restent", async () => {
    const { lignesImport } = await import("@/lib/accueil-faire-maintenant");
    expect(lignesImport({ enAttente: 0, propres: 0, dernierImport: { id: "imp-7", statut: "termine", compteurs: { rejetees: 2 } } })).toEqual([]);
    expect(lignesImport({ enAttente: 2, propres: 0, dernierImport: null }).map((l) => l.id)).toEqual(["import-attente"]);
  });
  it("RG-GTA-150 : une tâche cochée reste masquée tant que son nombre n'augmente pas ; elle revient s'il augmente ; un masque sans tâche est périmé", async () => {
    const { appliquerMasques } = await import("@/lib/accueil-faire-maintenant");
    const l = (id: string, nombre?: number) => ({ id, ordre: 1, texte: id, lien: { href: "/", libelle: "x" }, ...(nombre === undefined ? {} : { nombre }) });
    const masques = [{ tache: "candidatures-nouveau", nombre: 3 }, { tache: "etape-entretien", nombre: null }, { tache: "disparue", nombre: 1 }];
    let r = appliquerMasques([l("candidatures-nouveau", 3), l("etape-entretien"), l("demandes-a-valider", 1)], masques);
    expect(r.visibles.map((x) => x.id)).toEqual(["demandes-a-valider"]);
    expect(r.masquees).toBe(2);
    expect(r.perimes).toEqual(["disparue"]);
    r = appliquerMasques([l("candidatures-nouveau", 4)], masques);
    expect(r.visibles.map((x) => x.id)).toEqual(["candidatures-nouveau"]); // 3 → 4 : du nouveau
    r = appliquerMasques([l("candidatures-nouveau", 2)], masques);
    expect(r.visibles).toEqual([]); // 3 → 2 : rien de nouveau
  });
  it("RG-GTA-150 : chaque ligne a une case « C'est fait » nommée ; les tâches masquées sont annoncées avec « Tout réafficher »", () => {
    const ligne = { id: "candidatures-nouveau", ordre: 1, nombre: 2, texte: "2 candidatures attendent.", lien: { href: "/recrutement", libelle: "Voir" } };
    const h = rendu(<CarteFaireMaintenant carte={{ etat: "lignes", lignes: [ligne], masquees: 1 }} />);
    expect(h).toContain('type="checkbox"');
    expect(h).toContain("C&#x27;est fait : masquer « 2 candidatures attendent. »");
    expect(h).toContain("1 tâche masquée. Elles reviennent dès qu&#x27;il y a du nouveau.");
    expect(h).toContain("Tout réafficher");
    expect(rendu(<CarteFaireMaintenant carte={{ etat: "a_jour", masquees: 2 }} />)).toContain("2 tâches masquées");
  });
  it("D-146 : un seul affichage, par onglet (plus de bascule)", () => {
    const ligne = { id: "x", ordre: 1, texte: "T.", lien: { href: "/absences", libelle: "Voir" } };
    const h = rendu(<CarteFaireMaintenant carte={{ etat: "lignes", lignes: [ligne] }} />);
    expect(h).toContain("Absences (1)");
    expect(h).not.toMatch(/Par tâche|Par onglet|Par urgence|Par thème/);
  });
});

describe("ANO-CF-02 et ANO-CF-03 : message d'erreur de la carte et lignes au-delà du plafond", () => {
  it("RG-GTA-137 : la carte en panne dit exactement « Ce bloc n'a pas pu être chargé. Recharge la page. », sans autre phrase", () => {
    const h = rendu(<CarteFaireMaintenant carte={{ etat: "panne" }} />);
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé. Recharge la page.</p>");
    expect(h).not.toContain("Aucune décision");
  });
  it("RG-GTA-137 (v2) : 7 lignes pleines donnent 5 lignes puis « et 2 autres » en lien vers la liste complète (D-358) ; 6 lignes donnent « et 1 autre »", () => {
    const sept = composerCarte([sourceOk(["a", "b", "c", "d", "e", "f", "g"].map((x, i) => l(x, i + 1)))]);
    expect(sept).toMatchObject({ autres: 2 });
    const h = rendu(<CarteFaireMaintenant carte={sept} />);
    expect(h).toContain(">et 2 autres : tout voir</a></p>");
    expect((h.match(/<a /g) ?? []).length).toBe(6); // 5 lignes + le lien « et n autres »
    const six = composerCarte([sourceOk(["a", "b", "c", "d", "e", "f"].map((x, i) => l(x, i + 1)))]);
    expect(six).toMatchObject({ autres: 1 });
    expect(rendu(<CarteFaireMaintenant carte={six} />)).toContain(">et 1 autre : tout voir</a></p>");
    expect(composerCarte([sourceOk(["a", "b", "c", "d", "e"].map((x, i) => l(x, i + 1)))])).not.toHaveProperty("autres");
  });
});
