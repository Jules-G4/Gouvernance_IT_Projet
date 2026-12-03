// D-210 : interlocuteurs d'un entretien : la personne RH qui planifie est ajoutée d'office ; sans saisie, seul le manager de l'offre est suggéré
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, type Monde } from "./aides-recrutement";

let m: Monde;
let e: typeof import("@/lib/recrutement/entretiens");
const pers = (id: number, nom: string, profil: string) => ({ id_collaborateur: id, nom, prenom: "P", code_service: "RH", profil_acces: profil, date_embauche: "2015-01-01", date_fin_contrat: null });
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.collaborateurs = [pers(1091, "LEFEVRE", "RH_ADMIN"), pers(1002, "MORIN", "MANAGER"), pers(1004, "DUPONT", "COLLABORATEUR")];
  brancher(m);
  e = await import("@/lib/recrutement/entretiens");
});

describe("D-210 : interlocuteurs proposés", () => {
  it("RH qui planifie : ajoutée d'office ; seule suggestion : le manager de l'offre ; tous les actifs restent trouvables en tapant", async () => {
    const r = await e.interlocuteursPossibles(ctx(1091, "RH_ADMIN", "rh"), CARTE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.parDefaut).toEqual([1091]);
    expect(r.suggeres).toEqual([1002]);
    expect(r.personnes.map((p) => p.id).sort()).toEqual([1002, 1004, 1091]);
  });
  it("le serveur ajoute lui-même la personne RH qui planifie si elle manque (jamais seulement l'écran)", async () => {
    m.reponses.rec_planifier_entretien = { ok: true, id: "40000000-0000-4000-8000-000000000001" };
    const r = await e.planifierEntretien(ctx(1091, "RH_ADMIN", "rh"), CARTE, { type: "Visio", date: "2099-01-05", heure: "10:00", duree: 45, interlocuteurs: [1002] });
    expect(r.statut).toBe("ok");
    const appel = m.appels.find((a) => a.nom === "rec_planifier_entretien");
    expect((appel?.args.p_interlocuteurs as number[]).sort()).toEqual([1002, 1091]);
  });
  it("au-delà de 5 interlocuteurs en comptant la personne RH ajoutée : refus de validation", async () => {
    const r = await e.planifierEntretien(ctx(1091, "RH_ADMIN", "rh"), CARTE, { type: "Visio", date: "2099-01-05", heure: "10:00", duree: 45, interlocuteurs: [1, 2, 3, 4, 5] });
    expect(r).toMatchObject({ statut: "echec", code: "REC_VALIDATION" });
  });
});
