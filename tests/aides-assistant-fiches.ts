/** Aides de test des fiches de Jules Copilot (D-091) : trois comptes fictifs, contexte dont les sources de données lèvent une erreur si elles sont appelées. */
import { vi } from "vitest";
import { poserQuestion } from "@/lib/assistant/service";
import type { ContexteAssistant, ProfilAssistant, ReponseAssistant, VueAssistant } from "@/lib/assistant/types";

export const NEUTRE = "Je n'ai pas cette information pour toi.";
/** Les trois comptes fictifs du jeu de démonstration : 1091 (RH), 1002 (manager), 1004 (collaborateur). */
export const PERSONNES = {
  rh: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "rh" as VueAssistant },
  rhCollab: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
  rhManager: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "manager" as VueAssistant },
  manager: { id: 1002, profil: "MANAGER" as ProfilAssistant, vue: "manager" as VueAssistant },
  managerCollab: { id: 1002, profil: "MANAGER" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
  collab: { id: 1004, profil: "COLLABORATEUR" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
};
export type Qui = keyof typeof PERSONNES;

export function contexteSansLecture(qui: Qui) {
  const p = PERSONNES[qui];
  const lecture = vi.fn(async () => { throw new Error("lecture interdite pour une fiche"); });
  const notes: Parameters<ContexteAssistant["journal"]["noter"]>[0][] = [];
  const c: ContexteAssistant = {
    moi: { id: p.id, profil: p.profil }, vue: p.vue,
    limiteur: { consommer: async () => true },
    journal: { noter: async (e) => { notes.push(e); } },
    sources: {
      soldes: lecture as never, offresEnCours: lecture as never, candidatsEnAttenteEntretien: lecture as never,
      moduleC: { entretiensARealiser: lecture as never, objectifsEnRetard: lecture as never, talentsFortPotentiel: lecture as never, campagnesIncompletes: lecture as never },
    },
  };
  return { c, lecture, notes };
}
export const demander = (qui: Qui, q: string): Promise<ReponseAssistant> => poserQuestion(contexteSansLecture(qui).c, q);
export const toutLeTexte = (r: ReponseAssistant) => [r.texte, ...r.lignes, r.lien?.libelle ?? ""].join("\n");

