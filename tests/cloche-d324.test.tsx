// D-324 (idée 26) : cloche de notifications, lignes relues côté serveur dans la carte « À faire maintenant »
import { describe, expect, it, vi } from "vitest";

const ecrit = vi.hoisted(() => ({ liste: [] as unknown[][] }));
const carte = vi.hoisted(() => ({ valeur: null as unknown }));
vi.mock("@/components/accueil/AFaireMaintenant", () => ({ chargerCarte: async () => carte.valeur, lignesDeLaCarte: async () => [{ id: "a", nombre: 2 }] }));
vi.mock("@/lib/absences/adaptateurs", () => ({ contexteAbsences: async () => ({ etat: "actif", ctx: { moi: { id: 1 }, vue: "rh" } }) }));
vi.mock("@/lib/accueil-taches-masquees", () => ({ effacerMasques: async () => true, estIdTache: () => true, masquer: async (...a: unknown[]) => { ecrit.liste.push(a); return true; } }));

import { actionMasquerNotifications, actionNotifications } from "@/app/(app)/accueil/actions";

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
  // D-425 : « Tout marquer comme fait » masque les lignes affichées (nombre relu côté serveur), sans rien supprimer
  it("D-425 : tout masquer écrit un masque par ligne affichée avec le nombre du serveur", async () => {
    carte.valeur = { etat: "lignes", lignes: [{ id: "a", ordre: 1, texte: "t", lien: { href: "/x", libelle: "Ouvrir" } }, { id: "b", ordre: 2, texte: "u", lien: { href: "/y", libelle: "Ouvrir" } }] };
    ecrit.liste = [];
    expect(await actionMasquerNotifications()).toEqual({ statut: "ok" });
    expect(ecrit.liste).toEqual([[1, "rh", "a", 2], [1, "rh", "b", null]]);
    carte.valeur = { etat: "a_jour" };
    expect((await actionMasquerNotifications()).statut).toBe("erreur");
  });
});
