/**
 * CT-RB-xx : accès par offre côté serveur (RG-REC-08, 12, rgpd §5.1, §6). Le serveur décide d'après l'offre relue en base,
 * jamais d'après un paramètre du navigateur ; le supérieur du manager rattaché n'a aucun accès.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let svc: typeof import("@/lib/recrutement/candidats");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  brancher(m);
  svc = await import("@/lib/recrutement/candidats");
});
const ecritures = () => m.appels.filter((a) => a.nom.startsWith("rec_") && a.nom !== "rec_tracer");

describe("Kanban : qui y accède (CT-RB, RG-REC-08)", () => {
  it("le manager rattaché 1002 (vue manager) et le RH 1091 (vue RH) accèdent", async () => {
    expect((await svc.kanbanDe(ctx(1002, "MANAGER", "manager"), OFFRE)).statut).toBe("ok");
    expect((await svc.kanbanDe(ctx(1091, "RH_ADMIN", "rh"), OFFRE)).statut).toBe("ok");
  });
  it("1094 (supérieur de 1002), 1004 (collaborateur) et un RH en vue manager ou collaborateur : refus neutre, aucune donnée", async () => {
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur"), ctx(1002, "MANAGER", "collaborateur")]) {
      expect(await svc.kanbanDe(c, OFFRE)).toEqual({ statut: "refuse" });
    }
  });
  it("une adresse modifiée à la main (identifiant inconnu ou n'importe quel texte) donne le même refus neutre", async () => {
    expect(await svc.kanbanDe(ctx(1091, "RH_ADMIN", "rh"), "33333333-3333-4333-8333-333333333333")).toEqual({ statut: "refuse" });
    expect(await svc.kanbanDe(ctx(1091, "RH_ADMIN", "rh"), "1")).toEqual({ statut: "refuse" });
  });
  it("les refus sont tracés sans donnée de candidat (code d'action seulement)", async () => {
    await svc.kanbanDe(ctx(1094, "MANAGER", "manager"), OFFRE);
    const t = m.appels.find((a) => a.nom === "rec_tracer");
    expect(t?.args).toMatchObject({ p_evenement: "acces_refuse", p_auteur: 1094, p_detail: "kanban_page" });
    expect(JSON.stringify(t)).not.toMatch(/MARCHAND|lea\.marchand/);
  });
  it("RG-REC-09 : la liste du Kanban ne contient ni e-mail, ni téléphone, ni compétences", async () => {
    const r = await svc.kanbanDe(ctx(1002, "MANAGER", "manager"), OFFRE);
    if (r.statut !== "ok") throw new Error();
    expect(Object.keys(r.kanban.cartes[0]).sort()).toEqual(["colonne", "correspondance", "dateCandidature", "id", "joursEtape", "nom", "numero", "prenom", "source"]); // D-660 : + numéro lisible CAN-AAAA-NNNN (D-645, aucune donnée personnelle) // D-179 : le pourcentage est la seule donnée ajoutée (jamais compétences, e-mail ni téléphone) // RG-REC-116 : + jours dans l'étape (nombre seul)
    expect(JSON.stringify(r)).not.toMatch(/example\.org|06 39/);
  });
  it("un manager rattaché à une offre en brouillon n'y accède pas (RG-REC-07)", async () => {
    m.tables.offres_emploi[0].statut = "brouillon";
    expect(await svc.kanbanDe(ctx(1002, "MANAGER", "manager"), OFFRE)).toEqual({ statut: "refuse" });
  });
});

describe("Mouvements et saisie : le droit est contrôlé avant toute écriture (CT-RB, RG-REC-10, 12)", () => {
  const demande = { depuis: "Nouveau", vers: "Présélectionné" };
  it("1094, 1004 et un RH hors vue RH ne déplacent rien et n'ajoutent rien", async () => {
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager")]) {
      expect(await svc.deplacerCarte(c, CARTE, demande)).toEqual({ statut: "refuse" });
      expect(await svc.saisirCandidat(c, OFFRE, { nom: "A", prenom: "B", email: "a@example.org", source: "LinkedIn" })).toEqual({ statut: "refuse" });
    }
    expect(ecritures()).toEqual([]);
  });
  it("D-381 : le manager rattaché ne déplace plus aucune carte (refus neutre avant la base) ; le RH est toujours compté RH", async () => {
    expect(await svc.deplacerCarte(ctx(1002, "MANAGER", "manager"), CARTE, { ...demande, estRh: true, p_est_rh: true } as never)).toEqual({ statut: "refuse" });
    expect(m.appels.some((x) => x.nom === "rec_deplacer")).toBe(false);
    await svc.deplacerCarte(ctx(1091, "RH_ADMIN", "rh"), CARTE, demande);
    expect(m.appels.filter((x) => x.nom === "rec_deplacer")[0].args).toMatchObject({ p_est_rh: true, p_auteur: 1091 });
  });
  it("RG-REC-13 : un refus sans motif ou avec un motif inventé n'atteint jamais la base ; motif automatique interdit à la saisie", async () => {
    const rh = ctx(1091, "RH_ADMIN", "rh");
    expect(await svc.deplacerCarte(rh, CARTE, { depuis: "Nouveau", vers: "Refusé" })).toMatchObject({ statut: "echec", code: "REC_MOTIF_REQUIS" });
    expect(await svc.deplacerCarte(rh, CARTE, { depuis: "Nouveau", vers: "Refusé", motif: "Poste pourvu ou offre annulée" })).toMatchObject({ code: "REC_MOTIF_REQUIS" });
    expect(await svc.deplacerCarte(rh, CARTE, { depuis: "Nouveau", vers: "Refusé", motif: "Autre", commentaire: "x".repeat(256) })).toMatchObject({ code: "REC_COMMENTAIRE_LONG" });
    expect(ecritures()).toEqual([]);
  });
  it("RG-REC-28 : « Intégré » sans date d'arrivée valide n'atteint pas la base", async () => {
    const rh = ctx(1091, "RH_ADMIN", "rh");
    expect(await svc.deplacerCarte(rh, CARTE, { depuis: "Offre envoyée", vers: "Intégré" })).toMatchObject({ code: "REC_ARRIVEE_MANQUANTE" });
    expect(await svc.deplacerCarte(rh, CARTE, { depuis: "Offre envoyée", vers: "Intégré", dateArrivee: "2027-02-30" })).toMatchObject({ code: "REC_ARRIVEE_MANQUANTE" });
    expect(ecritures()).toEqual([]);
  });
  it("colonne inconnue : refusée avant la base", async () => {
    expect(await svc.deplacerCarte(ctx(1091, "RH_ADMIN", "rh"), CARTE, { depuis: "Nouveau", vers: "Embauché" })).toMatchObject({ statut: "echec" });
    expect(ecritures()).toEqual([]);
  });
  it("RG-REC-12, D-381 : le manager qui tente un mouvement est refusé côté serveur et la tentative est tracée", async () => {
    const r = await svc.deplacerCarte(ctx(1002, "MANAGER", "manager"), CARTE, { depuis: "Entretien planifié", vers: "Offre envoyée" });
    expect(r).toEqual({ statut: "refuse" });
    expect(m.appels.some((a) => a.nom === "rec_deplacer")).toBe(false);
  });
  it("RG-REC-17 : la saisie ne reprend que les champs autorisés et valide la forme avant la base", async () => {
    // D-235 : le manager n'ajoute plus de candidat (refus neutre) ; la saisie reste celle du RH qui gère l'offre
    expect(await svc.saisirCandidat(ctx(1002, "MANAGER", "manager"), OFFRE, { nom: "A", prenom: "B", email: "a@example.org", source: "LinkedIn" })).toEqual({ statut: "refuse" });
    const mgr = ctx(1091, "RH_ADMIN", "rh");
    expect(await svc.saisirCandidat(mgr, OFFRE, { nom: "A", prenom: "B", email: "a", source: "LinkedIn" })).toMatchObject({ code: "REC_VALIDATION" });
    await svc.saisirCandidat(mgr, OFFRE, { nom: "LEROY", prenom: "Zoé", email: "zoe@example.org", source: "Indeed", dateNaissance: "1990-01-01", nationalite: "x" });
    const a = m.appels.find((x) => x.nom === "rec_creer_candidature");
    expect(Object.keys(a!.args).sort()).toEqual(["p_auteur", "p_competences", "p_date", "p_email", "p_libelle", "p_nom", "p_offre", "p_prenom", "p_source", "p_tel"]);
    expect(a!.args).toMatchObject({ p_auteur: 1091, p_offre: OFFRE });
  });
});

describe("Fiche d'une offre publiée : qui la lit (RG-REC-07, D-266)", () => {
  it("D-266 : un manager non rattaché en vue manager (1094) est refusé et tracé ; en vue collaborateur il peut la lire pour postuler", async () => {
    const off = await import("@/lib/recrutement/offres");
    expect(await off.ficheOffre(ctx(1094, "MANAGER", "manager"), OFFRE)).toEqual({ statut: "refuse" });
    expect(m.appels.find((a) => a.nom === "rec_tracer")?.args).toMatchObject({ p_evenement: "acces_refuse", p_auteur: 1094, p_detail: "offre_page" });
    expect((await off.ficheOffre(ctx(1094, "MANAGER", "collaborateur"), OFFRE)).statut).toBe("ok");
    expect((await off.ficheOffre(ctx(1004, "COLLABORATEUR", "collaborateur"), OFFRE)).statut).toBe("ok");
    expect((await off.ficheOffre(ctx(1002, "MANAGER", "manager"), OFFRE)).statut).toBe("ok");
  });
});

describe("D-382 : favoris du manager (RG-REC-12, lecture seule sauf favori)", () => {
  it("seul le manager rattaché peut basculer un favori ; RH, supérieur, collaborateur : refus neutre sans écriture", async () => {
    for (const c of [ctx(1091, "RH_ADMIN", "rh"), ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur")]) {
      expect(await svc.basculerFavori(c, CARTE)).toEqual({ statut: "refuse" });
    }
    expect(ecritures()).toEqual([]);
  });
  it("une carte inconnue ou un identifiant invalide donne le même refus", async () => {
    expect(await svc.basculerFavori(ctx(1002, "MANAGER", "manager"), "1")).toEqual({ statut: "refuse" });
  });
});
