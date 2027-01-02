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
    expect(h).toContain("Demander du télétravail"); // RG-GTA-263 : le télétravail n'est plus un motif d'absence, il a son lien
    expect(h).not.toContain("Temps de travail (pas une absence)");
    expect(h).not.toContain("Un clic envoie la demande"); // RG-GTA-191
    expect(h.indexOf("Solde insuffisant")).toBeGreaterThan(h.indexOf("Autre motif")); // motifs grisés sous leur rubrique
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
    expect(h.indexOf("Autre motif")).toBeGreaterThan(-1);
    expect(h.indexOf("Autre motif")).toBeLessThan(h.indexOf("Solde insuffisant"));
  });
});

// RG-GTA-195 : « Autre motif » dans le panneau, sans changer de page ; texte d'aide retiré
import { ECRAN } from "@/lib/absences/ecrans";
import { readFileSync } from "node:fs";
describe("RG-GTA-195 autre motif dans le panneau", () => {
  it("le bouton « Autre motif » ne navigue plus (plus de lien vers /absences/nouvelle avant clic) et le texte d'aide est retiré", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-18" as never} donnees={d} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Autre motif");
    expect(h).toContain("Arrêt maladie, famille, demi-journée…");
    expect(h).not.toContain("/absences/nouvelle");
    expect(JSON.stringify(ECRAN)).not.toContain("Choisis dans la liste ou écris le motif");
  });
  it("le calendrier du formulaire complet reçoit les absences déjà posées (cause du retour de Marie-Lou)", () => {
    const src = readFileSync("src/app/(app)/absences/nouvelle/FormulairePose.tsx", "utf8");
    expect(src).toMatch(/<Calendrier[\s\S]*marques=\{d\.existantes/);
  });
});

// Non-régression (15/12/2026) : choisir un motif ne soumet jamais ; seul « Envoyer la demande » envoie
describe("choix du motif ≠ envoi", () => {
  it("les puces n'appellent pas envoyer, et ChampMotif bloque Entrée", () => {
    const src = readFileSync("src/components/absences/PanneauDemande.tsx", "utf8");
    expect(src).not.toMatch(/onClick=\{\(\) => void envoyer\(t\)\}/);
    expect(src).toMatch(/aria-pressed=\{rapide === t\}[^>]*onClick=\{\(\) => choisirRapide\(t\)/);
    expect(src).toMatch(/onChoisir=\{setAutre\}/);
    const champ = readFileSync("src/components/absences/ChampMotif.tsx", "utf8");
    expect(champ).toMatch(/e\.key === "Enter"\) \{\s*e\.preventDefault\(\)/);
  });
  it("sans clic sur « Envoyer la demande », actionEnvoyer n'est pas appelé au rendu", async () => {
    const { actionEnvoyer } = await import("@/app/(app)/absences/actions");
    renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-16" as never} donnees={d} onFait={() => {}} />);
    expect(actionEnvoyer).not.toHaveBeenCalled();
  });
});

// RG-GTA-199 : maquette « Demande d'absence – 3 états » (16/12/2026)
describe("RG-GTA-199 panneau « Demande d'absence » en cartes", () => {
  const rendu = (cp: number, rtt: number) => renderToString(<PanneauDemande debut={"2027-01-06" as never} fin={"2027-01-06" as never} donnees={{ contrat: "CDI", cp, rtt, enAttente: [] }} onFait={() => {}} onFermer={() => {}} />).replaceAll("<!-- -->", "");
  it("titre « Demande d'absence », date en toutes lettres, pastilles TT et ANR, carte « Autre motif » avec son sous-titre", () => {
    const h = rendu(0, 0);
    expect(h).toContain("Demande d&#x27;absence");
    expect(h).toContain("Mercredi 6 janvier 2027");
    expect(h).not.toContain(">TT<"); // RG-GTA-263
    expect(h).toContain(">ANR<");
    expect(h).toContain("Absence non rémunérée");
  });
  it("CP et RTT sans solde : pastilles grisées sous « Solde insuffisant », pas de carte cliquable", () => {
    const h = rendu(0, 0);
    expect(h).toContain("Solde insuffisant");
    expect(h).toContain("Congés payés");
    expect(h.indexOf(">CP<")).toBeGreaterThan(h.indexOf("Solde insuffisant"));
  });
  it("avec du solde, CP et RTT sont des cartes au-dessus de « Autre motif » ; aucune carte n'est dépliée avant le clic (rien n'est envoyé)", () => {
    const h = rendu(10, 5);
    expect(h.indexOf(">CP<")).toBeLessThan(h.indexOf("Autre motif"));
    expect(h).not.toContain("Envoyer la demande");
    expect(h).not.toContain("Solde insuffisant");
  });
  it("le commentaire et l'envoi sont dans la carte dépliée (source)", () => {
    const src = readFileSync("src/components/absences/PanneauDemande.tsx", "utf8");
    expect(src).toMatch(/rapide === t && \(\s*<div className=\{s\.carteMotifCorps\}>\s*\{choixDuree\}[\s\S]*?\{zoneCommentaire\}/); // RG-GTA-242
    expect(src).toMatch(/envoyer\(t, \{ debutApresMidi, finAMidi, commentaire \}\)/);
  });
});
