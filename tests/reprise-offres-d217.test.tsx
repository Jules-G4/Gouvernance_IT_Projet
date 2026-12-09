// D-217 : reprise des offres d'un RH devenu inactif (une offre ou toutes), contrôlée en base
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionAnnulerOffre actionCandidaturesAClore actionDupliquerOffre actionPublierOffre actionRouvrirOffre actionReprendreOffres".split(" ").map((n) => [n, vi.fn()])));
import OffresClient from "@/components/recrutement/OffresClient";
import type { OffreVue } from "@/lib/recrutement/offres";

const base: OffreVue = {
  id: "10000000-0000-4000-8000-000000000001", intitule: "Juriste contrats", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: [], statut: "publiee",
  datePublication: "2026-12-01", dateCloture: "2027-02-01", clotureDepassee: false, managerNom: "Fabrice MORIN", posteReference: null, idManager: 1002, managerInactif: false, candidatures: 3, kanban: true, mienne: false, rhNom: "Maxime DURAND", rhInactif: true,
};
const sql = readFileSync("supabase/migrations/20261203000017_reprendre_offres_rh_inactif.sql", "utf8");

describe("D-217 : reprise d'offres d'un RH inactif", () => {
  it("l'écran propose la reprise pour une offre d'un RH inactif, avec bannière et reprise en masse", () => {
    const h = renderToString(<OffresClient offres={[{ ...base, statut: "publiee" }]} rh moiId={1091} />);
    expect(h).toContain("Reprendre cette offre");
    expect(h).toContain("gérée par une personne RH inactive");
    expect(h).toContain("RH inactif : à reprendre");
    expect(h).toContain(" · inactif");
    expect(h).not.toContain("(RH)");
  });
  it("aucune proposition pour une offre d'un RH actif", () => {
    const h = renderToString(<OffresClient offres={[{ ...base, rhInactif: false, rhNom: "Claire HENRY" }]} rh moiId={1091} />);
    expect(h).not.toContain("Reprendre cette offre");
    expect(h).not.toContain("RH inactif");
  });
  it("le serveur relit tout : RH actif, ancienne personne inactive, offre brouillon ou publiée, 200 offres au plus, trace par offre", () => {
    for (const t of ["RH_ADMIN' and public.est_actif", "not public.est_actif", "e.statut in ('brouillon','publiee')", "not between 1 and 200", "'offre_reprise'", "to service_role", "from public, anon, authenticated"]) expect(sql).toContain(t);
    const svc = readFileSync("src/lib/recrutement/offres.ts", "utf8");
    expect(svc).toContain("if (!ctx.estRh)");
    expect(svc).toContain('rpc("rec_reprendre_offres"');
  });
  it("migration listée dans le contrôle des migrations", () => {
    expect(readFileSync("supabase/controle-migrations.sql", "utf8")).toContain("rec_reprendre_offres");
  });
});
