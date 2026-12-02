// @vitest-environment node
/**
 * Rendu côté serveur des écrans (sans navigateur) : ce que l'utilisateur lit réellement.
 * Maquette R-13, R-15 ; RG-GTA-44, 47, 48, 49.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
// React sépare les textes par des commentaires invisibles : on les retire pour lire la page comme une personne
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionReveler: vi.fn(), actionRechercher: vi.fn(), actionChangerVue: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));

import FicheClient from "@/app/(app)/collaborateurs/[id]/FicheClient";
import ListeClient from "@/app/(app)/collaborateurs/ListeClient";
import BarreRecherche from "@/app/(app)/collaborateurs/BarreRecherche";
import { COLONNES_LISTE } from "@/lib/collaborateurs/liste";
import { lireFiche, listerCollaborateurs } from "@/lib/collaborateurs/services";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const fiche = async (qui: number, cible: string, vue?: string) => {
  const r = await lireFiche(contexteDe(base, qui, { vue }).ctx, cible);
  if (r.statut !== "ok") throw new Error("refusé");
  return r.fiche;
};

describe("Écran fiche", () => {
  // RG-GTA-47 critère 1 et RG-GTA-48 : masqués par défaut
  it("RH_ADMIN : e-mail, ancienneté, âge, manager en lien ; salaire et naissance masqués, jamais dans la page", async () => {
    const f = await fiche(1091, "1004");
    const html = renderToString(<FicheClient fiche={f} soi={false} />);
    expect(html).toContain("c.fontaine@entreprise.fr");
    expect(html).toContain("19 ans et 2 mois");
    expect(html).toContain("39 ans");
    expect(html).toContain("FRANCOIS Adrien (1002)");
    expect(html).toContain("href=\"/collaborateurs/1002\"");
    expect(html).toContain("••••");
    expect(html).not.toMatch(/2452|2 452|22\/12\/1986|1986-12-22/);
    expect(html).toContain("Afficher");
  });
  it("MANAGER : aucun bouton « Afficher », e-mail visible (D-194), aucune rémunération", async () => {
    const f = await fiche(1002, "1004");
    const html = renderToString(<FicheClient fiche={f} soi={false} />);
    expect(html).not.toContain("Afficher");
    expect(html).toContain("@entreprise"); // D-194
    expect(html).not.toMatch(/Rémunération|Salaire|naissance/i);
    expect(html).toContain("Chargé de recrutement");
  });
  // RG-GTA-49
  it("manager inactif : nom + « inactif » sans lien pour 1094", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1094, "1001")} soi={false} />);
    expect(html).toContain("MEYER Camille");
    expect(html).toContain("inactif");
    expect(html).not.toContain("/collaborateurs/1006");
  });
  it("collaborateur sans manager : mention du RH_ADMIN désigné pour son service", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1091, "1094")} soi={false} />);
    expect(html).toContain("Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR");
  });
  it("fiche d'un inactif vue par le RH_ADMIN : badge avec la date d'échéance", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1091, "1006")} soi={false} />);
    expect(html).toMatch(/Inactif — contrat échu le \d\d\/\d\d\/\d{4}/);
  });
});

describe("Écran liste", () => {
  it("RH_ADMIN : liens vers les fiches, statut « Actif » filtré par défaut, aucun salaire ni naissance", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />);
    expect(html).toContain("73 actifs");
    expect(html).toContain("/collaborateurs/1004");
    expect(html).toContain('href="/imports"'); // Palier 1, Q4 : accès aux imports depuis la liste (barre du bas à 5 entrées)
    expect(html).not.toMatch(/salaire|naissance/i);
  });
  it("D-099 : le RH_ADMIN a un bouton « Importer » vers /imports sur la page Collaborateurs (plus d'entrée « Imports » dans la barre) ; le manager n'en a pas", async () => {
    const rh = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    const mg = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (rh.statut !== "ok" || mg.statut !== "ok") throw new Error("refusé");
    expect(renderToString(<ListeClient niveau={rh.niveau} lignes={rh.lignes} />)).toMatch(/href="\/imports"[^>]*>(?:(?!<\/a>).)*Importer/s);
    expect(renderToString(<ListeClient niveau={mg.niveau} lignes={mg.lignes} />)).not.toContain('href="/imports"');
  });
  it("MANAGER : « Équipe », sa ligne avec « Toi », ni e-mail ni statut dans les colonnes", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />);
    // Refonte graphique (D-099) : le titre et le compteur sont séparés (titre « Équipe », pastille « 3 collaborateurs actifs »)
    expect(html).toContain("<h1>Équipe</h1>");
    expect(html).toContain("3 collaborateurs actifs");
    expect(html).toContain("Toi");
    expect(html).not.toContain('href="/imports"'); // le lien vers les imports est réservé à la vue RH
    expect(html).not.toMatch(/@entreprise|1001|1094/);
  });
});

// ---------------------------------------------------------------------------
// Barre de recherche (RG-GTA-102) : ce que la personne lit réellement
// ---------------------------------------------------------------------------
const resultat = (i: number) => ({ id: 1000 + i, nom: `NOM${i}`, prenom: `Prenom${i}`, poste: "Poste", service: "RH" });
const barre = (n: number, plus = false) => renderToString(
  <BarreRecherche avecInactifs={false} etatInitial={{ t: "ok", resultats: Array.from({ length: n }, (_, i) => resultat(i)), plus }} />,
);

describe("Écran barre de recherche (RG-GTA-102, ANO-005)", () => {
  // RG-GTA-102 critère 2 : 10 reçues, 8 visibles, lien sans nombre
  it("10 résultats reçus : 8 lignes visibles et le lien « Voir tous les résultats » sans aucun nombre", () => {
    const h = barre(10);
    expect(h.match(/role="option"/g)).toHaveLength(8);
    expect(h).toContain("Voir tous les résultats</a>");
    expect(h).not.toMatch(/Voir tous les résultats\s*\(|Voir tous les résultats \d/);
    expect(h).not.toContain("NOM8");
    expect(h).not.toContain("NOM9");
  });
  // RG-GTA-102 cas limites
  it("exactement 8 correspondances : pas de lien ; 9 : le lien apparaît", () => {
    expect(barre(8)).not.toContain("Voir tous les résultats");
    expect(barre(9)).toContain("Voir tous les résultats");
  });
  it("ANO-005 : l'annonce pour lecteur d'écran correspond à ce qui est affiché (8, jamais 10)", () => {
    const h = barre(10);
    expect(h).toContain("8 résultats");
    expect(h).not.toContain("10 résultats");
  });
  // RG-GTA-102 critère 3 : message exact, sans reprendre le texte saisi
  it("aucun résultat : « Aucun résultat. » et rien d'autre que l'aide générale (le texte saisi n'est pas repris)", () => {
    const h = renderToString(<BarreRecherche avecInactifs={false} etatInitial={{ t: "ok", resultats: [], plus: false }} />);
    expect(h).toContain("<strong>Aucun résultat.</strong>");
    expect(h).not.toContain("zzzz");
    expect(h).not.toContain("dans ton périmètre");
  });
  it("aucune donnée sensible dans une suggestion : ni salaire, ni solde, ni e-mail", () => {
    const h = barre(3);
    expect(h).not.toMatch(/@|salaire|solde|naissance/i);
  });
  it("RG-GTA-101 : le champ n'accepte pas plus de 50 caractères", () => {
    expect(barre(0)).toContain('maxLength="50"');
  });
});

// ---------------------------------------------------------------------------
// Liste : pagination, panneau « Colonnes » du manager, liste blanche (D-067, CT-LST-01 à 03)
// ---------------------------------------------------------------------------
describe("Écran liste : pagination et colonnes", () => {
  it("RG-GTA-45 : 1091 voit « Lignes 1 à 25 sur 73 » et 25 lignes, classées de A à Z", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />);
    expect(html).toContain("Lignes 1 à 25 sur 73");
    expect(html).toContain("Page 1 sur 3");
    expect(html.match(/<tbody>.*<\/tbody>/s)![0].match(/<tr/g)).toHaveLength(25);
    const noms = [...html.matchAll(/href="\/collaborateurs\/(\d+)"[^>]*>([^<]+)</g)].map((m) => m[2]);
    const tries = [...noms].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));
    expect(noms).toEqual(tries);
  });
  // RG-GTA-44 : le panneau Colonnes du manager ne propose que les 10 colonnes autorisées
  it("RG-GTA-44, D-060 : le panneau « Colonnes » du manager propose 10 colonnes, sans Statut, E-mail, Catégorie, Taux, Fin de contrat, Formation, Compétences", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} panneauInitial="colonnes" />);
    const panneau = html.match(/aria-label="Colonnes affichées".*?<\/ul>/s)![0];
    for (const present of ["Identifiant", "Nom", "Prénom", "Poste", "Service", "Type de contrat", "Date d&#x27;embauche", "Manager", "Solde CP", "Solde RTT"]) expect(panneau).toContain(present);
    expect(panneau.match(/<li>/g)).toHaveLength(10);
    expect(panneau).not.toMatch(/Statut|mail|Catégorie|Taux|Fin de contrat|Formation|Compétences|Salaire|naissance|Âge|Profil/i);
  });
  it("le panneau « Colonnes » du RH_ADMIN en propose 17 (16 colonnes de la base + le statut calculé), jamais salaire, naissance, âge ni profil", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} panneauInitial="colonnes" />);
    const panneau = html.match(/aria-label="Colonnes affichées".*?<\/ul>/s)![0];
    expect(panneau.match(/<li>/g)).toHaveLength(17);
    expect(panneau).not.toMatch(/Salaire|naissance|Âge|Profil/i);
  });
  it("ANO-006 : Service, Type de contrat et Statut (RH) se filtrent par listes ; le manager n'a pas de filtre Statut", async () => {
    const rh = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    const mg = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (rh.statut !== "ok" || mg.statut !== "ok") throw new Error("refusé");
    const hRh = renderToString(<ListeClient niveau={rh.niveau} lignes={rh.lignes} panneauInitial="filtres" />);
    const hMg = renderToString(<ListeClient niveau={mg.niveau} lignes={mg.lignes} panneauInitial="filtres" />);
    expect(hRh.match(/<select/g)).toHaveLength(3);
    expect(hMg.match(/<select/g)).toHaveLength(2);
  });
});

describe("D-067 : liste blanche des colonnes et personnes envoyées (CT-LST-01 à 03)", () => {
  const INTERDITES = ["salaire", "naissance", "profil", "auth_user", "niveau_classification"];
  const noms = (colonnes: string) => colonnes.split(",").map((c) => c.trim());

  // CT-LST-01 : 10 colonnes pour un manager
  it("CT-LST-01 : le manager reçoit 10 colonnes exactement, sans e-mail, catégorie, formation, compétences, salaire, naissance, âge, profil", () => {
    expect(noms(COLONNES_LISTE.manager)).toEqual([
      "id_collaborateur", "nom", "prenom", "intitule_poste", "code_service", "type_contrat", "date_embauche", "id_manager", "solde_cp", "solde_rtt",
    ]);
  });
  // CT-LST-03 : 16 colonnes pour le RH, jamais d'interdite
  it("CT-LST-03 : le RH_ADMIN reçoit 16 colonnes ; aucune colonne interdite dans aucune des deux listes", () => {
    expect(noms(COLONNES_LISTE.rh)).toHaveLength(16);
    for (const c of [...noms(COLONNES_LISTE.rh), ...noms(COLONNES_LISTE.manager)]) {
      for (const i of INTERDITES) expect(c).not.toContain(i);
      expect(c).not.toBe("age");
    }
  });
  it("CT-LST-01 : 1002 reçoit sa ligne (1004, 1009, 1010) et lui-même, aucune clé hors liste blanche, 1008 et 1011 absents", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.map((l) => l.id).sort()).toEqual([1002, 1004, 1009, 1010]);
    const autorisees = new Set(["id", "nom", "prenom", "poste", "service", "typeContrat", "dateEmbauche", "manager", "soldeCp", "soldeRtt", "toi"]);
    for (const l of r.lignes) for (const k of Object.keys(l)) expect(autorisees.has(k), `clé inattendue : ${k}`).toBe(true);
    const envoye = JSON.stringify(r);
    for (const interdit of ["salaire", "naissance", "profil_acces", "email", "@entreprise"]) expect(envoye).not.toContain(interdit);
    expect(envoye).not.toMatch(/"id":(1008|1011)\b/);
  });
  // CT-LST-02 : aucun inactif envoyé à un manager
  it("CT-LST-02 : aucun inactif envoyé à un manager (1008 et 1011 pour 1002, 1006 pour 1094) ; 1006 seulement comme nom de manager, « inactif » et sans lien", async () => {
    const r2 = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    const r94 = await listerCollaborateurs(contexteDe(base, 1094).ctx);
    if (r2.statut !== "ok" || r94.statut !== "ok") throw new Error("refusé");
    const ids2 = r2.lignes.map((l) => l.id);
    expect(ids2).not.toContain(1008);
    expect(ids2).not.toContain(1011);
    const ids94 = r94.lignes.map((l) => l.id);
    expect(ids94).not.toContain(1006);
    const sousInactif = r94.lignes.filter((l) => l.manager?.id === 1006);
    expect(sousInactif.length).toBeGreaterThan(0); // 1001 et 1003 (D-032)
    for (const l of sousInactif) expect(l.manager?.actif).toBe(false);
    const html = renderToString(<ListeClient niveau={r94.niveau} lignes={r94.lignes} />);
    expect(html).not.toContain("/collaborateurs/1006");
  });
  it("CT-LST-03 : le RH_ADMIN reçoit les inactifs (filtre Statut à l'écran), mais jamais salaire, naissance, âge ni profil", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.map((l) => l.id)).toContain(1006);
    const envoye = JSON.stringify(r);
    for (const interdit of ["salaire", "naissance", "profil_acces", "\"age\""]) expect(envoye).not.toContain(interdit);
  });
  it("CT-LST-04 : un COLLABORATEUR ne reçoit aucune ligne de la liste", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1004).ctx);
    expect(r).toEqual({ statut: "refuse" });
  });
});

describe("RG-REC-44 : embauche à venir", () => {
  const futur = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, date_embauche: "2027-01-04" } : c));
  it("fiche vue par le RH : « Inactif — embauche à venir le 04/01/2027 »", async () => {
    const r = await lireFiche(contexteDe(futur, 1091).ctx, "1004");
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.fiche.aVenirLe).toBe("2027-01-04");
    const html = renderToString(<FicheClient fiche={r.fiche} soi={false} />);
    expect(html).toContain("Inactif — embauche à venir le 04/01/2027");
    expect(html).not.toContain("contrat échu");
  });
  it("liste RH : la ligne porte la date d'embauche à venir ; un manager ne reçoit rien", async () => {
    const r = await listerCollaborateurs(contexteDe(futur, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.find((l) => l.id === 1004)?.aVenirLe).toBe("2027-01-04");
    expect(r.lignes.find((l) => l.id === 1004)?.actif).toBe(false);
    const m = await listerCollaborateurs(contexteDe(futur, 1094).ctx);
    if (m.statut === "ok") expect(m.lignes.every((l) => l.aVenirLe === undefined)).toBe(true);
  });
});

describe("Bandeau « Filtre appliqué » de la liste (D-099)", () => {
  it("RH : « Filtre appliqué : service RH · actifs » avec « Retirer le filtre » vers /collaborateurs ; sans filtre : aucun bandeau", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const avec = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} filtre={{ service: "RH", statut: "actif" }} />).replaceAll("<!-- -->", "");
    expect(avec).toContain("Filtre appliqué : service RH · actifs");
    expect(avec).toMatch(/href="\/collaborateurs"[^>]*>(?:(?!<\/a>).)*Retirer le filtre/s);
    expect(renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />)).not.toContain("Filtre appliqué");
  });
  it("manager : le statut n'existe pas pour lui, donc pas de bandeau « actifs »", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const h = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} filtre={{ statut: "actif" }} />);
    expect(h).not.toContain("Filtre appliqué");
  });
});
