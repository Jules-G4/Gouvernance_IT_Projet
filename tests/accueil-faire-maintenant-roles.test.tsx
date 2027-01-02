// @vitest-environment node
/**
 * Carte « À faire maintenant » : matrice rôle × vue × cas (docs/produit/a-faire-maintenant.md sections 2, 3, 5, 6).
 * Le composant serveur est rendu pour de vrai ; seuls les accès à la base sont simulés : dépôt d'absences en mémoire (CSV fictif),
 * nombres du module Entretiens, du Recrutement et des imports fournis par le test. Règles : RG-GTA-118, 133, 134, 137, 139.
 */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    aVenir: 0 as number | null | "erreur",
    onboardings: [] as { arrivee: string; faites: number; total: number; statut: string }[] | "erreur",
    etape: null as null | { statut: string; statutLibelle: string },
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
// D-291 : questionnaire d'intégration de la personne connectée (aucun par défaut)
const questionnaire = { statut: "aucun" as string };
vi.mock("@/lib/recrutement/suivi-integration", () => ({ monQuestionnaire: async () => questionnaire }));
vi.mock("@/lib/recrutement/parrain", () => ({ mesFilleuls: async () => [] })); // D-303
vi.mock("@/lib/recrutement/favoris", () => ({ nbFavorisRecents: async () => 0 })); // D-382
vi.mock("@/lib/recrutement/liens-creneaux", () => ({ liensExpiresRh: async () => 0 })); // D-303
vi.mock("@/lib/recrutement/grilles-en-retard", () => ({ nbGrillesEnRetard: async () => 0 })); // D-308
vi.mock("@/lib/recrutement/arrivees-manager", () => ({ mesArriveesAPreparer: async () => [] })); // D-315
vi.mock("@/lib/recrutement/cooptation", () => ({ nbCooptations: async () => 0 })); // D-322
vi.mock("@/lib/recrutement/statistiques", () => ({ statistiques: async () => ({ statut: "refus" }) })); // D-317
vi.mock("@/lib/recrutement/offres", () => ({ listeOffres: async () => ({ statut: "ok", rh: true, offres: [] }) }));
vi.mock("@/lib/recrutement/demandes", () => ({ nbDemandesEnAttente: async () => 0, decisionsRecentesDemandes: async () => [] }));
vi.mock("@/lib/entretiens/tableaux", () => ({
  resumeAccueilEntretiens: async () => { etat.appels.push("entretiens"); if (etat.entretiens instanceof Error) throw etat.entretiens; return etat.entretiens; },
}));
vi.mock("@/lib/recrutement/entretiens", () => ({
  nbNouvellesCandidatures: async () => { etat.appels.push("candidatures"); if (etat.candidatures === "erreur") throw new Error("x"); return etat.candidatures; },
  rappelEntretiens: async () => {
    etat.appels.push("rappel-recrutement");
    if (etat.aVenir === "erreur") throw new Error("x");
    return etat.aVenir === null ? null : Array.from({ length: etat.aVenir }, (_, i) => ({ id: String(i), date: `2026-12-${String(16 + i).padStart(2, "0")}`, heure: "10:00" }));
  },
}));
vi.mock("@/lib/recrutement/onboarding", () => ({
  listeOnboardings: async () => { etat.appels.push("onboardings"); if (etat.onboardings === "erreur") throw new Error("x"); return { statut: "ok", lignes: etat.onboardings }; },
}));
vi.mock("@/lib/entretiens/entretien", () => ({
  listeEntretiens: async () => ({ statut: "ok", lignes: etat.etape ? [etat.etape] : [] }),
}));
vi.mock("@/lib/donnees-import", () => ({
  donneesBannieres: async () => {
    etat.appels.push("imports");
    const i = etat.imports as { enAttente: number; propres: number; dernier: unknown } | Error;
    if (i instanceof Error) throw i;
    return { enAttente: i.enAttente, propres: i.propres, dernierImport: i.dernier };
  },
}));

import { chargerCarte } from "@/components/accueil/AFaireMaintenant";
import { lienAvecHalo, themeDe } from "@/lib/accueil-faire-maintenant";
import { decider, envoyerDemande, type SaisieNavigateur } from "@/lib/absences/services";
import { sourceDemandesManager, sourceDemandesRh, sourcePanne, type SourceFaire } from "@/lib/accueil-faire-maintenant";
import { tableauDeBord } from "@/lib/tableau-de-bord/services";
import { contexteAbs, fabriquerDepotAbs, avecArret, envoyerSoldeRetabli } from "./aides-absences";

const J = "2026-12-15";
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const saisie = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => avecArret({
  type: "CP", debut: "2027-01-04", fin: "2027-01-05", debutApresMidi: false, finAMidi: false, commentaire: "", ...p,
});
let m: ReturnType<typeof fabriquerDepotAbs>;
const ctxDe = (id: number, vue?: Vue, date = J) => contexteAbs(m.depot as DepotAbsences, id, date, vue);
/** Connecte la personne : le « serveur » relit session et vue (jamais un paramètre du navigateur). */
const connecter = (id: number, vue?: Vue, date = J) => { etat.ctxAbs = () => ctxDe(id, vue, date); };

/** Le bloc « À faire » n'est plus affiché à l'accueil : on rend en texte les lignes que lisent la cloche et Jules (mêmes données, mêmes droits). */
const carte = async (demandes?: SourceFaire): Promise<string> => {
  const c = await chargerCarte(demandes);
  if (c === null) return "";
  if (c.etat === "a_jour") return "Tout est à jour.";
  if (c.etat === "panne") return "Ce bloc n&#x27;a pas pu être chargé";
  const e = (t: string) => t.replaceAll("'", "&#x27;");
  return [...new Set(c.lignes.map((l) => themeDe(l.lien.href)))].map((t) => ({ t, ls: c.lignes.filter((l) => themeDe(l.lien.href) === t) }))
    .map((g) => `<h3>${g.t} (${g.ls.length})</h3><ul>${g.ls.map((l) => `<li>${l.attention ? "Attention : " : ""}${e(l.texte)} <a href="${lienAvecHalo(l.lien.href)}">${l.lien.libelle}</a></li>`).join("")}</ul>`).join("");
};
/** Les lignes de la carte : texte de chaque <li>, sans balises. */
const lignes = (h: string) => h.replace(/<button[^>]*>[^<]*<\/button>/g, "").split("<li").slice(1).map((x) => "<li" + x.split("</li>")[0]).map((x) => x.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim());

beforeEach(() => {
  // RG-GTA-183 : la carte calcule la relance avec la date du jour ; on fige « aujourd'hui » au jour du scénario (J) pour que les tests ne dépendent plus de la date réelle.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${J}T12:00:00.000Z`));
  m = fabriquerDepotAbs();
  Object.assign(etat, {
    ctxEtat: "actif", entretiens: { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 }, candidatures: 0,
    imports: { enAttente: 0, propres: 0, dernier: null }, cookieFerme: undefined, appels: [], aVenir: 0, onboardings: [], etape: null,
  });
  connecter(1004);
});
afterEach(() => { vi.useRealTimers(); });

describe("Carte « À faire maintenant » : collaborateur (1004) et vue collaborateur", () => {
  it("rien à faire : « Tout est à jour. », une seule carte, région nommée", async () => {
    const h = await carte();
    expect(h).toContain("Tout est à jour.");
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
    expect(lignes(h)).toEqual(["Ta demande d'absence du 04/01 au 05/01/2027 a été refusée (par Adrien). Voir le motif"]);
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
    expect(lignes(await carte())).toEqual(["Félicitations ! Ta demande d'absence du 21/12 au 23/12/2026 a été acceptée (par Adrien). Voir ma demande"]);
    connecter(1004, undefined, "2026-12-23");
    expect(await carte()).toContain("Tout est à jour.");
  });
  it("D-146 : regroupement par onglet : Entretiens (entretien à lire, objectifs), puis Absences (refus, puis la demande en attente)", async () => {
    const refusee = ok(await envoyerDemande(ctxDe(1004), saisie(), "envoyer"));
    ok(await decider(ctxDe(1002), { id: refusee.id, action: "refuser", motif: "Autre motif", commentaire: "Projet urgent" }));
    ok(await envoyerDemande(ctxDe(1004), saisie({ debut: "2027-02-01", fin: "2027-02-02" }), "envoyer"));
    etat.entretiens = { aLire: 1, aTraiter: 0, enRetard: 0, objectifsEnRetard: 2 };
    const l = lignes(await carte());
    expect(l).toHaveLength(4);
    expect(l[0]).toMatch(/^Ton entretien est prêt à lire\./);
    expect(l[1]).toMatch(/^Attention : Tu as 2 objectifs en retard\./);
    expect(l[2]).toMatch(/a été refusée/);
    expect(l[3]).toMatch(/attend la réponse/); // information : après les actions de son onglet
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
  it("D-141 : l'étape de son entretien (ex-« Où tu en es ») est une ligne d'information ; entretien illisible : rien, jamais une panne", async () => {
    etat.etape = { statut: "en_cours", statutLibelle: "En cours" };
    const h = await carte();
    // RG-ENT-102 : l'étape se lit sur le parcours affiché (5 étapes hors annuel), plus sur les 4 statuts
    expect(lignes(h)).toEqual(["Ton entretien : étape 1 sur 5 (Programmation) Voir les entretiens"]);
    expect(h).toContain("Entretiens (1)"); // D-146 : regroupement par onglet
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

// ---------------------------------------------------------------------------
// Manager (palier 3)
// ---------------------------------------------------------------------------
/** Les chiffres que le tableau de bord manager calcule déjà : la carte les reçoit, elle ne relit rien. */
const demandesDuTableau = async (id: number, vue: Vue = "manager"): Promise<SourceFaire> => sourceDemandesManager((await tableauDeBord(ctxDe(id, vue))) as never);
const envoyer = async (id: number, debut: string, fin: string, date = J, type = "CP", vue?: Vue) => {
  m.etat.maintenant = `${date}T10:00:00.000Z`; // l'horloge du dépôt donne la date d'envoi
  return ok(await envoyerSoldeRetabli(m.etat, id, () => envoyerDemande(ctxDe(id, vue, date), saisie({ debut, fin, type: type as never }), "envoyer")));
};

describe("Carte « À faire maintenant » : manager (1002) en vue manager", () => {
  beforeEach(() => connecter(1002, "manager"));
  it("RG-GTA-118 : 2 demandes dont la plus ancienne : texte inchangé, lien « Voir les demandes », aucun nom", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23", "2026-12-14");
    await envoyer(1009, "2027-01-04", "2027-01-05");
    const h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toEqual(["2 demandes d'absence attendent ta décision. Voir les demandes"]);
    expect(h).toContain('href="/absences/a-valider?jules=valider-1"'); // le bouton arrive avec le halo « Y aller » (liste fermée)
    expect(h).not.toMatch(/FONTAINE|ROUSSEL|solde/i);
  });
  it("RG-GTA-183 : une demande en attente depuis 7 jours ou plus ajoute « Relance : … » (jamais de nom) ; à 6 jours, pas de relance", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23", "2026-12-08"); // 7 jours avant J
    let h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toEqual(["1 demande d'absence attend ta décision. Relance : une demande attend depuis plus d'une semaine. Voir les demandes"]);
    expect(h).not.toMatch(/FONTAINE|ROUSSEL|solde/i);
    m = fabriquerDepotAbs();
    await envoyer(1004, "2026-12-21", "2026-12-23", "2026-12-09"); // 6 jours avant J
    h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toEqual(["1 demande d'absence attend ta décision. Voir les demandes"]);
  });
  it("sa propre demande n'est jamais comptée ; une Maladie non plus (elle va au service RH)", async () => {
    await envoyer(1002, "2027-01-04", "2027-01-05", J, "CP", "collaborateur");
    await envoyer(1004, "2026-12-07", "2026-12-08", "2026-12-09", "Maladie");
    const h = await carte(await demandesDuTableau(1002));
    expect(h).toContain("Tout est à jour.");
    expect(h).not.toMatch(/demande/i);
  });
  it("entretiens à traiter dont en retard : lien vers l'onglet « à réaliser », accent attention ; sans retard : pas d'accent", async () => {
    etat.entretiens = { aLire: 0, aTraiter: 3, enRetard: 1, objectifsEnRetard: 0 };
    let h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toEqual(["Attention : Tu as 3 entretiens à traiter (annuels, mi-année et parcours de ton équipe), dont 1 en retard. Voir les entretiens"]);
    expect(h).toContain('href="/entretiens?onglet=a_realiser"');
    etat.entretiens = { aLire: 0, aTraiter: 1, enRetard: 0, objectifsEnRetard: 0 };
    h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toEqual(["Tu as 1 entretien à traiter (annuels, mi-année et parcours de ton équipe). Voir les entretiens"]);
  });
  it("D-380 : le manager n'a plus de rappel « candidatures à trier » (trier n'est pas son rôle, il les voit dans Mes offres) ; aucune lecture", async () => {
    etat.candidatures = 2;
    expect(await carte(await demandesDuTableau(1002))).toContain("Tout est à jour.");
    expect(etat.appels).not.toContain("candidatures");
  });
  it("D-141, RG-GTA-151, D-248 : ordre figé : demandes, entretiens à conduire, candidatures, entretiens de recrutement ; plus d'onboarding pour le manager ni ses propres entretien et objectifs", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23");
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 0, objectifsEnRetard: 1 };
    etat.candidatures = 5;
    etat.aVenir = 2;
    etat.onboardings = [{ arrivee: "2026-12-10", faites: 2, total: 6, statut: "collaborateur_cree" }];
    const l = lignes(await carte(await demandesDuTableau(1002)));
    // D-429 (RG-GTA-187) : les entretiens de recrutement à venir sont dans le bandeau « Entretien prévu », plus dans « À faire »
    expect(l).toHaveLength(2);
    expect(l[0]).toMatch(/^1 demande d'absence attend ta décision/);
    expect(l[1]).toMatch(/^Tu as 2 entretiens à traiter/);
    expect(l.join(" ")).not.toMatch(/Ton entretien|objectif|onboarding|de recrutement dans les 7/);
  });
  it("D-141 : son entretien à lire et ses objectifs en retard ne sont plus dans sa vue manager (ils restent dans sa vue collaborateur)", async () => {
    etat.entretiens = { aLire: 1, aTraiter: 0, enRetard: 0, objectifsEnRetard: 1 };
    expect(await carte(await demandesDuTableau(1002))).toContain("Tout est à jour.");
  });
  it("équipe sans personne active : la carte montre quand même entretiens ou candidatures, sinon « Tout est à jour. »", async () => {
    const vide = sourceDemandesManager({ vide: true });
    etat.entretiens = { aLire: 0, aTraiter: 1, enRetard: 0, objectifsEnRetard: 0 };
    expect(lignes(await carte(vide))).toHaveLength(1);
    etat.entretiens = { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 };
    expect(await carte(vide)).toContain("Tout est à jour.");
  });
  it("bloc des demandes du tableau en erreur : les autres lignes restent ; rien d'autre : « Ce bloc n'a pas pu être chargé », jamais « Tout est à jour. »", async () => {
    const panne = sourceDemandesManager({ vide: false, alertes: null });
    expect(panne).toEqual(sourcePanne);
    etat.entretiens = { aLire: 0, aTraiter: 2, enRetard: 0, objectifsEnRetard: 0 };
    expect(lignes(await carte(panne))).toHaveLength(1);
    etat.entretiens = { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 };
    const h = await carte(panne);
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).not.toContain("Tout est à jour");
  });
  it("D-141 : source des demandes absente : le serveur la recalcule lui-même (vérification d'une case « C'est fait »)", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23");
    expect(lignes(await carte())[0]).toMatch(/^1 demande d'absence attend ta décision/);
  });
  it("une panne du module Entretiens ou Recrutement n'efface pas les demandes", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23");
    etat.entretiens = new Error("x");
    etat.candidatures = "erreur";
    expect(lignes(await carte(await demandesDuTableau(1002)))).toHaveLength(1);
  });
  it("manager inactif : ni carte ni chiffre ; aucune lecture n'est faite", async () => {
    etat.ctxEtat = "inactif";
    expect(await carte(sourceDemandesManager({ vide: true }))).toBe("");
    expect(etat.appels).toEqual([]);
  });
  it("aucun nom de personne ni potentiel ni 9-box dans la réponse manager", async () => {
    await envoyer(1004, "2026-12-21", "2026-12-23");
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 1, objectifsEnRetard: 1 };
    etat.candidatures = 3;
    expect(await carte(await demandesDuTableau(1002))).not.toMatch(/potentiel|9-box|FONTAINE|ROUSSEL|Camille|Christophe|Julie/i);
  });
  it("une personne en vue collaborateur n'a jamais les lignes manager ; en vue manager elle n'a pas les lignes collaborateur (rappels)", async () => {
    await envoyer(1002, "2027-01-11", "2027-01-12", J, "CP", "collaborateur");
    const h = await carte(await demandesDuTableau(1002));
    expect(h).not.toContain("attend la réponse");
  });
  it("RH (1091) en vue manager : les lignes manager de son périmètre, jamais d'import", async () => {
    connecter(1091, "manager");
    etat.entretiens = { aLire: 0, aTraiter: 1, enRetard: 0, objectifsEnRetard: 0 };
    etat.imports = { enAttente: 4, propres: 0, dernier: null };
    const h = await carte(sourceDemandesManager({ vide: true }));
    expect(lignes(h)).toEqual(["Tu as 1 entretien à traiter (annuels, mi-année et parcours de ton équipe). Voir les entretiens"]);
    expect(etat.appels).not.toContain("imports");
  });
});

// ---------------------------------------------------------------------------
// RH (palier 4)
// ---------------------------------------------------------------------------
const rejets = (n: number, id = "imp-1") => ({ id, statut: "termine", debute_le: "2026-12-14T09:00:00Z", compteurs: { rejetees: n } });
const resumeRh = (aValider: number | null) => sourceDemandesRh({ aValider });

describe("Carte « À faire maintenant » : RH (1091) en vue RH", () => {
  beforeEach(() => connecter(1091, "rh"));
  it("rien à faire : « Tout est à jour. »", async () => {
    const h = await carte(resumeRh(0));
    expect(h).toContain("Tout est à jour.");
    expect(h).not.toContain("<li");
  });
  it("lignes d'import d'autres personnes : « N lignes d'import attendent ta correction. », lien « Traiter les lignes » vers l'onglet à traiter", async () => {
    etat.imports = { enAttente: 4, propres: 0, dernier: null };
    const h = await carte(resumeRh(0));
    expect(lignes(h)).toEqual(["4 lignes d'import attendent ta correction. Traiter les lignes"]);
    expect(h).toContain('href="/imports?onglet=a-traiter"');
  });
  it("toutes les lignes en attente sont les siennes : « 2 lignes d'import concernent ta propre fiche. », lien « Consulter »", async () => {
    etat.imports = { enAttente: 2, propres: 2, dernier: null };
    expect(lignes(await carte(resumeRh(0)))).toEqual(["2 lignes d'import concernent ta propre fiche. Consulter"]);
  });
  it("import avant demandes : l'import passe en premier, puis les demandes comptées sans nom ni type", async () => {
    etat.imports = { enAttente: 1, propres: 0, dernier: null };
    const l = lignes(await carte(resumeRh(2)));
    expect(l).toEqual(["1 ligne d'import attend ta correction. Traiter les lignes", "2 demandes d'absence attendent ta décision. Voir les demandes"]);
  });
  it("demandes à valider (RH désigné, délégataire ou repli) : un nombre, jamais un nom ni un type ; la Maladie est comptée sans être nommée", async () => {
    const h = await carte(resumeRh(1));
    expect(lignes(h)).toEqual(["1 demande d'absence attend ta décision. Voir les demandes"]);
    expect(h).not.toMatch(/maladie|arrêt|FONTAINE|solde/i);
  });
  it("RH non désigné (aucune validation à sa charge, aValider = null) : pas de ligne de demandes", async () => {
    expect(await carte(resumeRh(null))).toContain("Tout est à jour.");
  });
  it("D-141 : le dernier import avec rejets ne crée plus de tâche (une ligne rejetée ne se corrige pas dans l'application)", async () => {
    etat.imports = { enAttente: 0, propres: 0, dernier: rejets(3) };
    expect(await carte(resumeRh(0))).toContain("Tout est à jour.");
  });
  it("D-141 : le RH n'a plus d'entretien annuel à traiter ; candidatures « Nouveau » (toutes les offres)", async () => {
    etat.entretiens = { aLire: 0, aTraiter: 3, enRetard: 1, objectifsEnRetard: 0 };
    etat.candidatures = 2;
    const h = await carte(resumeRh(0));
    expect(lignes(h)).toEqual(["2 candidatures attendent dans « Nouveau ». Voir le tableau"]);
    expect(h).toContain('href="/recrutement"');
    expect(etat.appels).not.toContain("entretiens");
  });
  it("D-141, RG-GTA-151 : tâches du RH dans l'ordre profil à corriger, absences, candidatures, onboardings ; la 6e est comptée", async () => {
    etat.imports = { enAttente: 4, propres: 1, dernier: rejets(3) };
    etat.candidatures = 6;
    etat.aVenir = 1;
    etat.onboardings = [
      { arrivee: "2026-12-01", faites: 6, total: 6, statut: "en_cours" }, // collaborateur pas créé : à clôturer
      { arrivee: "2026-12-14", faites: 3, total: 6, statut: "collaborateur_cree" }, // checklist incomplète : à clôturer
      { arrivee: "2026-12-20", faites: 0, total: 6, statut: "arrivee_a_venir" }, // arrivée à venir : pas encore
      { arrivee: "2026-12-02", faites: 6, total: 6, statut: "collaborateur_cree" }, // terminé
    ];
    const l = lignes(await carte(resumeRh(5)));
    expect(l).toHaveLength(4);
    expect(l[0]).toMatch(/^3 lignes d'import attendent ta correction/);
    expect(l[1]).toMatch(/^5 demandes d'absence/);
    expect(l[2]).toMatch(/^6 candidatures/);
    expect(l[3]).toBe("2 onboardings sont à clôturer. Voir les onboardings");
    expect(l.join(" ")).not.toMatch(/rejeté/);
  });
  it("onboardings illisibles : panne de cette source seulement, les autres lignes restent", async () => {
    etat.onboardings = "erreur";
    etat.candidatures = 1;
    expect(lignes(await carte(resumeRh(1)))).toHaveLength(2);
  });
  it("une lecture des demandes qui échoue ne produit jamais un faux « Tout est à jour. » (ANO-P2-01)", async () => {
    const h = await carte(sourceDemandesRh(null));
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).not.toContain("Tout est à jour");
  });
  it("import en panne : les autres lignes s'affichent ; import, entretiens et candidatures en panne et rien d'autre : bloc non chargé", async () => {
    etat.imports = new Error("x");
    etat.candidatures = 1;
    expect(lignes(await carte(resumeRh(0)))).toEqual(["1 candidature attend dans « Nouveau ». Voir le tableau"]);
    etat.candidatures = 0;
    const h = await carte(resumeRh(0));
    expect(h).toContain("Ce bloc n&#x27;a pas pu être chargé");
    expect(h).not.toContain("Tout est à jour");
  });
  it("D-429 (RG-GTA-187) : des entretiens de recrutement à venir ne font plus une ligne de « À faire » (bandeau « Entretien prévu ») ; la carte ne les lit même plus", async () => {
    etat.aVenir = 2;
    const h = await carte(resumeRh(0));
    expect(h).toContain("Tout est à jour.");
    expect(etat.appels).not.toContain("rappel-recrutement");
  });
  it("RH inactif : ni carte ni chiffre, aucune lecture", async () => {
    etat.ctxEtat = "inactif";
    expect(await carte(resumeRh(3))).toBe("");
    expect(etat.appels).toEqual([]);
  });
  it("RH sans équipe : aucune ligne « manager » (le tableau de bord n'existe pas, la carte RH est normale)", async () => {
    etat.entretiens = { aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0 };
    expect(await carte(resumeRh(0))).toContain("Tout est à jour.");
  });
  it("un manager (1002) en vue RH impossible : un MANAGER n'a jamais la carte RH ni ses lignes d'import (le serveur relit rôle et vue)", async () => {
    connecter(1002, "rh");
    etat.imports = { enAttente: 9, propres: 0, dernier: null };
    expect(await carte(resumeRh(0))).toBe("");
    expect(etat.appels).not.toContain("imports");
  });
  it("un collaborateur (1004) ne reçoit jamais les lignes manager ni RH, même si la page lui passe des demandes", async () => {
    connecter(1004);
    etat.imports = { enAttente: 9, propres: 0, dernier: null };
    etat.candidatures = 7;
    const h = await carte(resumeRh(8));
    expect(h).not.toMatch(/import|candidature|décision/);
    expect(etat.appels).not.toContain("imports");
    expect(etat.appels).not.toContain("candidatures");
  });
  it("aucun nom de personne, aucun potentiel, aucune 9-box dans la réponse RH", async () => {
    etat.imports = { enAttente: 2, propres: 1, dernier: rejets(1) };
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 1, objectifsEnRetard: 1 };
    etat.candidatures = 3;
    expect(await carte(resumeRh(2))).not.toMatch(/potentiel|9-box|Isabelle|FONTAINE|ROUSSEL/i);
  });
});

// ---------------------------------------------------------------------------
// Palier 5 : comptes de la section 6 et tests de cohérence
// ---------------------------------------------------------------------------
describe("Carte « À faire maintenant » : comptes de recette et cohérence", () => {
  it("1094 (manager, sans manager au-dessus) en vue manager : la demande de 1002 apparaît, la sienne jamais", async () => {
    connecter(1094, "manager");
    await envoyer(1002, "2027-01-04", "2027-01-05", J, "CP", "collaborateur");
    await envoyer(1094, "2027-02-01", "2027-02-02", J, "CP", "collaborateur");
    const l = lignes(await carte(await demandesDuTableau(1094)));
    expect(l).toEqual(["1 demande d'absence attend ta décision. Voir les demandes"]);
  });
  it("1048 (collaborateur de 1043) : sa demande attend la réponse de son manager, nommé par le texte existant, jamais un autre nom", async () => {
    connecter(1048);
    await envoyer(1048, "2027-01-04", "2027-01-05");
    const l = lignes(await carte());
    expect(l).toHaveLength(1);
    expect(l[0]).toMatch(/^Ta demande du 04\/01 au 05\/01\/2027 attend la réponse d'.+ Voir ma demande$/);
  });
  it("nouvel arrivant (embauché le jour même) : aucune demande ni entretien, « Tout est à jour. », aucune ligne d'onboarding", async () => {
    m = fabriquerDepotAbs({ 1004: { dateEmbauche: J } });
    connecter(1004);
    const h = await carte();
    expect(h).toContain("Tout est à jour.");
    expect(h).not.toMatch(/onboarding|bienvenue|intégration/i);
  });
  it("personne dont la date de fin est dépassée : aucune ligne ni aucun nombre, jamais « Tout est à jour. »", async () => {
    m = fabriquerDepotAbs({ 1004: { dateFin: "2026-12-01" } });
    connecter(1004);
    const h = await carte();
    expect(h).not.toContain("<li");
    expect(h).not.toContain("Tout est à jour");
  });
  it("période de congés : 12 demandes à valider donnent UN nombre, pas une liste, et au plus 5 actions", async () => {
    connecter(1002, "manager");
    // 12 jours ouvrés distincts de mars 2027 (jamais un week-end, jamais un férié)
    const jours = Array.from({ length: 31 }, (_, i) => `2027-03-${String(i + 1).padStart(2, "0")}`).filter((d) => ![0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay())).slice(0, 12);
    for (const d of jours) await envoyer(1004, d, d, "2026-12-14");
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 2, objectifsEnRetard: 2, relance: 1 };
    etat.candidatures = 9;
    etat.aVenir = 3;
    etat.onboardings = [{ arrivee: "2026-12-01", faites: 1, total: 6, statut: "en_cours" }];
    const h = await carte(await demandesDuTableau(1002));
    expect(lignes(h)).toHaveLength(3);
    expect(h).toContain("12 demandes d&#x27;absence attendent ta décision.");
  });
  it("cohérence : le nombre de demandes de la carte manager = celui de la liste du tableau de bord ; carte RH = celui du résumé de l'accueil (pastille du menu)", async () => {
    connecter(1002, "manager");
    await envoyer(1004, "2026-12-21", "2026-12-23");
    await envoyer(1009, "2027-01-04", "2027-01-05");
    const r = (await tableauDeBord(ctxDe(1002, "manager"))) as { demandes: unknown[] };
    expect(lignes(await carte(await demandesDuTableau(1002)))[0]).toMatch(new RegExp(`^${r.demandes.length} demandes`));
    const { resumeAccueil } = await import("@/lib/absences/services");
    connecter(1091, "rh");
    const resume = ok(await resumeAccueil(ctxDe(1091, "rh")));
    const attendu = resume.aValider ?? 0;
    const h = await carte(sourceDemandesRh(resume));
    if (attendu > 0) expect(lignes(h)[0]).toMatch(new RegExp(`^${attendu} demande`));
    else expect(h).toContain("Tout est à jour.");
  });
  it("RG-GTA-139 : aucun état mémorisé, le même affichage deux fois donne le même résultat ; la carte n'écrit rien (aucun cookie, aucune écriture)", async () => {
    await envoyer(1004, "2027-01-04", "2027-01-05");
    const avant = JSON.stringify(m.etat.demandes);
    expect(await carte()).toBe(await carte());
    expect(JSON.stringify(m.etat.demandes)).toBe(avant);
  });
  it("aucune ligne ne contient de lien externe ni de paramètre venu du navigateur : seulement des adresses internes", async () => {
    connecter(1091, "rh");
    etat.imports = { enAttente: 2, propres: 0, dernier: rejets(1) };
    etat.entretiens = { aLire: 1, aTraiter: 2, enRetard: 1, objectifsEnRetard: 1 };
    etat.candidatures = 3;
    const h = await carte(resumeRh(2));
    for (const href of h.match(/href="[^"]*"/g) ?? []) expect(href).toMatch(/^href="\/[a-z]/);
  });
});
