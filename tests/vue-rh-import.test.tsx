// @vitest-environment node
/**
 * Bascule de vue (RG-GTA-95 à 99, maquette C-39 à C-41) et application de la vue active à l'import et à
 * l'administration (ANO-003, CT-VUE-06) : un RH_ADMIN en vue manager ou collaborateur n'a AUCUN droit RH.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

// --- Simulation de la session Supabase : profil en base et vue enregistrée côté serveur ---
const etat: { profil: string; vue: string | null; sessionId: string | null; erreurVue: boolean } = { profil: "RH_ADMIN", vue: null, sessionId: "s1", erreurVue: false };
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/serveur", () => ({
  clientServeur: async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "u1" } } }),
      getClaims: async () => ({ data: { claims: { session_id: etat.sessionId ?? undefined } } }),
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            table === "collaborateurs"
              ? { data: { id_collaborateur: 1091, prenom: "Isabelle", nom: "LEFEVRE", profil_acces: etat.profil }, error: null }
              : etat.erreurVue ? { data: null, error: { message: "x" } } : { data: etat.vue ? { vue: etat.vue } : null, error: null },
        }),
      }),
    }),
  }),
}));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionChangerVue: vi.fn(), actionReveler: vi.fn(), actionRechercher: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));

import SelecteurVue from "@/components/coquille/SelecteurVue";
import { declarerFormulaire, formulairesModifies } from "@/components/coquille/formulaires";
import { entreesBas, entreesLaterales } from "@/components/coquille/navigation";
import { droitsRhActifs, profilDeVue, vuesDisponibles, type Noeud } from "@/lib/collaborateurs/acces";
import { rhAdminActif } from "@/lib/session";

beforeEach(() => { etat.profil = "RH_ADMIN"; etat.vue = null; etat.sessionId = "s1"; etat.erreurVue = false; });

describe("ANO-003 : la vue active plafonne les droits RH (RG-GTA-98 point 3, CT-VUE-06)", () => {
  // RG-GTA-97 : vue par défaut d'un RH_ADMIN = vue RH
  it("RH_ADMIN sans vue choisie (nouvelle connexion) : droits RH actifs", async () => {
    expect(await rhAdminActif()).toMatchObject({ id: 1091 });
  });
  it("RH_ADMIN en vue RH : droits RH actifs", async () => {
    etat.vue = "rh";
    expect(await rhAdminActif()).not.toBeNull();
  });
  // CT-VUE-06
  it("RH_ADMIN en vue collaborateur : import, suivi, incohérences et délégation refusés (rhAdminActif = null)", async () => {
    etat.vue = "collaborateur";
    expect(await rhAdminActif()).toBeNull();
  });
  it("RH_ADMIN en vue manager : aucun droit RH non plus", async () => {
    etat.vue = "manager";
    expect(await rhAdminActif()).toBeNull();
  });
  it("une vue enregistrée inconnue ou illisible retire les droits RH (dans le doute, la vue la moins privilégiée)", async () => {
    etat.vue = "superadmin";
    expect(await rhAdminActif()).toBeNull();
    etat.vue = null;
    etat.erreurVue = true;
    expect(await rhAdminActif()).toBeNull();
  });
  it("un MANAGER ou un COLLABORATEUR n'a jamais de droits RH, même avec une vue « rh » enregistrée", async () => {
    etat.vue = "rh";
    etat.profil = "MANAGER";
    expect(await rhAdminActif()).toBeNull();
    etat.profil = "COLLABORATEUR";
    expect(await rhAdminActif()).toBeNull();
  });
  it("fonction pure : droitsRhActifs", () => {
    expect(droitsRhActifs("RH_ADMIN", undefined)).toBe(true);
    expect(droitsRhActifs("RH_ADMIN", "rh")).toBe(true);
    expect(droitsRhActifs("RH_ADMIN", "manager")).toBe(false);
    expect(droitsRhActifs("RH_ADMIN", "collaborateur")).toBe(false);
    expect(droitsRhActifs("MANAGER", "rh")).toBe(false);
    expect(droitsRhActifs("COLLABORATEUR", undefined)).toBe(false);
  });
});

describe("Navigation selon la vue (RG-GTA-98, C-41 b)", () => {
  it("la vue collaborateur d'un RH_ADMIN n'affiche ni Collaborateurs, ni Import, ni Suivi", () => {
    const hrefs = entreesLaterales(profilDeVue("collaborateur"), null).map((e) => e.href);
    expect(hrefs).not.toContain("/collaborateurs");
    expect(hrefs.some((h) => h.startsWith("/administration") || h.startsWith("/imports"))).toBe(false);
    expect(entreesBas("COLLABORATEUR", null).map((e) => e.href)).not.toContain("/imports");
  });
  it("la vue RH garde l'administration ; la vue manager propose l'équipe sans administration", () => {
    // D-099 : plus d'entrée « Imports » dans la barre ; l'accès à l'import est le bouton « Importer » de la page Collaborateurs
    const rh = entreesLaterales(profilDeVue("rh"), 0).map((e) => e.href);
    expect(rh).toContain("/collaborateurs");
    expect(rh).not.toContain("/imports");
    const m = entreesLaterales(profilDeVue("manager"), null).map((e) => e.href);
    expect(m).toContain("/collaborateurs");
    expect(m.some((h) => h.startsWith("/administration") || h.startsWith("/imports"))).toBe(false);
  });
});

describe("Sélecteur de vue (C-39, RG-GTA-95, M-VUE-12 et 13)", () => {
  it("1091 (RH, sans équipe) : Vue RH (pastille « Vue actuelle ») et Vue collaborateur, jamais Vue manager", () => {
    const h = renderToString(<SelecteurVue vue="rh" vues={["rh", "collaborateur"]} variante="laterale" ouvertInitial />);
    expect(h).toContain("Vue RH");
    expect(h).toContain("Vue actuelle");
    expect(h).toContain("Vue collaborateur");
    expect(h).not.toContain("Vue manager");
    expect(h).not.toContain("Toute l&#x27;entreprise : import, absences à valider."); // D-191 : les petits textes du sélecteur de vue sont retirés (demande d'Elsa PAYAN)
    expect(h).not.toContain("ne te donne jamais plus de droits");
  });
  it("la vue actuelle est cochée et son choix n'est pas cliquable ; l'information n'est pas portée par la couleur seule (mot + icône)", () => {
    const h = renderToString(<SelecteurVue vue="manager" vues={["manager", "collaborateur"]} variante="laterale" ouvertInitial />);
    expect(h).toMatch(/data-vue="manager"[^>]*disabled/);
    expect(h).toContain('aria-checked="true"');
    expect(h).toContain("<svg");
    expect(h).toContain('role="menu"');
  });
  it("au repos le menu est fermé et le bouton annonce le nom de la vue", () => {
    const h = renderToString(<SelecteurVue vue="collaborateur" vues={["rh", "collaborateur"]} variante="laterale" />);
    expect(h).not.toContain('role="menu"');
    expect(h).toContain("Vue collaborateur. Changer de vue");
    expect(h).toContain('aria-expanded="false"');
  });
  it("téléphone : la bande est dans la zone du pouce avec « Changer de vue »", () => {
    const h = renderToString(<SelecteurVue vue="manager" vues={["manager", "collaborateur"]} variante="bande" />);
    expect(h).toContain("Changer de vue");
  });
});

describe("Vues disponibles (RG-GTA-95) — rappel pour le sélecteur", () => {
  const noeud = (id: number, m: number | null, profil: Noeud["profil"]): Noeud => ({ id, idManager: m, profil, dateEmbauche: "2020-01-01", dateFin: null });
  it("COLLABORATEUR : une seule vue, donc aucun sélecteur ; RH sans équipe : 2 ; RH avec équipe active : 3", () => {
    expect(vuesDisponibles({ id: 1004, profil: "COLLABORATEUR" }, [], "2026-12-15")).toEqual(["collaborateur"]);
    expect(vuesDisponibles({ id: 1091, profil: "RH_ADMIN" }, [noeud(1091, null, "RH_ADMIN")], "2026-12-15")).toEqual(["rh", "collaborateur"]);
    expect(vuesDisponibles({ id: 1091, profil: "RH_ADMIN" }, [noeud(1091, null, "RH_ADMIN"), noeud(1004, 1091, "COLLABORATEUR")], "2026-12-15")).toEqual(["rh", "manager", "collaborateur"]);
  });
});

describe("Formulaire non enregistré avant de changer de vue (RG-GTA-97 point 5, C-41 a)", () => {
  it("le registre connaît les formulaires modifiés et les oublie une fois enregistrés", () => {
    expect(formulairesModifies()).toEqual([]);
    declarerFormulaire("a", "Faire une demande d'absence", true);
    declarerFormulaire("b", "Faire une demande d'absence", true);
    declarerFormulaire("c", "Refuser la demande", true);
    expect(formulairesModifies().sort()).toEqual(["Faire une demande d'absence", "Refuser la demande"]);
    declarerFormulaire("a", "Faire une demande d'absence", false);
    declarerFormulaire("b", "Faire une demande d'absence", false);
    declarerFormulaire("c", "Refuser la demande", false);
    expect(formulairesModifies()).toEqual([]);
  });
});
