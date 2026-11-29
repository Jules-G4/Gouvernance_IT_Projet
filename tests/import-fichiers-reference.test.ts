/**
 * Compteurs attendus sur les deux fichiers de référence (docs/regles/import-csv.md, section 3).
 * Date de référence : lundi 30/11/2026.
 */
import { describe, expect, it } from "vitest";
import { analyserImport, estActif } from "@/lib/import/moteur";
import { baseApres, contexte, DATE_REF, octetsConforme, octetsOriginal, parCode } from "./aides";

// RG-GTA-145 et 146 (D-131) : le fichier remis d'origine (Windows-1252, « ; », JJ/MM/AAAA) est REFUSÉ ; seul le fichier conforme s'importe.
const fichiers = [
  { nom: "collaborateurs.csv (conforme)", octets: octetsConforme },
];

describe("Fichier remis d'origine — collaborateurs_original_cp1252.csv (RG-GTA-145, CT-ALIGN-11)", () => {
  it("refusé en entier : séparateur point-virgule, colonnes obligatoires introuvables, aucun collaborateur créé", () => {
    const r = analyserImport(octetsOriginal(), contexte());
    expect(r.statut).toBe("refuse");
    expect(r.refus!.code).toBe("M-IMP-07");
    expect(r.refus!.message).toContain("Le fichier doit être séparé par des virgules");
    expect(r.creations).toEqual([]);
    expect(r.compteurs.creees).toBe(0);
  });
});

describe.each(fichiers)("Premier import dans une base vide — $nom", ({ octets }) => {
  const r = analyserImport(octets(), contexte());
  const base = baseApres(r);

  // RG-GTA-03 (critère global), RG-GTA-02
  it("100 lus, 98 importés (73 actifs, 25 inactifs), 2 rejetés, 0 en incohérence", () => {
    expect(r.statut).toBe("termine");
    expect(r.compteurs.lues).toBe(100);
    expect(r.compteurs.importees).toBe(98);
    expect(r.compteurs.creees).toBe(98);
    expect(r.compteurs.actives).toBe(73);
    expect(r.compteurs.inactives).toBe(25);
    expect(r.compteurs.rejetees).toBe(2);
    expect(r.compteurs.incoherences).toBe(0);
  });

  // RG-GTA-03 : 61 avertissements sur 48 lignes
  it("61 avertissements sur 48 lignes, répartis comme prévu", () => {
    expect(r.compteurs.avertissements).toBe(61);
    expect(r.compteurs.lignesAvecAvertissement).toBe(48);
    expect(parCode(r, "M-IMP-40")).toHaveLength(25); // RG-GTA-26 contrat échu
    expect(parCode(r, "M-IMP-42")).toHaveLength(15); // RG-GTA-24 manager inactif
    expect(parCode(r, "M-IMP-43")).toHaveLength(7); // RG-GTA-23 aucun manager
    expect(parCode(r, "M-IMP-48")).toHaveLength(7); // RG-GTA-27 freelance
    expect(parCode(r, "M-IMP-66")).toHaveLength(7); // RG-GTA-43 stagiaire
  });

  // RG-GTA-05, RG-GTA-06, RG-GTA-10
  it("aucune conversion de format (RG-GTA-145, 146)", () => {
    const c = r.conversions!;
    expect(c.encodageConverti).toBe(false);
    expect(c.separateurConverti).toBe(false);
    expect(c.dates.total).toBe(0);
  });

  // RG-GTA-41 : 22 intitulés corrigés (23 lignes moins 1038 rejetée), 14 correspondances
  it("22 intitulés de poste corrigés ; « Cheffe d'entrepôt » inchangé", () => {
    expect(r.conversions!.intitules.total).toBe(22);
    expect(base.get(1094)!.intitule_poste).toBe("Directeur ou directrice général(e)");
    expect(base.get(1020)!.intitule_poste).toBe("Développeur ou développeuse Full-Stack");
    expect(base.get(1061)!.intitule_poste).toBe("Cheffe d'entrepôt");
    const commerciaux = [...base.values()].filter((c) => c.intitule_poste === "Directeur ou directrice commercial(e)").map((c) => c.id_collaborateur);
    expect(commerciaux.sort()).toEqual([1043, 1046, 1057, 1060]);
  });

  // RG-GTA-42 / D-037 : 27 Employé, 32 TAM, 39 Cadre
  it("catégories : 27 Employé, 32 TAM, 39 Cadre", () => {
    const n = (cat: string) => [...base.values()].filter((c) => c.categorie === cat).length;
    expect(n("Employé")).toBe(27);
    expect(n("TAM")).toBe(32);
    expect(n("Cadre")).toBe(39);
    expect(base.get(1001)!.categorie).toBe("Employé");
    expect(base.get(1002)!.categorie).toBe("TAM");
    expect(base.get(1094)!.categorie).toBe("Cadre");
  });

  // RG-GTA-13 / D-013 : lignes 39 (1038) et 101 (1100) rejetées pour e-mail en double
  it("rejets : lignes 39 (1038) et 101 (1100), adresse déjà utilisée", () => {
    expect(r.rejets.map((x) => [x.ligne, x.idCollaborateur])).toEqual([
      [39, 1038],
      [101, 1100],
    ]);
    const [a, b] = parCode(r, "M-IMP-27");
    expect(a.colonne).toBe("email");
    expect(a.valeur).toBe("m.muller@entreprise.fr");
    expect(a.raison).toContain("ligne 26 (1025)");
    expect(b.raison).toContain("ligne 83 (1082)");
    expect(base.has(1038)).toBe(false);
    expect(base.has(1100)).toBe(false);
  });

  // RG-GTA-05 / RG-GTA-06 : accents et compétences intacts
  it("accents et compétences lus sans caractère parasite", () => {
    expect(base.get(1001)!.niveau_classification).toBe("Employé N3");
    expect(base.get(1013)!.competences_cles).toContain("Cybersécurité");
    expect(base.get(1001)!.competences_cles).toBe("Communication|SIRH|Recrutement|GPEC|Gestion admin RH");
    expect(base.get(1001)!.date_naissance).toBe("1981-11-24");
    expect(base.get(1001)!.date_embauche).toBe("2022-02-01");
  });

  // RG-GTA-14 : répartition des contrats et profils
  it("répartition : 59 CDI, 18 CDD, 7 alternances, 7 stages, 7 freelances ; 6 RH_ADMIN, 20 MANAGER, 72 COLLABORATEUR", () => {
    const n = (k: "type_contrat" | "profil_acces", v: string) => [...base.values()].filter((c) => c[k] === v).length;
    expect([n("type_contrat", "CDI"), n("type_contrat", "CDD"), n("type_contrat", "Alternance"), n("type_contrat", "Stage"), n("type_contrat", "Freelance")]).toEqual([59, 18, 7, 7, 7]);
    expect([n("profil_acces", "RH_ADMIN"), n("profil_acces", "MANAGER"), n("profil_acces", "COLLABORATEUR")]).toEqual([6, 20, 72]);
  });

  // RG-GTA-16 : salaires à deux décimales
  it("salaires enregistrés avec deux décimales (1053 → 1347.70, 1091 → 5850.40)", () => {
    expect(base.get(1053)!.salaire_brut_mensuel.toFixed(2)).toBe("1347.70");
    expect(base.get(1091)!.salaire_brut_mensuel.toFixed(2)).toBe("5850.40");
  });

  // RG-GTA-27, RG-GTA-43 : soldes non chargés pour freelances et stagiaires
  it("soldes non applicables pour les freelances et les stagiaires", () => {
    expect(base.get(1062)!.solde_cp).toBeNull();
    expect(base.get(1081)!.solde_cp).toBeNull();
    expect(base.get(1004)!.solde_cp).toBe(13.4);
    const f1096 = parCode(r, "M-IMP-48").find((a) => a.ligne === 97)!;
    expect(f1096.raison).toContain("CP 5.5 j ; RTT 8.0 j");
    const s1061 = parCode(r, "M-IMP-66").find((a) => a.ligne === 62)!;
    expect(s1061.raison).toContain("CP 10.0 j ; RTT 0.0 j");
  });

  // RG-GTA-23 : 7 « Aucun manager » (lignes 13, 15, 16, 92, 94, 95, 96)
  it("7 collaborateurs sans manager", () => {
    expect(parCode(r, "M-IMP-43").map((a) => a.ligne)).toEqual([13, 15, 16, 92, 94, 95, 96]);
  });

  // RG-GTA-24 : 12 actifs remontent à 1094
  it("manager inactif : équipe suivie par 1094", () => {
    const a = parCode(r, "M-IMP-42").find((x) => x.idCollaborateur === 1001)!;
    expect(a.raison).toBe("Manager 1006 inactif (contrat échu le 28/10/2024).");
    expect(a.action).toContain("premier manager actif au-dessus : 1094");
    expect(base.get(1001)!.id_manager).toBe(1006); // id_manager jamais modifié
  });

  // RG-GTA-26, RG-GTA-39 : 5 RH_ADMIN actifs
  it("5 RH_ADMIN actifs (1014, 1015, 1091, 1093, 1095)", () => {
    const rh = [...base.values()].filter((c) => c.profil_acces === "RH_ADMIN" && estActif(c, DATE_REF)).map((c) => c.id_collaborateur);
    expect(rh.sort()).toEqual([1014, 1015, 1091, 1093, 1095]);
    const inactif = parCode(r, "M-IMP-40").find((a) => a.idCollaborateur === 1081)!;
    expect(inactif.raison).toBe("Contrat échu le 28/03/2026.");
  });
});

describe("Réimport (RG-GTA-28, D-015, Q-UX-09)", () => {
  const premier = analyserImport(octetsConforme(), contexte());
  const base = baseApres(premier);

  // RG-GTA-28 : réimport du fichier conforme après pré-chargement ; le fichier remis d'origine est refusé (RG-GTA-145)
  it("fichier conforme réimporté par 1091 : 98 sans changement, mêmes avertissements ; le fichier d'origine est refusé sans rien toucher", () => {
    expect(analyserImport(octetsOriginal(), contexte({ existants: base, auteurId: 1091 })).statut).toBe("refuse");
    const r = analyserImport(octetsConforme(), contexte({ existants: base, auteurId: 1091 }));
    expect(r.compteurs.creees).toBe(0);
    expect(r.compteurs.misesAJour).toBe(0);
    expect(r.compteurs.sansChangement).toBe(98);
    expect(r.compteurs.rejetees).toBe(2);
    expect(r.compteurs.incoherences).toBe(0);
    expect(r.compteurs.avertissements).toBe(61);
    expect(r.compteurs.lignesAvecAvertissement).toBe(48);
    expect(r.compteurs.absentsDuFichier).toBe(0);
    expect(r.conversions!.dates.total).toBe(0);
    expect(r.conversions!.intitules.total).toBe(22);
    expect(r.modifieSaPropreFiche).toBeNull(); // RG-GTA-40 : rien ne change
  });

  // RG-GTA-28 point 2 : solde jamais écrasé
  it("le solde CP en base (10,4) n'est pas écrasé par le fichier (13,4)", () => {
    const modifiee = new Map(base);
    modifiee.set(1004, { ...base.get(1004)!, solde_cp: 10.4 });
    const r = analyserImport(octetsConforme(), contexte({ existants: modifiee }));
    expect(r.compteurs.sansChangement).toBe(98);
    const a = parCode(r, "M-IMP-53");
    expect(a).toHaveLength(1);
    expect(a[0].raison).toBe("Solde CP du fichier (13.4) différent du solde dans l'application (10.4).");
    expect(r.compteurs.avertissements).toBe(62);
  });
});

describe("Statut actif / inactif recalculé (RG-GTA-26, D-014)", () => {
  // RG-GTA-26 : la date de référence est un paramètre
  it("1054 avec fin au 31/12/2026 : actif le 31/12/2026, inactif le 04/01/2027", () => {
    const c = { date_embauche: "2025-05-01", date_fin_contrat: "2026-12-31" };
    expect(estActif(c, "2026-12-31")).toBe(true);
    expect(estActif(c, "2027-01-04")).toBe(false);
    expect(estActif({ date_embauche: "2027-02-01", date_fin_contrat: null }, "2027-01-04")).toBe(false);
    expect(estActif({ date_embauche: "2027-01-04", date_fin_contrat: null }, "2027-01-04")).toBe(true);
  });
});
