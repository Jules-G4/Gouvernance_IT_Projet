// @vitest-environment node
/**
 * Module C de bout en bout : services du serveur (droits relus, vue active, masquage) branchés sur la vraie base PGlite et le vrai fichier de
 * collaborateurs fictifs. Scénario du CDC §8 (RG-ENT-01 à 19) et cas de contournement CT-ENT-01 à 25 de docs/rgpd/module-c-et-assistant.md.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, listeCampagnes, suiviCampagne } from "@/lib/entretiens/campagnes";
import { compteursEntretiens, enregistrerEntretien, ficheEntretien, finaliserEntretien, listeEntretiens, prendreConnaissance, soumettreEntretien } from "@/lib/entretiens/entretien";
import { blocEntretiensFiche, majObjectif, syntheseObjectifs } from "@/lib/entretiens/objectifs";
import { donneesPdf, genererPdfEntretien } from "@/lib/entretiens/pdf";
import { grille9box, saisirPotentiel } from "@/lib/entretiens/talents";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJOURDHUI, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const RH = ctx(1091, "RH_ADMIN", "rh");
const RH2 = ctx(1095, "RH_ADMIN", "rh");
const M1046 = ctx(1046, "MANAGER", "manager");
const M1043 = ctx(1043, "MANAGER", "manager");
const M1094 = ctx(1094, "MANAGER", "manager");
const C1042 = ctx(1042, "COLLABORATEUR", "collaborateur");
const C1047 = ctx(1047, "COLLABORATEUR", "collaborateur");
const OBJ = (poids: number[]) => poids.map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));

let campagne: string;
let e1042: string;
let e1047: string;
const idEntretien = async (evalue: number) => ((await db.query("select id from entretiens where id_evalue=$1 and campagne_id=$2", [evalue, campagne])).rows[0] as { id: string }).id;

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Scénario du CDC §8 (étapes 1 à 4)", () => {
  it("étape 1 : 1091 crée et lance « Entretien annuel 2027 » pour VENTES : 15 entretiens, freelances 1049 et 1051 compris (RG-ENT-01, 03, 27, 28)", async () => {
    const c = await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
    expect(c.statut).toBe("ok");
    campagne = (c as { id: string }).id;
    expect(await lancerCampagne(RH, campagne)).toMatchObject({ statut: "ok", entretiens: 15 });
    expect(await lancerCampagne(RH, campagne)).toMatchObject({ statut: "echec", code: "ENT_DEJA_LANCEE", message: "Campagne déjà lancée. Aucun entretien n'a été ajouté." });
    e1042 = await idEntretien(1042);
    e1047 = await idEntretien(1047);
    const l = await listeCampagnes(RH);
    expect(l.statut).toBe("ok");
    expect((l as { campagnes: { total: number; pourcent: number }[] }).campagnes[0]).toMatchObject({ total: 15, pourcent: 0, parcoursDus: null });
  });
  it("RG-ENT-03 : 1042 voit 1 entretien « Brouillon » ; 1046 a 3 entretiens à réaliser", async () => {
    const mes = await listeEntretiens(C1042, "mes");
    expect(mes).toMatchObject({ statut: "ok", lignes: [{ evalue: "Julie MORIN", statutLibelle: "Brouillon", evaluateur: "Olivier BERTRAND" }] });
    const reali = (await listeEntretiens(M1046, "a_realiser")) as { lignes: { evalue: string }[] };
    expect(reali.lignes.map((x) => x.evalue).sort()).toEqual(["Julie MORIN", "Olivier MEYER", "Pierre CHEVALIER"]);
    expect(await compteursEntretiens(M1046)).toMatchObject({ aTraiter: 3 });
  });
  it("étape 2 : 1046 remplit 3 compétences et 3 objectifs ; 33/33/33 refusé (99 %), puis 40/30/30 : Soumis", async () => {
    const f = await ficheEntretien(M1046, e1042);
    const comps = (f as { entretien: { competences: { rang: number }[] } }).entretien.competences;
    expect(comps).toHaveLength(3);
    const saisie = { bilan_evaluateur: "Très bonne année.", competences: comps.map((c) => ({ rang: c.rang, note: 4, commentaire: "Solide" })), evaluation_globale: 4, objectifs: OBJ([33, 33, 33]) };
    expect(await enregistrerEntretien(M1046, e1042, saisie)).toMatchObject({ statut: "ok", etat: "en_cours" });
    expect(await soumettreEntretien(M1046, e1042)).toMatchObject({ statut: "echec", message: "La somme des poids fait 99 % : elle doit faire 100 %." });
    expect((await ficheEntretien(M1046, e1042) as { entretien: { statut: string } }).entretien.statut).toBe("en_cours");
    expect(await enregistrerEntretien(M1046, e1042, { objectifs: OBJ([40, 30, 30]) })).toMatchObject({ statut: "ok" });
    expect(await soumettreEntretien(M1046, e1042)).toMatchObject({ statut: "ok" });
  });
  it("RG-ENT-09 : 1042 est notifiée ; « Finalisé » avant la prise de connaissance est refusé", async () => {
    const mes = (await listeEntretiens(C1042, "mes")) as { lignes: { notification: string | null; statutLibelle: string }[] };
    expect(mes.lignes[0]).toMatchObject({ statutLibelle: "Soumis", notification: "Ton entretien est prêt à lire" });
    expect(await compteursEntretiens(C1042)).toMatchObject({ aLire: 1 });
    expect(await finaliserEntretien(M1046, e1042)).toMatchObject({ statut: "echec", message: "La personne évaluée doit d'abord prendre connaissance." });
  });
  it("étape 3 : 1042 commente, coche « Vu et pris connaissance » ; 1046 clique « Finalisé » : Signé, deux dates, plus rien ne se modifie", async () => {
    expect(await enregistrerEntretien(C1042, e1042, { commentaire_evalue: "Merci pour cet échange.", accord_evalue: "accord" })).toMatchObject({ statut: "ok" });
    expect(await prendreConnaissance(C1042, e1042)).toMatchObject({ statut: "ok" });
    expect(await finaliserEntretien(M1046, e1042)).toMatchObject({ statut: "ok" });
    const f = (await ficheEntretien(C1042, e1042)) as { entretien: { statutLibelle: string; vuLe: string; finaliseLe: string; evaluationLibelle: string; droits: { pdf: boolean } } };
    expect(f.entretien).toMatchObject({ statutLibelle: "Signé", evaluationLibelle: "Dépasse les attentes", droits: { pdf: true } });
    expect(f.entretien.vuLe && f.entretien.finaliseLe).toBeTruthy();
    for (const c of [M1046, C1042, RH]) expect(await enregistrerEntretien(c, e1042, { bilan_evaluateur: "x", bilan_evalue: "x" })).not.toMatchObject({ statut: "ok" });
  });
  it("étape 3 : le PDF « document officiel » est disponible, sans Jules ni potentiel, avec la mention fictive et les deux dates (RG-ENT-10, C3)", async () => {
    const d = await donneesPdf(C1042, e1042);
    expect(d.statut).toBe("ok");
    const e = (d as { entretien: Parameters<typeof genererPdfEntretien>[0] }).entretien;
    const pdf = genererPdfEntretien(e, new Date());
    const texte = Buffer.from(pdf).toString("latin1");
    expect(texte.startsWith("%PDF-1.4")).toBe(true);
    expect(texte).toContain("Document fictif");
    expect(texte).toContain("Olivier BERTRAND");
    expect(texte).toContain("Julie MORIN");
    expect(texte).toContain("Dépasse les attentes");
    expect(texte).toContain("Total des poids : 100 %");
    for (const interdit of ["Jules", "otentiel", "9-box", "Image"]) expect(texte).not.toContain(interdit);
    expect((await db.query("select count(*)::int n from journal_entretiens where evenement='export_pdf'")).rows[0]).toMatchObject({ n: 1 });
  });
  it("CT-ENT-19 : PDF d'un entretien non signé, ou de l'entretien d'un tiers : refus", async () => {
    expect((await donneesPdf(M1046, e1047)).statut).toBe("refuse");
    expect((await donneesPdf(C1047, e1042)).statut).toBe("refuse");
    expect((await donneesPdf(C1047, "pas-un-identifiant")).statut).toBe("refuse");
  });
  it("RG-ENT-12 : 1 signé sur 15 = 7 % ; après la clôture le non signé est retardataire avec son évaluateur", async () => {
    const s = (await suiviCampagne(RH, campagne)) as { suivi: { campagne: { pourcent: number; signes: number }; lignes: { evalue: string; evaluateur: string; statutLibelle: string }[]; managersIncomplets: { id: number; restants: number }[] } };
    expect(s.suivi.campagne).toMatchObject({ pourcent: 7, signes: 1 });
    expect(s.suivi.lignes).toHaveLength(15);
    expect(s.suivi.managersIncomplets.find((m) => m.id === 1044)).toMatchObject({ restants: 4 }); // 1049, 1051 (freelances), 1056, 1058
    expect(s.suivi.managersIncomplets.find((m) => m.id === 1046)).toMatchObject({ restants: 2 });
    expect(s.suivi.managersIncomplets.find((m) => m.id === 1094)).toMatchObject({ restants: 3 });
  });
});

describe("Objectifs et historique (RG-ENT-15, 17, C1)", () => {
  it("1042 voit ses objectifs et peut les mettre à jour ; l'historique garde l'auteur", async () => {
    const b = await blocEntretiensFiche(C1042, 1042);
    expect(b?.objectifs?.liste).toHaveLength(3);
    expect(b?.objectifs?.peutMettreAJour).toBe(true);
    const id = b!.objectifs!.liste[0].id;
    expect(await majObjectif(C1042, id, "en_cours", "Démarré")).toMatchObject({ statut: "ok" });
    const b2 = await blocEntretiensFiche(C1042, 1042);
    expect(b2?.objectifs?.liste[0]).toMatchObject({ statutLibelle: "En cours", commentaire: "Démarré", historique: [{ ancien: "Non démarré", nouveau: "En cours" }] });
  });
  it("C1, RG-ENT-30 / CT-ENT-17, CT-ALIGN-08 : 1094 (subordonné indirect) ne lit ni ne modifie ; le RH lit sans modifier ; un tiers n'y a pas accès", async () => {
    const lecture = await blocEntretiensFiche(M1046, 1042);
    expect(lecture?.objectifs?.peutMettreAJour).toBe(true);
    expect((await blocEntretiensFiche(RH, 1042))?.objectifs?.peutMettreAJour).toBe(false);
    const id = lecture!.objectifs!.liste[1].id;
    for (const c of [M1094, RH, C1047, M1043]) expect(await majObjectif(c, id, "atteint", "")).toEqual({ statut: "refuse" });
    expect(await blocEntretiensFiche(M1094, 1042)).toBeNull();   // hors de son équipe (RG-GTA-142)
    expect(await blocEntretiensFiche(M1043, 1042)).toBeNull();   // hors de son équipe
    expect(await blocEntretiensFiche(C1047, 1042)).toBeNull();
    expect(await majObjectif(M1046, id, "atteint", "")).toMatchObject({ statut: "ok" });   // l'évaluateur d'origine
  });
  it("RG-ENT-15, RG-ENT-30 : synthèse de l'équipe de 1046 par statut ; 1094 ne compte pas 1042 (hors équipe)", async () => {
    const s = await syntheseObjectifs(M1046);
    expect(s).toMatchObject({ total: 3, parStatut: { en_cours: 1, atteint: 1, non_demarre: 1 } });
    expect(await syntheseObjectifs(M1094)).toMatchObject({ total: 0 });
    expect(await syntheseObjectifs(C1042)).toBeNull();
  });
  it("RG-ENT-17 : un seul entretien signé : aucune évolution ; la fiche ne contient ni potentiel ni case (CT-ENT-04, C3)", async () => {
    const b = await blocEntretiensFiche(C1042, 1042);
    expect(b?.historique).toEqual([expect.objectContaining({ campagne: "Entretien annuel 2027", evaluation: "Dépasse les attentes", evolution: null })]);
    expect(JSON.stringify(b)).not.toMatch(/potentiel|9-box|case/i);
    expect((await blocEntretiensFiche(M1046, 1047))?.historique).toEqual([]);
  });
});

describe("Potentiel et 9-box (RG-ENT-18, 19, C2)", () => {
  it("étape 4 : 1091 saisit le potentiel 3 de 1042 ; sa case est « performance forte / potentiel fort » ; 1047 n'est pas positionnée", async () => {
    expect(await saisirPotentiel(RH, 1042, 3)).toMatchObject({ statut: "ok" });
    const g = (await grille9box(RH, "VENTES")) as { grille: { cases: { id: number }[][][]; nonPositionnes: { id: number; manque: string }[]; talents: { id: number }[] } };
    expect(g.grille.cases[2][2].map((p) => p.id)).toEqual([1042]);
    expect(g.grille.talents.map((p) => p.id)).toEqual([1042]);
    expect(g.grille.nonPositionnes.find((p) => p.id === 1047)?.manque).toBe("entretien et potentiel manquants");
  });
  it("CT-ENT-03 / 14 : 1042 (collaborateur) et un RH en vue Collaborateur n'obtiennent rien : refus", async () => {
    expect(await grille9box(C1042, null)).toEqual({ statut: "refuse" });
    expect(await grille9box(ctx(1091, "RH_ADMIN", "collaborateur"), null)).toEqual({ statut: "refuse" });
    expect(await saisirPotentiel(C1042, 1042, 3)).toEqual({ statut: "refuse" });
    expect(await listeCampagnes(ctx(1091, "RH_ADMIN", "collaborateur"))).toEqual({ statut: "refuse" });
    expect(await ficheEntretien(ctx(1091, "RH_ADMIN", "collaborateur"), e1042)).toEqual({ statut: "refuse" });
  });
  it("CT-ENT-11 / 12 : 1046 ne saisit pas le potentiel ; 1095 (RH) ne saisit pas le sien et ne se voit pas dans la grille (C2)", async () => {
    expect(await saisirPotentiel(M1046, 1042, 3)).toEqual({ statut: "refuse" });
    expect(await saisirPotentiel(RH2, 1095, 3)).toMatchObject({ statut: "echec", message: "Tu ne peux pas saisir ton propre potentiel." });
    const g = (await grille9box(RH2, null)) as { grille: { nonPositionnes: { id: number }[]; saisie: { id: number }[] } };
    expect(g.grille.nonPositionnes.map((p) => p.id)).not.toContain(1095);
    expect(g.grille.saisie.map((p) => p.id)).not.toContain(1095);
    expect(await saisirPotentiel(RH, 1042, 4)).toMatchObject({ statut: "echec", code: "ENT_POTENTIEL_BORNES" });
  });
  it("CT-ENT-13 : 1043 voit sa ligne (1048, 1052, 1055, 1057, 1060) sans sa propre case ni les personnes hors de sa ligne", async () => {
    const g = (await grille9box(M1043, null)) as { grille: { nonPositionnes: { id: number }[]; cases: { id: number }[][][]; saisie: unknown; peutSaisir: boolean } };
    expect(g.grille.nonPositionnes.map((p) => p.id)).toEqual([1048, 1052, 1055, 1057, 1060]);
    expect(g.grille.cases.flat(2)).toEqual([]);
    expect(g.grille.saisie).toBeNull();
    expect(g.grille.peutSaisir).toBe(false);
  });
});

describe("Contournements de droits (CT-ENT-01 à 25)", () => {
  it("CT-ENT-01/02/05 : 1042 n'ouvre pas, ne lit pas et n'écrit pas l'entretien de 1047", async () => {
    expect(await ficheEntretien(C1042, e1047)).toEqual({ statut: "refuse" });
    expect(await enregistrerEntretien(C1042, e1047, { bilan_evalue: "x" })).toEqual({ statut: "refuse" });
    expect(await soumettreEntretien(C1042, e1047)).toEqual({ statut: "refuse" });
  });
  it("CT-ENT-05 : avant « Soumis », la personne évaluée ne reçoit ni notes ni évaluation globale ni objectifs", async () => {
    expect(await enregistrerEntretien(M1046, e1047, { bilan_evaluateur: "Secret manager", evaluation_globale: 2, objectifs: OBJ([40, 30, 30]) })).toMatchObject({ statut: "ok" });
    const f = (await ficheEntretien(C1047, e1047)) as unknown as { entretien: Record<string, unknown> };
    expect(f.entretien).toMatchObject({ masque: true, bilanEvaluateur: null, evaluationGlobale: null, competences: [], objectifs: [] });
    expect(JSON.stringify(f)).not.toContain("Secret manager");
  });
  it("CT-ENT-09 / RG-ENT-30 : 1094 ne lit plus l'entretien de 1047 (subordonné indirect) ; le RH le lit sans pouvoir soumettre ; 1043 ne le lit pas", async () => {
    expect(await ficheEntretien(M1094, e1047)).toEqual({ statut: "refuse" });
    expect(await enregistrerEntretien(M1094, e1047, { bilan_evaluateur: "x" })).toEqual({ statut: "refuse" });
    expect(await ficheEntretien(RH, e1047)).toMatchObject({ statut: "ok", entretien: { role: "lecture", droits: { soumettre: false, finaliser: false, editerEvaluateur: false } } });
    expect(await soumettreEntretien(RH, e1047)).toMatchObject({ statut: "echec", message: "Tu n'es pas l'évaluateur de cet entretien." });
    expect(await ficheEntretien(M1043, e1047)).toEqual({ statut: "refuse" });
  });
  it("CT-ENT-15 : un manager ne crée ni ne lance de campagne ; CT-ENT-10 : on n'évalue pas son propre entretien", async () => {
    expect(await creerCampagne(M1043, { nom: "X", type: "annuel", debut: "2027-01-01", cloture: "2027-02-01" })).toEqual({ statut: "refuse" });
    expect(await lancerCampagne(M1043, campagne)).toEqual({ statut: "refuse" });
    const e1043 = await idEntretien(1043);
    expect(await ficheEntretien(M1043, e1043)).toMatchObject({ entretien: { role: "evalue" } });
    expect(await soumettreEntretien(M1043, e1043)).toMatchObject({ statut: "echec" });
    expect(await ficheEntretien(M1094, e1043)).toMatchObject({ entretien: { role: "evaluateur" } });
  });
  it("RG-ENT-01 : clôture avant le début refusée avec message ; rien n'est enregistré", async () => {
    const avant = (await db.query("select count(*)::int n from campagnes_entretien")).rows[0];
    expect(await creerCampagne(RH, { nom: "Test", type: "annuel", debut: "2027-01-04", cloture: "2026-12-31", population: "tous" })).toMatchObject({ statut: "echec", champs: { cloture: "La date de clôture doit être après la date de début." } });
    expect((await db.query("select count(*)::int n from campagnes_entretien")).rows[0]).toEqual(avant);
  });
  it("CT-ENT-22, RG-ENT-27 : les freelances 1049 et 1051 ont un entretien (évaluateur 1044) ; les inactifs 1050 et 1053 n'en ont pas", async () => {
    const r = (await db.query("select id_evalue, id_evaluateur from entretiens where id_evalue in (1049, 1050, 1051, 1053) order by id_evalue")).rows;
    expect(r).toEqual([{ id_evalue: 1049, id_evaluateur: 1044 }, { id_evalue: 1051, id_evaluateur: 1044 }]);
  });
  it("CT-ENT-25 : un réimport qui change le manager retire l'entretien non signé à l'ancien évaluateur ; le signé garde son évaluateur", async () => {
    await db.query("update collaborateurs set id_manager = 1044 where id_collaborateur in (1047, 1042)");
    const reali = (await listeEntretiens(M1046, "a_realiser")) as { lignes: { evalue: string }[] };
    expect(reali.lignes.map((x) => x.evalue)).toEqual(["Olivier MEYER", "Julie MORIN"]);   // 1047 n'est plus à lui ; 1042 (signé) reste
    expect(await ficheEntretien(M1046, e1047)).toEqual({ statut: "refuse" });             // hors de sa ligne : plus aucune lecture
    expect(await ficheEntretien(ctx(1044, "MANAGER", "manager"), e1047)).toMatchObject({ entretien: { role: "evaluateur" } });
    expect((await db.query("select id_evaluateur from entretiens where id=$1", [e1042])).rows[0]).toEqual({ id_evaluateur: 1046 });
  });
  it("RG-ENT-30 point 2 : après le réimport, 1042 est dans l'équipe de 1044, qui met à jour ses objectifs sans être l'évaluateur ; 1046 (évaluateur d'origine) aussi ; 1094 non", async () => {
    const M1044 = ctx(1044, "MANAGER", "manager");
    const bloc = await blocEntretiensFiche(M1044, 1042);
    expect(bloc?.objectifs?.peutMettreAJour).toBe(true);
    const id = bloc!.objectifs!.liste[2].id;
    expect(await majObjectif(M1044, id, "en_cours", "Point d'étape")).toMatchObject({ statut: "ok" });
    expect(await majObjectif(M1046, id, "atteint", "")).toMatchObject({ statut: "ok" });
    expect(await majObjectif(M1094, id, "non_atteint", "")).toEqual({ statut: "refuse" });
    const h = (await blocEntretiensFiche(M1044, 1042))!.objectifs!.liste[2].historique.map((x) => x.auteur);
    expect(h).toContain("P N1044"); // l'historique garde l'auteur (le manager de l'équipe)
  });
  it("RG-ENT-14 : l'évalué inactif passe en « Non réalisé — départ » : disparaît du pourcentage et des listes du manager, lisible du seul RH", async () => {
    await db.query("update collaborateurs set date_fin_contrat = '2024-01-31' where id_collaborateur = 1055");
    const s = (await suiviCampagne(RH, campagne)) as { suivi: { campagne: { total: number }; lignes: { evalue: string; statutLibelle: string }[] } };
    expect(s.suivi.campagne.total).toBe(14);
    expect(s.suivi.lignes.find((l) => l.evalue === "Claire BONNET")?.statutLibelle).toBe("Non réalisé — départ");
    const id = await idEntretien(1055);
    expect(await ficheEntretien(RH, id)).toMatchObject({ statut: "ok" });
    expect(await ficheEntretien(M1043, id)).toEqual({ statut: "refuse" });
  });
  it("C4 : le journal ne contient aucun des textes saisis", async () => {
    const tout = JSON.stringify((await db.query("select * from journal_entretiens")).rows);
    for (const secret of ["Très bonne année", "Merci pour cet échange", "Démarré", "Secret manager", "Solide"]) expect(tout).not.toContain(secret);
    const evts = (await db.query("select distinct evenement from journal_entretiens")).rows.map((r) => (r as { evenement: string }).evenement);
    for (const e of ["campagne_creee", "campagne_lancee", "soumis", "vu", "finalise", "potentiel_saisi", "evaluateur_recalcule", "acces_refuse", "export_pdf"]) expect(evts).toContain(e);
  });
});

describe("RG-ENT-29 : signalement « parcours professionnel dû » (bonus CDC §8.1)", () => {
  it("campagne de parcours pour VENTES : la liste annonce le nombre de dus, le suivi marque chaque ligne « Dû — … » ; une campagne annuelle n'a rien ; un manager est refusé", async () => {
    const c = await creerCampagne(RH, { nom: "Parcours VENTES", type: "parcours", debut: "2027-01-04", cloture: "2027-06-30", population: "service", valeur: "VENTES" });
    const id = (c as { id: string }).id;
    const l = (await listeCampagnes(RH)) as { campagnes: { id: string; type: string; parcoursDus: number | null }[] };
    const camp = l.campagnes.find((x) => x.id === id)!;
    expect(camp.parcoursDus).toBeGreaterThan(0); // aucun entretien de parcours signé dans le jeu : tous les actifs ont un entretien dû
    expect(l.campagnes.filter((x) => x.type === "annuel").every((x) => x.parcoursDus === null)).toBe(true);
    expect((await lancerCampagne(RH, id)).statut).toBe("ok");
    const s = (await suiviCampagne(RH, id)) as { suivi: { campagne: { parcoursDus: number }; lignes: { parcoursDu: string | null; statut: string }[] } };
    const actives = s.suivi.lignes.filter((x) => x.statut !== "non_realise_depart");
    expect(actives.every((x) => x.parcoursDu?.startsWith("Dû — "))).toBe(true);
    expect(s.suivi.campagne.parcoursDus).toBe(camp.parcoursDus);
    expect(await suiviCampagne(M1043, id)).toEqual({ statut: "refuse" }); // CT-ALIGN-09
  });
});
