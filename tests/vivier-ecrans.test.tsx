// @vitest-environment node
/** Rendu des écrans du vivier (VIV-01 à VIV-05, M-VIV-01 à 21) : ce que la personne lit, sans accès à la base. RG-VIV-05, 07, 10, 13, 16. */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  ["actionListeVivier", "actionFicheVivier", "actionAjouterVivier", "actionEtiquettesVivier", "actionRenouvelerVivier", "actionRetirerVivier", "actionOffresVivier", "actionReactiverVivier"].map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement/vivier" }));

import { FenetreConsentement, FenetreEtiquettes, FenetreReactivation } from "@/components/recrutement/FormulairesVivier";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import VivierClient from "@/components/recrutement/VivierClient";
import type { ListeVivier } from "@/lib/recrutement/vivier";

const RACINE = path.resolve(__dirname, "..");
const liste = (o: Partial<ListeVivier> = {}): ListeVivier => ({
  total: 2, expirentBientot: 1, purgees30: 3, offresOrigine: [{ id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé(e) de paie" }],
  lignes: [
    { id: "30000000-0000-4000-8000-000000000001", nom: "BENALI", prenom: "Karim", etiquettes: ["COMPTA", "EMPLOYE"], offreOrigine: "Chargé(e) de paie", offreOrigineId: "10000000-0000-4000-8000-000000000001", etapeAtteinte: "Entretien planifié", expireLe: "2028-12-18", bientot: false, etat: { genre: "disponible" } },
    { id: "30000000-0000-4000-8000-000000000002", nom: "MARCHAND", prenom: "Léa", etiquettes: ["RH"], offreOrigine: "Chargé(e) de paie", offreOrigineId: "10000000-0000-4000-8000-000000000001", etapeAtteinte: "Entretien planifié", expireLe: "2027-01-03", bientot: true, etat: { genre: "en_cours", offre: "Gestionnaire paie" } },
  ],
  ...o,
});

describe("RG-VIV-16 : un onglet « Vivier », pas de nouveau menu", () => {
  it("l'onglet existe pour le RH seulement, après « Offres » et avant « Calendrier » (D-253, D-267)", () => {
    const rh = renderToString(<OngletsRecrutement actif="offres" rh={true} />);
    expect(rh).toContain('href="/recrutement/vivier"');
    expect(rh.indexOf("Vivier")).toBeLessThan(rh.indexOf("Calendrier"));
    expect(renderToString(<OngletsRecrutement actif="offres" rh={false} />)).not.toMatch(/vivier/i);
  });
  it("le menu principal et la barre latérale ne contiennent aucune entrée « vivier »", () => {
    const dossier = path.join(RACINE, "src", "components", "coquille");
    for (const f of readdirSync(dossier).filter((x) => /\.(tsx|ts)$/.test(x))) expect(readFileSync(path.join(dossier, f), "utf8").toLowerCase(), f).not.toContain("vivier");
  });
});

describe("D-206 : le vivier montre l'offre et l'étape atteinte", () => {
  const html = renderToString(<VivierClient initial={liste()} />);
  it("colonnes « Offre d'origine » et « Étape atteinte » avec l'étape de chaque personne", () => {
    expect(html).toContain("Offre d&#x27;origine");
    expect(html).not.toContain("Étape atteinte"); // D-235 : colonne masquée par défaut, activable par « Colonnes »
    expect(html).toContain("Chargé(e) de paie");
  });
});

describe("VIV-01 : liste du vivier", () => {
  const html = renderToString(<VivierClient initial={liste()} />);
  it("ordre alphabétique annoncé, BENALI avant MARCHAND, badges avec mot, rappel et compteur en nombres seulement", () => {
    expect(html.indexOf("BENALI")).toBeLessThan(html.indexOf("MARCHAND"));
    // RG-FIL-10, 12 : compteur « N personnes » annoncé ; l'ordre est au choix (nom ou date d'entrée), jamais une pertinence
    expect(html).toContain("2 personnes");
    // D-140 : l'ordre se choisit par les flèches des en-têtes (toutes les colonnes), plus par une liste « Ordre »
    expect(html).toContain('aria-label="Trier par Nom"');
    expect(html).toContain("Disponible");
    expect(html).toContain("Expire bientôt");
    expect(html).toContain("En cours sur l&#x27;offre Gestionnaire paie");
    expect(html).toContain("1 fiche expire dans les 30 jours.");
    expect(html).not.toContain("fiches purgées"); // D-140 : plus de phrases en gris
  });
  it("ni e-mail, ni téléphone, ni score, ni bouton d'export, ni mot « pertinence »", () => {
    expect(html).not.toMatch(/@|\b0[1-9]( \d\d){4}\b|score|pertinence|exporter|télécharger|pourcent/i);
  });
  it("RG-VIV-05 : aucun champ de texte libre ; le seul champ est la barre de recherche par mots (RG-FIL-12)", () => {
    expect(html).not.toContain("<textarea");
    expect(html).toContain("Rechercher un nom ou une compétence, par ex. : Excel paie");
    expect(html).not.toContain("Pour chercher par domaine"); // D-140 : aide en gris retirée
  });
  it("D-140 : plus de bulle de Jules ni de consigne en gris", () => {
    expect(html).not.toContain("Je ne classe personne");
    expect(html).not.toContain("Ne partage pas de capture");
  });
  it("D-140 : colonnes Nom, Prénom, Direction, Niveau, Offre d'origine, Jusqu'au, État, toutes triables ; plus de colonne « Étiquettes »", () => {
    for (const c of ["Nom", "Prénom", "Direction", "Niveau", "Offre d&#x27;origine", "Jusqu&#x27;au", "État"]) {
      expect(html).toContain(`>${c}<`);
      expect(html).toContain(`aria-label="Trier par ${c}"`);
    }
    expect(html).not.toContain(">Étiquettes<");
    expect(html).toContain("Colonnes");
  });
  it("D-140 : filtres « Direction » et « Niveau » à la place de « Étiquette » ; barre de recherche en combobox", () => {
    expect(html).toMatch(/aria-controls="[^"]*etiquettes-0-panneau"/); // filtre « Direction »
    expect(html).toMatch(/aria-controls="[^"]*etiquettes-1-panneau"/); // filtre « Niveau »
    expect(html).not.toContain("Étiquette :");
    expect(html).toContain('role="combobox"');
  });
  it("le nom est un bouton qui ouvre la fiche (clic, Entrée, Espace)", () => {
    expect(html).toContain('aria-label="Ouvrir la fiche de Karim BENALI"');
  });
  it("vide : « Le vivier est vide. », consigne, bouton « Aller aux offres »", () => {
    const v = renderToString(<VivierClient initial={liste({ total: 0, lignes: [], expirentBientot: 0, purgees30: 0 })} />);
    expect(v).toContain("Le vivier est vide.");
    expect(v).toContain("Ajoute une personne depuis la fiche d&#x27;un candidat refusé.");
    expect(v).toContain("Aller aux offres");
  });
  it("aucun résultat avec des filtres : message et « Tout effacer » (RG-FIL-10)", () => {
    const v = renderToString(<VivierClient initial={liste({ lignes: [] })} filtresInitiaux={{ etiquettes: ["RH"] }} />);
    expect(v).toContain("Aucune personne ne correspond à ces critères.");
    expect(v).toContain("Tout effacer");
    expect(v).toContain("0 personne sur 2");
  });
  it("M-VIV-03 : indisponible : message, bouton « Réessayer », aucune donnée ancienne", () => {
    const v = renderToString(<VivierClient initial={null} />);
    expect(v).toContain("Le vivier est momentanément indisponible.");
    expect(v).toContain("Réessayer");
    expect(v).not.toContain("BENALI");
  });
  it("tutoiement pour l'équipe : aucun « vous » dans l'écran de liste", () => {
    expect(html.toLowerCase()).not.toMatch(/\bvous\b|\bvotre\b|\bvos\b/);
  });
});

describe("VIV-03 : fenêtre d'ajout (consentement)", () => {
  const html = renderToString(<FenetreConsentement genre="ajout" nomComplet="Karim BENALI" onFermer={() => undefined} onValider={async () => ({ statut: "ok" })} />);
  it("texte d'information FIXE au vouvoiement : durée, droits, destinataires, liberté du choix, aucune décision automatique", () => {
    for (const t of ["Ajouter Karim BENALI au vivier", "vos coordonnées", "2 ans", "retirer votre accord", "responsable de cette offre", "Aucune décision automatique", "refuser n&#x27;a aucune conséquence"]) expect(html).toContain(t);
  });
  it("12 étiquettes en cases à cocher (9 domaines + 3 niveaux), aucune pré-cochée, case d'accord NON cochée, aucun champ libre", () => {
    for (const e of ["Ressources humaines", "Informatique", "Comptabilité", "Ventes", "Logistique", "Marketing", "Juridique", "Direction", "Achats", "Employé", "TAM", "Cadre"]) expect(html).toContain(e);
    expect((html.match(/type="checkbox"/g) ?? []).length).toBe(13); // 12 étiquettes + la case d'accord
    expect(html).not.toMatch(/checked=""/);
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain('type="text"');
    expect(html).toContain("0 étiquette sur 3");
    expect(html).toContain("Le candidat a donné son accord et a reçu cette information.");
  });
  it("accord à choisir parmi 3 modes, date non saisissable (« La date d'aujourd'hui sera enregistrée, avec ton nom. »), boutons Annuler et Ajouter", () => {
    for (const m of ["Accord par e-mail", "Accord par courrier", "Accord à l&#x27;entretien"]) expect(html).toContain(m);
    expect(html).not.toContain('type="date"');
    expect(html).toContain("La date d&#x27;aujourd&#x27;hui sera enregistrée, avec ton nom.");
    expect(html).toContain(">Annuler<");
    expect(html).toContain(">Ajouter au vivier<");
  });
  it("renouvellement : même texte et mêmes modes, sans choix d'étiquettes", () => {
    const r = renderToString(<FenetreConsentement genre="renouvellement" nomComplet="Karim BENALI" onFermer={() => undefined} onValider={async () => ({ statut: "ok" })} />);
    expect(r).toContain("Renouveler le consentement de Karim BENALI");
    expect(r).toContain("Accord par e-mail");
    expect(r).not.toContain("Étiquettes (1 à 3");
  });
  it("modification des étiquettes : les étiquettes actuelles sont cochées", () => {
    const e = renderToString(<FenetreEtiquettes nomComplet="Karim BENALI" actuelles={["COMPTA", "EMPLOYE"]} onFermer={() => undefined} onValider={async () => ({ statut: "ok" })} />);
    expect((e.match(/checked=""/g) ?? []).length).toBe(2);
    expect(e).toContain("2 étiquettes sur 3");
  });
});

describe("VIV-05 : fenêtre de réactivation", () => {
  it("explique la nouvelle candidature « Nouveau », la source « Vivier », l'expiration inchangée, et demande l'intérêt confirmé", () => {
    const h = renderToString(<FenetreReactivation nomComplet="Karim BENALI" expireLe="2028-12-18" onFermer={() => undefined} onValider={async () => ({ statut: "ok" })} />);
    expect(h).toContain("Proposer une offre à Karim BENALI");
    expect(h).toContain("colonne « Nouveau », avec la source « Vivier »");
    expect(h).toContain("18/12/2028");
    expect(h).toContain("La personne a confirmé son intérêt pour cette offre.");
    expect(h).toContain("Créer la candidature");
  });
});

describe("Refonte graphique : jetons et mobile 390 px", () => {
  const css = readFileSync(path.join(RACINE, "src", "components", "recrutement", "vivier.module.css"), "utf8");
  it("aucune couleur écrite en dur : seulement les jetons --jules-*", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\brgba?\(/);
  });
  it("règles sous 1024 px et sous 640 px (cartes, boutons empilés) et focus visible de 2 px", () => {
    expect(css).toContain("max-width: 1023px");
    expect(css).toContain("max-width: 639px");
    expect(css).toMatch(/focus-visible[^}]*2px solid var\(--jules-action\)/);
  });
});
