/**
 * D-341 (Jules J2) : « Demander à la RH ». Règles pures (saisie, transitions, brouillon) et contrôles des services (droits par rôle et vue,
 * aucune lecture ni écriture hors périmètre), avec un faux client Supabase.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { brouillonDepuisQuestion, lireSaisieDemandeRh, transitionPermise, validerDemandeRh } from "@/lib/assistant/demandes-rh-regles";
import { ligneDemandesJules } from "@/lib/accueil-faire-maintenant";

const ok = { categorie: "absences", message: "Je ne comprends pas mon solde de RTT.", page: "/absences" };

describe("Saisie (D-341)", () => {
  it("saisie valide : aucune erreur", () => expect(validerDemandeRh(lireSaisieDemandeRh(ok))).toEqual({}));
  it("catégorie hors liste, message trop court, trop long ou formule : refusés", () => {
    expect(validerDemandeRh({ ...ok, categorie: "salaire" }).categorie).toBeTruthy();
    expect(validerDemandeRh({ ...ok, message: "court" }).message).toBeTruthy();
    expect(validerDemandeRh({ ...ok, message: "x".repeat(1001) }).message).toBeTruthy();
    expect(validerDemandeRh({ ...ok, message: "=HYPERLINK(\"x\") ma question" }).message).toBeTruthy();
  });
  it("page : chemin interne seulement, sinon ignorée ; types inattendus ignorés", () => {
    expect(lireSaisieDemandeRh({ ...ok, page: "https://exemple.org" }).page).toBeNull();
    expect(lireSaisieDemandeRh({ ...ok, page: "/absences?x=<script>" }).page).toBeNull();
    expect(lireSaisieDemandeRh({ categorie: 3, message: null })).toEqual({ categorie: "", message: "", page: null });
  });
  it("brouillon préparé par Jules depuis la dernière question, vide sinon", () => {
    expect(brouillonDepuisQuestion("Combien de RTT ?")).toBe("Bonjour, j'ai posé cette question à Jules : « Combien de RTT ? ». ");
    expect(brouillonDepuisQuestion(null)).toBe("");
  });
  it("transitions : envoyée → prise en charge → traitée ; pas de retour arrière", () => {
    expect(transitionPermise("envoyee", "prise_en_charge")).toBe(true);
    expect(transitionPermise("envoyee", "traitee")).toBe(true);
    expect(transitionPermise("prise_en_charge", "traitee")).toBe(true);
    expect(transitionPermise("traitee", "envoyee")).toBe(false);
    expect(transitionPermise("prise_en_charge", "envoyee")).toBe(false);
  });
  it("tâche de l'accueil RH : un nombre, jamais un nom ni un message", () => {
    expect(ligneDemandesJules(0, 2)).toBeNull();
    expect(ligneDemandesJules(2, 2)).toMatchObject({ id: "demandes-jules", texte: "2 demandes de collaborateurs envoyées depuis Jules à traiter.", lien: { href: "/assistant/demandes" } });
  });
});

// --- Services : faux client admin (aucune base) -----------------------------------------------------------------
const appels: { rpc: string[]; tables: string[] } = { rpc: [], tables: [] };
vi.mock("@/lib/supabase/admin", () => {
  const requete = (table: string) => {
    appels.tables.push(table);
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "neq", "or", "order", "limit", "in"]) q[m] = () => q;
    q.then = (r: (x: unknown) => unknown) => r({ data: [], error: null, count: 3 });
    return q;
  };
  return { adminServeur: () => ({ from: requete, rpc: async (nom: string) => { appels.rpc.push(nom); return { data: { ok: true }, error: null }; } }) };
});

type Ctx = import("@/lib/recrutement/contexte").CtxRec;
const ctx = (profil: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR", vue: "rh" | "manager" | "collaborateur"): Ctx =>
  ({ moi: { id: 1004, profil, prenom: "Sébastien", nom: "MEYER" }, vue, dateRef: "2026-12-06", libelle: "Sébastien MEYER", estRh: profil === "RH_ADMIN" && vue === "rh" });

describe("Droits des services (D-341)", () => {
  let svc: typeof import("@/lib/assistant/demandes-rh");
  beforeEach(async () => { appels.rpc = []; appels.tables = []; svc = await import("@/lib/assistant/demandes-rh"); });

  it("collaborateur, manager, RH en vue Collaborateur : peuvent envoyer ; l'auteur vient du contexte serveur", async () => {
    for (const c of [ctx("COLLABORATEUR", "collaborateur"), ctx("MANAGER", "manager"), ctx("RH_ADMIN", "collaborateur")]) {
      expect(await svc.envoyerDemandeRh(c, { ...ok, auteur_id: 9999 })).toEqual({ statut: "ok" });
    }
    expect(appels.rpc).toEqual(["jules_demander_rh", "jules_demander_rh", "jules_demander_rh"]);
  });
  it("RH en vue RH : envoi refusé, sans écriture", async () => {
    expect((await svc.envoyerDemandeRh(ctx("RH_ADMIN", "rh"), ok)).statut).toBe("refuse");
    expect(appels.rpc.filter((x) => x === "jules_demander_rh")).toEqual([]);
  });
  it("saisie invalide : erreurs par champ, sans écriture", async () => {
    const r = await svc.envoyerDemandeRh(ctx("COLLABORATEUR", "collaborateur"), { ...ok, categorie: "salaire" });
    expect(r).toMatchObject({ statut: "echec", champs: { categorie: expect.any(String) } });
    expect(appels.rpc).toEqual([]);
  });
  it("liste, compteur et traitement : RH en vue RH seulement", async () => {
    for (const c of [ctx("COLLABORATEUR", "collaborateur"), ctx("MANAGER", "manager"), ctx("RH_ADMIN", "manager"), ctx("RH_ADMIN", "collaborateur")]) {
      expect((await svc.listeDemandesRh(c)).statut).toBe("refuse");
      expect(await svc.nbDemandesRhATraiter(c)).toBe(0);
      expect((await svc.traiterDemandeRh(c, "11111111-1111-4111-8111-111111111111", "traitee")).statut).toBe("refuse");
    }
    expect(appels.tables.filter((t) => t === "jules_demandes_rh")).toEqual([]);
    expect(appels.rpc.filter((x) => x === "jules_traiter_demande_rh")).toEqual([]);
    expect((await svc.listeDemandesRh(ctx("RH_ADMIN", "rh"))).statut).toBe("ok");
    expect(await svc.nbDemandesRhATraiter(ctx("RH_ADMIN", "rh"))).toBe(3);
  });
  it("traitement : identifiant opaque et statut de la liste fermée exigés", async () => {
    const rh = ctx("RH_ADMIN", "rh");
    expect((await svc.traiterDemandeRh(rh, "12", "traitee")).statut).toBe("refuse");
    expect((await svc.traiterDemandeRh(rh, "11111111-1111-4111-8111-111111111111", "envoyee")).statut).toBe("refuse");
    expect(await svc.traiterDemandeRh(rh, "11111111-1111-4111-8111-111111111111", "prise_en_charge")).toEqual({ statut: "ok" });
  });
});
