// @vitest-environment node
/**
 * Moteur de recherche des candidatures branché sur la vraie base PGlite (RG-FIL-01 à 08, 11, 14, 16, 17 ; CT-FIL-01 à 24).
 * Jeu fictif de RG-FIL : Léa MARCHAND, Karim BENALI, Julie ROUSSEAU (« Chargé(e) de paie », manager 1002), Samir TEST (« Gestionnaire paie », manager 1094).
 * Chaque refus est joué par rôle ET par vue ; chaque refus d'offre est comparé à l'octet près (offre inexistante = offre hors périmètre).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { rechercherCandidatures, rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import { saisirCandidat } from "@/lib/recrutement/candidats";

let db: PGlite;
let offrePaie: string;
let offreGestion: string;
let aujourdhui: string;
const JOUR = "2027-01-06";
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const M1002 = ctxRec(1002, "MANAGER", "manager", JOUR);
const M1094 = ctxRec(1094, "MANAGER", "manager", JOUR);
const SANS_DROIT: [string, ReturnType<typeof ctxRec>][] = [
  ["RH en vue manager", ctxRec(1091, "RH_ADMIN", "manager", JOUR)],
  ["RH en vue collaborateur", ctxRec(1091, "RH_ADMIN", "collaborateur", JOUR)],
  ["collaborateur 1004", ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR)],
];
const REFUS = { statut: "refuse" };

async function candidat(offre: string, nom: string, prenom: string, o: { source: string; date: string; colonne?: string; competences: string[]; email?: string }) {
  const r = (await q(db, "select rec_creer_candidature($1,$2,$3,$4,'06 39 98 00 01',$5, public.date_du_jour_paris(), $6,1091,'RH') as r", [offre, nom, prenom, o.email ?? `${prenom}.${nom}@example.org`.toLowerCase(), "Autre", o.competences]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  await db.query("update candidatures set date_candidature=$2, source=$3 where id=$1", [r.id, o.date, o.source]);
  if (o.colonne && o.colonne !== "Nouveau") await db.query("update candidatures set colonne=$2 where id=$1", [r.id, o.colonne]);
  return r.id;
}

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  aujourdhui = String((await q(db, "select public.date_du_jour_paris()::text d"))[0].d);
  offrePaie = await offrePubliee(db);
  offreGestion = await offrePubliee(db, { intitule: "Gestionnaire paie", id_manager: "1094" });
  await candidat(offrePaie, "MARCHAND", "Léa", { source: "LinkedIn", date: "2026-12-15", colonne: "Entretien planifié", competences: ["SIRH", "Paie", "Recrutement", "Excel"] });
  const karim = await candidat(offrePaie, "BENALI", "Karim", { source: "Indeed", date: "2026-12-16", colonne: "Refusé", competences: ["SIRH", "Recrutement"] });
  await db.query("update candidatures set motif_refus='Compétences insuffisantes', commentaire_refus='COMMENTAIRE-SECRET' where id=$1", [karim]);
  await db.query("insert into notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1,'NOTE-SECRETE-ENTRETIEN',1002,'Adrien FRANCOIS')", [karim]);
  await candidat(offrePaie, "ROUSSEAU", "Julie", { source: "Cooptation", date: "2026-12-17", colonne: "Intégré", competences: ["Microsoft Excel", "Paie", "Négociation"] });
  await candidat(offreGestion, "TEST", "Samir", { source: "Autre", date: "2027-01-05", competences: ["Paie", "Excel"] });
}, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

const noms = async (c: ReturnType<typeof ctxRec>, d: Record<string, unknown>) => {
  const r = await rechercherCandidatures(c, d);
  return r.statut === "ok" ? r.liste.lignes.map((l) => l.nom) : r;
};
const total = async (c: ReturnType<typeof ctxRec>, d: Record<string, unknown> = {}) => {
  const r = await rechercherCandidatures(c, d);
  return r.statut === "ok" ? { n: r.liste.lignes.length, m: r.liste.total } : r;
};
/** Le journal est immuable : on ne le vide pas, on lit seulement ce qui a été écrit après un repère. */
let repere = 0;
const marquer = async () => { repere = Number((await q(db, "select coalesce(max(id),0) n from journal_recrutement"))[0].n); };
const journal = async () => (await q(db, "select evenement, detail, offre_id, candidature_id, auteur_id from journal_recrutement where evenement='acces_refuse' and id > $1 order by id", [repere]));
const toutLeJournal = async () => JSON.stringify(await q(db, "select * from journal_recrutement where id > $1", [repere]));

describe("RG-FIL-01 : périmètre appliqué avant tout critère (CT-FIL-01, 08)", () => {
  it("1091 en vue RH : 4 candidatures ; 1002 : 3 (pas Samir TEST) ; 1094 : 1 seule", async () => {
    expect(await total(RH)).toEqual({ n: 4, m: 4 });
    expect(await total(M1002)).toEqual({ n: 3, m: 3 });
    expect(await total(M1094)).toEqual({ n: 1, m: 1 });
  });
  it("CT-FIL-01 : 1002 cherche « paie » : Léa et Julie, pas Samir ; compteur « 2 sur 3 »", async () => {
    expect(await noms(M1002, { mots: ["paie"] })).toEqual(["MARCHAND", "ROUSSEAU"]);
    expect(await total(M1002, { mots: ["paie"] })).toEqual({ n: 2, m: 3 });
    expect(await noms(RH, { mots: ["paie"] })).toEqual(["MARCHAND", "ROUSSEAU", "TEST"]);
  });
  it("CT-FIL-08 : le supérieur hiérarchique d'un manager n'a aucun accès aux candidatures de ses subordonnés", async () => {
    const sup = ctxRec(1094, "MANAGER", "manager", JOUR);
    expect(await noms(sup, { mots: ["marchand"] })).toEqual([]);
    expect(await total(sup)).toEqual({ n: 1, m: 1 });
  });
  for (const [nom, c] of SANS_DROIT) {
    it(`CT-FIL-03, 04 : ${nom} : refus, aucune donnée, avec et sans mot`, async () => {
      expect(await rechercherCandidatures(c, {})).toEqual(REFUS);
      expect(await rechercherCandidatures(c, { mots: ["paie"] })).toEqual(REFUS);
      expect(await rechercherDansKanban(c, offrePaie, {})).toEqual(REFUS);
    });
  }
  it("CT-FIL-02 : 1002 envoie l'offre de 1094 : refus total, aucun nom", async () => {
    const r = await rechercherCandidatures(M1002, { offres: [offreGestion] });
    expect(r).toEqual(REFUS);
    expect(JSON.stringify(r)).not.toMatch(/TEST|Samir/);
  });
  it("CT-FIL-05 : offre existante hors périmètre, offre inexistante, identifiant de forme invalide : réponse strictement identique", async () => {
    const inexistante = "99999999-9999-4999-8999-999999999999";
    const a = JSON.stringify(await rechercherCandidatures(M1002, { offres: [offreGestion] }));
    const b = JSON.stringify(await rechercherCandidatures(M1002, { offres: [inexistante] }));
    const c = JSON.stringify(await rechercherCandidatures(M1002, { offres: ["pas-un-identifiant"] }));
    const d = JSON.stringify(await rechercherCandidatures(M1002, { offres: "n'importe quoi" }));
    expect(new Set([a, b, c, d]).size).toBe(1);
    // et pour le Kanban
    const k1 = JSON.stringify(await rechercherDansKanban(M1002, offreGestion, {}));
    const k2 = JSON.stringify(await rechercherDansKanban(M1002, inexistante, {}));
    const k3 = JSON.stringify(await rechercherDansKanban(M1002, 42, {}));
    expect(new Set([k1, k2, k3]).size).toBe(1);
    expect(JSON.parse(k1)).toEqual(REFUS);
  });
  it("CT-FIL-21 : une offre autorisée mêlée à une offre refusée : refus total, aucune réponse partielle", async () => {
    expect(await rechercherCandidatures(M1002, { offres: [offrePaie, offreGestion] })).toEqual(REFUS);
    expect(await rechercherCandidatures(RH, { offres: [offrePaie, "99999999-9999-4999-8999-999999999999"] })).toEqual(REFUS);
  });
  it("le RH voit l'offre de 1094 ; filtre « Offre » : l'offre choisie seulement ; les offres proposées sont celles du périmètre", async () => {
    expect(await noms(RH, { offres: [offreGestion] })).toEqual(["TEST"]);
    const r = await rechercherCandidatures(M1002, {});
    expect(r.statut === "ok" && r.liste.offres.map((o) => o.intitule)).toEqual(["Chargé(e) de paie"]);
  });
  it("CT-FIL-07 : offre réaffectée de 1002 à 1094 : 1002 ne retrouve plus aucun candidat, son ancienne adresse est refusée", async () => {
    await db.query("update offres_emploi set id_manager=1094 where id=$1", [offrePaie]);
    try {
      expect(await total(M1002)).toEqual({ n: 0, m: 0 });
      expect(await rechercherCandidatures(M1002, { offres: [offrePaie] })).toEqual(REFUS);
      expect(await total(M1094)).toEqual({ n: 4, m: 4 });
    } finally {
      await db.query("update offres_emploi set id_manager=1002 where id=$1", [offrePaie]);
    }
  });
});

describe("RG-FIL-02 à 06 : critères, tris, aucune pertinence", () => {
  it("RG-FIL-02 : « PAIE sirh » = Léa seule ; « excel » = Léa, Julie, Samir ; ordre des mots sans effet", async () => {
    expect(await noms(RH, { mots: ["PAIE", "sirh"] })).toEqual(["MARCHAND"]);
    expect(await noms(RH, { mots: ["sirh", "paie"] })).toEqual(["MARCHAND"]);
    expect(await noms(RH, { mots: "excel" })).toEqual(["MARCHAND", "ROUSSEAU", "TEST"]);
  });
  it("RG-FIL-03 : « cel » rien ; « NEGOCIA » Julie ; « sirh recruteme » Léa et Karim ; « marchand lea » Léa", async () => {
    expect(await noms(RH, { mots: ["cel"] })).toEqual([]);
    expect(await noms(RH, { mots: ["NEGOCIA"] })).toEqual(["ROUSSEAU"]);
    expect(await noms(RH, { mots: ["sirh", "recruteme"] })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms(RH, { mots: ["marchand", "lea"] })).toEqual(["MARCHAND"]);
  });
  it("RG-FIL-04, CT-FIL-09 : e-mail, téléphone, motif, commentaire, note : 0 résultat ; « lea » trouve Léa par son prénom", async () => {
    for (const mot of ["example", "0639", "insuffisantes", "COMMENTAIRE", "NOTE", "secrete", "pdf"]) {
      const l = await noms(RH, { mots: [mot] });
      expect(l, mot).toEqual([]);
    }
    expect(await noms(RH, { mots: ["lea"] })).toEqual(["MARCHAND"]);
    expect(await noms(RH, { mots: ["lea", "marc"] })).toEqual(["MARCHAND"]);
  });
  it("RG-FIL-05 : tri par défaut nom, date croissante ou décroissante ; mêmes résultats ; aucun score ni rang", async () => {
    expect(await noms(RH, { mots: ["sirh"] })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms(RH, { mots: ["sirh"], tri: "date_desc" })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms(RH, { mots: ["sirh"], tri: "date_asc" })).toEqual(["MARCHAND", "BENALI"]);
    expect(await total(RH, { mots: ["sirh"], tri: "date_asc" })).toEqual(await total(RH, { mots: ["sirh"] }));
    const txt = JSON.stringify(await rechercherCandidatures(RH, { mots: ["sirh"] }));
    expect(txt).not.toMatch(/score|rang|pertinence|pourcent|rank|relevance/i);
    expect(await rechercherCandidatures(RH, { tri: "pertinence" })).toMatchObject({ statut: "echec", code: "FIL_CRITERE" });
  });
  it("RG-FIL-06 : dates bornes incluses (16 au 17/12 = Karim et Julie), étapes en OU, ET entre filtres", async () => {
    expect(await noms(RH, { du: "2026-12-16", au: "2026-12-17" })).toEqual(["BENALI", "ROUSSEAU"]);
    expect(await noms(RH, { du: "2026-12-16", au: "2026-12-16" })).toEqual(["BENALI"]);
    expect(await noms(RH, { du: "2027-01-05" })).toEqual(["TEST"]);
    expect(await noms(RH, { etapes: ["Nouveau", "Refusé"] })).toEqual(["BENALI", "TEST"]);
    expect(await noms(RH, { sources: ["Indeed"], mots: ["paie"] })).toEqual([]);
    expect(await noms(RH, { etapes: ["Refusé"], sources: ["LinkedIn"] })).toEqual([]);
    expect(await noms(RH, { sources: [] })).toHaveLength(4);
  });
  it("CT-FIL-21 : dates inversées, étape ou source hors liste, tri inconnu : refus total, aucune donnée", async () => {
    expect(await rechercherCandidatures(RH, { du: "2026-12-20", au: "2026-12-10" })).toMatchObject({ statut: "echec", code: "FIL_DATES", message: "La date de début doit précéder la date de fin." });
    for (const d of [{ etapes: ["Archivé"] }, { sources: ["Facebook"] }, { du: "2026-13-01" }, { etapes: "Nouveau" }, { tri: "score" }]) {
      const r = await rechercherCandidatures(RH, d);
      expect(r, JSON.stringify(d)).toMatchObject({ statut: "echec", code: "FIL_CRITERE" });
      expect(JSON.stringify(r)).not.toMatch(/MARCHAND|BENALI/);
    }
  });
  it("RG-FIL-02 : 6 mots, 51 caractères, 1 lettre : refus du serveur, la liste n'est pas renvoyée", async () => {
    expect(await rechercherCandidatures(RH, { mots: ["aa", "bb", "cc", "dd", "ee", "ff"] })).toMatchObject({ statut: "echec", code: "FIL_TROP_MOTS" });
    expect(await rechercherCandidatures(RH, { mots: "a".repeat(51) })).toMatchObject({ statut: "echec", code: "FIL_TROP_LONG" });
    expect(await rechercherCandidatures(RH, { mots: ["p"] })).toMatchObject({ statut: "echec", code: "FIL_COURT", message: "Saisis au moins 2 lettres par mot." });
  });
  it("CT-FIL-20 : %, _, *, injection, script, 500 caractères, « null », Unicode : du texte, jamais une erreur serveur ni un résultat étranger", async () => {
    for (const mot of ["%", "_", "*", "' OR 1=1 --", "<script>", "x".repeat(500), "null", "ÉÈ日本語", "\u0000"]) {
      const r = await rechercherCandidatures(RH, { mots: mot });
      expect(["ok", "echec"], mot).toContain(r.statut);
      if (r.statut === "ok") expect(r.liste.lignes.length).toBeLessThanOrEqual(4);
    }
    expect(await noms(RH, { mots: ["%"] })).toHaveLength(4);
  });
  it("CT-FIL-10 : la réponse ne contient ni e-mail, ni téléphone, ni note, ni motif, ni CV, ni compétence", async () => {
    const txt = JSON.stringify(await rechercherCandidatures(RH, {}));
    expect(txt).not.toMatch(/@|06 39|NOTE-SECRETE|COMMENTAIRE|insuffisantes|cv_|competences|SIRH|Excel/i);
    const r = await rechercherCandidatures(RH, {});
    // D-140 (RG-REC-58, RG-FIL-21) : badge de correspondance ajouté à la liste blanche ; jamais les mots trouvés ni le texte du CV
    if (r.statut === "ok") expect(Object.keys(r.liste.lignes[0]).sort()).toEqual(["correspondance", "dateCandidature", "etape", "id", "nom", "offre", "offreId", "ouverte", "prenom", "source"]);
    if (r.statut === "ok") expect(Object.keys(r.liste.lignes[0].correspondance ?? {}).sort()).not.toContain("trouves");
  });
});

describe("RG-FIL-07 : Kanban d'une offre (identifiants des cartes retenues seulement)", () => {
  it("1002 cherche « excel » dans « Chargé(e) de paie » : Léa et Julie retenues, Karim non ; total de l'offre = 3", async () => {
    const r = await rechercherDansKanban(M1002, offrePaie, { mots: ["excel"] });
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.retenus).toHaveLength(2);
    expect(r.total).toBe(3);
    const noms = (await q(db, "select nom from candidatures where id = any($1::uuid[]) order by nom", [`{${r.retenus.join(",")}}`])).map((x) => x.nom);
    expect(noms).toEqual(["MARCHAND", "ROUSSEAU"]);
    // D-140 (RG-FIL-19, 21) : extraits « Trouvé dans le CV » et nombre de candidatures non calculées écartées par le seuil
    expect(Object.keys(r).sort()).toEqual(["extraits", "nonCalculeesEcartees", "retenus", "statut", "total"]);
    expect(r.extraits).toEqual({}); // « excel » est trouvé dans les compétences, pas dans un CV
  });
  it("source et date sur le Kanban ; le filtre « étape » n'existe pas sur un Kanban (refus d'un appel direct)", async () => {
    const r = await rechercherDansKanban(M1002, offrePaie, { sources: ["Indeed"], du: "2026-12-16", au: "2026-12-16" });
    expect(r.statut === "ok" && r.retenus).toHaveLength(1);
    expect(await rechercherDansKanban(M1002, offrePaie, { etapes: ["Nouveau"] })).toMatchObject({ statut: "echec", code: "FIL_CRITERE" });
  });
  it("1094 ne peut pas filtrer le Kanban de 1002 ; le RH le peut ; un mot sensible est refusé aussi", async () => {
    expect(await rechercherDansKanban(M1094, offrePaie, { mots: ["paie"] })).toEqual(REFUS);
    expect((await rechercherDansKanban(RH, offrePaie, { mots: ["paie"] })).statut).toBe("ok");
    expect(await rechercherDansKanban(M1002, offrePaie, { mots: ["handicap"] })).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE" });
  });
});

describe("RG-FIL-16 : mots sensibles refusés à la recherche (CT-FIL-17, 18)", () => {
  it("« handicap », « enceinte », « syndicat », « paie handicap » : refus neutre, aucune donnée ; « marchand », « santander » non concernés", async () => {
    for (const mot of [["handicap"], ["enceinte"], ["syndicat"], ["paie", "handicap"], ["RQTH"], ["Santé"]]) {
      const r = await rechercherCandidatures(RH, { mots: mot });
      expect(r, mot.join(" ")).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE", message: "Ce libellé ne semble pas être une compétence professionnelle." });
      expect(JSON.stringify(r)).not.toMatch(/handicap|enceinte|syndicat|rqth|MARCHAND/i);
    }
    expect((await rechercherCandidatures(RH, { mots: ["marchand"] })).statut).toBe("ok");
    expect((await rechercherCandidatures(RH, { mots: ["santander"] })).statut).toBe("ok");
  });
  it("CT-FIL-18 : le journal reçoit un code « mot_exclu », jamais le mot, ni un nom", async () => {
    await marquer();
    await rechercherCandidatures(M1002, { mots: ["enceinte"] });
    await rechercherCandidatures(RH, { mots: ["handicap", "paie"] });
    const j = await journal();
    expect(j.map((x) => x.detail)).toEqual(["mot_exclu:recherche", "mot_exclu:recherche"]);
    expect(await toutLeJournal()).not.toMatch(/handicap|enceinte|syndicat/i);
  });
});

describe("RG-FIL-16 : mots sensibles refusés à la saisie des compétences d'une candidature (CT-FIL-16)", () => {
  const saisie = (c: string) => ({ nom: "SAISIE", prenom: "Essai", email: `essai${Math.random().toString(36).slice(2, 8)}@example.org`, source: "Autre", dateCandidature: aujourdhui, competences: c });
  it("« Paie, Handicapé » : refus, message sans le mot avec la position 2 ; rien n'est créé", async () => {
    const avant = await nb(db, "select count(*) n from candidatures");
    const r = await saisirCandidat(RH, offreGestion, saisie("Paie, Handicapé"));
    expect(r).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE", message: "Ce libellé ne semble pas être une compétence professionnelle. Vérifie la compétence n° 2." });
    expect(JSON.stringify(r)).not.toMatch(/andicap/);
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
  });
  it("« Paie, Excel, Mur d'enceinte » : accepté ; « Syndic de copropriété », « Maladresse » : acceptés ; « Syndicat CGT », « Enceinte » : refusés", async () => {
    expect((await saisirCandidat(RH, offreGestion, saisie("Paie, Excel, Mur d'enceinte"))).statut).toBe("ok");
    expect((await saisirCandidat(RH, offreGestion, saisie("Syndic de copropriété"))).statut).toBe("ok");
    expect((await saisirCandidat(RH, offreGestion, saisie("Maladresse"))).statut).toBe("ok");
    const r1 = await saisirCandidat(RH, offreGestion, saisie("Syndicat CGT"));
    expect(r1).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE", message: "Ce libellé ne semble pas être une compétence professionnelle." });
    expect((await saisirCandidat(RH, offreGestion, saisie("Enceinte"))).statut).toBe("echec");
  });
  it("le manager rattaché (1002) reçoit le même refus avec « HANDICAPÉ » ; rien n'est créé", async () => {
    const avant = await nb(db, "select count(*) n from candidatures");
    expect(await saisirCandidat(M1002, offrePaie, saisie("HANDICAPÉ"))).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE" });
    expect(await nb(db, "select count(*) n from candidatures")).toBe(avant);
  });
  it("le journal ne reçoit que le code « mot_exclu:saisie » (jamais le libellé)", async () => {
    await marquer();
    await saisirCandidat(RH, offreGestion, saisie("Handicap RQTH"));
    expect((await journal()).map((x) => x.detail)).toEqual(["mot_exclu:saisie"]);
    expect(await toutLeJournal()).not.toMatch(/handicap|rqth/i);
  });
});

describe("RG-FIL-17 : 30 recherches par minute et par personne, refus compris (CT-FIL-19)", () => {
  it("30 recherches acceptées, la 31e refusée sans donnée ; une seule ligne « debit » même après 100 appels", async () => {
    await marquer();
    for (let i = 0; i < 30; i++) expect((await rechercherCandidatures(RH, { mots: ["paie"] })).statut).toBe("ok");
    const r = await rechercherCandidatures(RH, { mots: ["paie"] });
    expect(r).toMatchObject({ statut: "echec", code: "FIL_DEBIT", message: "Trop de recherches, réessaie dans un instant." });
    expect(JSON.stringify(r)).not.toMatch(/MARCHAND|ROUSSEAU/);
    for (let i = 0; i < 70; i++) await rechercherCandidatures(RH, { mots: ["paie"] });
    expect((await journal()).filter((x) => x.detail === "recherche:debit")).toHaveLength(1);
    expect(await toutLeJournal()).not.toMatch(/paie/i);
  });
  it("les refus comptent : 20 valides + 10 refusées (mot sensible, offre d'1094) + 1 = la 31e est refusée pour dépassement", async () => {
    for (let i = 0; i < 20; i++) await rechercherCandidatures(M1002, { mots: ["paie"] });
    for (let i = 0; i < 5; i++) await rechercherCandidatures(M1002, { mots: ["handicap"] });
    for (let i = 0; i < 5; i++) await rechercherCandidatures(M1002, { offres: [offreGestion] });
    expect(await rechercherCandidatures(M1002, { mots: ["paie"] })).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
  });
  it("chaque personne a son compteur ; un RH garde le même compteur en changeant de vue ; un collaborateur est compté", async () => {
    for (let i = 0; i < 30; i++) await rechercherCandidatures(RH, { mots: ["paie"] });
    expect(await rechercherCandidatures(ctxRec(1091, "RH_ADMIN", "manager", JOUR), {})).toMatchObject({ code: "FIL_DEBIT" }); // même personne, autre vue : même compteur
    expect((await rechercherCandidatures(M1002, { mots: ["paie"] })).statut).toBe("ok");
    expect(await rechercherCandidatures(RH, { mots: ["paie"] })).toMatchObject({ code: "FIL_DEBIT" });
  });
  it("limiteur indisponible : refus par prudence", async () => {
    const original = (globalThis as unknown as { __client: { rpc: unknown } }).__client;
    (globalThis as unknown as { __client: unknown }).__client = { ...original, rpc: async () => ({ data: null, error: new Error("indisponible") }) };
    try {
      expect(await rechercherCandidatures(RH, { mots: ["paie"] })).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
    } finally {
      (globalThis as unknown as { __client: unknown }).__client = original;
    }
  });
  it("ANO-FIL-02 : fenêtre de 60 secondes GLISSANTES : 30 appels d'il y a 30 s comptent encore, même à cheval sur deux minutes civiles ; ceux d'il y a 61 s ne comptent plus", async () => {
    await db.query("delete from limites_debit");
    await db.query("insert into limites_debit (cle, fenetre, compteur) select 'recherche:1091', now() - (g || ' seconds')::interval - interval '1 second', 1 from generate_series(28, 57) g"); // 30 appels, de 30 à 59 s
    expect(await rechercherCandidatures(RH, { mots: ["paie"] })).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
    await db.query("delete from limites_debit");
    await db.query("insert into limites_debit (cle, fenetre, compteur) select 'recherche:1091', now() - interval '61 seconds' - (g || ' milliseconds')::interval, 1 from generate_series(1, 30) g");
    expect((await rechercherCandidatures(RH, { mots: ["paie"] })).statut).toBe("ok");
  });
  it("Kanban : le même compteur s'applique (refus comptés, 31e refusée) pour une offre rattachée", async () => {
    await db.query("delete from limites_debit");
    for (let i = 0; i < 30; i++) await rechercherDansKanban(M1002, offrePaie, { mots: ["paie"] });
    expect(await rechercherDansKanban(M1002, offrePaie, { mots: ["paie"] })).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
    expect((await rechercherDansKanban(RH, offrePaie, { mots: ["paie"] })).statut).toBe("ok"); // autre personne : autre compteur
  });
  it("une minute plus tard, la recherche redonne Léa et Julie (la fenêtre repart)", async () => {
    for (let i = 0; i < 31; i++) await rechercherCandidatures(RH, { mots: ["paie"] });
    await db.query("delete from limites_debit"); // l'écoulement d'une minute remet le compteur à zéro (fenêtre à la minute)
    expect(await noms(M1002, { mots: ["paie"] })).toEqual(["MARCHAND", "ROUSSEAU"]);
  });
});

describe("RG-FIL-14 : journal sans mot ni nom ; refus d'offre sans identifiant (CT-FIL-12)", () => {
  it("une recherche réussie n'écrit rien dans le journal ; un refus d'offre écrit un code, sans offre ni nom", async () => {
    await marquer();
    await rechercherCandidatures(RH, { mots: ["marchand"] });
    expect(await journal()).toHaveLength(0);
    await rechercherCandidatures(M1002, { offres: [offreGestion] });
    await rechercherCandidatures(M1002, { offres: ["99999999-9999-4999-8999-999999999999"] });
    const j = await journal();
    expect(j.map((x) => x.detail)).toEqual(["recherche:perimetre", "recherche:perimetre"]);
    expect(j.every((x) => x.offre_id === null && x.candidature_id === null)).toBe(true);
    const tout = await toutLeJournal();
    expect(tout).not.toMatch(/marchand|TEST|Samir|Gestionnaire/i);
  });
  it("collaborateur : tentative tracée en code (recherche:sans_droit), sans mot", async () => {
    await marquer();
    await rechercherCandidatures(ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR), { mots: ["marchand"] });
    expect((await journal()).map((x) => x.detail)).toEqual(["recherche:sans_droit"]);
  });
});

describe("RG-FIL-08 : même personne sur deux offres (en dernier : ce test ajoute une candidature)", () => {
  it("deux lignes, sans fusion (RG-REC-16)", async () => {
    await candidat(offreGestion, "MARCHAND", "Léa", { source: "Autre", date: "2027-01-05", competences: ["Paie"], email: "lea2@example.org" });
    const r = await rechercherCandidatures(RH, { mots: ["marchand"] });
    expect(r.statut === "ok" && r.liste.lignes.map((l) => l.offre).sort()).toEqual(["Chargé(e) de paie", "Gestionnaire paie"]);
  });
});
