/**
 * Jules expert, lot L6 (D-472) : formulaires préremplis. Jules prépare l'adresse de l'écran (dates d'absence, poste d'une nouvelle offre) ;
 * rien n'est enregistré, valeurs en liste fermée, droits de l'écran (absence : vue Collaborateur ; offre : RH en vue RH).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brancher, ctx as ctxRec, monde } from "./aides-recrutement";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";
import { adresseAbsence, adresseOffre, datesDansLaPhrase, posteDemande, veutPoserUneAbsence } from "@/lib/assistant/prefill-regles";
import type { ContexteAssistant, JournalAssistant } from "@/lib/assistant/types";

const REF = "2026-12-16";
describe("Dates écrites dans la phrase (pures)", () => {
  it.each([
    ["Je voudrais poser des congés du 21 au 24 décembre", "2026-12-21", "2026-12-24"],
    ["poser un congé du 21/12 au 24/12", "2026-12-21", "2026-12-24"],
    ["poser un congé le 05/01", "2027-01-05", "2027-01-05"],
    ["poser un congé du 5 janvier au 9 janvier 2027", "2027-01-05", "2027-01-09"],
    ["poser un congé le 2026-12-22", "2026-12-22", "2026-12-22"],
    ["poser un congé demain", "2026-12-17", "2026-12-17"],
    ["prendre 3 jours du 21 au 23 décembre", "2026-12-21", "2026-12-23"],
  ])("%s", (q, debut, fin) => expect(datesDansLaPhrase(q, REF)).toEqual({ debut, fin }));
  it("aucune date, date impossible ou trois dates : rien n'est prérempli", () => {
    for (const q of ["poser un congé", "poser un congé le 31/02", "poser un congé du 24 au 21 décembre", "le 1/1, le 2/1 et le 3/1", "prendre 3 jours"]) expect(datesDansLaPhrase(q, REF), q).toBeNull();
  });
  it("verbe de pose et type d'absence exigés ; adresse en liste fermée", () => {
    expect(veutPoserUneAbsence("Je veux poser des congés")).toBe(true);
    expect(veutPoserUneAbsence("Où en est mon solde ?")).toBe(false);
    expect(adresseAbsence({ debut: "2026-12-21", fin: "2026-12-24" })).toBe("/absences/nouvelle?debut=2026-12-21&fin=2026-12-24");
  });
  it("poste : seulement un intitulé de la liste, le plus long gagne, ex æquo = aucun", () => {
    const postes = ["Chargé(e) de paie", "Comptable", "Comptable senior"];
    expect(posteDemande("Crée une offre comme Chargé de paie", postes)).toBe("Chargé(e) de paie");
    expect(posteDemande("Nouvelle offre comptable senior", postes)).toBe("Comptable senior");
    expect(posteDemande("Nouvelle offre développeur", postes)).toBeNull();
    expect(posteDemande("Comment est Comptable", postes)).toBeNull(); // pas de verbe de création ni « offre »
    expect(adresseOffre("Chargé(e) de paie")).toBe("/recrutement/offres/nouvelle?poste=Charg%C3%A9(e)%20de%20paie");
  });
});

let svc: typeof import("@/lib/assistant/service");
let sourcesDepuisServices: typeof import("@/lib/assistant/sources").sourcesDepuisServices;
beforeEach(async () => {
  vi.resetModules();
  brancher(monde());
  svc = await import("@/lib/assistant/service");
  ({ sourcesDepuisServices } = await import("@/lib/assistant/sources"));
});
const ROLE = { 1091: "RH_ADMIN", 1002: "MANAGER", 1004: "COLLABORATEUR" } as const;
type Id = keyof typeof ROLE;
function demander(id: Id, vue: "rh" | "manager" | "collaborateur", q: string) {
  const notes: Parameters<JournalAssistant["noter"]>[0][] = [];
  const c: ContexteAssistant = {
    moi: { id, profil: ROLE[id] }, vue, dateRef: REF, limiteur: { consommer: async () => true }, journal: { noter: async (e) => { notes.push(e); } },
    sources: sourcesDepuisServices(contexteAbs(fabriquerDepotAbs().depot, id, REF, vue), ctxRec(id, ROLE[id], vue)),
  };
  return svc.poserQuestionTiroir(c, q).then((r) => ({ r, notes }));
}

describe("Réponses de Jules", () => {
  it("collaborateur : formulaire d'absence ouvert avec les dates, rien n'est envoyé, journal sans le texte", async () => {
    const { r, notes } = await demander(1004, "collaborateur", "Je voudrais poser des congés du 21 au 24 décembre");
    expect(r.lien).toEqual({ href: "/absences/nouvelle?debut=2026-12-21&fin=2026-12-24", libelle: "Y aller avec moi" });
    expect(r.texte).toMatch(/déjà remplies/);
    expect(r.memoire).toBeNull();
    expect(notes).toEqual([{ code: "PREFILL_ABSENCE", role: "COLLABORATEUR", vue: "collaborateur", resultat: "ok" }]);
  });
  it("sans date : explication habituelle, aucun préremplissage ; manager en vue Manager : pas de lien vers le formulaire", async () => {
    expect((await demander(1004, "collaborateur", "Comment poser un congé ?")).r.lien?.href ?? "").not.toMatch(/debut=/);
    expect((await demander(1002, "manager", "Je voudrais poser des congés du 21 au 24 décembre")).r.lien?.href ?? "").not.toMatch(/debut=/);
  });
  it("RH en vue RH : nouvelle offre préremplie depuis un poste connu ; manager et vue Manager : jamais", async () => {
    const { r, notes } = await demander(1091, "rh", "Crée une offre comme Chargé de paie");
    expect(r.lien?.href).toMatch(/^\/recrutement\/offres\/nouvelle\?poste=/);
    expect(notes[0].code).toBe("PREFILL_OFFRE");
    for (const [id, vue] of [[1002, "manager"], [1091, "manager"]] as const) expect((await demander(id, vue, "Crée une offre comme Chargé de paie")).r.lien?.href ?? "").not.toMatch(/nouvelle\?poste/);
  });
});
