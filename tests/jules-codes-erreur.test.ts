/**
 * D-344 (Jules, étape « Expliquer ») : un code d'erreur collé donne le message officiel de l'écran et les étapes de résolution.
 * Tous les rôles ; code inconnu : réponse d'aide ; le code n'est jamais écrit dans le journal ; aucune lecture de donnée.
 */
import { describe, expect, it } from "vitest";
import { codeDans, ficheErreur } from "@/lib/assistant/codes-erreur";
import { poserQuestionTiroir } from "@/lib/assistant/service";
import { MSG } from "@/lib/recrutement/messages";
import type { ContexteAssistant, ProfilAssistant, VueAssistant } from "@/lib/assistant/types";

function ctx(profil: ProfilAssistant, vue: VueAssistant) {
  const noms: string[] = []; let lectures = 0;
  const c: ContexteAssistant = {
    moi: { id: 1002, profil }, vue, limiteur: { consommer: async () => true }, journal: { noter: async (e) => { noms.push(e.code); } },
    sources: { soldes: async () => { lectures++; return null; }, offresEnCours: async () => { lectures++; return null; }, candidatsEnAttenteEntretien: async () => { lectures++; return null; } },
  };
  return { c, noms, lectures: () => lectures };
}

describe("Détection du code", () => {
  it("trouve un code dans une phrase, en majuscules ou non ; rien sans code", () => {
    expect(codeDans("J'ai une erreur REC_CODE_FAUX quand je signe")).toBe("REC_CODE_FAUX");
    expect(codeDans("c'est quoi rec_signature_expiree ?")).toBe("REC_SIGNATURE_EXPIREE");
    expect(codeDans("Combien de jours de congés me reste-t-il ?")).toBeNull();
  });
  it("seuls les codes du catalogue donnent une fiche ; le texte vient du message officiel", () => {
    expect(ficheErreur("REC_CODE_FAUX")?.texte).toContain(MSG.REC_CODE_FAUX);
    expect(ficheErreur("REC_N_EXISTE_PAS")).toBeNull();
    expect(ficheErreur("constructor")).toBeNull();
  });
});

describe("Réponse de Jules", () => {
  it.each([["COLLABORATEUR", "collaborateur"], ["MANAGER", "manager"], ["RH_ADMIN", "rh"]] as const)("%s en vue %s : message, étapes, aucune lecture, journal sans le code", async (p, v) => {
    const k = ctx(p, v);
    const r = await poserQuestionTiroir(k.c, "J'ai REC_CODE_EXPIRE à l'écran");
    expect(r.statut).toBe("ok");
    expect(r.texte).toContain(MSG.REC_CODE_EXPIRE);
    expect(r.lignes.length).toBeGreaterThan(0);
    expect(k.lectures()).toBe(0);
    expect(k.noms).toEqual(["CODE_ERREUR"]);
    expect(r.memoire).toBeNull();
  });
  it("code inconnu : réponse d'aide, statut « inconnue »", async () => {
    const r = await poserQuestionTiroir(ctx("COLLABORATEUR", "collaborateur").c, "erreur REC_ZZZ_INCONNU");
    expect(r.statut).toBe("inconnue");
    expect(r.texte).toContain("Je ne connais pas ce code");
  });
  it("tous les codes du catalogue donnent une fiche non vide", () => {
    for (const code of Object.keys(MSG)) { const f = ficheErreur(code); expect(f, code).not.toBeNull(); expect(f!.lignes.length).toBeGreaterThan(0); }
  });
});
