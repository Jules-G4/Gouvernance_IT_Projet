/**
 * Fichiers piégés (copies modifiées EN MÉMOIRE du fichier conforme, jamais écrites sur disque).
 * Chaque test cite la règle vérifiée.
 */
import { describe, expect, it } from "vitest";
import { analyserImport } from "@/lib/import/moteur";
import { baseApres, contexte, copieModifiee, copieSansColonne, importer, octets, octetsConforme, parCode, texteConforme } from "./aides";

const enTete = () => texteConforme().split("\n")[0];

describe("Fichier refusé en entier", () => {
  // RG-GTA-07 / RG-GTA-02 : colonne obligatoire absente
  it("colonne email absente → import refusé, aucune ligne", () => {
    const r = importer(copieSansColonne("email"));
    expect(r.statut).toBe("refuse");
    expect(r.refus!.code).toBe("M-IMP-06");
    expect(r.refus!.message).toContain("colonne obligatoire absente : email");
    expect(r.creations).toHaveLength(0);
  });

  // RG-GTA-07 : colonnes inversées reconnues par leur nom
  it("nom et prenom inversés dans l'en-tête et les données → lus correctement", () => {
    const t = texteConforme()
      .split("\n")
      .map((l) => {
        const c = l.split(",");
        if (c.length > 2) [c[1], c[2]] = [c[2], c[1]];
        return c.join(",");
      })
      .join("\n");
    const base = baseApres(importer(t));
    expect(base.get(1001)!.nom).toBe("MEYER");
    expect(base.get(1001)!.prenom).toBe("Sophie");
  });

  // RG-GTA-07 : colonne facultative absente → avertissement global
  it("colonne competences_cles absente → 100 lignes traitées et avertissement global", () => {
    const r = importer(copieSansColonne("competences_cles"));
    expect(r.compteurs.lues).toBe(100);
    expect(r.compteurs.importees).toBe(98);
    expect(parCode(r, "M-IMP-57")[0].raison).toBe("Colonne facultative absente : competences_cles.");
  });

  // RG-GTA-07 : colonne en double
  it("colonne en double → refus", () => {
    const t = texteConforme().replace("niveau_formation", "nom");
    expect(importer(t).refus!.code).toBe("M-IMP-08");
  });

  // RG-GTA-04 : en-tête seul, fichier vide, lignes vides finales
  it("en-tête seul → « aucun collaborateur » ; vide → refus ; 3 lignes vides ignorées", () => {
    expect(importer(enTete() + "\n").refus!.message).toContain("ne contient aucun collaborateur");
    expect(importer("").refus!.code).toBe("M-IMP-05");
    expect(importer(texteConforme() + "\n\n\n").compteurs.lues).toBe(100);
  });

  // RG-GTA-04 / CT-IMP-15 : classeur ou PDF renommé
  it("classeur Excel ou PDF renommé en .csv → « pas un CSV lisible »", () => {
    const xlsx = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00]);
    const pdf = new TextEncoder().encode("%PDF-1.7\n%âãÏÓ\n");
    expect(analyserImport(xlsx, contexte()).refus!.code).toBe("M-IMP-04");
    expect(analyserImport(pdf, contexte()).refus!.code).toBe("M-IMP-04");
  });

  // RG-GTA-06 / RG-GTA-07 : séparateur inconnu
  it("séparateur tabulation → aucune colonne reconnue", () => {
    expect(importer(texteConforme().replaceAll(",", "\t")).refus!.code).toBe("M-IMP-07");
  });

  // RG-GTA-38 : plus de 1 Mo
  it("fichier de 1,2 Mo → « Fichier trop volumineux »", () => {
    const gros = new Uint8Array(Math.round(1.2 * 1024 * 1024)).fill(0x41);
    const r = analyserImport(gros, contexte());
    expect(r.refus!.code).toBe("M-IMP-02");
    expect(r.refus!.message).toContain("1,2 Mo");
  });

  // RG-GTA-38 : plus de 5 000 lignes (moins de 1 Mo) ; 5 000 lignes acceptées
  it("5 001 lignes courtes → « Fichier trop long » ; 5 000 → pas de refus pour la longueur", () => {
    const ligne = "1,A,B,a@b.fr,2000-01-01,2020-01-01,CDI,RH,X,Cadre,1,1,0,0,,RH_ADMIN,,,";
    const t = (n: number) => enTete() + "\n" + Array.from({ length: n }, () => ligne).join("\n");
    expect(importer(t(5001)).refus!.message).toContain("5 001 lignes pour 5 000 maximum");
    expect(importer(t(5000)).refus?.code).not.toBe("M-IMP-03");
  });

  // RG-GTA-39 : zéro RH_ADMIN actif
  it("les 5 RH_ADMIN actifs passés MANAGER → import refusé (M-IMP-11)", () => {
    const m = { profil_acces: "MANAGER" };
    const t = copieModifiee({ 1014: m, 1015: m, 1091: m, 1093: m, 1095: m });
    const r = importer(t);
    expect(r.statut).toBe("refuse");
    expect(r.refus!.code).toBe("M-IMP-11");
    expect(r.creations).toHaveLength(0);
  });

  // RG-GTA-39 : la base compte aussi (réimport)
  it("réimport qui retire les 5 RH_ADMIN actifs en base → refusé", () => {
    const base = baseApres(analyserImport(octetsConforme(), contexte()));
    const m = { profil_acces: "COLLABORATEUR" };
    const r = importer(copieModifiee({ 1014: m, 1015: m, 1091: m, 1093: m, 1095: m }), { existants: base });
    expect(r.refus!.code).toBe("M-IMP-11");
  });
});

describe("Lignes rejetées automatiquement", () => {
  // RG-GTA-11 : date invalide (format AAAA-MM-JJ)
  it("date d'embauche 2015-13-01 → rejet de la ligne 2, jamais en incohérence", () => {
    const r = importer(copieModifiee({ 1001: { date_embauche: "2015-13-01" } }));
    const a = r.rejets.find((x) => x.ligne === 2)!;
    expect(a.anomalies[0].code).toBe("M-IMP-22");
    expect(a.anomalies[0].valeur).toBe("2015-13-01");
    expect(r.incoherences).toHaveLength(0);
    expect(r.compteurs.importees).toBe(97);
  });

  // RG-GTA-11 et RG-GTA-146 : 2020-02-31 rejetée, 2024-02-29 acceptée, 2025-02-29 rejetée ; tout JJ/MM/AAAA rejeté avec la valeur fautive
  it("2020-02-31 → rejet ; 2024-02-29 → acceptée ; 2025-02-29 → rejet ; 29/02/2024 (JJ/MM/AAAA) → rejet « Format attendu »", () => {
    const r = importer(copieModifiee({ 1002: { date_naissance: "2020-02-31" }, 1003: { date_naissance: "2024-02-29" }, 1004: { date_naissance: "2025-02-29" } }));
    expect(r.rejets.map((x) => x.ligne)).toEqual([3, 5, 39, 101]);
    expect(baseApres(r).get(1003)!.date_naissance).toBe("2024-02-29");
    const jj = importer(copieModifiee({ 1004: { date_embauche: "01/10/2007" } }));
    const a = jj.rejets.find((x) => x.idCollaborateur === 1004)!.anomalies[0];
    expect(a).toMatchObject({ code: "M-IMP-23", colonne: "date_embauche", valeur: "01/10/2007" });
    expect(a.raison).toContain("Format attendu : AAAA-MM-JJ");
    expect(jj.compteurs.importees).toBe(97);
  });

  // RG-GTA-10 : format non reconnu
  it("date 2015/09/01 → « Date non reconnue »", () => {
    const r = importer(copieModifiee({ 1001: { date_embauche: "2015/09/01" } }));
    expect(r.rejets[0].anomalies[0].code).toBe("M-IMP-23");
  });

  // RG-GTA-09 : valeur obligatoire vide
  it("nom vide ligne 37 (1036) → rejet, les autres importées", () => {
    const r = importer(copieModifiee({ 1036: { nom: "" } }));
    const a = r.rejets.find((x) => x.ligne === 37)!.anomalies[0];
    expect(a.code).toBe("M-IMP-20");
    expect(a.colonne).toBe("nom");
    expect(r.compteurs.importees).toBe(97);
  });

  // RG-GTA-09 : code service vide → rejet (pas incohérence)
  it("code_service vide → rejet, pas incohérence", () => {
    const r = importer(copieModifiee({ 1004: { code_service: "" } }));
    expect(r.rejets.find((x) => x.ligne === 5)).toBeDefined();
    expect(r.incoherences).toHaveLength(0);
  });

  // RG-GTA-36 : formule dans une colonne de texte
  it("nom « =1+1 », prénom « =HYPERLINK(...) », intitulé « +1+1 » → rejet automatique", () => {
    const r = importer(copieModifiee({ 1004: { nom: "=1+1" }, 1005: { intitule_poste: "+1+1" }, 1003: { competences_cles: "@SIRH" } }));
    for (const l of [4, 5, 6]) expect(r.rejets.find((x) => x.ligne === l)!.anomalies[0].code).toBe("M-IMP-37");
    expect(r.incoherences).toHaveLength(0);
  });

  // RG-GTA-36 / D-037 (9) : le signe moins dans un solde n'est pas une formule ; RG-GTA-18 : avertissement
  it("solde_cp -2.0 → importé avec l'avertissement « Solde CP négatif »", () => {
    const r = importer(copieModifiee({ 1004: { solde_cp: "-2.0" } }));
    expect(r.compteurs.importees).toBe(98);
    expect(parCode(r, "M-IMP-52")[0].raison).toBe("Solde CP négatif : -2.0 j.");
    expect(baseApres(r).get(1004)!.solde_cp).toBe(-2);
  });

  // RG-GTA-36 : un tiret à l'intérieur est accepté
  it("« Full-Stack » au milieu d'une valeur → accepté", () => {
    const r = importer(copieModifiee({ 1004: { intitule_poste: "Développeur Full-Stack" } }));
    expect(r.compteurs.importees).toBe(98);
  });

  // RG-GTA-37 : 256 caractères rejetés, 255 acceptés
  it("intitulé de 256 caractères → rejet ; 255 → importé", () => {
    const r256 = importer(copieModifiee({ 1004: { intitule_poste: "é".repeat(256) } }));
    const a = r256.rejets.find((x) => x.ligne === 5)!.anomalies[0];
    expect(a.code).toBe("M-IMP-36");
    expect(a.raison).toContain("Valeur trop longue (256 caractères, maximum 255)");
    expect(a.valeur!.length).toBeLessThanOrEqual(51); // affichage tronqué (50 + « … »)
    const r255 = importer(copieModifiee({ 1004: { intitule_poste: "é".repeat(255) } }));
    expect(r255.compteurs.importees).toBe(98);
  });

  // RG-GTA-17 : nombre illisible
  it("solde_cp « treize » et salaire « abc » → rejet", () => {
    const r = importer(copieModifiee({ 1004: { solde_cp: "treize" }, 1005: { salaire_brut_mensuel: "abc" } }));
    expect(r.rejets.find((x) => x.ligne === 5)!.anomalies[0].raison).toContain("solde_cp : nombre attendu, valeur reçue « treize »");
    expect(r.rejets.find((x) => x.ligne === 6)!.anomalies[0].valeur).toBe("abc"); // en clair sur l'écran de fin d'import
  });

  // RG-GTA-12 : identifiant invalide et doublon
  it("identifiant « A1042 » → rejet ; second 1042 en ligne 102 → rejeté, la fiche reste Julie MORIN", () => {
    const t = texteConforme();
    const l1042 = t.split("\n").find((l) => l.startsWith("1042,"))!;
    const r = importer(t.trimEnd() + "\n" + l1042.replace("j.morin", "autre.morin") + "\n");
    const a = r.rejets.find((x) => x.ligne === 102)!.anomalies[0];
    expect(a.raison).toContain("Identifiant 1042 déjà présent ligne 43");
    expect(baseApres(r).get(1042)!.prenom).toBe("Julie");
    expect(importer(copieModifiee({ 1042: { id_collaborateur: "A1042" } })).rejets.find((x) => x.ligne === 43)!.anomalies[0].code).toBe("M-IMP-24");
  });

  // RG-GTA-12 : 01042 lu 1042
  it("identifiant « 01042 » lu 1042", () => {
    const r = importer(copieModifiee({ 1042: { id_collaborateur: "01042" } }));
    expect(baseApres(r).has(1042)).toBe(true);
  });

  // RG-GTA-13 : e-mail mal formé ; majuscules mises en minuscules
  it("e-mail « c.fontaine-entreprise.fr » → rejet ; « C.Fontaine@Entreprise.fr » → minuscules", () => {
    expect(importer(copieModifiee({ 1004: { email: "c.fontaine-entreprise.fr" } })).rejets.find((x) => x.ligne === 5)!.anomalies[0].code).toBe("M-IMP-26");
    const r = importer(copieModifiee({ 1004: { email: "C.Fontaine@Entreprise.fr" } }));
    expect(baseApres(r).get(1004)!.email).toBe("c.fontaine@entreprise.fr");
  });

  // RG-GTA-08 : ligne malformée
  it("virgule supprimée ligne 50 → « 18 champs trouvés, 19 attendus »", () => {
    const lignes = texteConforme().split("\n");
    lignes[49] = lignes[49].replace(",", "");
    const r = importer(lignes.join("\n"));
    const a = r.rejets.find((x) => x.ligne === 50)!.anomalies[0];
    expect(a.code).toBe("M-IMP-21");
    expect(a.raison).toContain("18 champs trouvés, 19 attendus");
  });

  // RG-GTA-08 : guillemet jamais fermé → rejet, contrôle repris ligne suivante
  it("guillemet jamais fermé → ligne rejetée, la suivante est lue", () => {
    const lignes = texteConforme().split("\n");
    lignes[9] = lignes[9].replace(",Bac", ',"Bac');
    const r = importer(lignes.join("\n"));
    expect(r.rejets.find((x) => x.ligne === 10)).toBeDefined();
    expect(baseApres(r).has(1010)).toBe(true);
  });

  // RG-GTA-19 : fin avant embauche
  it("1054 : fin de contrat 2025-04-30 avant l'embauche 2025-05-01 → rejet", () => {
    const r = importer(copieModifiee({ 1054: { date_fin_contrat: "2025-04-30" } }));
    expect(r.rejets.find((x) => x.ligne === 55)!.anomalies[0].code).toBe("M-IMP-35");
  });

  // RG-GTA-02 : rejet prioritaire sur l'incohérence, les deux anomalies citées
  it("1097 : code FIN et date 2020-13-01 → rejetée (pas en incohérence), deux anomalies", () => {
    const r = importer(copieModifiee({ 1097: { code_service: "FIN", date_embauche: "2020-13-01" } }));
    const rej = r.rejets.find((x) => x.ligne === 98)!;
    expect(rej.anomalies.map((a) => a.code).sort()).toEqual(["M-IMP-22", "M-IMP-31"]);
    expect(r.incoherences).toHaveLength(0);
  });
});

describe("Lignes en incohérence (D-016, D-022, D-025, D-028)", () => {
  // RG-GTA-15 : code service inconnu
  it("1097 code FIN → 97 importées, 2 rejetées, 1 en incohérence", () => {
    const r = importer(copieModifiee({ 1097: { code_service: "FIN" } }));
    expect(r.compteurs.importees).toBe(97);
    expect(r.compteurs.rejetees).toBe(2);
    expect(r.compteurs.incoherences).toBe(1);
    const i = r.incoherences[0];
    expect(i.ligne).toBe(98);
    expect(i.anomalies[0].raison).toBe("Code service « FIN » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT.");
    expect(baseApres(r).has(1097)).toBe(false);
  });

  // RG-GTA-16 : « Ventes » accepté et enregistré VENTES
  it("code service « Ventes » → VENTES", () => {
    const r = importer(copieModifiee({ 1042: { code_service: "Ventes" } }));
    expect(baseApres(r).get(1042)!.code_service).toBe("VENTES");
  });

  // RG-GTA-147 (CDC §4.2) : type de contrat ou profil inconnu → ligne rejetée, valeurs autorisées rappelées
  it("type_contrat « Interim » → ligne REJETÉE avec les valeurs autorisées ; profil « ADMIN » idem ; aucune incohérence", () => {
    const r = importer(copieModifiee({ 1042: { type_contrat: "Interim" } }));
    expect(r.incoherences).toHaveLength(0);
    const a = r.rejets.find((x) => x.idCollaborateur === 1042)!.anomalies[0];
    expect(a).toMatchObject({ colonne: "type_contrat", valeur: "Interim" });
    expect(a.raison).toContain("Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance");
    expect(baseApres(r).has(1042)).toBe(false);
    const p = importer(copieModifiee({ 1004: { profil_acces: "ADMIN" } }));
    expect(p.incoherences).toHaveLength(0);
    expect(p.rejets.find((x) => x.idCollaborateur === 1004)!.anomalies[0].colonne).toBe("profil_acces");
  });

  // RG-GTA-18 / D-028 : taux 80 → proposition 0,8
  it("taux 80 (1023) → incohérence avec proposition 0,8 ; « 80% » idem (D-037)", () => {
    const r = importer(copieModifiee({ 1023: { taux_temps_travail: "80" } }));
    expect(r.incoherences[0].ligne).toBe(24);
    expect(r.incoherences[0].propositionTaux).toBe(0.8);
    const r2 = importer(copieModifiee({ 1023: { taux_temps_travail: "80%" } }));
    expect(r2.incoherences[0].propositionTaux).toBe(0.8);
    const r3 = importer(copieModifiee({ 1023: { taux_temps_travail: "150" } }));
    expect(r3.incoherences[0].propositionTaux).toBeNull();
    const r4 = importer(copieModifiee({ 1023: { taux_temps_travail: "0" } }));
    expect(r4.incoherences[0].propositionTaux).toBeNull();
  });

  // RG-GTA-18 / D-045 : « 0,8% » est lu comme un pourcentage (0,008) → incohérence sans proposition
  it("taux « 0.8% » (1023) → lu 0,008, incohérence sans proposition (D-045)", () => {
    // Fichier à virgule (seul séparateur accepté, RG-GTA-145) : « 0.8% »
    const r = importer(copieModifiee({ 1023: { taux_temps_travail: "0.8%" } }));
    expect(r.incoherences.map((i) => i.idCollaborateur)).toEqual([1023]);
    expect(r.incoherences[0].anomalies[0].valeur).toBe("0.8%");
    expect(r.incoherences[0].propositionTaux).toBeNull();
    expect(r.incoherences[0].anomalies[0].raison).toContain("lu comme un pourcentage, soit 0,008");
    expect(baseApres(r).has(1023)).toBe(false);
    // « 100% » = 1 → proposition 1 (même traitement que « 100 », D-028) ; « 1% » = 0,01 → sans proposition
    expect(importer(copieModifiee({ 1023: { taux_temps_travail: "100%" } })).incoherences[0].propositionTaux).toBe(1);
    expect(importer(copieModifiee({ 1023: { taux_temps_travail: "1%" } })).incoherences[0].propositionTaux).toBeNull();
  });

  // RG-GTA-18 / D-022 : salaire 0
  it("salaire 0 (1004) → incohérence sans proposition", () => {
    const r = importer(copieModifiee({ 1004: { salaire_brut_mensuel: "0" } }));
    expect(r.incoherences[0].ligne).toBe(5);
    expect(r.incoherences[0].anomalies[0].code).toBe("M-IMP-34");
    expect(r.incoherences[0].propositionTaux).toBeNull();
  });

  // RG-GTA-148 (CDC §4.2) : manager inexistant → avertissement, collaborateur importé sans manager
  it("id_manager 9999 (1001) → avertissement « Manager 9999 introuvable », 1001 importée sans manager, aucune incohérence", () => {
    const r = importer(copieModifiee({ 1001: { id_manager: "9999" } }));
    expect(r.incoherences).toHaveLength(0);
    const av = r.anomalies.find((x) => x.idCollaborateur === 1001 && x.code === "M-IMP-44")!;
    expect(av).toMatchObject({ ligne: 2, niveau: "avertissement", colonne: "id_manager", valeur: "9999" });
    expect(av.raison).toContain("Manager 9999 introuvable : collaborateur importé sans manager");
    expect(baseApres(r).get(1001)!.id_manager).toBeNull();
  });

  // RG-GTA-148 : manager dont la ligne est rejetée et absent de la base → inexistant → avertissement
  it("subordonné de 1038 (rejetée) → importé sans manager, avec avertissement", () => {
    const r = importer(copieModifiee({ 1004: { id_manager: "1038" } }));
    expect(r.incoherences).toHaveLength(0);
    expect(baseApres(r).get(1004)!.id_manager).toBeNull();
    expect(r.anomalies.some((x) => x.idCollaborateur === 1004 && x.code === "M-IMP-44" && x.niveau === "avertissement")).toBe(true);
  });

  // RG-GTA-35 : subordonnés d'un manager en incohérence importés avec avertissement
  it("1024 taux 80 → ses 6 subordonnés importés, 97 / 2 / 1, 67 avertissements", () => {
    const r = importer(copieModifiee({ 1024: { taux_temps_travail: "80" } }));
    expect(r.compteurs.importees).toBe(97);
    expect(r.compteurs.rejetees).toBe(2);
    expect(r.compteurs.incoherences).toBe(1);
    expect(parCode(r, "M-IMP-68").map((a) => a.idCollaborateur).sort()).toEqual([1018, 1020, 1022, 1023, 1025, 1027]);
    expect(r.compteurs.avertissements).toBe(67);
  });

  // RG-GTA-31 : deux incohérences sur une même ligne → une seule entrée
  it("code FIN et taux 80 sur 1097 → une seule ligne en incohérence avec deux anomalies", () => {
    const r = importer(copieModifiee({ 1097: { code_service: "FIN", taux_temps_travail: "80" } }));
    expect(r.incoherences).toHaveLength(1);
    expect(r.incoherences[0].anomalies).toHaveLength(2);
  });

  // RG-GTA-34 : collaborateur déjà en base → toute la ligne attend, fiche inchangée
  it("réimport avec 1042 en FIN → fiche 1042 inchangée, ligne en attente", () => {
    const base = baseApres(analyserImport(octetsConforme(), contexte()));
    const r = importer(copieModifiee({ 1042: { code_service: "FIN", salaire_brut_mensuel: "9999.00" } }), { existants: base });
    expect(r.incoherences[0].existant).toBe(true);
    expect(r.misesAJour.find((m) => m.apres.id_collaborateur === 1042)).toBeUndefined();
    expect(r.journal).toHaveLength(0);
  });

  // RG-GTA-34 : la nouvelle ligne remplace celle en attente
  it("réimport alors que 1097 est en attente → entrée remplacée", () => {
    const r = analyserImport(octetsConforme(), contexte({ enAttente: new Set([1097]) }));
    expect(r.remplacees).toEqual([1097]);
    expect(baseApres(r).get(1097)!.code_service).toBe("ACHAT");
  });
});

describe("Avertissements (lignes importées)", () => {
  // RG-GTA-22 : boucle hiérarchique
  it("1094 → 1002 → 1094 : lien de la ligne 95 supprimé, avertissement", () => {
    const r = importer(copieModifiee({ 1094: { id_manager: "1002" } }));
    const a = parCode(r, "M-IMP-46");
    expect(a).toHaveLength(1);
    expect(a[0].ligne).toBe(95);
    expect(a[0].raison).toBe("Boucle hiérarchique détectée : 1094 → 1002 → 1094.");
    expect(baseApres(r).get(1094)!.id_manager).toBeNull();
  });

  // RG-GTA-22 : manager = soi-même
  it("1001 manager d'elle-même → importée sans manager", () => {
    const r = importer(copieModifiee({ 1001: { id_manager: "1001" } }));
    expect(parCode(r, "M-IMP-45")).toHaveLength(1);
    expect(baseApres(r).get(1001)!.id_manager).toBeNull();
  });

  // RG-GTA-20 : âge à l'embauche < 16 ans
  it("1077 née en 2005 → avertissement âge, ligne 78", () => {
    const r = importer(copieModifiee({ 1077: { date_naissance: "2005-03-25" } }));
    expect(parCode(r, "M-IMP-51")[0].ligne).toBe(78);
  });

  // RG-GTA-21 : CDD sans date de fin
  it("1054 CDD sans date de fin → importé actif, avertissement ligne 55", () => {
    const r = importer(copieModifiee({ 1054: { date_fin_contrat: "" } }));
    expect(parCode(r, "M-IMP-49")[0].ligne).toBe(55);
    expect(r.compteurs.actives).toBe(74);
  });

  // RG-GTA-21 : date de fin pour un CDI
  it("1004 CDI avec date de fin → avertissement « à vérifier »", () => {
    const r = importer(copieModifiee({ 1004: { date_fin_contrat: "2030-01-01" } }));
    expect(parCode(r, "M-IMP-50")[0].raison).toBe("Date de fin renseignée pour un CDI : à vérifier.");
  });

  // RG-GTA-25 : manager sans le profil MANAGER
  it("1002 passé COLLABORATEUR → 5 subordonnés avertis", () => {
    const r = importer(copieModifiee({ 1002: { profil_acces: "COLLABORATEUR" } }));
    expect(parCode(r, "M-IMP-47").map((a) => a.idCollaborateur).sort()).toEqual([1004, 1008, 1009, 1010, 1011]);
  });

  // RG-GTA-42 : classification non reconnue
  it("1004 « Agent de maîtrise » → catégorie « Non déterminée » et avertissement", () => {
    const r = importer(copieModifiee({ 1004: { niveau_classification: "Agent de maîtrise" } }));
    expect(baseApres(r).get(1004)!.categorie).toBe("Non déterminée");
    expect(parCode(r, "M-IMP-67")).toHaveLength(1);
  });

  // RG-GTA-42 : comparaison sans accents
  it("« Employe N3 » sans accent → Employé", () => {
    const r = importer(copieModifiee({ 1001: { niveau_classification: "Employe N3" } }));
    expect(baseApres(r).get(1001)!.categorie).toBe("Employé");
  });

  // RG-GTA-16 : nom en majuscules
  it("nom « Meyer » → « MEYER »", () => {
    const r = importer(copieModifiee({ 1001: { nom: "Meyer " } }));
    expect(baseApres(r).get(1001)!.nom).toBe("MEYER");
  });

  // RG-GTA-41 : variantes hors liste non modifiées
  it("« directeurtrice commercial » (minuscule) non corrigé", () => {
    const r = importer(copieModifiee({ 1043: { intitule_poste: "directeurtrice commercial" } }));
    expect(baseApres(r).get(1043)!.intitule_poste).toBe("directeurtrice commercial");
  });

  // RG-GTA-40 : l'import modifie la fiche de son auteur ; journal des modifications sensibles
  it("1091 modifie son propre salaire → permis, signalé, tracé sans montant dans le rapport", () => {
    const base = baseApres(analyserImport(octetsConforme(), contexte()));
    const r = importer(copieModifiee({ 1091: { salaire_brut_mensuel: "6000.00" } }), { existants: base, auteurId: 1091 });
    expect(r.statut).toBe("termine");
    expect(r.compteurs.misesAJour).toBe(1);
    expect(parCode(r, "M-IMP-56")[0].raison).toBe("Cet import modifie ta propre fiche (1091) : salaire brut mensuel.");
    expect(parCode(r, "M-IMP-55")[0].valeur).toBeNull();
    expect(r.journal).toEqual([{ idCollaborateur: 1091, champ: "salaire_brut_mensuel", ancienne: "5850.4", nouvelle: "6000", ligne: 92 }]);
  });

  // RG-GTA-28 / CT-IMP-22 : changement de profil signalé
  it("1004 passe RH_ADMIN au réimport → « Profil d'accès modifié » + trace", () => {
    const base = baseApres(analyserImport(octetsConforme(), contexte()));
    const r = importer(copieModifiee({ 1004: { profil_acces: "RH_ADMIN" } }), { existants: base });
    expect(parCode(r, "M-IMP-54")[0].raison).toBe("Profil d'accès modifié : COLLABORATEUR → RH_ADMIN.");
    expect(r.journal[0].champ).toBe("profil_acces");
  });

  // RG-GTA-28 point 3 : e-mail déjà utilisé par un autre collaborateur en base
  it("réimport : 1004 prend l'e-mail de 1025 → rejet M-IMP-28", () => {
    const base = baseApres(analyserImport(octetsConforme(), contexte()));
    const t = copieModifiee({ 1004: { email: "m.muller@entreprise.fr" } });
    const sans1025 = t.split("\n").filter((l) => !l.startsWith("1025,")).join("\n");
    const r = importer(sans1025, { existants: base });
    expect(r.rejets.find((x) => x.idCollaborateur === 1004)!.anomalies[0].code).toBe("M-IMP-28");
  });
});

describe("Séparateur : virgule uniquement (RG-GTA-145, remplace RG-GTA-06)", () => {
  it("le fichier conforme passé au point-virgule est refusé en entier, message explicite ; rien n'est importé", () => {
    const t = texteConforme().replaceAll(",", ";").replace("2151.01", "2151,01");
    const r = analyserImport(octets(t), contexte());
    expect(r.statut).toBe("refuse");
    expect(r.refus!.message).toContain("Le fichier doit être séparé par des virgules");
    expect(r.creations).toEqual([]);
  });
});
