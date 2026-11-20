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
  ["actionRechercheCandidatures", "actionRechercheKanban", "actionListeVivier", "actionDeplacer", "actionSaisirCandidat", "actionFiche", "actionNotes"].map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement/candidatures" }));

import CandidaturesClient from "@/components/recrutement/CandidaturesClient";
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
const rendu = (l: ListeCandidatures, f = {}) => renderToString(<CandidaturesClient initial={l} filtresInitiaux={f} moi={1091} vue="rh" estRh={true} messageInitial={null} />);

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

describe("FIL-02 : onglet « Candidatures »", () => {
  it("l'onglet existe, juste après « Offres », sans nouvelle entrée de menu", () => {
    const h = renderToString(<OngletsRecrutement actif="candidatures" rh={false} />);
    expect(h).toContain('href="/recrutement/candidatures"');
    expect(h.indexOf("Offres")).toBeLessThan(h.indexOf("Candidatures"));
    expect(h.indexOf("Candidatures")).toBeLessThan(h.indexOf("Calendrier"));
  });
  it("tableau : Nom, Prénom, Offre, Étape, Date de candidature, Source ; ni e-mail, ni téléphone, ni compétence, ni score, ni export", () => {
    const h = rendre(<CandidaturesClient initial={liste()} filtresInitiaux={{}} moi={1091} vue="rh" estRh={true} messageInitial={null} />).replaceAll("<!-- -->", "");
    for (const c of ["Nom", "Prénom", "Offre", "Étape", "Date de candidature", "Source"]) expect(h).toContain(`>${c}<`);
    expect(h).toContain("Karim");
    expect(h).toContain('aria-label="Ouvrir la fiche de Léa MARCHAND"');
    expect(h).not.toMatch(/@|\b0[1-9]( \d\d){4}\b|score|pertinence|exporter|télécharger|pourcent|compétences/i);
    expect(h).toContain("4 candidatures");
  });
  it("RG-FIL-18 : la consigne sur les captures est visible sous la barre ; tutoiement partout", () => {
    const h = rendu(liste());
    expect(h).toContain("Ne partage pas de capture d&#x27;écran de cette page");
    expect(h.toLowerCase()).not.toMatch(/\bvous\b|\bvotre\b|\bvos\b|\bsaisissez\b/);
  });
  it("barre unique : libellé visible « Rechercher », exemple, aide « 2 lettres au moins par mot, 5 mots au plus. »", () => {
    const h = rendu(liste());
    expect(h).toContain(">Rechercher");
    expect(h).toContain("Cherche un nom ou une compétence, par ex. : Excel paie");
    expect(h).toContain("2 lettres au moins par mot, 5 mots au plus.");
    expect(h).toContain('maxLength="50"'); // 50 caractères au plus (RG-FIL-02)
  });
  it("RG-FIL-09 : trois filtres (étape, source, offre) = trois pastilles et « Tout effacer » ; un nom accessible « Retirer le filtre … »", () => {
    const h = rendu(liste({ lignes: [] }), { etapes: ["Nouveau"], sources: ["Autre"], offres: [OFFRE] });
    expect((h.match(/data-pastille/g) ?? []).length).toBe(3);
    expect(h).toContain('aria-label="Retirer le filtre Nouveau"');
    expect(h).toContain('aria-label="Retirer le filtre Source : Autre"');
    expect(h).toContain("Tout effacer");
    expect(h).toContain("Aucune candidature ne correspond à ces critères.");
    expect(h).toContain("0 candidature sur 4");
    expect(h).toContain("Astuce");
  });
  it("sans filtre : aucune pastille, pas de « Tout effacer »", () => {
    const h = rendu(liste());
    expect(h).not.toContain("data-pastille");
    expect(h).not.toContain("Tout effacer");
  });
  it("périmètre vide : « Aucune candidature pour le moment. » sans bouton d'effacement", () => {
    const h = rendu(liste({ total: 0, lignes: [], offres: [] }));
    expect(h).toContain("Aucune candidature pour le moment.");
    expect(h).not.toContain("Tout effacer");
  });
  it("la liste est un compteur annoncé dès le chargement (zone de statut)", () => {
    expect(rendu(liste())).toMatch(/role="status"[^>]*>4 candidatures</);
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
    const page = readFileSync(path.join(RACINE, "src", "app", "(app)", "recrutement", "candidatures", "page.tsx"), "utf8");
    expect(page).toContain('title: "Candidatures"');
  });
  it("aucun envoi à Jules ni à un service d'IA depuis la recherche (RG-FIL-13)", () => {
    for (const f of ["FiltresRecherche.tsx", "CandidaturesClient.tsx"]) expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", f), "utf8")).not.toMatch(/jules\/|assistant|openai|anthropic/i);
    for (const f of ["filtre-candidatures.ts", "mots.ts"]) expect(readFileSync(path.join(RACINE, "src", "lib", "recrutement", f), "utf8")).not.toMatch(/console\.|assistant|openai|anthropic/i);
  });
  it("aucun bouton ni route d'export des listes filtrées (RG-FIL-14)", () => {
    expect(code).not.toMatch(/BoutonExport|exporter|télécharger|imprimer|pdf/i);
    expect(readFileSync(path.join(RACINE, "src", "components", "recrutement", "CandidaturesClient.tsx"), "utf8")).not.toMatch(/BoutonExport/);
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
  it("la barre propose la source et la date, pas l'offre ni l'étape (RG-FIL-07) ; les 6 colonnes restent affichées avec leur total", () => {
    const h = renderToString(<KanbanClient kanban={kanban([{ id: "20000000-0000-4000-8000-000000000001", nom: "BENALI", prenom: "Karim", colonne: "Refusé" }])} moi={1091} vue="rh" />);
    expect(h).toContain("Rechercher");
    expect(h).toContain("Source");
    expect(h).toContain("Date de candidature");
    expect(h).not.toMatch(/>Offre( \(\d\))?<|>Étape( \(\d\))?<\/button>/);
    for (const c of ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Intégré", "Refusé"]) expect(h).toContain(c);
    expect(h).toContain("Refusé : 1 candidature");
    expect(h).toContain("Ne partage pas de capture d&#x27;écran de cette page");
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
