/** RG-GTA-166 (D-151) : pièce jointe de l'arrêt maladie, vérifiée par le RH, jamais lue du manager. */
import { describe, expect, it } from "vitest";
import { arretAVerifier, controlerFichierArret, TAILLE_MAX_ARRET } from "@/lib/absences/regles";
import { adresseArretMaladie, decider, deposerArretMaladie, detailDemande, envoyerDemande, nombreArretsAVerifier, resumeAccueil, verifierArretMaladie, type SaisieNavigateur } from "@/lib/absences/services";
import { sourceDemandesRh } from "@/lib/accueil-faire-maintenant";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 1, 2, 3]); // %PDF-
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
const JPG = new Uint8Array([255, 216, 255, 224, 0]);
const saisie = (): SaisieNavigateur => ({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08", debutApresMidi: false, finAMidi: false, commentaire: "", arretProlongation: "non", arretDateEffet: "2026-12-07", arretSortieAutorisee: "oui" });
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };

describe("RG-GTA-166 contrôle du fichier", () => {
  it("PDF, JPEG et PNG acceptés par leur contenu ; le type vient du contenu", () => {
    expect(controlerFichierArret("arret.pdf", PDF)).toEqual({ code: "ok", mime: "application/pdf" });
    expect(controlerFichierArret("arret.PNG", PNG)).toEqual({ code: "ok", mime: "image/png" });
    expect(controlerFichierArret("arret.jpeg", JPG)).toEqual({ code: "ok", mime: "image/jpeg" });
  });
  it("refus : extension inconnue, fichier vide, trop lourd, contenu qui ne correspond pas à l'extension", () => {
    expect(controlerFichierArret("arret.docx", PDF).code).toBe("extension");
    expect(controlerFichierArret("arret.exe", PDF).code).toBe("extension");
    expect(controlerFichierArret("arret.pdf", new Uint8Array()).code).toBe("vide");
    expect(controlerFichierArret("arret.pdf", new Uint8Array(TAILLE_MAX_ARRET + 1)).code).toBe("taille");
    expect(controlerFichierArret("arret.pdf", PNG).code).toBe("contenu"); // un PNG renommé en .pdf
    expect(controlerFichierArret("arret.png", PDF).code).toBe("contenu");
  });
  it("délai de 48 heures : pas avant, oui à partir de 48 h, jamais une fois vérifié", () => {
    const envoyee = "2026-12-07T10:00:00.000Z";
    expect(arretAVerifier({ envoyeeLe: envoyee, verifieLe: null }, new Date("2026-12-09T09:59:00.000Z"))).toBe(false);
    expect(arretAVerifier({ envoyeeLe: envoyee, verifieLe: null }, new Date("2026-12-09T10:00:00.000Z"))).toBe(true);
    expect(arretAVerifier({ envoyeeLe: envoyee, verifieLe: "2026-12-08T10:00:00.000Z" }, new Date("2026-12-12T10:00:00.000Z"))).toBe(false);
    expect(arretAVerifier({ envoyeeLe: null, verifieLe: null }, new Date())).toBe(false);
  });
});

describe("RG-GTA-166 droits (contournements)", () => {
  async function monde() {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-09", vue);
    const e = ok(await envoyerDemande(c(1004), saisie(), "envoyer"));
    return { m, c, id: e.id };
  }
  it("1004 dépose son arrêt ; il le relit ; le RH l'ouvre par une adresse temporaire et le marque vérifié", async () => {
    const { c, id, m } = await monde();
    expect(await deposerArretMaladie(c(1004), id, "arret.pdf", PDF)).toEqual({ statut: "ok" });
    expect(m.etat.arrets.get(id)?.mime).toBe("application/pdf");
    expect(ok(await detailDemande(c(1004), id)).pieceJointe).toMatchObject({ nom: "arret.pdf", verifieLe: null });
    expect(ok(await adresseArretMaladie(c(1004), id)).url).toContain("signature");
    expect(ok(await adresseArretMaladie(c(1091, "rh"), id)).url).toContain("signature");
    expect(ok(await detailDemande(c(1091, "rh"), id)).peutVerifierArret).toBe(true);
    expect(await verifierArretMaladie(c(1091, "rh"), id)).toEqual({ statut: "ok" });
    expect(ok(await detailDemande(c(1091, "rh"), id)).pieceJointe?.verifieLe).not.toBeNull();
  });
  it("le manager 1002 et un collègue ne peuvent ni déposer, ni lire, ni vérifier : refus neutre, même par appel direct", async () => {
    const { c, id } = await monde();
    ok(await deposerArretMaladie(c(1004), id, "arret.pdf", PDF));
    for (const qui of [c(1002, "manager"), c(1009), c(1094, "manager")]) {
      expect(await adresseArretMaladie(qui, id)).toEqual({ statut: "refuse" });
      expect(await verifierArretMaladie(qui, id)).toEqual({ statut: "refuse" });
      expect(await deposerArretMaladie(qui, id, "x.pdf", PDF)).toEqual({ statut: "refuse" });
    }
    // la personne ne vérifie pas elle-même ; un RH en vue manager ou collaborateur non plus
    expect(await verifierArretMaladie(c(1004), id)).toEqual({ statut: "refuse" });
    expect(await adresseArretMaladie(c(1091, "manager"), id)).toEqual({ statut: "refuse" });
    expect(await verifierArretMaladie(c(1091, "collaborateur"), id)).toEqual({ statut: "refuse" });
    // le RH ne dépose pas à la place de la personne
    expect(await deposerArretMaladie(c(1091, "rh"), id, "x.pdf", PDF)).toEqual({ statut: "refuse" });
  });
  it("un fichier interdit est refusé avec un message qui dit quoi faire ; une demande non Maladie n'accepte aucun fichier", async () => {
    const { c, id } = await monde();
    expect(await deposerArretMaladie(c(1004), id, "arret.exe", PDF)).toMatchObject({ statut: "echec", message: expect.stringContaining("PDF, un JPEG ou un PNG") });
    expect(await deposerArretMaladie(c(1004), id, "arret.pdf", new Uint8Array(TAILLE_MAX_ARRET + 1))).toMatchObject({ statut: "echec", message: expect.stringContaining("5 Mo") });
    const cp = ok(await envoyerDemande(c(1004), { type: "CP", debut: "2026-12-21", fin: "2026-12-22", debutApresMidi: false, finAMidi: false, commentaire: "" }, "envoyer"));
    expect(await deposerArretMaladie(c(1004), cp.id, "arret.pdf", PDF)).toEqual({ statut: "refuse" });
    expect(await deposerArretMaladie(c(1004), "pas-un-id", "arret.pdf", PDF)).toEqual({ statut: "refuse" });
  });
  it("aucun fichier ni métadonnée dans les vues du manager (agenda, fiche, détail refusé)", async () => {
    const { c, id } = await monde();
    ok(await deposerArretMaladie(c(1004), id, "arret.pdf", PDF));
    ok(await decider(c(1091, "rh"), { id, action: "prendre_en_compte" }));
    const { agenda } = await import("@/lib/absences/services");
    expect(JSON.stringify(await agenda(c(1002, "manager"), "2026-12-07"))).not.toMatch(/arret\.pdf|pieceJointe|signature|stockage/i);
    expect(await detailDemande(c(1002, "manager"), id)).toEqual({ statut: "refuse" });
  });
});

describe("RG-GTA-166 ligne « Arrêt à vérifier »", () => {
  it("après 48 h sans vérification, le RH désigné la voit ; avant non ; jamais le manager ni le collaborateur ; disparaît une fois vérifié", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur", maintenant?: string) => ({ ...contexteAbs(m.depot, id, "2026-12-09", vue), maintenant });
    const e = ok(await envoyerDemande(c(1004), saisie(), "envoyer"));
    m.etat.demandes.find((d) => d.id === e.id)!.envoyeeLe = "2026-12-07T10:00:00.000Z";
    expect(await nombreArretsAVerifier(c(1091, "rh", "2026-12-09T09:00:00.000Z"))).toBe(0); // 47 h
    expect(await nombreArretsAVerifier(c(1091, "rh", "2026-12-09T11:00:00.000Z"))).toBe(1);
    expect(await nombreArretsAVerifier(c(1093, "rh", "2026-12-09T11:00:00.000Z"))).toBe(0); // RH non désigné pour ce service
    expect(await nombreArretsAVerifier(c(1002, "manager", "2026-12-09T11:00:00.000Z"))).toBeNull();
    expect(await nombreArretsAVerifier(c(1004, "collaborateur", "2026-12-09T11:00:00.000Z"))).toBeNull();
    const r = ok(await resumeAccueil(c(1091, "rh", "2026-12-09T11:00:00.000Z")));
    expect(r.arretsAVerifier).toBe(1);
    const src = sourceDemandesRh(r);
    expect(src.statut === "ok" && src.lignes.map((l) => l.id)).toContain("arrets-a-verifier");
    expect(JSON.stringify(src)).not.toMatch(/Maladie|FONTAINE|Christophe/);
    ok(await verifierArretMaladie(c(1091, "rh"), e.id));
    expect(await nombreArretsAVerifier(c(1091, "rh", "2026-12-09T11:00:00.000Z"))).toBe(0);
  });
});
