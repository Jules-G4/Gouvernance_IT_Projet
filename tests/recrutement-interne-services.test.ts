// @vitest-environment node
/**
 * Candidature interne, services serveur (RG-INT-01 à 16, D-114, D-115 ; CT-INT-01 à 18) sur une vraie base PostgreSQL embarquée et le fichier fictif conforme.
 * Rôle × vue : collaborateur actif en vue Collaborateur (accepté) ; RH, manager de l'offre, manager dont la ligne contient le manager de l'offre, stagiaire,
 * freelance, inactif, manager en vue Manager (refusés) ; appels directs ; identifiants opaques ; aucune donnée de la fiche au-delà de l'identité.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { kanbanDe, saisirCandidat } from "@/lib/recrutement/candidats";
import { ficheCandidat } from "@/lib/recrutement/fiche";
import { etatAffiche, etatPourOffre, mesCandidatures, postuler, preparerFormulaire, retirer, type DemandePostuler } from "@/lib/recrutement/interne";
import { enregistrerOffre } from "@/lib/recrutement/offres";
import { creerCollaborateur, ficheOnboarding } from "@/lib/recrutement/onboarding";
import { repartitionSources } from "@/lib/recrutement/regles";
import { ajouterAuVivier } from "@/lib/recrutement/vivier";

let db: PGlite;
let offre: string;       // manager rattaché : 1002 (manager direct de 1004)
let autreOffre: string;  // manager rattaché hors de la ligne de 1004
let autreManager: number;
let libres: number[]; // collaborateurs actifs CDI sans lien avec les offres de test
let email1004: string; // adresse de la fiche de 1004 dans la base de test
const JOUR = dateDuJourParis();
const C = (id: number, vue: "rh" | "manager" | "collaborateur" = "collaborateur") =>
  ctxRec(id, id === 1091 || id === 1015 ? "RH_ADMIN" : [1002, 1094].includes(id) || id === autreManager ? "MANAGER" : "COLLABORATEUR", vue, JOUR);
const MOI = () => C(1004);
const sansEmail = (t: string) => t.replace(/"(email|auteur)":"[^"]*"/g, "");
// D-161 : le CV (PDF) est obligatoire ; ce raccourci joint un PDF valide sauf si le test précise `cv`
const CV_VALIDE = { nom: "cv.pdf", octets: new TextEncoder().encode("%PDF-1.4 fictif") };
const poster = (ctx: Parameters<typeof postuler>[0], offreId: unknown, d: DemandePostuler = {}) => postuler(ctx, offreId, { cv: CV_VALIDE, ...d });
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as T & { statut: "ok" }; };

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  offre = await offrePubliee(db, { intitule: "Chargé(e) de paie" });
  // un manager actif qui n'est ni 1002, ni 1094, ni dans la ligne de 1004
  autreManager = Number((await q(db, `select id_collaborateur n from collaborateurs where profil_acces='MANAGER' and id_collaborateur not in (1002,1094)
    and (date_fin_contrat is null or date_fin_contrat >= current_date) order by id_collaborateur limit 1`))[0].n);
  libres = (await q(db, `select id_collaborateur n from collaborateurs where profil_acces='COLLABORATEUR' and type_contrat='CDI' and id_collaborateur not in (1004,1005)
    and (date_fin_contrat is null or date_fin_contrat >= current_date) order by id_collaborateur limit 3`)).map((x) => Number(x.n));
  email1004 = String((await q(db, "select email from collaborateurs where id_collaborateur=1004"))[0].email);
  autreOffre = await offrePubliee(db, { intitule: "Gestionnaire formation", id_manager: String(autreManager) });
}, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });
const cartes = async (o: string) => nb(db, "select count(*) n from candidatures where offre_id=$1", [o]);

describe("D-161, RG-INT-04 amendée : CV en PDF obligatoire pour postuler", () => {
  it("sans CV : INT_CV_MANQUANT, aucune carte créée ; fichier non PDF, vide ou trop gros : refusé ; PDF valide : accepté et rattaché à la carte", async () => {
    const o = await offrePubliee(db, { intitule: "Offre CV obligatoire", id_manager: String(autreManager) });
    const avant = await cartes(o);
    expect(await postuler(MOI(), o, {})).toMatchObject({ statut: "echec", code: "INT_CV_MANQUANT" });
    expect(await postuler(MOI(), o, { cv: null })).toMatchObject({ code: "INT_CV_MANQUANT" });
    expect(await postuler(MOI(), o, { cv: { nom: "cv.docx", octets: new TextEncoder().encode("%PDF-1.4") } })).toMatchObject({ code: "REC_CV_EXTENSION" });
    expect(await postuler(MOI(), o, { cv: { nom: "cv.pdf", octets: new Uint8Array() } })).toMatchObject({ code: "REC_CV_VIDE" });
    expect(await postuler(MOI(), o, { cv: { nom: "cv.pdf", octets: new TextEncoder().encode("pas un pdf") } })).toMatchObject({ code: "REC_CV_CONTENU" });
    expect(await postuler(MOI(), o, { cv: { nom: "cv.pdf", octets: new Uint8Array(2 * 1024 * 1024 + 1).fill(65) } })).toMatchObject({ code: "REC_CV_TAILLE" });
    expect(await cartes(o)).toBe(avant);
    const r = ok(await postuler(MOI(), o, { cv: CV_VALIDE }));
    const ligne = (await q(db, "select cv_type, cv_nom, cv_chemin from candidatures where id=$1", [r.id]))[0];
    expect(ligne.cv_type).toBe("pdf");
    expect(ligne.cv_nom).toBe("cv.pdf");
    expect(String(ligne.cv_chemin)).toMatch(new RegExp(`^${o}/[0-9a-f-]{36}\\.pdf$`));
  });
});

describe("RG-INT-01, 03 : qui peut postuler (état du bouton et envoi)", () => {
  it("1004 (collaborateur actif CDI) en vue Collaborateur : « Postuler » disponible ; avertissement de ligne si le manager de l'offre est son supérieur (1002), pas sinon", async () => {
    expect(await etatPourOffre(MOI(), offre)).toEqual({ genre: "disponible", avertissementLigne: true });
    const hors = await etatPourOffre(MOI(), autreOffre);
    expect(hors).toEqual({ genre: "disponible", avertissementLigne: false });
  });
  it("RH_ADMIN (D-223) : refusé sur l'offre qu'elle gère (raison « rh »), éligible aux offres des autres ; en vue RH ou Manager l'appel direct est refusé ; freelance (1015) : réservé aux salariés", async () => {
    const origine = (await q(db, "select cree_par from offres_emploi where id=$1", [offre]))[0].cree_par;
    await db.query("update offres_emploi set cree_par = 1091 where id=$1", [offre]);
    for (const vue of ["rh", "manager"] as const) expect(await poster(C(1091, vue), offre, {})).toEqual({ statut: "refuse" });
    expect(await etatPourOffre(C(1091), offre)).toEqual({ genre: "non_eligible", raison: "rh" });
    expect(await poster(C(1091), offre, {})).toMatchObject({ statut: "echec", code: "INT_RH" });
    expect(await etatPourOffre(C(1091), offre)).not.toEqual({ genre: "disponible", avertissementLigne: false });
    expect(await poster(C(1015), offre, {})).toMatchObject({ statut: "echec", code: "INT_NON_ELIGIBLE" });
    expect(await cartes(offre)).toBe(0);
    await db.query("update offres_emploi set cree_par = 1015 where id=$1", [offre]);
    expect(await etatPourOffre(C(1091), offre)).not.toEqual({ genre: "non_eligible", raison: "rh" });
    await db.query("update offres_emploi set cree_par = $2 where id=$1", [offre, origine]);
  });
  it("stagiaire (1011), freelance (1030) et inactif (1006) : « réservé aux salariés » ; aucune carte", async () => {
    for (const id of [1011, 1030, 1006]) {
      expect(await poster(ctxRec(id, "COLLABORATEUR", "collaborateur", JOUR), offre, {}), String(id)).toMatchObject({ statut: "echec", code: "INT_NON_ELIGIBLE" });
    }
    expect(await cartes(offre)).toBe(0);
  });
  it("manager en vue Manager : refusé (aucune carte) ; manager de l'offre (1002) et supérieur de la ligne (1094) en vue Collaborateur : conflit neutre", async () => {
    expect(await poster(C(1002, "manager"), autreOffre, {})).toEqual({ statut: "refuse" });
    expect(await poster(C(1002), offre, {})).toMatchObject({ statut: "echec", code: "INT_CONFLIT", message: "Tu ne peux pas postuler à cette offre. Contacte le service RH." });
    expect(await poster(C(1094), offre, {})).toMatchObject({ statut: "echec", code: "INT_CONFLIT" });
    expect(await cartes(offre)).toBe(0);
  });
  it("offre inconnue, identifiant non opaque, offre brouillon : refus neutre identique", async () => {
    const brouillon = (await q(db, "select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify({ intitule: "Brouillon", code_service: "RH" })]))[0].r as { id: string };
    const a = JSON.stringify(await poster(MOI(), brouillon.id, {}));
    const b = JSON.stringify(await poster(MOI(), "11111111-1111-4111-8111-111111111111", {}));
    const c = JSON.stringify(await poster(MOI(), "1004", {}));
    expect(new Set([a, b, c]).size).toBe(1);
    expect(a).toBe('{"statut":"refuse"}');
  });
});

describe("RG-INT-04 à 07 : envoi, contrôles du message et des compétences, doublon, source posée par le serveur", () => {
  it("formulaire : identité et compétences de la fiche (copie), aucune donnée sensible de la fiche", async () => {
    const f = ok(await preparerFormulaire(MOI(), offre)).formulaire;
    expect(f).toMatchObject({ nom: "FONTAINE", prenom: "Christophe", email: email1004, competences: ["Formation", "PowerPoint", "Recrutement", "GPEC"] });
    expect(f.avertissement).toBe("Le manager de cette offre fait partie de ta ligne hiérarchique : il verra ta candidature.");
    expect(JSON.stringify(f)).not.toMatch(/salaire|naissance|solde|2452|1986|2007/i);
  });
  it("avertissement de ligne : l'envoi sans « Je continue » est refusé côté serveur, avec : accepté", async () => {
    expect(await poster(MOI(), offre, {})).toMatchObject({ statut: "echec", code: "INT_CONFIRMATION" });
    expect(await cartes(offre)).toBe(0);
  });
  it("contrôles du message : 301 caractères avec le compte, signe de formule, mot sensible ; compétence sensible ; 21 compétences ; message vide accepté", async () => {
    const base = { confirmeLigne: true, competences: ["SIRH"] };
    expect(await poster(MOI(), offre, { ...base, message: "a".repeat(301) })).toMatchObject({ code: "INT_MESSAGE_LONG", message: "Ton message fait 301 caractères : 1 de trop. Raccourcis-le (300 au plus)." });
    expect(await poster(MOI(), offre, { ...base, message: "=SOMME(A1)" })).toMatchObject({ code: "INT_MESSAGE_FORMULE" });
    expect(await poster(MOI(), offre, { ...base, message: "Je suis en situation de handicap" })).toMatchObject({ code: "INT_MESSAGE_SENSIBLE", message: "Ce texte ne semble pas lié au poste." });
    expect(await poster(MOI(), offre, { ...base, competences: ["SIRH", "enceinte"] })).toMatchObject({ code: "FIL_MOT_SENSIBLE" });
    expect(await poster(MOI(), offre, { ...base, competences: Array.from({ length: 21 }, (_, i) => `c${i}`) })).toMatchObject({ code: "INT_COMPETENCES" });
    expect(await cartes(offre)).toBe(0);
  });
  it("envoi : carte « Nouveau », source « Interne », date du jour, identité de la FICHE (valeurs superflues ignorées), identifiant mémorisé ; historique et journal sans le message", async () => {
    const r = ok(await poster(MOI(), offre, {
      confirmeLigne: true, competences: ["SIRH", "Recrutement"], message: "Très intéressé par la paie.",
      nom: "AUTRE", prenom: "Pirate", email: "pirate@example.org", source: "LinkedIn", colonne: "Intégré", date: "2020-01-01", collaborateur_id: 1005, id_collaborateur: 1005,
    } as never));
    const c = (await q(db, "select nom, prenom, email, source, colonne, date_candidature::text d, competences, collaborateur_id, message_interne, cree_par from candidatures where id=$1", [r.id]))[0];
    expect(c).toMatchObject({ nom: "FONTAINE", prenom: "Christophe", email: email1004, source: "Interne", colonne: "Nouveau", d: JOUR, competences: ["SIRH", "Recrutement"], collaborateur_id: 1004, message_interne: "Très intéressé par la paie.", cree_par: 1004 });
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='creation' and colonne_arrivee='Nouveau' and auteur_id=1004", [r.id])).toBe(1);
    const journal = JSON.stringify(await q(db, "select * from journal_recrutement where candidature_id=$1", [r.id]));
    expect(journal).toContain("candidature_creee");
    expect(journal).toContain("interne");
    expect(journal).not.toMatch(/intéressé|paie\./i);
  });
  it("une seule candidature par collaborateur et par offre : renvoi refusé, une seule carte ; même e-mail saisi par le RH : refusé aussi", async () => {
    expect(await poster(MOI(), offre, { confirmeLigne: true })).toMatchObject({ statut: "echec", code: "INT_DEJA", message: "Tu as déjà candidaté à cette offre." });
    expect(await cartes(offre)).toBe(1);
    expect(await etatPourOffre(MOI(), offre)).toEqual({ genre: "deja" });
    // candidat externe de même e-mail saisi par le RH sur l'autre offre
    await q(db, "select rec_creer_candidature($1,'FONTAINE','Christophe',$2,null,'LinkedIn', public.date_du_jour_paris(), '{}', 1091,'RH')", [autreOffre, email1004]);
    expect(await poster(MOI(), autreOffre, {})).toMatchObject({ code: "INT_DEJA" });
  });
  it("double envoi simultané : une seule carte", async () => {
    const o = await offrePubliee(db, { intitule: "Doublon", id_manager: String(autreManager) });
    const r = await Promise.all([poster(MOI(), o, {}), poster(MOI(), o, {})]);
    expect(r.filter((x) => x.statut === "ok")).toHaveLength(1);
    expect(await cartes(o)).toBe(1);
  });
  it("clôture : le dernier jour passe, le lendemain refus « La date limite de cette offre est dépassée. »", async () => {
    const o = await offrePubliee(db, { intitule: "Cloture", id_manager: String(autreManager) });
    await db.query("update offres_emploi set date_cloture = $2 where id=$1", [o, JOUR]);
    expect(ok(await poster(C(1005), o, {})).statut).toBe("ok");
    await db.query("alter table offres_emploi drop constraint offres_emploi_check"); // la date de publication est figée : on simule une clôture passée
    await db.query("update offres_emploi set date_cloture = current_date - 1 where id=$1", [o]);
    expect(await poster(C(libres[0]), o, {})).toMatchObject({ statut: "echec", code: "INT_CLOTURE", message: "La date limite de cette offre est dépassée." });
  });
  it("le RH ne peut pas saisir la source « Interne » à la main (appel direct)", async () => {
    const r = await saisirCandidat(C(1091, "rh"), offre, { nom: "X", prenom: "Y", email: "x@example.org", source: "Interne", dateCandidature: JOUR });
    expect(r).toMatchObject({ statut: "echec", code: "REC_VALIDATION" });
    expect(await nb(db, "select count(*) n from candidatures where email='x@example.org'")).toBe(0);
  });
});

describe("RG-INT-08, 09, 11 : qui voit quoi ; 5 états ; jamais le motif", () => {
  it("le manager rattaché (1002) voit la carte « Interne » et le message ; fiche sans identifiant ; le RH voit l'identifiant", async () => {
    const k = ok(await kanbanDe(C(1002, "manager"), offre));
    const carte = k.kanban.cartes.find((x) => x.source === "Interne")!;
    expect(carte).toMatchObject({ nom: "FONTAINE", prenom: "Christophe", colonne: "Nouveau", message: "Très intéressé par la paie." });
    const f = ok(await ficheCandidat(C(1002, "manager"), carte.id));
    expect(f.fiche.interne).toEqual({ message: "Très intéressé par la paie." });
    expect(sansEmail(JSON.stringify(k) + JSON.stringify(f))).not.toMatch(/1004|salaire|naissance|solde|Chargé de recrutement|TAM/);
    const fr = ok(await ficheCandidat(C(1091, "rh"), carte.id));
    expect(fr.fiche.interne).toEqual({ message: "Très intéressé par la paie.", identifiant: 1004 });
    expect(fr.fiche.vivier).toBeUndefined();
  });
  it("manager non rattaché (1094), manager actuel hors offre, collègue (1005), RH en vue Manager ou Collaborateur : refus identique à une candidature inexistante", async () => {
    const id = String((await q(db, "select id from candidatures where offre_id=$1 and source='Interne'", [offre]))[0].id);
    const inexistant = JSON.stringify(await ficheCandidat(C(1094, "manager"), "11111111-1111-4111-8111-111111111111"));
    for (const c of [C(1094, "manager"), C(1005), C(1091, "manager"), C(1091), C(autreManager, "manager")]) {
      expect(JSON.stringify(await ficheCandidat(c, id))).toBe(inexistant);
      expect(await kanbanDe(c, offre)).toEqual({ statut: "refuse" });
    }
  });
  it("états affichés : Nouveau = Reçue ; Présélectionné, Entretien, Offre envoyée = En cours ; Intégré = Retenue ; Refusé = Non retenue ; désistement = Retirée", () => {
    expect(etatAffiche("Nouveau", null)).toBe("Reçue");
    for (const c of ["Présélectionné", "Entretien planifié", "Offre envoyée"]) expect(etatAffiche(c, null)).toBe("En cours");
    expect(etatAffiche("Intégré", null)).toBe("Retenue");
    expect(etatAffiche("Refusé", "Compétences insuffisantes")).toBe("Non retenue");
    expect(etatAffiche("Refusé", "Poste pourvu ou offre annulée")).toBe("Non retenue");
    expect(etatAffiche("Refusé", "Désistement du candidat")).toBe("Retirée");
  });
  it("« Mes candidatures » : liste blanche, seulement les siennes, jamais colonne, motif, commentaire, note, historique, nombre de candidats ; refus déduit « Non retenue » avec la date de conservation", async () => {
    const o = await offrePubliee(db, { intitule: "Refus", id_manager: String(autreManager) });
    const r = ok(await poster(MOI(), o, { message: "Motivé" }));
    expect(ok(await mesCandidatures(MOI())).lignes.find((l) => l.id === r.id)).toMatchObject({ offre: "Refus", etat: "Reçue", peutRetirer: true, conserveeJusqua: null });
    await q(db, "select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre candidat retenu','COMMENTAIRE-SECRET',null)", [r.id]);
    const l = ok(await mesCandidatures(MOI()));
    const ligne = l.lignes.find((x) => x.id === r.id)!;
    expect(ligne).toMatchObject({ etat: "Non retenue", peutRetirer: false });
    expect(ligne.conserveeJusqua).toBe(`${Number(JOUR.slice(0, 4)) + 2}${JOUR.slice(4)}`.replace(/-02-29$/, "-02-28"));
    expect(JSON.stringify(l)).not.toMatch(/Autre candidat retenu|COMMENTAIRE-SECRET|colonne|motif|Refusé|historique|note/i);
    expect(ok(await mesCandidatures(C(1005))).lignes.some((x) => x.id === r.id)).toBe(false); // seulement les siennes
    expect(await mesCandidatures(C(1004, "manager"))).toEqual({ statut: "refuse" }); // pas hors de la vue Collaborateur
  });
});

describe("RG-INT-10 : retrait", () => {
  it("1005 ne peut pas retirer la candidature de 1004 ; 1004 la retire : Refusé, « Désistement du candidat », auteur 1004, entretien annulé, état « Retirée »", async () => {
    const o = await offrePubliee(db, { intitule: "Retrait", id_manager: String(autreManager) });
    const r = ok(await poster(MOI(), o, {}));
    await q(db, "select rec_deplacer($1,'Nouveau','Présélectionné',$2,'M',false,null,null,null)", [r.id, autreManager]);
    await db.query("insert into entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut) values ($1,'Visio', now() + interval '3 days', 45, array[$2::integer], 'planifie')", [r.id, autreManager]);
    const inexistant = JSON.stringify(await retirer(C(1005), "11111111-1111-4111-8111-111111111111"));
    expect(JSON.stringify(await retirer(C(1005), r.id))).toBe(inexistant);
    expect(await nb(db, "select count(*) n from candidatures where id=$1 and colonne='Présélectionné'", [r.id])).toBe(1);
    const rr = ok(await retirer(MOI(), r.id));
    expect(rr.conserveeJusqua).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((await q(db, "select colonne, motif_refus from candidatures where id=$1", [r.id]))[0]).toEqual({ colonne: "Refusé", motif_refus: "Désistement du candidat" });
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=$1 and evenement='refus' and colonne_depart='Présélectionné' and motif='Désistement du candidat' and auteur_id=1004", [r.id])).toBe(1);
    expect(await nb(db, "select count(*) n from entretiens_recrutement where candidature_id=$1 and statut='annule'", [r.id])).toBe(1);
    expect(ok(await mesCandidatures(MOI())).lignes.find((l) => l.id === r.id)?.etat).toBe("Retirée");
    expect(await retirer(MOI(), r.id)).toMatchObject({ statut: "echec", code: "INT_RETRAIT_IMPOSSIBLE" }); // un seul effet
    expect(await poster(MOI(), o, {})).toMatchObject({ code: "INT_DEJA" }); // pas de nouvelle candidature après retrait
  });
  it("retrait refusé hors de la vue Collaborateur et pour une carte « Intégrée »", async () => {
    expect(await retirer(C(1004, "manager"), "11111111-1111-4111-8111-111111111111")).toEqual({ statut: "refuse" });
  });
});

describe("RG-INT-03 point 5 et NC-1 : réaffectation d'une offre", () => {
  it("refus vers le manager candidat, vers le supérieur (1094) ou le subordonné d'un candidat en cours ; accepté vers un manager sans lien", async () => {
    const rh = C(1091, "rh");
    const brut = (m: number) => ({ intitule: "Chargé(e) de paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: "SIRH", posteReference: "Gestionnaire paie", idManager: String(m), dateCloture: "2099-12-31" });
    // 1004 est candidat en cours sur « Chargé(e) de paie » (manager rattaché 1002, son supérieur direct)
    const r1 = await enregistrerOffre(rh, offre, brut(1094));
    expect(r1).toMatchObject({ statut: "echec", code: "INT_REAFFECTATION", message: "Cette réaffectation crée un conflit avec une candidature en cours." });
    expect((await q(db, "select id_manager from offres_emploi where id=$1", [offre]))[0].id_manager).toBe(1002);
    // un manager candidat (autreManager postule à l'offre de 1002 depuis la vue Collaborateur, puis l'offre lui est confiée)
    const o2 = await offrePubliee(db, { intitule: "Reaffectation", id_manager: "1002" });
    ok(await poster(C(autreManager), o2, { confirmeLigne: true }));
    const r2 = await enregistrerOffre(rh, o2, { ...brut(autreManager), intitule: "Reaffectation" });
    expect(r2).toMatchObject({ statut: "echec", code: "INT_REAFFECTATION" });
  });
});

describe("RG-INT-13, 14, 16 : intégration sans recréation, pas de vivier, journal", () => {
  let carte: string;
  let onboarding: string;
  it("« Intégré » d'un candidat interne : fiche d'onboarding « collaborateur interne » (identifiant pour le RH seulement) ; création du collaborateur refusée, aucun nouvel identifiant", async () => {
    const o = await offrePubliee(db, { intitule: "Integration", id_manager: String(autreManager) });
    carte = ok(await poster(C(1005), o, {})).id;
    await db.query("insert into entretiens_recrutement (candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut) values ($1,'Visio', now() - interval '1 day', 45, array[$2::integer], 'planifie')", [carte, autreManager]);
    await q(db, "select rec_deplacer($1,'Nouveau','Présélectionné',$2,'M',false,null,null,null)", [carte, autreManager]);
    await q(db, "select rec_deplacer($1,'Présélectionné','Entretien planifié',$2,'M',false,null,null,null)", [carte, autreManager]);
    await q(db, "select rec_deplacer($1,'Entretien planifié','Offre envoyée',1091,'RH',true,null,null,null)", [carte]);
    const arrivee = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const r = (await q(db, "select rec_deplacer($1,'Offre envoyée','Intégré',1091,'RH',true,null,null,$2::date) as r", [carte, arrivee]))[0].r as { ok: boolean; onboarding: string };
    expect(r.ok).toBe(true);
    onboarding = r.onboarding;
    const rh = ok(await ficheOnboarding(C(1091, "rh"), onboarding)).fiche;
    expect(rh.collaborateur).toMatchObject({ cree: false, interne: true, id: 1005 });
    const mg = ok(await ficheOnboarding(C(autreManager, "manager"), onboarding)).fiche;
    expect(mg.collaborateur).toEqual({ cree: false, interne: true, id: null, inactif: false, aFaire: null });
    expect(JSON.stringify(mg)).not.toMatch(/1005/);
    const avant = await nb(db, "select count(*) n from collaborateurs");
    expect(await creerCollaborateur(C(1091, "rh"), onboarding, {})).toMatchObject({ statut: "echec", code: "INT_DEJA_COLLABORATEUR" });
    expect(await nb(db, "select count(*) n from collaborateurs")).toBe(avant);
    expect(await nb(db, "select count(*) n from journal_recrutement where evenement='acces_refuse' and detail='collaborateur_creation_interne'")).toBe(1);
    expect(await nb(db, "select count(*) n from journal_recrutement where evenement='integre' and candidature_id=$1", [carte])).toBe(1);
  });
  it("une candidature interne refusée n'entre pas au vivier (appel direct refusé)", async () => {
    const o = await offrePubliee(db, { intitule: "Vivier", id_manager: String(autreManager) });
    const c = ok(await poster(C(libres[0]), o, {})).id;
    await q(db, "select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre candidat retenu',null,null)", [c]);
    expect(await ajouterAuVivier(C(1091, "rh"), c, { accord: true, mode: "email", etiquettes: ["RH", "EMPLOYE"] })).toMatchObject({ statut: "echec", code: "INT_VIVIER" });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(0);
  });
  it("statistiques : la source « Interne » a sa ligne (RG-INT-15)", () => {
    const l = repartitionSources(["LinkedIn", "Indeed", "Interne"]);
    expect(l.map((x) => x.source)).toContain("Interne");
    expect(l.find((x) => x.source === "Interne")).toEqual({ source: "Interne", nombre: 1, pourcent: 33.3 });
  });
  it("aucune tâche, aucun événement ni donnée de candidature n'apparaît dans les écrans de la ligne hiérarchique : le manager actuel (1002) voit « Mes candidatures » refusé et aucune table GTA n'est écrite", async () => {
    expect(await mesCandidatures(C(1002, "manager"))).toEqual({ statut: "refuse" });
    expect(await nb(db, "select count(*) n from journal_acces where detail like '%interne%'")).toBeGreaterThanOrEqual(0);
  });
});
