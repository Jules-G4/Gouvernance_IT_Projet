// RG-REC-126 (D-293) : envoi des messages au candidat et invitation .ics (contrôles purs et droits côté serveur).
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { icsInvitation } from "@/lib/recrutement/ics";
import { controleMessage, signer } from "@/lib/recrutement/modeles-messages";

describe("RG-REC-126 : contrôles du message", () => {
  it("signature laissée telle quelle remplacée par le nom de la personne connectée", () => {
    expect(signer("Cordialement,\n[Ton prénom et ton nom]\n[Ton service]", "Alex Martin")).toBe("Cordialement,\nAlex Martin\nService des ressources humaines");
  });
  it("crochet restant, texte vide ou trop long : envoi refusé", () => {
    expect(controleMessage("Créneaux :\n- [créneau 1]")).toBe("REC_MESSAGE_A_COMPLETER");
    expect(controleMessage("   ")).toBe("REC_MESSAGE_VIDE");
    expect(controleMessage(42)).toBe("REC_MESSAGE_VIDE");
    expect(controleMessage("a".repeat(5001))).toBe("REC_MESSAGE_LONG");
    expect(controleMessage("Bonjour,\nÀ demain.")).toBeNull();
  });
});

describe("RG-REC-126 : invitation .ics d'un entretien", () => {
  const base = { id: "e1", debut: "2026-12-10T09:30:00+00:00", dureeMinutes: 45, poste: "Gestionnaire paie, CDI; Paris" };
  it("heure de Paris, durée, titre échappé, lien de visio en LOCATION", () => {
    const t = icsInvitation({ ...base, type: "Visio", lienVisio: "https://visio.example/abc" }, "20261205T120000Z").replace(/\r\n /g, "");
    expect(t).toContain("DTSTART:20261210T103000");
    expect(t).toContain("DTEND:20261210T111500");
    expect(t).toContain("SUMMARY:Entretien pour le poste de Gestionnaire paie\\, CDI\\; Paris");
    expect(t).toContain("LOCATION:https://visio.example/abc");
    expect(t.split("BEGIN:VEVENT")).toHaveLength(2);
    expect(t.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
  it("entretien sur site : pas de LOCATION, aucun interlocuteur", () => {
    const t = icsInvitation({ ...base, type: "Sur site", lienVisio: null }, "20261205T120000Z");
    expect(t).not.toContain("LOCATION");
    expect(t).not.toContain("ATTENDEE");
  });
});

const appels: string[] = [];
let acces: "rh" | null = null;
vi.mock("@/lib/recrutement/contexte", () => ({
  admin: () => { throw new Error("aucune lecture attendue"); },
  rpc: async (nom: string) => { appels.push(nom); return { ok: true }; },
  refuse: { statut: "refuse" },
  echec: (code: string) => ({ statut: "echec", code, message: code }),
  droitSurCarte: async () => { if (!acces) { appels.push("refus"); return null; } return { acces, offre: { id: "o" }, carte: { id: "c" } }; },
}));
vi.mock("@/lib/recrutement/courriel", () => ({ envoyerCourriels: async () => { appels.push("envoi"); return true; }, modeEnvoi: () => "demo" }));
const { envoyerMessageCandidat } = await import("@/lib/recrutement/messages-candidat");
const ctx = { moi: { id: 1002, profil: "MANAGER", prenom: "P", nom: "N" }, vue: "manager", dateRef: "2026-12-05", libelle: "P N", estRh: false } as never;
const ID = "10000000-0000-4000-8000-000000000001";

describe("RG-REC-126 : droits", () => {
  it("hors RH gestionnaire : refus tracé, aucun envoi ni lecture", async () => {
    appels.length = 0; acces = null;
    expect(await envoyerMessageCandidat(ctx, ID, "accuse", "Bonjour")).toEqual({ statut: "refuse" });
    expect(appels).toEqual(["refus"]);
  });
  it("RH : texte à compléter refusé avant toute lecture ou envoi", async () => {
    appels.length = 0; acces = "rh";
    expect(await envoyerMessageCandidat(ctx, ID, "proposition", "- [créneau 1]")).toMatchObject({ code: "REC_MESSAGE_A_COMPLETER" });
    expect(await envoyerMessageCandidat(ctx, ID, 3, "Bonjour")).toMatchObject({ code: "REC_MESSAGE_MODELE" });
    expect(appels).toEqual([]);
  });
});

describe("D-306 offre de contrat PDF jointe à l'« Envoi de l'offre »", () => {
  const src = readFileSync("src/lib/recrutement/messages-candidat.ts", "utf8");
  const cr = readFileSync("src/lib/recrutement/courriel.ts", "utf8");
  it("seulement pour le modèle « offre », RH, contrat qui le permet ; export tracé par donneesOffreContrat", () => {
    expect(src).toContain('modele.id === "offre" && d.acces === "rh" && offreContratPossible(');
    expect(src).toContain("await donneesOffreContrat(ctx, d.carte.id)");
  });
  it("PDF binaire envoyé en base64 sans double encodage", () => {
    expect(cr).toContain("c.pieceJointe.base64 ? c.pieceJointe.contenu : Buffer.from(c.pieceJointe.contenu)");
  });
});
