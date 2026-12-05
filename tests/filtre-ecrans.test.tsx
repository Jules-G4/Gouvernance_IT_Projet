// @vitest-environment node
/**
 * Écrans de la recherche et des filtres (FIL-01 à FIL-04, M-FIL-01 à 16 ; RG-FIL-07, 09, 10, 11, 18) : ce que la personne lit, sans accès à la base.
 * Les interactions (clics, frappe) sont jouées en navigateur lors de la passe visuelle ; ici le rendu initial et les libellés purs.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  ["actionRechercheKanban", "actionListeVivier", "actionDeplacer", "actionSaisirCandidat", "actionFiche", "actionNotes"].map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));

import FiltresRecherche from "@/components/recrutement/FiltresRecherche";
import KanbanClient, { CONSIGNE_COMPETENCES } from "@/components/recrutement/KanbanClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { annonceColonne, annonceEffacement, boutonVoir, libellePeriode, texteCompteur, titreColonne, UNITE_CANDIDATURE, UNITE_PERSONNE } from "@/lib/recrutement/filtre-libelles";
import type { ListeCandidatures } from "@/lib/recrutement/filtre-candidatures";

const RACINE = path.resolve(__dirname, "..");
const OFFRE = "10000000-0000-4000-8000-000000000001";
const liste = (o: Partial<ListeCandidatures> = {}): ListeCandidatures => ({
  total: 4, offres: [{ id: OFFRE, intitule: "Chargé(e) de paie" }],
  lignes: [
    { id: "20000000-0000-4000-8000-000000000001", nom: "BENALI", prenom: "Karim", offreId: OFFRE, offre: "Chargé(e) de paie", etape: "Refusé", dateCandidature: "2026-12-16", source: "Indeed", ouverte: true },
    { id: "20000000-0000-4000-8000-000000000002", nom: "MARCHAND", prenom: "Léa", offreId: OFFRE, offre: "Chargé(e) de paie", etape: "Entretien planifié", dateCandidature: "2026-12-15", source: "LinkedIn", ouverte: true },
  ],
  ...o,
});

describe("RG-FIL-10 : compteur « N sur M » (singulier à 0 et à 1)", () => {
  it("sans filtre : « 4 candidatures » ; avec filtre : « 2 candidatures sur 4 », « 1 candidature sur 4 », « 0 candidature sur 4 », « 4 candidatures sur 4 »", () => {
    expect(texteCompteur(4, 4, false, UNITE_CANDIDATURE)).toBe("4 candidatures");
    expect(texteCompteur(2, 4, true, UNITE_CANDIDATURE)).toBe("2 candidatures sur 4");
    expect(texteCompteur(1, 4, true, UNITE_CANDIDATURE)).toBe("1 candidature sur 4");
    expect(texteCompteur(0, 4, true, UNITE_CANDIDATURE)).toBe("0 candidature sur 4");
    expect(texteCompteur(4, 4, true, UNITE_CANDIDATURE)).toBe("4 candidatures sur 4");
    expect(texteCompteur(1, 2, true, UNITE_PERSONNE)).toBe("1 personne sur 2");
  });
  it("RG-FIL-07 : en-tête de colonne « n sur m » avec filtre, « m » sans ; annonce vocale « 1 sur 1 candidature »", () => {
    expect(titreColonne(1, 1, true)).toBe("1 sur 1");
    expect(titreColonne(0, 1, true)).toBe("0 sur 1");
    expect(titreColonne(0, 1, false)).toBe("1");
    expect(annonceColonne("Intégré", 1, 1, true)).toBe("Intégré : 1 sur 1 candidature");
    expect(annonceColonne("Refusé", 0, 1, true)).toBe("Refusé : 0 sur 1 candidature");
    expect(annonceColonne("Nouveau", 0, 3, false)).toBe("Nouveau : 3 candidatures");
  });
  it("pastille de période et annonces", () => {
    expect(libellePeriode("2026-12-16", "2026-12-17")).toBe("Du 16/12/2026 au 17/12/2026");
    expect(annonceEffacement(4, UNITE_CANDIDATURE)).toBe("Filtres effacés, 4 candidatures");
    expect(boutonVoir(2, UNITE_CANDIDATURE)).toBe("Voir 2 candidatures");
  });
});

describe("D-116 D : plus d'onglet « Candidatures » ; la recherche vit dans le Kanban d'une offre et dans le vivier", () => {
  it("ordre des onglets du RH : Demandes, Offres, Vivier, Calendrier (D-267 : Statistiques est dans People analytics ; D-253 ; D-250 : Onboarding est dans la barre latérale) ; aucun lien vers /recrutement/candidatures", () => {
    const h = renderToString(<OngletsRecrutement actif="offres" rh={true} />);
    const ordre = ["Demandes", "Offres", "Vivier", "Calendrier"].map((t) => h.indexOf(`>${t}<`));
    expect(ordre.every((i) => i >= 0)).toBe(true);
    expect([...ordre].sort((x, y) => x - y)).toEqual(ordre);
    expect(h).not.toContain("Candidatures");
    expect(h).not.toContain("/recrutement/candidatures");
  });
  it("le manager n'a ni Statistiques, ni Vivier, ni Onboarding (D-248) : Offres, Calendrier", () => {
    const h = renderToString(<OngletsRecrutement actif="offres" rh={false} />);
    expect(h).not.toMatch(/Statistiques|Vivier|Candidatures/);
    expect(h).not.toContain(">Onboarding<");
    expect(renderToString(<OngletsRecrutement actif="offres" rh={true} />)).not.toContain(">Onboarding<"); // D-250
  });
  it("la page et le tableau de l'ancien onglet n'existent plus (aucun écran n'appelle plus l'action de liste globale)", () => {
    for (const f of [["src", "app", "(app)", "recrutement", "candidatures", "page.tsx"], ["src", "components", "recrutement", "CandidaturesClient.tsx"]]) {
      expect(() => readFileSync(path.join(RACINE, ...f), "utf8")).toThrow();
    }
    expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", "KanbanClient.tsx"), "utf8")).not.toContain("actionRechercheCandidatures");
  });
});

describe("Barre de recherche et pastilles (transférées de l'ancien onglet vers le composant commun, utilisé par le Kanban et le vivier)", () => {
  const barre = (initial = {}) => renderToString(<FiltresRecherche
    cleSession="x" utilisateur={1091} vue="rh" initial={initial} filtres={{ source: [{ valeur: "Autre", libelle: "Autre" }, { valeur: "Indeed", libelle: "Indeed" }], etape: [{ valeur: "Nouveau", libelle: "Nouveau" }], date: true }}
    tris={[]} unite={UNITE_CANDIDATURE} n={4} m={4} chargement={false} message={null} erreurServeur={false} onChange={() => undefined} onReessayer={() => undefined} libelleVide="Aucune candidature pour le moment." sansAdresse
  />);
  it("barre unique : libellé visible « Rechercher », exemple, sans consigne technique affichée, 50 caractères au plus (RG-FIL-02)", () => {
    const h = barre();
    expect(h).toContain(">Rechercher");
    expect(h).toContain("Rechercher un nom ou une compétence, par ex. : Excel paie");
    expect(h).not.toContain("2 lettres au moins par mot, 5 mots au plus."); // D-235 : la consigne technique n'est plus affichée en permanence
    expect(h).toContain('maxLength="50"');
  });
  it("RG-FIL-18 : la consigne sur les captures est visible ; tutoiement partout", () => {
    const h = barre();
    expect(h).toContain("Ne partage pas de capture d&#x27;écran de cette page");
    expect(h.toLowerCase()).not.toMatch(/\bvous\b|\bvotre\b|\bvos\b|\bsaisissez\b/);
  });
  it("RG-FIL-09 : deux filtres = deux pastilles et « Tout effacer » ; nom accessible « Retirer le filtre … » ; sans filtre : rien", () => {
    const h = barre({ etapes: ["Nouveau"], sources: ["Autre"] });
    expect((h.match(/data-pastille/g) ?? []).length).toBe(2);
    expect(h).toContain('aria-label="Retirer le filtre Nouveau"');
    expect(h).toContain("Tout effacer");
    const vide = barre();
    expect(vide).not.toContain("data-pastille");
    expect(vide).not.toContain("Tout effacer");
  });
  it("le compteur est annoncé dès le chargement (zone de statut) ; aucun export, aucun score", () => {
    const h = barre();
    expect(h).toMatch(/role="status"[^>]*>4 candidatures</);
    expect(h).not.toMatch(/exporter|télécharger|score|pertinence/i);
  });
});

describe("RG-FIL-11 : aucun mot dans l'adresse, la mémoire ou le titre", () => {
  const code = readFileSync(path.join(RACINE, "src", "components", "recrutement", "FiltresRecherche.tsx"), "utf8");
  it("l'adresse est construite sans mot ; la mémoire est celle de la session (jamais localStorage ni cookie)", () => {
    expect(code).toContain("demandeDe({ ...etat, mots: [] }, [])");
    expect(code).toContain("sessionStorage");
    expect(code).not.toMatch(/localStorage|document\.cookie|document\.title/);
  });
  it("les pages ne mettent aucun filtre dans le titre de l'onglet", () => {
    const page = readFileSync(path.join(RACINE, "src", "app", "(app)", "recrutement", "page.tsx"), "utf8");
    expect(page).toContain('title: "Recrutement"');
  });
  it("aucun envoi à Jules ni à un service d'IA depuis la recherche (RG-FIL-13)", () => {
    for (const f of ["FiltresRecherche.tsx", "KanbanClient.tsx"]) expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", f), "utf8")).not.toMatch(/jules\/|assistant|openai|anthropic/i);
    for (const f of ["filtre-candidatures.ts", "mots.ts"]) expect(readFileSync(path.join(RACINE, "src", "lib", "recrutement", f), "utf8")).not.toMatch(/console\.|assistant|openai|anthropic/i);
  });
  it("aucun bouton ni route d'export des listes filtrées (RG-FIL-14)", () => {
    expect(code).not.toMatch(/BoutonExport|exporter|télécharger|imprimer|pdf/i);
    expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", "FiltresRecherche.tsx"), "utf8")).not.toMatch(/BoutonExport/);
  });
});

describe("RG-FIL-16 point 9 : consigne sous le champ des compétences", () => {
  it("le texte de la consigne est celui de la règle, au tutoiement", () => {
    expect(CONSIGNE_COMPETENCES).toBe("Indique des compétences professionnelles. Pas d'information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée.");
  });
});

describe("FIL-01 : Kanban avec barre de recherche (carte vide : aucune barre)", () => {
  const kanban = (cartes: { id: string; nom: string; prenom: string; colonne: "Nouveau" | "Refusé" }[]) => ({
    offre: { id: OFFRE, intitule: "Chargé(e) de paie", statut: "publiee" as const, clotureDepassee: false, datePublication: "2026-12-01", dateCloture: "2027-01-31" },
    estRh: true, ouverte: true,
    cartes: cartes.map((c) => ({ ...c, dateCandidature: "2026-12-15", source: "Indeed" })),
  });
  it("la barre propose la source et la date, pas l'offre ni l'étape (RG-FIL-07) ; les colonnes de la vue « Tri » restent affichées avec leur total (D-175)", () => {
    const h = renderToString(<KanbanClient kanban={kanban([{ id: "20000000-0000-4000-8000-000000000001", nom: "BENALI", prenom: "Karim", colonne: "Refusé" }])} moi={1091} vue="rh" />);
    expect(h).toContain("Rechercher");
    expect(h).toContain("Source");
    expect(h).toContain("Date de candidature");
    expect(h).not.toMatch(/>Offre( \(\d\))?<|>Étape( \(\d\))?<\/button>/);
    for (const c of ["Nouveau", "Présélectionné", "Refusé"]) expect(h).toContain(c);
    expect(h).toContain("Refusé : 1 candidature");
    expect(h).not.toContain("Ne partage pas de capture d&#x27;écran de cette page"); // D-185 : consigne retirée du tableau d'une offre (demande d'Elsa PAYAN)
  });
  it("aucun candidat : pas de barre de recherche, l'état vide habituel", () => {
    const h = renderToString(<KanbanClient kanban={kanban([])} moi={1091} vue="rh" />);
    expect(h).not.toContain("Cherche un nom ou une compétence");
    expect(h).toContain("Aucune candidature pour le moment.");
  });
  it("RG-FIL-07 point 3 : l'étiquette « Ne correspond plus au filtre » existe dans le libellé et dans l'écran", () => {
    expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", "KanbanClient.tsx"), "utf8")).toContain("LIBELLES_FILTRES.noMatchFiltre");
  });
});

describe("tiroir mobile : bouton « Filtres » et tri du composant seul", () => {
  it("un composant sans filtre disponible n'affiche pas de bouton de filtre ; le tri n'apparaît que s'il y a un choix", () => {
    const h = renderToString(<FiltresRecherche
      cleSession="x" utilisateur={1} vue="rh" filtres={{}} tris={[{ valeur: "nom", libelle: "Nom" }]} unite={UNITE_CANDIDATURE} n={2} m={2}
      chargement={false} message={null} erreurServeur={false} onChange={() => undefined} onReessayer={() => undefined} libelleVide="Vide" sansAdresse
    />);
    expect(h).not.toContain("Tri");
    expect(h).toContain("2 candidatures");
  });
  it("message de limite et de mot refusé : affichés sous la barre, la liste reste", () => {
    const h = renderToString(<FiltresRecherche
      cleSession="x" utilisateur={1} vue="rh" filtres={{}} tris={[]} unite={UNITE_CANDIDATURE} n={2} m={2} chargement={false}
      message="Ce libellé ne semble pas être une compétence professionnelle." erreurServeur={false} onChange={() => undefined} onReessayer={() => undefined} libelleVide="Vide" sansAdresse
    />);
    expect(h).toContain("Ce libellé ne semble pas être une compétence professionnelle.");
    expect(h).toContain('aria-invalid="true"');
  });
  it("erreur serveur : bannière et « Réessayer »", () => {
    const h = renderToString(<FiltresRecherche
      cleSession="x" utilisateur={1} vue="rh" filtres={{}} tris={[]} unite={UNITE_CANDIDATURE} n={2} m={2} chargement={false}
      message={null} erreurServeur={true} onChange={() => undefined} onReessayer={() => undefined} libelleVide="Vide" sansAdresse
    />);
    expect(h).toContain("La recherche n&#x27;a pas pu aboutir. Rien n&#x27;a été modifié ; réessaie.");
    expect(h).toContain("Réessayer");
  });
});

describe("RG-FIL-11 : les mots de la session sont effacés à la déconnexion, au changement de vue et à la connexion", () => {
  it("purgerNavigateur (appelée par les trois) vide les clés « jules-fil-… » et laisse les autres", async () => {
    const mem = new Map<string, string>([["jules-fil-candidatures", "{}"], ["jules-fil-kanban-x", "{}"], ["autre", "1"]]);
    const fausse = { get length() { return mem.size; }, key: (i: number) => [...mem.keys()][i] ?? null, removeItem: (k: string) => { mem.delete(k); }, getItem: (k: string) => mem.get(k) ?? null, setItem: () => undefined };
    vi.stubGlobal("window", { sessionStorage: fausse });
    const { purgerFiltres } = await import("@/lib/assistant/memoire");
    purgerFiltres();
    expect([...mem.keys()]).toEqual(["autre"]);
    vi.unstubAllGlobals();
  });
  it("les trois points d'entrée appellent bien la purge", () => {
    const lire = (...p: string[]) => readFileSync(path.join(RACINE, ...p), "utf8");
    expect(lire("src", "components", "coquille", "SelecteurVue.tsx")).toContain("purgerNavigateur()");
    expect(lire("src", "components", "coquille", "Coquille.tsx")).toContain("purgerNavigateur()");
    expect(lire("src", "components", "jules", "PurgeALaConnexion.tsx")).toContain("purgerNavigateur()");
  });
});
