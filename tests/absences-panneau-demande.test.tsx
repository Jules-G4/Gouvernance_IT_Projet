// RG-GTA-185 : panneau latéral de demande
import { vi, describe, expect, it } from "vitest";
vi.mock("@/app/(app)/absences/actions", () => ({ actionEnvoyer: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
import { renderToString } from "react-dom/server";
import PanneauDemande, { soldeInsuffisantPour } from "@/components/absences/PanneauDemande";

const d = { contrat: "CDI", cp: 1.7, rtt: 2, enAttente: [] };
describe("RG-GTA-185 panneau de demande", () => {
  it("grise CP quand le solde prévisionnel est insuffisant, pas RTT ni Télétravail", () => {
    expect(soldeInsuffisantPour("CP", 2, d)).toBe(true);
    expect(soldeInsuffisantPour("RTT", 2, d)).toBe(false);
    expect(soldeInsuffisantPour("TELETRAVAIL", 5, d)).toBe(false);
  });
  it("tient compte des demandes déjà en attente", () => {
    const e = { ...d, cp: 3, enAttente: [{ type: "CP" as const, debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false }] };
    expect(soldeInsuffisantPour("CP", 2, e)).toBe(true);
  });
  it("affiche les types fréquents, Maladie dans le menu « Autre motif » (arrêt déclaré dans le panneau, RG-GTA-196)", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-17" as never} donnees={d} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Solde insuffisant");
    expect(h).toContain("Télétravail");
    expect(h).not.toContain("Un clic envoie la demande"); // RG-GTA-191
    expect(h.indexOf("Solde insuffisant")).toBeGreaterThan(h.indexOf("Télétravail")); // motifs grisés sous leur rubrique
    expect(h).toContain("Autre motif");
    expect(h).not.toContain("formulaire complet");
  });
  it("RG-GTA-196 : panneau sans jour choisi = invitation à choisir un jour ; bouton Fermer ; un jour passé ne propose que le circuit RH", () => {
    const vide = renderToString(<PanneauDemande debut="" fin="" donnees={d} onFait={() => {}} onFermer={() => {}} />).replaceAll("<!-- -->", "");
    expect(vide).toContain("Choisis un jour dans le calendrier");
    expect(vide).toContain("Fermer");
    const passe = renderToString(<PanneauDemande debut={"2026-12-10" as never} fin={"2026-12-10" as never} aujourdhui={"2026-12-15" as never} donnees={d} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(passe).toContain("Autre motif"); // RG-GTA-197 : l'arrêt maladie est dans le menu déroulant
    expect(passe).not.toContain("Télétravail");
    expect(passe).not.toContain("Congés payés");
  });
});

// RG-GTA-192 (D-436) : « Autre motif (arrêt maladie, commentaire… » au-dessus de « Solde insuffisant »
describe("RG-GTA-192 ordre du panneau d'absence", () => {
  it("le lien « Autre motif… » précède la rubrique « Solde insuffisant »", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-18" as never} donnees={{ contrat: "CDI", cp: 0, rtt: 0, enAttente: [] }} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h.indexOf("Autre motif (arrêt maladie")).toBeGreaterThan(-1);
    expect(h.indexOf("Autre motif (arrêt maladie")).toBeLessThan(h.indexOf("Solde insuffisant"));
  });
});

// RG-GTA-195 : « Autre motif » dans le panneau, sans changer de page ; texte d'aide retiré
import { ECRAN } from "@/lib/absences/ecrans";
import { readFileSync } from "node:fs";
describe("RG-GTA-195 autre motif dans le panneau", () => {
  it("le bouton « Autre motif » ne navigue plus (plus de lien vers /absences/nouvelle avant clic) et le texte d'aide est retiré", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-18" as never} donnees={d} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Autre motif (arrêt maladie");
    expect(h).not.toContain("/absences/nouvelle");
    expect(JSON.stringify(ECRAN)).not.toContain("Choisis dans la liste ou écris le motif");
  });
  it("le calendrier du formulaire complet reçoit les absences déjà posées (cause du retour de Marie-Lou)", () => {
    const src = readFileSync("src/app/(app)/absences/nouvelle/FormulairePose.tsx", "utf8");
    expect(src).toMatch(/<Calendrier[\s\S]*marques=\{d\.existantes/);
  });
});

// Non-régression (15/12/2026) : choisir un motif ne soumet jamais ; seul le bouton « OK » envoie
describe("choix du motif ≠ envoi", () => {
  it("les puces n'appellent pas envoyer, et ChampMotif bloque Entrée", () => {
    const src = readFileSync("src/components/absences/PanneauDemande.tsx", "utf8");
    expect(src).not.toMatch(/onClick=\{\(\) => void envoyer\(t\)\}/);
    expect(src).toMatch(/aria-pressed=\{rapide === t\} onClick=\{\(\) => \{ setRapide\(t\)/);
    expect(src).toMatch(/onChoisir=\{setAutre\}/);
    const champ = readFileSync("src/components/absences/ChampMotif.tsx", "utf8");
    expect(champ).toMatch(/e\.key === "Enter"\) \{\s*e\.preventDefault\(\)/);
  });
  it("sans clic sur OK, actionEnvoyer n'est pas appelé au rendu", async () => {
    const { actionEnvoyer } = await import("@/app/(app)/absences/actions");
    renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-16" as never} donnees={d} onFait={() => {}} />);
    expect(actionEnvoyer).not.toHaveBeenCalled();
  });
});
