// D-324 (idée 26) : cloche de notifications, lignes relues côté serveur dans la carte « À faire maintenant »
import { describe, expect, it, vi } from "vitest";

const carte = vi.hoisted(() => ({ valeur: null as unknown }));
vi.mock("@/components/accueil/AFaireMaintenant", () => ({ chargerCarte: async () => carte.valeur, lignesDeLaCarte: async () => [] }));
vi.mock("@/lib/absences/adaptateurs", () => ({ contexteAbsences: async () => ({ etat: "actif", ctx: { moi: { id: 1 }, vue: "rh" } }) }));
vi.mock("@/lib/accueil-taches-masquees", () => ({ effacerMasques: async () => true, estIdTache: () => true, masquer: async () => true }));

import { actionNotifications } from "@/app/(app)/accueil/actions";

describe("D-324 cloche", () => {
  it("renvoie les lignes de la carte (actions et informations) avec lien", async () => {
    carte.valeur = { etat: "lignes", lignes: [
      { id: "a", ordre: 1, texte: "2 candidatures à trier", lien: { href: "/recrutement", libelle: "Ouvrir" }, attention: true },
      { id: "b", ordre: 6, information: true, texte: "Info", lien: { href: "/x", libelle: "Voir" } },
    ] };
    const r = await actionNotifications();
    expect(r).toEqual({ statut: "ok", lignes: [
      { id: "a", texte: "2 candidatures à trier", href: "/recrutement", libelle: "Ouvrir", attention: true, information: false },
      { id: "b", texte: "Info", href: "/x", libelle: "Voir", attention: false, information: true },
    ] });
  });
  it("tout est à jour : liste vide ; panne de lecture : erreur, jamais un faux « à jour »", async () => {
    carte.valeur = { etat: "a_jour" };
    expect(await actionNotifications()).toEqual({ statut: "ok", lignes: [] });
    carte.valeur = { etat: "panne" };
    expect((await actionNotifications()).statut).toBe("erreur");
    carte.valeur = null;
    expect((await actionNotifications()).statut).toBe("erreur");
  });
});
