// @vitest-environment node
/**
 * Carte « À faire maintenant » : matrice rôle × vue × cas (docs/produit/a-faire-maintenant.md sections 2, 3, 5, 6).
 * Le composant serveur est rendu pour de vrai ; seuls les accès à la base sont simulés : dépôt d'absences en mémoire (CSV fictif),
 * nombres du module Entretiens, du Recrutement et des imports fournis par le test. Règles : RG-GTA-118, 133, 134, 137, 139.
 */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContexteAbs, DepotAbsences } from "@/lib/absences/services";

type Vue = "rh" | "manager" | "collaborateur";
const H = vi.hoisted(() => ({
  etat: {
    ctxEtat: "actif" as "actif" | "inactif" | "anonyme" | "erreur",
    ctxAbs: null as null | (() => unknown),
    entretiens: { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 } as unknown,
    candidatures: 0 as number | null | "erreur",
    imports: { enAttente: 0, propres: 0, dernier: null as null | { id: string; statut: string; debute_le: string; compteurs: { rejetees: number } } } as unknown,
    cookieFerme: undefined as string | undefined,
    appels: [] as string[],
  },
}));
const { etat } = H;

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (etat.cookieFerme ? { value: etat.cookieFerme } : undefined) }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/lib/absences/adaptateurs", () => ({
  contexteAbsences: async () => (etat.ctxEtat === "actif" ? { etat: "actif", ctx: etat.ctxAbs!() } : { etat: etat.ctxEtat }),
}));
vi.mock("@/lib/recrutement/contexte", () => ({
  contexteRec: async () => {
    if (etat.ctxEtat !== "actif") return { etat: etat.ctxEtat };
    const c = etat.ctxAbs!() as ContexteAbs;
    return { etat: "actif", ctx: { moi: c.moi, vue: c.vue, dateRef: c.dateRef, estRh: c.moi.profil === "RH_ADMIN" && c.vue === "rh" } };
  },
}));
vi.mock("@/lib/entretiens/tableaux", () => ({
  resumeAccueilEntretiens: async () => { etat.appels.push("entretiens"); if (etat.entretiens instanceof Error) throw etat.entretiens; return etat.entretiens; },
}));
vi.mock("@/lib/recrutement/entretiens", () => ({
  nbNouvellesCandidatures: async () => { etat.appels.push("candidatures"); if (etat.candidatures === "erreur") throw new Error("x"); return etat.candidatures; },
}));
vi.mock("@/lib/donnees-import", () => ({
  donneesBannieres: async () => {
    etat.appels.push("imports");
    const i = etat.imports as { enAttente: number; propres: number; dernier: unknown } | Error;
    if (i instanceof Error) throw i;
    return { enAttente: i.enAttente, propres: i.propres, dernierImport: i.dernier };
  },
}));

import AFaireMaintenant from "@/components/accueil/AFaireMaintenant";
import { decider, envoyerDemande, type SaisieNavigateur } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const J = "2026-12-15";
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const saisie = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => ({
  type: "CP", debut: "2027-01-04", fin: "2027-01-05", debutApresMidi: false, finAMidi: false, commentaire: "", ...p,
});
let m: ReturnType<typeof fabriquerDepotAbs>;
const ctxDe = (id: number, vue?: Vue, date = J) => contexteAbs(m.depot as DepotAbsences, id, date, vue);
/** Connecte la personne : le « serveur » relit session et vue (jamais un paramètre du navigateur). */
const connecter = (id: number, vue?: Vue, date = J) => { etat.ctxAbs = () => ctxDe(id, vue, date); };

const carte = async (): Promise<string> => {
  const el = await AFaireMaintenant();
  if (el === null) return "";
  const { prelude } = await prerender(el as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
/** Les lignes de la carte : texte de chaque <li>, sans balises. */
const lignes = (h: string) => h.split("<li").slice(1).map((x) => "<li" + x.split("</li>")[0]).map((x) => x.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim());

beforeEach(() => {
  m = fabriquerDepotAbs();
  Object.assign(etat, {
    ctxEtat: "actif", entretiens: { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 }, candidatures: 0,
    imports: { enAttente: 0, propres: 0, dernier: null }, cookieFerme: undefined, appels: [],
  });
  connecter(1004);
});

describe("Carte « À faire maintenant » : collaborateur (1004) et vue collaborateur", () => {
  it("rien à faire : « Tout est à jour. », une seule carte, région nommée", async () => {
    const h = await carte();
    expect(h).toContain("Tout est à jour.");
    expect(h).toContain('aria-labelledby="titre-faire-maintenant"');
    expect(h).not.toContain("<li");
  });
  it("entretien à lire : « Ton entretien est prêt à lire. » vers /entretiens, tutoiement (jamais « Votre »)", async () => {
    etat.entretiens = { aLire: 1, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 };
    const h = await carte();
    expect(lignes(h)).toEqual(["Ton entretien est prêt à lire. Lire mon entretien"]);
    expect(h).toContain('href="/entretiens"');
    expect(h).not.toMatch(/Votre|Vos /);
    expect(h).not.toContain("Tout est à jour");
  });
  it("RG-GTA-133 : demande en attente, texte inchangé et lien vers la demande", async () => {
    const e = ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    const h = await carte();
    expect(lignes(h)).toEqual(["Ta demande du 04/01 au 05/01/2027 attend la réponse d'Adrien FRANCOIS (manager). Voir ma demande"]);
    expect(h).toContain(`href="/absences/demande/${e.id}"`);
  });
  it("RG-GTA-134 : refus reçu, texte inchangé, lien « Voir le motif », motif absent du texte", async () => {
    const e = ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    ok(await decider(ctxDe(1002), { id: e.id, action: "refuser", motif: "Autre motif", commentaire: "Projet urgent confidentiel" }));
    connecter(1004, undefined, "2026-12-18");
    const h = await carte();
    expect(lignes(h)).toEqual(["Adrien a répondu à ta demande du 04/01 au 05/01/2027 : elle est refusée. Voir le motif"]);
    expect(h).not.toMatch(/Autre motif|Projet urgent/);
  });
  it("Maladie en attente : formule neutre, aucun mot de santé dans la carte", async () => {
    connecter(1004, undefined, "2026-12-09");
    ok(await envoyerDemande(ctxDe(1004, undefined, "2026-12-09"), saisie({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08" }), "envoyer"));
    const h = await carte();
    expect(lignes(h)).toEqual(["Ta demande du 07/12 au 08/12/2026 attend la réponse du service RH. Voir ma demande"]);
    expect(h).not.toMatch(/maladie|arrêt|santé|\bCP\b|RTT/i);
  });
  it("décision de plus de 7 jours : absente de la carte (« Tout est à jour. »)", async () => {
    const e = ok(await envoyerDemande(ctxDe(1004), saisie({ debut: "2026-12-21", fin: "2026-12-23" }), "envoyer"));
    m.etat.maintenant = "2026-12-15T10:41:00.000Z";
    ok(await decider(ctxDe(1002), { id: e.id, action: "valider" }));
    connecter(1004, undefined, "2026-12-22");
    expect(lignes(await carte())).toEqual(["Bonne nouvelle : Adrien a validé ta demande du 21/12 au 23/12/2026. Voir ma demande"]);
    connecter(1004, undefined, "2026-12-23");
    expect(await carte()).toContain("Tout est à jour.");
  });
  it("plafond : entretien à lire, refus, objectifs en retard, demande en attente : 3 lignes dans l'ordre de la spécification, l'information est écartée", async () => {
    const refusee = ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    ok(await decider(ctxDe(1002), { id: refusee.id, action: "refuser", motif: "Autre motif", commentaire: "Projet urgent" }));
    ok(await envoyerDemande(ctxDe(1004), saisie({ debut: "2027-02-01", fin: "2027-02-02" }), "envoyer"));
    etat.entretiens = { aLire: 1, aTraiter: 0, enRetard: 0, objectifsEnRetard: 2 };
    const l = lignes(await carte());
    expect(l).toHaveLength(3);
    expect(l[0]).toMatch(/^Ton entretien est prêt à lire\./);
    expect(l[1]).toMatch(/elle est refusée\./);
    expect(l[2]).toMatch(/^Attention : Tu as 2 objectifs en retard\./);
    expect(l.join(" ")).not.toContain("attend la réponse");
  });
  it("objectifs en retard : singulier « 1 objectif », lien « Mettre à jour »", async () => {
    etat.entretiens = { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 1 };
    expect(lignes(await carte())).toEqual(["Attention : Tu as 1 objectif en retard. Mettre à jour"]);
  });
  it("entretiens à traiter d'un manager en vue collaborateur : ignorés (ses propres données seulement) ; aucune candidature lue", async () => {
    connecter(1002, "collaborateur");
    etat.entretiens = { aLire: 0, aTraiter: 3, enRetard: 1, objectifsEnRetard: 0 };
    etat.candidatures = 4;
    const h = await carte();
    expect(h).toContain("Tout est à jour.");
    expect(h).not.toMatch(/à traiter|candidature/);
    expect(etat.appels).not.toContain("candidatures");
    expect(etat.appels).not.toContain("imports");
  });
  it("RH en vue collaborateur : seulement les lignes collaborateur, aucune ligne d'import", async () => {
    connecter(1091, "collaborateur");
    etat.imports = { enAttente: 3, propres: 0, dernier: null };
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 0, objectifsEnRetard: 0 };
    const h = await carte();
    expect(lignes(h)).toEqual(["Ton entretien est prêt à lire. Lire mon entretien"]);
    expect(etat.appels).not.toContain("imports");
  });
  it("une source en panne n'efface pas l'autre", async () => {
    ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    etat.entretiens = new Error("panne");
    const h = await carte();
    expect(lignes(h)).toHaveLength(1);
    expect(h).toContain("attend la réponse");
  });
  it("entretiens en panne et aucune demande : « Ce bloc n'a pas pu être chargé », jamais « Tout est à jour. »", async () => {
    etat.entretiens = new Error("panne");
    const h = await carte();
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).not.toContain("Tout est à jour");
  });
  it("freelance (1062) et nouvel arrivant sans demande ni entretien : « Tout est à jour. », aucune ligne d'onboarding", async () => {
    connecter(1062);
    const h = await carte();
    expect(h).toContain("Tout est à jour.");
    expect(h).not.toMatch(/onboarding|arriv/i);
  });
  it("collaborateur sans manager : ses demandes disent « le service RH »", async () => {
    m = fabriquerDepotAbs({ 1004: { idManager: null } });
    ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    expect(lignes(await carte())).toEqual(["Ta demande du 04/01 au 05/01/2027 attend la réponse du service RH. Voir ma demande"]);
  });
  it("personne inactive (statut relu) : ni carte ni chiffre ; erreur de contexte : bloc non chargé", async () => {
    etat.ctxEtat = "inactif";
    expect(await carte()).toBe("");
    expect(etat.appels).toEqual([]);
    etat.ctxEtat = "erreur";
    const h = await carte();
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).not.toContain("Tout est à jour");
  });
  it("aucun potentiel, aucune 9-box, aucun nom de personne ni solde dans une carte de collaborateur", async () => {
    etat.entretiens = { aLire: 1, aTraiter: 0, enRetard: 0, objectifsEnRetard: 2 };
    const h = await carte();
    expect(h).not.toMatch(/potentiel|9-box|9 box|solde/i);
  });
});
