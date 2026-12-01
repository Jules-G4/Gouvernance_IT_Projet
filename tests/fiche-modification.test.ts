// @vitest-environment node
/**
 * D-164, RG-FIC-01 à 08 : modification d'une fiche collaborateur. Contrôles de saisie (purs), droits (service) et fonction SQL (PGlite, toutes les migrations).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { CHAMPS_RH, CHAMPS_SOI, champsModifiables, controlerModification } from "@/lib/collaborateurs/modification";

describe("RG-FIC-01, 02 : qui peut modifier quoi", () => {
  it("RH_ADMIN en vue RH : 14 champs, jamais salaire, soldes, profil d'accès ni identifiant ; soi : e-mail, formation, compétences ; sinon rien", () => {
    expect(champsModifiables({ estRhEnVueRh: true, estSoi: false })).toEqual(CHAMPS_RH);
    for (const interdit of ["salaire_brut_mensuel", "solde_cp", "solde_rtt", "profil_acces", "id_collaborateur"]) expect(CHAMPS_RH).not.toContain(interdit);
    expect(champsModifiables({ estRhEnVueRh: false, estSoi: true })).toEqual(CHAMPS_SOI);
    expect([...CHAMPS_SOI]).toEqual(["email", "niveau_formation", "competences_cles"]);
    expect(champsModifiables({ estRhEnVueRh: false, estSoi: false })).toEqual([]);
  });
});

describe("RG-FIC-03 : contrôle des valeurs", () => {
  const J = "2026-12-01";
  it("accepte des valeurs valides et normalise (e-mail en minuscules, compétences avec « | », taux en fraction)", () => {
    const r = controlerModification({ email: "Adrien@Entreprise.FR", competences_cles: "SIRH| GPEC |", taux_temps_travail: "80", date_fin_contrat: "" }, CHAMPS_RH, J);
    expect(r.ok).toBe(false); // 80 n'est pas une fraction : le navigateur envoie « 0.8 »
    const r2 = controlerModification({ email: "Adrien@Entreprise.FR", competences_cles: "SIRH| GPEC |", taux_temps_travail: "0.8", date_fin_contrat: "" }, CHAMPS_RH, J);
    expect(r2).toEqual({ ok: true, valeurs: { email: "adrien@entreprise.fr", competences_cles: "SIRH|GPEC", taux_temps_travail: 0.8, date_fin_contrat: null } });
  });
  it("refuse : champ hors droits (en bloc), valeur invalide, formule, mot sensible, fin avant embauche", () => {
    expect(controlerModification({ nom: "X" }, CHAMPS_SOI, J)).toMatchObject({ ok: false, global: "Tu ne peux pas modifier ce champ." });
    expect(controlerModification({ email: "pas-un-email" }, CHAMPS_SOI, J)).toMatchObject({ ok: false, erreurs: { email: "Adresse e-mail invalide." } });
    expect(controlerModification({ nom: "=SOMME(A1)" }, CHAMPS_RH, J)).toMatchObject({ ok: false, erreurs: { nom: expect.any(String) } });
    expect(controlerModification({ competences_cles: "SIRH|enceinte" }, CHAMPS_SOI, J)).toMatchObject({ ok: false, erreurs: { competences_cles: expect.any(String) } });
    expect(controlerModification({ competences_cles: Array.from({ length: 21 }, (_, i) => `c${i}`).join("|") }, CHAMPS_SOI, J)).toMatchObject({ ok: false });
    expect(controlerModification({ date_embauche: "2020-01-01", date_fin_contrat: "2019-01-01" }, CHAMPS_RH, J)).toMatchObject({ ok: false, erreurs: { date_fin_contrat: expect.any(String) } });
    expect(controlerModification({ date_naissance: "2999-01-01" }, CHAMPS_RH, J)).toMatchObject({ ok: false });
    expect(controlerModification({ type_contrat: "Bénévole" }, CHAMPS_RH, J)).toMatchObject({ ok: false });
    expect(controlerModification({}, CHAMPS_RH, J)).toMatchObject({ ok: false, global: "Aucune modification à enregistrer." });
  });
});

describe("RG-FIC-04 à 08 : fonction SQL modifier_fiche_collaborateur", () => {
  let db: PGlite;
  const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
  const modifier = async (cible: number, auteur: number, rh: boolean, champs: Record<string, unknown>) =>
    (await q("select modifier_fiche_collaborateur($1,$2,$3,$4::jsonb) as r", [cible, auteur, rh, JSON.stringify(champs)]))[0].r as Record<string, unknown>;
  beforeAll(async () => { db = await baseEntretiens(); }, 90000);
  afterAll(async () => { await db.close(); });

  it("RH : modifie plusieurs champs et trace « fiche_modifiee » (identifiant et nombre de champs, jamais une valeur)", async () => {
    const avant = Number((await q("select count(*) n from journal_acces where evenement='fiche_modifiee'"))[0].n);
    const r = await modifier(1004, 1091, true, { intitule_poste: "Chargé de recrutement senior", niveau_formation: "Bac+5", competences_cles: "SIRH|GPEC" });
    expect(r).toEqual({ ok: true, champs: 3 });
    const l = (await q("select intitule_poste, niveau_formation, competences_cles from collaborateurs where id_collaborateur=1004"))[0];
    expect(l).toEqual({ intitule_poste: "Chargé de recrutement senior", niveau_formation: "Bac+5", competences_cles: "SIRH|GPEC" });
    const j = await q("select auteur_id, detail from journal_acces where evenement='fiche_modifiee' order by id desc limit 1");
    expect(j[0]).toEqual({ auteur_id: 1091, detail: "1004:3" });
    expect(Number((await q("select count(*) n from journal_acces where evenement='fiche_modifiee'"))[0].n)).toBe(avant + 1);
  });
  it("RG-FIC-02 : une personne modifie son e-mail, sa formation et ses compétences, rien d'autre ; pas la fiche d'un autre", async () => {
    expect(await modifier(1004, 1004, false, { niveau_formation: "Master" })).toEqual({ ok: true, champs: 1 });
    expect(await modifier(1004, 1004, false, { intitule_poste: "Directeur" })).toEqual({ ok: false, code: "FIC_CHAMP_INTERDIT" });
    expect(await modifier(1004, 1002, false, { niveau_formation: "x" })).toEqual({ ok: false, code: "FIC_DROIT" }); // le manager ne modifie rien chez les autres
    expect((await q("select intitule_poste from collaborateurs where id_collaborateur=1004"))[0].intitule_poste).toBe("Chargé de recrutement senior");
  });
  it("jamais le salaire, les soldes, le profil d'accès : champ refusé, même pour le RH ; tout est annulé", async () => {
    const avant = (await q("select salaire_brut_mensuel s, solde_cp c, profil_acces p from collaborateurs where id_collaborateur=1004"))[0];
    for (const champ of ["salaire_brut_mensuel", "solde_cp", "solde_rtt", "profil_acces", "id_collaborateur"]) {
      expect(await modifier(1004, 1091, true, { nom: "Z", [champ]: champ === "profil_acces" ? "RH_ADMIN" : 1 })).toEqual({ ok: false, code: "FIC_CHAMP_INTERDIT" });
    }
    expect((await q("select salaire_brut_mensuel s, solde_cp c, profil_acces p from collaborateurs where id_collaborateur=1004"))[0]).toEqual(avant);
    expect((await q("select nom from collaborateurs where id_collaborateur=1004"))[0].nom).not.toBe("Z");
  });
  it("RG-FIC-05 : e-mail déjà pris, valeur hors contrat (CHECK), dates incohérentes : refus, rien n'est modifié", async () => {
    const autre = String((await q("select email from collaborateurs where id_collaborateur=1005"))[0].email);
    expect(await modifier(1004, 1091, true, { email: autre })).toEqual({ ok: false, code: "FIC_EMAIL_PRIS" });
    expect(await modifier(1004, 1091, true, { type_contrat: "Bénévole" })).toEqual({ ok: false, code: "FIC_VALEUR" });
    expect(await modifier(1004, 1091, true, { date_fin_contrat: "1999-01-01" })).toEqual({ ok: false, code: "FIC_DATES" });
    expect((await q("select date_fin_contrat d from collaborateurs where id_collaborateur=1004"))[0].d).toBeNull();
  });
  it("RG-FIC-06 : manager existant, actif, différent de la personne, sans boucle dans la ligne hiérarchique", async () => {
    expect(await modifier(1004, 1091, true, { id_manager: 1004 })).toEqual({ ok: false, code: "FIC_MANAGER" });
    expect(await modifier(1004, 1091, true, { id_manager: 999999 })).toEqual({ ok: false, code: "FIC_MANAGER" });
    // 1004 est subordonné de 1002 : 1002 ne peut pas avoir 1004 pour manager
    expect(await modifier(1002, 1091, true, { id_manager: 1004 })).toEqual({ ok: false, code: "FIC_MANAGER_BOUCLE" });
    expect(await modifier(1004, 1091, true, { id_manager: 1002 })).toEqual({ ok: true, champs: 1 });
  });
  it("aucune modification vide ; fiche inconnue", async () => {
    expect(await modifier(1004, 1091, true, {})).toEqual({ ok: false, code: "FIC_RIEN" });
    expect(await modifier(999999, 1091, true, { nom: "X" })).toEqual({ ok: false, code: "FIC_INTROUVABLE" });
  });
});
