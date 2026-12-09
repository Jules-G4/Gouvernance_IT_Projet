// @vitest-environment node
/**
 * Droits du site carrière : l'accès public ne donne accès à RIEN d'interne (CAR-09, CAR-17 ; CT-CAR-09, 10, 11 ; D-122).
 * Adresses publiques du proxy, appels directs sans connexion aux actions de l'application, tâche planifiée protégée, signaux limités au RH et au manager rattaché.
 */
import type { PGlite } from "@electric-sql/pglite";
import { NextRequest } from "next/server";
import type { ReactElement } from "react";
import { renderToString as rendre } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, nb, offrePubliee, q } from "./aides-vivier";

const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
const H = vi.hoisted(() => ({ session: "anonyme" as "anonyme" | "rh" | "manager" | "collab" }));
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
vi.mock("@/lib/recrutement/contexte", async (original) => ({
  ...(await original<typeof import("@/lib/recrutement/contexte")>()),
  contexteRec: async () => {
    if (H.session === "anonyme") return { etat: "anonyme" };
    const moi = H.session === "rh" ? { id: 1091, profil: "RH_ADMIN" } : H.session === "manager" ? { id: 1002, profil: "MANAGER" } : { id: 1004, profil: "COLLABORATEUR" };
    const vue = H.session === "rh" ? "rh" : H.session === "manager" ? "manager" : "collaborateur";
    return { etat: "actif", ctx: { moi: { ...moi, prenom: "P", nom: "N" }, vue, dateRef: "2026-12-20", libelle: "P N", estRh: H.session === "rh" } };
  },
}));

import { GET as cron } from "@/app/api/cron/carrieres-purge/route";
import { actionAjouterNote, actionDeplacer, actionFiche, actionFichierCv, actionNotes, actionPublierOffre, actionSaisirCandidat } from "@/app/(app)/recrutement/actions";
import { actionEffacerCarriere, actionRectifierCarriere, actionSupprimerCvCarriere } from "@/app/(app)/recrutement/actions-carriere";
import BandeauCandidaturesSite from "@/components/accueil/BandeauCandidaturesSite";
import OffresClient from "@/components/recrutement/OffresClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import { proxy, estPubliqueCarriere, config as configProxy } from "@/proxy";
import type { OffreVue } from "@/lib/recrutement/offres";

let db: PGlite;
beforeAll(async () => { db = await baseEntretiens(); brancherClient(db); }, 60000);
afterAll(async () => { await db.close(); });
afterEach(() => { vi.unstubAllEnvs(); H.session = "anonyme"; });

describe("Proxy : seules les adresses « /carrieres » sont publiques (CAR-17)", () => {
  it("la liste des adresses publiques est exacte : « /carrieres-x », « /carrieresX », « /recrutement » ne le sont pas", () => {
    for (const ok of ["/carrieres", "/carrieres/abc", "/carrieres/abc/postuler", "/carrieres/mentions-legales"]) expect(estPubliqueCarriere(ok), ok).toBe(true);
    for (const ko of ["/carrieres-x", "/carrieresX", "/recrutement", "/recrutement/carrieres", "/", "/api/carrieres", "/connexion/carrieres"]) expect(estPubliqueCarriere(ko), ko).toBe(false);
  });
  it("ANO-CAR-11 (D-361) : écriture directe sur une page publique = 405 ; action serveur et formulaire multipart passent", async () => {
    for (const m of ["POST", "PUT", "DELETE", "PATCH"]) {
      const r = await proxy(new NextRequest("https://exemple.test/carrieres", { method: m, body: "x" }));
      expect(r.status, m).toBe(405);
    }
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect((await proxy(new NextRequest("https://exemple.test/carrieres/abc", { method: "POST", body: "x", headers: { "next-action": "abc" } }))).status).toBe(200);
    expect((await proxy(new NextRequest("https://exemple.test/carrieres/abc", { method: "POST", body: new FormData() }))).status).toBe(200);
    expect((await proxy(new NextRequest("https://exemple.test/carrieres"))).status).toBe(200);
  });
  it("visiteur sans connexion : le site carrière passe sans cookie ni appel d'authentification ; tout le reste renvoie vers la connexion", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ""); vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const pub = await proxy(new NextRequest("https://exemple.test/carrieres/abc"));
    expect(pub.status).toBe(200);
    expect(pub.headers.get("location")).toBeNull();
    expect(pub.headers.getSetCookie()).toEqual([]);
    for (const chemin of ["/recrutement", "/recrutement/offres/00000000-0000-4000-8000-000000000001", "/recrutement/cv/00000000-0000-4000-8000-000000000001", "/", "/collaborateurs"]) {
      const r = await proxy(new NextRequest(`https://exemple.test${chemin}`));
      expect(r.status, chemin).toBe(307);
      expect(r.headers.get("location"), chemin).toContain("/connexion");
    }
  });
  it("le site carrière n'est pas exclu du proxy par erreur : seule la tâche planifiée l'est (protégée par un secret)", () => {
    const m = new RegExp(`^${configProxy.matcher[0].replace(/\(\?!/, "(?!")}$`);
    expect(m.test("/carrieres")).toBe(true);
    expect(m.test("/api/cron/carrieres-purge")).toBe(false);
  });
});

describe("CT-CAR-09 : appels directs SANS connexion aux actions de l'application", () => {
  it("fiche, notes, mouvement, saisie, CV, publication, effacement : refus « session », rien n'est lu ni modifié", async () => {
    H.session = "anonyme";
    const id = "00000000-0000-4000-8000-000000000001";
    const avant = await nb(db, "select count(*) n from candidatures");
    const reponses = [
      await actionFiche(id), await actionNotes(id), await actionDeplacer(id, { depuis: "Nouveau", vers: "Refusé", motif: "Autre" }), await actionSaisirCandidat(id, { nom: "X" }),
      await actionAjouterNote(id, "x", null), await actionPublierOffre(id, true), await actionEffacerCarriere(id), await actionFichierCv(new FormData()),
      // D-124 : appel direct SANS connexion aux nouvelles actions du RH_ADMIN
      await actionRectifierCarriere(id, { nom: "X", prenom: "Y", email: "x@example.org", telephone: "" }), await actionSupprimerCvCarriere(id),
    ];
    for (const r of reponses) expect(r).toEqual({ statut: "session" });
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
  });
  it("la publication d'une offre exige la case « J'ai relu » côté SERVEUR : sans elle, refus même pour le RH_ADMIN", async () => {
    H.session = "rh";
    const brouillon = (await q(db, "select rec_enregistrer_offre(null, jsonb_build_object('intitule','Chargé(e) de paie','code_service','RH','type_contrat','CDI','niveau_classification','Employé N3','description','d','profil_recherche','p','competences',jsonb_build_array('SIRH'),'id_manager','1002','date_cloture','2099-12-31'), 1091, 'RH') r"))[0].r as { id: string };
    for (const relu of [undefined, false]) expect(await actionPublierOffre(brouillon.id, relu)).toMatchObject({ statut: "echec", code: "CAR_RELU", message: "Pour publier, coche d'abord cette case : les textes de l'offre seront lisibles par tout le monde." });
    expect((await q(db, "select statut from offres_emploi where id=$1", [brouillon.id]))[0].statut).toBe("brouillon");
    expect(await actionPublierOffre(brouillon.id, true)).toEqual({ statut: "ok" });
    expect((await q(db, "select statut from offres_emploi where id=$1", [brouillon.id]))[0].statut).toBe("publiee");
  });
  it("manager et collaborateur : l'effacement d'une candidature du site carrière est refusé (RH_ADMIN seulement)", async () => {
    for (const s of ["manager", "collab"] as const) { H.session = s; expect(await actionEffacerCarriere("00000000-0000-4000-8000-000000000001")).toEqual({ statut: "refuse" }); }
  });
  it("D-124 : par l'action serveur, SEUL le RH_ADMIN peut rectifier les coordonnées ou supprimer le CV seul ; manager (même rattaché) et collaborateur : refus, rien ne change", async () => {
    const o = await offrePubliee(db, { intitule: "Offre demandes", date_cloture: "2099-12-31" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const c = (await q(db, "select car_deposer($1,'TEST','Samir','demandes@example.org','06 00 00 00 00',null,'kd','DDDD-EEEE-FFFF','carriere/demandes.pdf','CV de Samir TEST',3,'2026-12-16') r", [ref]))[0].r as { id: string };
    const avant = await q(db, "select nom, prenom, email, telephone, cv_chemin from candidatures where id=$1", [c.id]);
    const nbTraces = async () => nb(db, "select (select count(*) from historique_candidature where candidature_id=$1) + (select count(*) from journal_recrutement where candidature_id=$1 and evenement in ('rectification_carriere','cv_efface_carriere')) n", [c.id]);
    const traces = await nbTraces();
    for (const s of ["manager", "collab"] as const) {
      H.session = s;
      expect(await actionRectifierCarriere(c.id, { nom: "PIRATE", prenom: "Y", email: "pirate@example.org", telephone: "" }), s).toEqual({ statut: "refuse" });
      expect(await actionSupprimerCvCarriere(c.id), s).toEqual({ statut: "refuse" });
    }
    expect(await q(db, "select nom, prenom, email, telephone, cv_chemin from candidatures where id=$1", [c.id])).toEqual(avant);
    expect(await nbTraces()).toBe(traces);
    // le RH_ADMIN, lui, y arrive (la session simulée porte les droits relus en base)
    H.session = "rh";
    expect(await actionRectifierCarriere(c.id, { nom: "CORRIGE", prenom: "Samir", email: "demandes@example.org", telephone: "06 00 00 00 00" })).toMatchObject({ statut: "ok", champs: ["nom"] });
    expect(await actionSupprimerCvCarriere(c.id)).toEqual({ statut: "ok" });
    expect(await q(db, "select nom, cv_chemin from candidatures where id=$1", [c.id])).toEqual([{ nom: "CORRIGE", cv_chemin: null }]);
  });
  it("l'alerte d'accueil : rien sans connexion ni pour un collaborateur", async () => {
    H.session = "anonyme"; expect(await BandeauCandidaturesSite()).toBeNull();
    H.session = "collab"; expect(await BandeauCandidaturesSite()).toBeNull();
  });
});

describe("SC-09 : alerte d'accueil, onglet et ligne d'offre (RG-CAR-14)", () => {
  it("RH_ADMIN et manager rattaché voient « 1 nouvelle candidature reçue par le site carrière (Chargé(e) de paie) » sans aucun nom ; un manager non rattaché rien", async () => {
    const id = await offrePubliee(db, { intitule: "Offre alerte", date_cloture: "2099-12-31" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [id]))[0].r);
    await q(db, "select car_deposer($1,'TEST','Samir','alerte@example.org',null,null,'k','AAAA-BBBB-CCCC',null,null,1,'2026-12-16') r", [ref]);
    for (const s of ["rh", "manager"] as const) {
      H.session = s;
      const h = renderToString((await BandeauCandidaturesSite()) as ReactElement);
      expect(h, s).toContain("À faire : 1 nouvelle candidature reçue par le site carrière (Offre alerte).");
      expect(h).toContain("Voir la candidature");
      expect(h).toContain(`/recrutement/offres/${id}`);
      expect(h).not.toMatch(/Samir|TEST|alerte@/);
    }
    // un envoi écarté (doublon) ne crée aucun signal
    await q(db, "select car_deposer($1,'TEST','Samir','ALERTE@example.org',null,null,'k2','DDDD-EEEE-FFFF',null,null,1,'2026-12-16') r", [ref]);
    H.session = "rh";
    expect(renderToString((await BandeauCandidaturesSite()) as ReactElement)).toContain("1 nouvelle candidature reçue");
  });
  it("la liste des offres affiche « N nouvelle(s) candidature(s) » (RH et manager) et les envois écartés comme doublons au RH seulement ; l'onglet Offres porte le compteur", () => {
    const o = { id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé(e) de paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: [], statut: "publiee" as const, datePublication: "2026-12-14", dateCloture: "2027-01-29", clotureDepassee: false, managerNom: "A F", posteReference: null, idManager: 1002, managerInactif: false, candidatures: 4, kanban: true } satisfies OffreVue;
    const rh = renderToString(<OffresClient offres={[o]} rh nouvelles={{ [o.id]: 3 }} doublons={{ [o.id]: 2 }} />);
    expect(rh).toContain("3 nouvelles candidatures");
    expect(rh).toContain("2 envois écartés comme doublons");
    const mgr = renderToString(<OffresClient offres={[{ ...o, candidatures: null, idManager: null, posteReference: null }]} rh={false} nouvelles={{ [o.id]: 1 }} doublons={{ [o.id]: 2 }} />);
    expect(mgr).toContain("1 nouvelle candidature");
    expect(mgr).not.toContain("écartés comme doublons");
    expect(renderToString(<OffresClient offres={[o]} rh nouvelles={{}} doublons={{}} />)).not.toMatch(/\d nouvelles? candidatures?|écartés? comme doublon/);
    expect(renderToString(<OngletsRecrutement actif="offres" rh nouvelles={3} />)).toMatch(/Offres[\s\S]*3/);
  });
});

describe("Tâche planifiée de purge : protégée par un secret", () => {
  const appel = (entete?: string) => cron(new Request("https://exemple.test/api/cron/carrieres-purge", { headers: entete ? { authorization: entete } : {} }));
  it("sans secret ou avec un mauvais secret : 401 et rien n'est supprimé ; aucun secret configuré : 401", async () => {
    vi.stubEnv("CRON_SECRET", "le-bon-secret");
    const o = await offrePubliee(db, { intitule: "Offre cron", date_cloture: "2099-12-31" });
    const ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [o]))[0].r);
    const c = (await q(db, "select car_deposer($1,'TEST','Samir','cron@example.org',null,null,'k3','GGGG-HHHH-JJJJ',null,null,1,'2020-01-01') r", [ref]))[0].r as { id: string };
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [c.id]);
    await db.query("update candidatures set refuse_le='2020-01-02T10:00:00+01:00' where id=$1", [c.id]);
    for (const e of [undefined, "Bearer mauvais", "le-bon-secret", ""]) expect((await appel(e)).status).toBe(401);
    vi.stubEnv("CRON_SECRET", "");
    expect((await appel("Bearer ")).status).toBe(401);
    expect(await nb(db, "select count(*) n from candidatures where id=$1", [c.id])).toBe(1);
    vi.stubEnv("CRON_SECRET", "le-bon-secret");
    const ok = await appel("Bearer le-bon-secret");
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ purgees: 1, partielles: 0, echecs: 0 });
    expect(await nb(db, "select count(*) n from candidatures where id=$1", [c.id])).toBe(0);
    expect(ok.headers.get("cache-control")).toContain("no-store");
  });
});
