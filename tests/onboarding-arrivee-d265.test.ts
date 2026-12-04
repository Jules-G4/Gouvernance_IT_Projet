// D-265 : contrôles serveur du dossier d'arrivée (CT-ONB-01 à 15), vérifiés sur le code : droits, accès limité, secrets, ordre des opérations
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { courrielCode, courrielLien } from "@/lib/recrutement/arrivee-courriels";

const lire = (p: string) => readFileSync(p, "utf8");
const service = lire("src/lib/recrutement/arrivee.ts");
const actionsPersonne = lire("src/app/mon-arrivee/actions.ts");
const layout = lire("src/app/(app)/layout.tsx");
const proxy = lire("src/proxy.ts");
const persistance = lire("src/lib/import/persistance.ts");

describe("CT-ONB-01/02 : le dossier vient de la session, jamais de la requête", () => {
  it("aucune action de « Mon arrivée » ne reçoit d'identifiant de dossier ni de collaborateur", () => {
    const signatures = [...actionsPersonne.matchAll(/export async function (\w+)\(([^)]*)\)/g)].map((m) => m[2]);
    expect(signatures.length).toBeGreaterThanOrEqual(6);
    for (const s of signatures) expect(s).not.toMatch(/onboarding|dossier|collab|id\b/i);
    expect(actionsPersonne).toContain("contexteFutur()");
  });
  it("le futur collaborateur est relu en base : fiche liée à la session, date d'embauche à venir, dossier existant ; sinon refus", () => {
    expect(service).toMatch(/auth_user_id", u\.user\.id/);
    expect(service).toMatch(/date_embauche <= dateRef\) return \{ etat: "autre" \}/);
  });
});

describe("CT-ONB-03 : un futur collaborateur n'atteint que « Mon arrivée »", () => {
  it("le layout de l'application le redirige vers « Mon arrivée » et n'ouvre aucune page", () => {
    expect(layout).toContain('(await contexteFutur()).etat === "futur") redirect("/mon-arrivee")');
  });
  it("les autres chemins le voient « inactif » (RLS : moi_actif) : session refusée par défaut", () => {
    expect(lire("src/lib/session.ts")).toContain('if (!data) return { etat: "inactif" }');
  });
  it("l'import ne bloque plus le compte d'une personne recrutée avant son arrivée (accès limité par la session)", () => {
    expect(persistance).toContain("enOnboarding.has(id) && f.date_embauche > dateRef");
  });
});

describe("CT-ONB-04 : le manager n'a aucun accès au dossier d'arrivée", () => {
  it("toutes les actions RH exigent l'accès « rh » ET la vue RH ; refus tracé sinon", () => {
    expect(service).toMatch(/l\.acces !== "rh" \|\| !ctx\.estRh/);
    const rh = ["envoyerAcces", "rouvrirDossier", "enregistrerDpae", "justificatifRh", "dossierRh"];
    for (const f of rh) {
      const i = service.indexOf(`export async function ${f}`);
      expect(i, f).toBeGreaterThan(0);
      expect(service.slice(i, i + 400), f).toContain("chargerRh(");
    }
  });
});

describe("CT-ONB-05/13 : lien et code", () => {
  it("lien et code sont stockés hachés et ne figurent jamais dans la trace", () => {
    expect(service).toContain("lien_hash: hacher(jeton)");
    expect(service).toContain("code_hash: hacher(code)");
    for (const m of service.matchAll(/rec_tracer", \{[^}]*\}/g)) expect(m[0]).not.toMatch(/jeton|code|lien|motDePasse/);
  });
  it("le lien est à usage unique (invalidé à l'activation), limité à 5 codes faux et à 10 essais par minute", () => {
    expect(service).toContain("utilise_le: new Date().toISOString(), invalide: true");
    expect(service).toContain("essais >= ESSAIS_CODE_MAX");
    expect(service).toContain("consommer_debit");
  });
  it("deux courriels séparés : le lien (avec l'identifiant) sans le code, puis le code sans le lien", () => {
    const l = courrielLien({ prenom: "Julie", identifiant: "j.rousseau@entreprise.fr", lien: "https://x.test/activer/ABC", jours: 7 });
    const c = courrielCode({ prenom: "Julie", code: "123456" });
    expect(l.corps).toContain("https://x.test/activer/ABC");
    expect(l.corps).toContain("j.rousseau@entreprise.fr");
    expect(l.corps).not.toContain("123456");
    expect(c.corps).toContain("123456");
    expect(c.corps).not.toContain("activer/");
  });
  it("la page d'activation est publique (préfixe exact) et sans adresse d'origine transmise", () => {
    expect(proxy).toContain('chemin.startsWith("/activer/")');
    expect(lire("next.config.ts")).toMatch(/source: "\/activer\/:path\*"[\s\S]{0,200}no-referrer/);
  });
});

describe("CT-ONB-10/11/12 : DPAE", () => {
  it("les fichiers sont supprimés AVANT l'enregistrement ; échec de suppression = rien d'enregistré", () => {
    const f = service.slice(service.indexOf("export async function enregistrerDpae"));
    expect(f.indexOf("storage.from(BUCKET).remove(chemins)")).toBeLessThan(f.indexOf('rpc("rec_arrivee_dpae"'));
    expect(f).toContain('echec("ONB_SUPPRESSION")');
  });
  it("la lecture d'un justificatif par le RH est tracée (adresse de 60 s) ; la personne ne lit que les siens", () => {
    expect(service).toContain("createSignedUrl(j.data.chemin, 60)");
    expect(service).toContain('p_evenement: "justificatif_lu"');
    expect(service).toMatch(/monJustificatif\(f: FuturCtx[\s\S]{0,200}adresse\(f\.onboardingId/);
  });
  it("les pièces sont déposées dans un espace privé, sous un nom aléatoire, le type étant vérifié par le contenu", () => {
    expect(service).toContain('const BUCKET = "justificatifs-dpae"');
    expect(service).toContain("`${randomUUID()}.${ctl.genre}`");
    expect(service).toContain("controlerFichier(octets)");
  });
});

describe("CT-ONB-15 : le PDF d'onboarding n'expose aucune pièce", () => {
  it("le module PDF n'importe ni le dossier d'arrivée ni les justificatifs", () => {
    const pdf = lire("src/lib/recrutement/pdf.ts");
    expect(pdf).not.toMatch(/arrivee"|justificatif|onboarding_justificatifs/);
  });
});
