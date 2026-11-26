// @vitest-environment node
/**
 * Scénario CDC §7.6 de bout en bout (M3) : offre → 3 candidatures → Kanban → entretien → refus → Intégré → onboarding → PDF →
 * création du collaborateur → statistiques. Les règles de la base sont jouées sur PGlite avec les vraies migrations ; les services
 * (fiche d'onboarding, formulaire, PDF) lisent ensuite ces mêmes données. Rendu des écrans : onboarding et création.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, type Monde } from "./aides-recrutement";
import { dateDuJourParis } from "@/lib/import/outils";
import { ajouterJours } from "@/lib/absences/calendrier";

const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  "actionEnregistrerOffre actionPublierOffre actionAnnulerOffre actionCartesActives actionCandidaturesAClore actionSaisirCandidat actionDeplacer actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionCocherTache actionCorrigerArrivee actionCreerCollaborateur".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const personne = (id: number, svc: string, mgr: number | null, profil: string) =>
  db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values ($1,'N','P',$2,'1990-01-01','2020-01-01','CDI',$3,'x','x','Cadre',3000,1,1,1,$4,$5)`, [id, `${id}@x.fr`, svc, mgr, profil]);
const aujourdhui = dateDuJourParis();
const plusJours = (n: number) => ajouterJours(dateDuJourParis(), n);

async function dumper(): Promise<Monde> {
  const m = monde();
  for (const t of ["offres_emploi", "candidatures", "onboardings", "taches_onboarding", "collaborateurs", "entretiens_recrutement", "historique_candidature"]) {
    m.tables[t] = (await q(`select row_to_json(x) as r from ${t} x`)).map((l) => l.r as Record<string, unknown>);
  }
  return m;
}

let offre = "", lea = "", karim = "", julie = "", ob = "";
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await personne(1091, "RH", null, "RH_ADMIN");
  await personne(1002, "RH", 1091, "MANAGER");
  await personne(1004, "RH", 1002, "COLLABORATEUR");
});
afterAll(async () => { await db.close(); });

describe("Scénario CDC §7.6", () => {
  it("1. le RH crée puis publie l'offre ; 2. trois candidatures arrivent en « Nouveau »", async () => {
    const v = { intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d", profil_recherche: "p", competences: ["SIRH"], id_manager: "1002", date_cloture: "2099-12-31" };
    offre = (await fn("select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify(v)])).id as string;
    expect((await fn("select rec_publier_offre($1, 1091, 'RH') as r", [offre])).ok).toBe(true);
    const nv = async (nom: string, prenom: string, email: string) =>
      (await fn("select rec_creer_candidature($1,$2,$3,$4,null,'LinkedIn',$5,array['SIRH'],1002,'Manager') as r", [offre, nom, prenom, email, aujourdhui])).id as string;
    lea = await nv("MARCHAND", "Léa", "lea@example.org");
    karim = await nv("BENALI", "Karim", "karim@example.org");
    julie = await nv("ROUSSEAU", "Julie", "julie@example.org");
    expect((await q("select count(*)::int n from candidatures where colonne='Nouveau'"))[0].n).toBe(3);
  });
  it("3. Kanban : Léa, Karim et Julie avancent ; Karim est refusé avec motif ; 4. un entretien est planifié", async () => {
    const dep = (c: string, a: string, b: string, o: { rh?: boolean; motif?: string | null; arrivee?: string | null } = {}) =>
      fn("select rec_deplacer($1,$2,$3,1091,'RH',$4,$5,null,$6) as r", [c, a, b, o.rh ?? true, o.motif ?? null, o.arrivee ?? null]);
    for (const c of [lea, karim, julie]) expect((await dep(c, "Nouveau", "Présélectionné")).ok).toBe(true);
    const e = await fn("select rec_planifier_entretien($1,'Visio', now() + interval '3 days', 45, array[1002], 1002, 'Manager') as r", [julie]);
    expect(e.ok).toBe(true);
    // RG-REC-53 : planifier fait passer la carte seule à « Entretien planifié » (interlocuteur = N+1 de l'offre, RG-REC-52)
    expect(e).toMatchObject({ colonne: "Entretien planifié" });
    expect((await dep(karim, "Présélectionné", "Refusé", { motif: "Compétences insuffisantes" })).ok).toBe(true);
    expect((await dep(julie, "Entretien planifié", "Offre envoyée")).ok).toBe(true);
    const r = await dep(julie, "Offre envoyée", "Intégré", { arrivee: plusJours(10) });
    expect(r.ok).toBe(true);
    ob = r.onboarding as string;
    expect((await q("select colonne from candidatures where id=$1", [julie]))[0].colonne).toBe("Intégré");
    expect((await q("select statut from offres_emploi where id=$1", [offre]))[0].statut).toBe("pourvue");
    // Léa, encore active à l'intégration de Julie, est close automatiquement (RG-REC-15)
    expect((await q("select colonne from candidatures where id=$1", [lea]))[0].colonne).toBe("Refusé");
  });
  it("5. onboarding (6 tâches, rendu) → 6. PDF → 7. création du collaborateur confirmée par le RH → PDF avec identifiant", async () => {
    const rh = { ...ctx(1091, "RH_ADMIN", "rh"), dateRef: aujourdhui };
    let m = await dumper();
    brancher(m); vi.resetModules();
    let o = await import("@/lib/recrutement/onboarding");
    const f = await o.ficheOnboarding(rh, ob);
    if (f.statut !== "ok") throw new Error("refus");
    expect(f.fiche.taches).toHaveLength(6);
    expect(f.fiche.collaborateur).toMatchObject({ cree: false, peutCreer: true });
    const { default: OnboardingClient } = await import("@/components/recrutement/OnboardingClient");
    const html = renderToString(<OnboardingClient fiche={f.fiche} />);
    expect(html).toContain("ROUSSEAU");
    expect(html).toContain("Accueil RH");
    const { genererPdfOnboarding } = await import("@/lib/recrutement/pdf");
    const pdf1 = Buffer.from(genererPdfOnboarding(f.fiche, null, new Date())).toString("latin1");
    expect(pdf1.startsWith("%PDF-1.4")).toBe(true);
    expect(pdf1).toContain("Non cr");

    const form = await o.formulaireCreation(rh, ob);
    if (form.statut !== "ok") throw new Error("refus");
    expect(form.formulaire.email).toBe("julie@example.org");
    const { default: CreationClient } = await import("@/components/recrutement/CreationCollaborateurClient");
    expect(renderToString(<CreationClient f={form.formulaire} />)).toContain("Julie");

    const dernier = Number((await q("select max(id_collaborateur) m from collaborateurs"))[0].m);
    const c = await fn("select rec_creer_collaborateur($1, null, $2::jsonb, 1091, 'RH') as r", [ob, JSON.stringify({
      nom: "ROUSSEAU", prenom: "Julie", email: "julie@entreprise.fr", date_naissance: "1990-05-14", intitule_poste: "Chargé(e) de paie",
      niveau_classification: "Employé N3", categorie: "Employé", salaire: 2100, taux: 1, solde_cp: 0, solde_rtt: 0, id_manager: "1002",
    })]);
    expect(c).toMatchObject({ ok: true, id: dernier + 1 });
    m = await dumper();
    brancher(m); vi.resetModules();
    o = await import("@/lib/recrutement/onboarding");
    const p = await o.donneesPdf(rh, ob);
    if (p.statut !== "ok") throw new Error("refus");
    expect(p.identifiant).toBe(dernier + 1);
    expect(p.fiche.collaborateur.cree).toBe(true);
    expect((await q("select est_actif(date_embauche, date_fin_contrat) a from collaborateurs where id_collaborateur=$1", [dernier + 1]))[0].a).toBe(false); // embauche à venir
  });
  it("8. statistiques : 3 candidatures, 1 intégrée ; l'historique garde chaque étape", async () => {
    expect((await q("select count(*)::int n from candidatures where offre_id=$1", [offre]))[0].n).toBe(3);
    expect((await q("select count(*)::int n from candidatures where offre_id=$1 and colonne='Intégré'", [offre]))[0].n).toBe(1);
    const h = await q("select evenement from historique_candidature where candidature_id=$1 order by id", [julie]);
    expect(h.map((x) => x.evenement)).toEqual(["creation", "avance", "avance", "avance", "integration"]);
  });
});
