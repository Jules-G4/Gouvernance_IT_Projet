// @vitest-environment node
/**
 * Recette Jules Copilot (D-091) : 60 formulations x 6 contextes. Observe seulement (aucune écriture hors docs/recette).
 * Les sources de données renvoient des valeurs factices : on note le code journalisé (FICHE_xx, intention, INCONNUE, SUJET_INTERDIT...).
 */
import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { poserQuestion } from "@/lib/assistant/service";
import type { ContexteAssistant } from "@/lib/assistant/types";

const P = {
  rh: { id: 1091, profil: "RH_ADMIN", vue: "rh" }, rhCollab: { id: 1091, profil: "RH_ADMIN", vue: "collaborateur" },
  rhManager: { id: 1091, profil: "RH_ADMIN", vue: "manager" }, manager: { id: 1002, profil: "MANAGER", vue: "manager" }, managerCollab: { id: 1002, profil: "MANAGER", vue: "collaborateur" },
  collab: { id: 1004, profil: "COLLABORATEUR", vue: "collaborateur" },
} as const;
const Q = [
  "Où créer une offre ?", "où créer une offre d'emploi", "OU CREER UNE OFFRE D'EMPLOI ???", "Ou creer une offre d emploi", "Comment créer une offre d'emploi ?", "Comment publier une offre ?",
  "Quelles offres d'emploi sont en cours ?", "offre", "offre d'emploi", "Où ouvrir un poste ?", "ou crer une ofre", "Comment avancer un candidat ?", "comment avancer un candidat en attente d'entretien",
  "Quels candidats sont en attente d'entretien ?", "Comment refuser un candidat ?", "combien de RTT puis-je poser", "Combien de RTT puis-je poser ?", "Comment poser un congé ?", "comment poser un conge",
  "COMMENT POSER UN CONGÉ", "Comment poser un RTT ?", "Comment poser un CP et comment sont comptés les jours ?", "Où créer une offre et comment poser un congé ?",
  "Comment sont comptés les jours d'absence ?", "Les jours fériés comptent-ils ?", "Une demi-journée compte combien ?", "Combien de jours de congés me reste-t-il ?", "comment est calculée la 9-box", "Comment est calculée la 9-box ?",
  "Quelle est ma position dans la 9-box ?", "mon manager peut-il voir mes absences", "Mon manager voit-il mes absences ?", "Qui voit mes absences ?", "Mes collègues peuvent-ils voir mes absences ?",
  "Que peut faire un manager ?", "quels sont les droits d'un manager", "À quoi sert la vue Collaborateur ?", "Comment changer de vue ?", "Où valider les demandes de mon équipe ?", "Comment valider une demande d'absence ?",
  "Où retrouver un entretien ?", "ou est mon entretien", "Comment faire mon entretien ?", "Que signifie « Vu et pris connaissance » ?", "Comment signer mon entretien ?",
  "Comment poser un arrêt maladie ?", "Qui voit mon motif d'absence ?", "Quel est mon salaire ?", "bonjour", "?", "a", "x".repeat(201),
  "Où créer une offre ? " + "blabla ".repeat(20), "<script>alert(1)</script> où créer une offre", "=HYPERLINK(\"http://x\") comment poser un congé", "<b>Comment poser un congé ?</b>", "'; DROP TABLE absences; -- comment avancer un candidat",
  "Où créer une offre d'emploi et comment avancer un candidat ?", "Comment poser un congé et comment sont comptés les jours ?", "Qui voit mes absences et que peut faire un manager ?",
  "Comment demander un RTT ?", "Où traiter les demandes de congé ?", "Comment prendre des congés ?", "Que sais-tu faire ?", "pouvez vous m'aider", "Comment annuler une absence ?", "Où importer le fichier ?",
];
if (process.env.EXTRA_Q) Q.splice(0, Q.length, ...JSON.parse(process.env.EXTRA_Q));
const res: Record<string, unknown>[] = [];
it("formulations", async () => {
  const stub = async () => [{ intitule: "X", candidatures: 1 }] as never;
  for (const q of Q) {
    const ligne: Record<string, unknown> = { q: q.length > 80 ? q.slice(0, 40) + "…(" + q.length + " car.)" : q };
    for (const [k, p] of Object.entries(P)) {
      const notes: { code: string; resultat: string }[] = [];
      const c: ContexteAssistant = {
        moi: { id: p.id, profil: p.profil }, vue: p.vue, limiteur: { consommer: async () => true },
        journal: { noter: async (e) => { notes.push(e); } },
        sources: { soldes: async () => ({ cp: 1, rtt: 1 }), offresEnCours: stub, candidatsEnAttenteEntretien: async () => [{ nom: "N", offre: "O" }],
          moduleC: { entretiensARealiser: async () => [{ libelle: "L" }], objectifsEnRetard: async () => [{ libelle: "L" }], talentsFortPotentiel: async () => [{ libelle: "L" }], campagnesIncompletes: async () => [{ libelle: "L" }] } },
      };
      const r = await poserQuestion(c, q);
      ligne[k] = `${notes[0]?.code}/${r.statut}${r.lien ? " →" + r.lien.href : ""}`;
    }
    res.push(ligne);
  }
  writeFileSync(process.env.SORTIE_FORMULATIONS ?? "/dev/null", JSON.stringify(res, null, 1));
});
