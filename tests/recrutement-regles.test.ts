/** Règles pures du module Recrutement (RG-REC-xx), avec les critères d'acceptation du document des règles. */
import { describe, expect, it } from "vitest";
import {
  accesCandidats, avancement, avertissementJour, champsManquantsPublication, clotureDepassee, colonnesAtteintes, comparatif,
  controlerFichierCv, dansLes7Jours, delaisMoyens, finConservation, lienCvValide, mouvementsPossibles, nomFichierOnboarding,
  periodeEssai, categorieDuNiveau, recrutementsParMois, repartitionSources, tauxConversion, trierCartes, validerCandidat,
  validerOffre, lireCompetences, parisVersUtc, utcVersParis, lundiDe, type SaisieOffre, type Colonne,
} from "@/lib/recrutement/regles";

const offre: SaisieOffre = {
  intitule: "Chargé(e) de paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p",
  competences: ["Paie"], posteReference: "Gestionnaire paie", idManager: 1002, dateCloture: "2027-01-29", datePublication: null,
};

describe("Offres (RG-REC-01, 03)", () => {
  it("RG-REC-01 : sans description, « Description du poste » est dans les champs manquants", () => {
    expect(champsManquantsPublication({ ...offre, description: null })).toEqual(["Description du poste"]);
    expect(champsManquantsPublication(offre)).toEqual([]);
    expect(champsManquantsPublication({ ...offre, posteReference: null })).toEqual([]); // facultatif
  });
  it("RG-REC-01 : service hors des 9 codes, formule, textes trop longs, plus de 20 compétences", () => {
    expect(validerOffre({ ...offre, codeService: "INFO" }).codeService).toBeDefined();
    expect(validerOffre({ ...offre, niveau: "Cadre sup" }).niveau).toBeDefined();
    expect(validerOffre({ ...offre, intitule: "=1+1" }).intitule).toBeDefined();
    expect(validerOffre({ ...offre, description: "x".repeat(2001) }).description).toContain("2 001");
    expect(validerOffre({ ...offre, competences: Array(21).fill("a") }).competences).toBeDefined();
    expect(validerOffre(offre)).toEqual({});
  });
  it("RG-REC-03 : « Clôture dépassée » à partir du lendemain seulement", () => {
    expect(clotureDepassee("publiee", "2027-01-29", "2027-01-29")).toBe(false);
    expect(clotureDepassee("publiee", "2027-01-29", "2027-01-30")).toBe(true);
    expect(clotureDepassee("pourvue", "2027-01-29", "2027-02-10")).toBe(false);
  });
  it("RG-REC-19 : saisie des compétences, doublons et vides ignorés", () => {
    expect(lireCompetences("SIRH, Paie, sirh, , Excel")).toEqual(["SIRH", "Paie", "Excel"]);
  });
});

describe("Accès par offre (RG-REC-08, rgpd §5.1)", () => {
  const o = { idManager: 1002, statut: "publiee" as const };
  it("le manager rattaché, en vue manager, accède ; son supérieur 1094 non ; un collaborateur non", () => {
    expect(accesCandidats({ id: 1002, profil: "MANAGER" }, "manager", o)).toBe("manager");
    expect(accesCandidats({ id: 1094, profil: "MANAGER" }, "manager", o)).toBeNull();
    expect(accesCandidats({ id: 1004, profil: "COLLABORATEUR" }, "collaborateur", o)).toBeNull();
  });
  it("RG-REC-06 : réaffectée à 1094, 1002 perd l'accès", () => {
    expect(accesCandidats({ id: 1002, profil: "MANAGER" }, "manager", { idManager: 1094, statut: "publiee" })).toBeNull();
  });
  it("vue active : un RH en vue manager ou collaborateur ne reçoit rien ; un manager en vue collaborateur non plus", () => {
    expect(accesCandidats({ id: 1091, profil: "RH_ADMIN" }, "rh", o)).toBe("rh");
    expect(accesCandidats({ id: 1091, profil: "RH_ADMIN" }, "manager", o)).toBeNull();
    expect(accesCandidats({ id: 1091, profil: "RH_ADMIN" }, "collaborateur", o)).toBeNull();
    expect(accesCandidats({ id: 1002, profil: "MANAGER" }, "collaborateur", o)).toBeNull();
  });
  it("un manager rattaché ne voit pas une offre en brouillon", () => {
    expect(accesCandidats({ id: 1002, profil: "MANAGER" }, "manager", { idManager: 1002, statut: "brouillon" })).toBeNull();
  });
});

describe("Kanban (RG-REC-11, 12)", () => {
  const vers = (c: Colonne, rh: boolean) => mouvementsPossibles(c, rh).map((m) => `${m.vers}:${m.autorise ? "oui" : "non"}`);
  it("RG-REC-11 : une carte avance ou recule d'une colonne, ou est refusée ; jamais de saut", () => {
    expect(vers("Présélectionné", true)).toEqual(["Nouveau:oui", "Entretien planifié:oui", "Refusé:oui"]);
    expect(vers("Nouveau", true)).toEqual(["Présélectionné:oui", "Refusé:oui"]);
  });
  it("RG-REC-12 : « Offre envoyée » et « Intégré » sont réservés au RH, avec la raison écrite", () => {
    expect(vers("Entretien planifié", false)).toEqual(["Présélectionné:oui", "Offre envoyée:non", "Refusé:oui"]);
    expect(mouvementsPossibles("Entretien planifié", false)[1].raison).toBe("Cette étape est réservée au service RH.");
    expect(vers("Offre envoyée", false)).toEqual(["Entretien planifié:non", "Intégré:non", "Refusé:oui"]);
    expect(vers("Offre envoyée", true)).toEqual(["Entretien planifié:oui", "Intégré:oui", "Refusé:oui"]);
  });
  it("RG-REC-11 : aucune sortie d'une colonne finale ni d'une offre fermée", () => {
    expect(mouvementsPossibles("Refusé", true)).toEqual([]);
    expect(mouvementsPossibles("Intégré", true)).toEqual([]);
    expect(mouvementsPossibles("Nouveau", true, false)).toEqual([]);
  });
  it("RG-REC-09 : tri par date de candidature puis par nom", () => {
    const c = [
      { dateCandidature: "2026-12-17", nom: "ROUSSEAU", prenom: "Julie" }, { dateCandidature: "2026-12-15", nom: "MARCHAND", prenom: "Léa" },
      { dateCandidature: "2026-12-16", nom: "BENALI", prenom: "Karim" }, { dateCandidature: "2026-12-16", nom: "ADAM", prenom: "Zoé" },
    ];
    expect(trierCartes(c).map((x) => x.nom)).toEqual(["MARCHAND", "ADAM", "BENALI", "ROUSSEAU"]);
  });
});

describe("Candidat et CV (RG-REC-17, 18)", () => {
  const base = { nom: "MARCHAND", prenom: "Léa", email: "lea.marchand@example.org", telephone: "06 39 98 00 01", source: "LinkedIn", dateCandidature: "2026-12-15", competences: [] };
  it("RG-REC-17 : e-mail sans @, téléphone « abc », date future refusés", () => {
    expect(validerCandidat(base, "2026-12-15")).toEqual({});
    expect(validerCandidat({ ...base, email: "lea.marchand" }, "2026-12-15").email).toBeDefined();
    expect(validerCandidat({ ...base, telephone: "abc" }, "2026-12-15").telephone).toBeDefined();
    expect(validerCandidat({ ...base, dateCandidature: "2026-12-16" }, "2026-12-15").dateCandidature).toBeDefined();
    expect(validerCandidat({ ...base, source: "Facebook" }, "2026-12-15").source).toBeDefined();
  });
  it("RG-REC-18 : lien https seulement, sans identifiant ; fichier PDF reconnu par son contenu, 2 Mo au plus", () => {
    expect(lienCvValide("https://exemple.org/cv")).toBe(true);
    expect(lienCvValide("http://exemple.org/cv")).toBe(false);
    expect(lienCvValide("https://user:pw@exemple.org/cv")).toBe(false);
    expect(lienCvValide("javascript:alert(1)")).toBe(false);
    const pdf = new TextEncoder().encode("%PDF-1.4 test");
    expect(controlerFichierCv("cv.pdf", pdf)).toBe("ok");
    expect(controlerFichierCv("cv.docx", pdf)).toBe("extension");
    expect(controlerFichierCv("image.pdf", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1]))).toBe("contenu");
    expect(controlerFichierCv("cv.pdf", new Uint8Array(0))).toBe("vide");
    expect(controlerFichierCv("cv.pdf", new Uint8Array(2 * 1024 * 1024 + 1))).toBe("taille");
  });
});

describe("Comparatif de compétences (RG-REC-19)", () => {
  it("critère d'acceptation : communes SIRH et Recrutement, manquantes, supplémentaires, sans score", () => {
    const r = comparatif(["SIRH", "Paie", "Recrutement", "Excel"], ["Communication|SIRH|Recrutement|GPEC|Gestion admin RH"]);
    expect(r.communes).toEqual(["SIRH", "Recrutement"]);
    expect(r.manquantes).toEqual(["Communication", "GPEC", "Gestion admin RH"]);
    expect(r.supplementaires).toEqual(["Paie", "Excel"]);
    expect(Object.keys(r).sort()).toEqual(["communes", "manquantes", "supplementaires"]);
  });
  it("casse, accents et espaces ignorés ; égalité exacte sinon", () => {
    expect(comparatif(["  sirh "], ["SIRH"]).communes).toEqual(["SIRH"]);
    expect(comparatif(["Gestion de paie"], ["Gestion de paié"]).communes).toHaveLength(1);
    expect(comparatif(["Excel"], ["Microsoft Excel"]).communes).toEqual([]);
  });
});

describe("Conservation (RG-REC-21)", () => {
  it("refus le 17/12/2026 : conservation jusqu'au 17/12/2028 ; 28/02 et 29/02", () => {
    expect(finConservation("2026-12-17")).toBe("2028-12-17");
    expect(finConservation("2027-02-28")).toBe("2029-02-28");
    expect(finConservation("2028-02-29")).toBe("2030-02-28");
  });
});

describe("Période d'essai (RG-REC-32)", () => {
  const fin = (a: string, niveau: string, c = "CDI") => {
    const p = periodeEssai(a, categorieDuNiveau(niveau), c);
    return p.genre === "date" ? p.fin : p.genre;
  };
  it("tableau des cas limites de la règle", () => {
    expect(fin("2027-01-04", "Employé N3")).toBe("2027-03-03");
    expect(fin("2027-01-04", "TAM N1")).toBe("2027-04-03");
    expect(fin("2027-01-04", "Cadre")).toBe("2027-05-03");
    expect(fin("2026-12-29", "Employé N1")).toBe("2027-02-28");
    expect(fin("2026-12-31", "Employé N1")).toBe("2027-02-28");
    expect(fin("2026-12-28", "Employé N1")).toBe("2027-02-27");
    expect(fin("2027-05-31", "TAM N2")).toBe("2027-08-30");
    expect(fin("2027-01-11", "Employé N3")).toBe("2027-03-10");
  });
  it("CDD et alternance : selon le contrat ; stage et freelance : sans objet", () => {
    expect(fin("2027-01-04", "Employé N3", "CDD")).toBe("selon_contrat");
    expect(fin("2027-01-04", "Employé N3", "Alternance")).toBe("selon_contrat");
    expect(fin("2027-01-04", "Employé N3", "Stage")).toBe("sans_objet");
    expect(fin("2027-01-04", "Employé N3", "Freelance")).toBe("sans_objet");
  });
});

describe("Onboarding (RG-REC-31, 33)", () => {
  it("avancement arrondi : 3/6 = 50 %, 2/5 = 40 %, 1/6 = 17 %", () => {
    expect(avancement([true, true, true, false, false, false], false).pourcent).toBe(50);
    expect(avancement([true, true, false, false, false, false], true)).toEqual({ faites: 2, total: 5, pourcent: 40 });
    expect(avancement([false, true, false, false, false, false], false).pourcent).toBe(17);
  });
  it("RG-REC-33 : nom du fichier sans accents ni espaces", () => {
    expect(nomFichierOnboarding("ROUSSEAU", "Julie", "2027-01-04")).toBe("onboarding_ROUSSEAU_Julie_2027-01-04.pdf");
    expect(nomFichierOnboarding("DE LA ROCHE", "Élodie", "2027-01-04")).toBe("onboarding_DE_LA_ROCHE_Elodie_2027-01-04.pdf");
  });
});

describe("Dates des entretiens (RG-REC-23, 26)", () => {
  it("jour férié, week-end, jour ouvré", () => {
    expect(avertissementJour("2027-01-01")).toContain("jour férié");
    expect(avertissementJour("2027-01-09")).toContain("samedi");
    expect(avertissementJour("2027-01-07")).toBeNull();
  });
  it("RG-REC-26 : entretien du 07/01/2027 dans le rappel le 01/01 (J+6), pas le 31/12 (J+7)", () => {
    expect(dansLes7Jours("2027-01-07", "2027-01-01")).toBe(true);
    expect(dansLes7Jours("2027-01-07", "2026-12-31")).toBe(false);
    expect(dansLes7Jours("2027-01-07", "2027-01-08")).toBe(false);
  });
});

describe("Statistiques (RG-REC-36 à 39)", () => {
  it("RG-REC-36 : 8 jours pour « Chargé(e) de paie » ; RH = (8 + 28) / 2 = 18,0 ; par poste 8,0 et 28,0", () => {
    const d = delaisMoyens([
      { intitule: "Chargé(e) de paie", codeService: "RH", datePublication: "2026-12-14", dateIntegre: "2026-12-22" },
      { intitule: "Chargé(e) de recrutement", codeService: "RH", datePublication: "2026-11-02", dateIntegre: "2026-11-30" },
    ]);
    expect(d.parService).toEqual([{ cle: "RH", moyenne: 18, offres: 2 }]);
    expect(d.parPoste.map((x) => x.moyenne)).toEqual([8, 28]);
  });
  it("RG-REC-36 : publication et intégration le même jour : 0 jour", () => {
    expect(delaisMoyens([{ intitule: "x", codeService: "IT", datePublication: "2026-12-01", dateIntegre: "2026-12-01" }]).parPoste[0].moyenne).toBe(0);
  });
  const lea = colonnesAtteintes([{ colonneDepart: null, colonneArrivee: "Nouveau" }, { colonneDepart: "Nouveau", colonneArrivee: "Présélectionné" }, { colonneDepart: "Présélectionné", colonneArrivee: "Entretien planifié" }]);
  const karim = colonnesAtteintes([{ colonneDepart: null, colonneArrivee: "Nouveau" }, { colonneDepart: "Nouveau", colonneArrivee: "Présélectionné" }, { colonneDepart: "Présélectionné", colonneArrivee: "Refusé" }]);
  const julie = colonnesAtteintes(["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée", "Intégré"].map((c, i, t) => ({ colonneDepart: i ? t[i - 1] : null, colonneArrivee: c })));
  it("RG-REC-37 : 100,0 %, 66,7 %, 50,0 %, 100,0 %", () => {
    expect(tauxConversion([lea, karim, julie]).map((t) => t.pourcent)).toEqual([100, 66.7, 50, 100]);
  });
  it("RG-REC-37 : Léa passe ensuite en « Offre envoyée » puis « Refusé » : 100,0 % puis 50,0 % ; un retour ne compte qu'une fois", () => {
    const lea2 = colonnesAtteintes([{ colonneDepart: null, colonneArrivee: "Nouveau" }, { colonneDepart: "Nouveau", colonneArrivee: "Présélectionné" }, { colonneDepart: "Présélectionné", colonneArrivee: "Nouveau" }, { colonneDepart: "Nouveau", colonneArrivee: "Présélectionné" }, { colonneDepart: "Présélectionné", colonneArrivee: "Entretien planifié" }, { colonneDepart: "Entretien planifié", colonneArrivee: "Offre envoyée" }, { colonneDepart: "Offre envoyée", colonneArrivee: "Refusé" }]);
    const t = tauxConversion([lea2, karim, julie]).map((x) => x.pourcent);
    expect(t[2]).toBe(100);
    expect(t[3]).toBe(50);
  });
  it("RG-REC-37 : dénominateur nul : pas de pourcentage", () => {
    expect(tauxConversion([]).map((t) => t.pourcent)).toEqual([null, null, null, null]);
  });
  it("RG-REC-38 : 1 LinkedIn, 1 Indeed, 1 Cooptation = 33,3 % chacun ; aucune candidature : pas de pourcentage", () => {
    const r = repartitionSources(["LinkedIn", "Indeed", "Cooptation"]);
    expect(r.map((x) => [x.source, x.nombre, x.pourcent])).toEqual([["LinkedIn", 1, 33.3], ["Indeed", 1, 33.3], ["Candidature spontanée", 0, 0], ["Cooptation", 1, 33.3], ["Autre", 0, 0], ["Vivier", 0, 0], ["Interne", 0, 0]]);
    // RG-INT-15 : la source « Interne » a sa propre ligne (7e) : 1 sur 3 = 33,3 %
    expect(repartitionSources(["LinkedIn", "Indeed", "Interne"]).find((x) => x.source === "Interne")).toMatchObject({ nombre: 1, pourcent: 33.3 });
    // RG-VIV-08 / Q-VIV-01 : la source « Vivier » a sa propre ligne, pour montrer l'effet du vivier
    expect(repartitionSources(["Vivier", "Vivier", "Indeed", "Autre"]).find((x) => x.source === "Vivier")).toMatchObject({ nombre: 2, pourcent: 50 });
    expect(repartitionSources([]).every((x) => x.pourcent === null)).toBe(true);
  });
  it("RG-REC-39 : intégré le 22/12/2026 : décembre 2026 = 1, janvier 2027 = 0", () => {
    expect(recrutementsParMois(["2026-12-22"], 2026)[11]).toBe(1);
    expect(recrutementsParMois(["2026-12-22"], 2026).reduce((a, b) => a + b)).toBe(1);
    expect(recrutementsParMois(["2026-12-22"], 2027)[0]).toBe(0);
  });
});

describe("Heure de Paris (RG-REC-23)", () => {
  it("hiver : 14:00 à Paris = 13:00 UTC ; été : 14:00 = 12:00 UTC ; aller-retour", () => {
    expect(parisVersUtc("2027-01-07", "14:00")).toBe("2027-01-07T13:00:00.000Z");
    expect(parisVersUtc("2027-07-07", "14:00")).toBe("2027-07-07T12:00:00.000Z");
    expect(utcVersParis("2027-01-07T13:00:00.000Z")).toEqual({ date: "2027-01-07", heure: "14:00" });
  });
  it("date ou heure invalide : null", () => {
    expect(parisVersUtc("2027-02-30", "14:00")).toBeNull();
    expect(parisVersUtc("2027-01-07", "25:00")).toBeNull();
  });
  it("lundi de la semaine du 07/01/2027 : 04/01/2027", () => {
    expect(lundiDe("2027-01-07")).toBe("2027-01-04");
    expect(lundiDe("2027-01-10")).toBe("2027-01-04");
  });
});

describe("Délai incohérent exclu (RG-REC-36, D-099)", () => {
  // RG-REC-36 : un délai négatif (intégration avant publication) est une donnée incohérente, non comptée
  it("RG-REC-36 : le délai de -25 jours est exclu du calcul et signalé", () => {
    const d = delaisMoyens([
      { intitule: "Chargé(e) de paie", codeService: "RH", datePublication: "2026-12-14", dateIntegre: "2026-11-19" },
      { intitule: "Chargé(e) de recrutement", codeService: "RH", datePublication: "2026-11-02", dateIntegre: "2026-11-30" },
    ]);
    expect(d.parPoste.map((x) => x.cle)).toEqual(["Chargé(e) de recrutement"]);
    expect(d.global).toEqual({ moyenne: 28, offres: 1 });
    expect(d.exclues).toEqual([{ intitule: "Chargé(e) de paie", codeService: "RH" }]);
  });
  it("RG-REC-36 : aucune offre valable : pas de moyenne globale", () => {
    expect(delaisMoyens([{ intitule: "x", codeService: "IT", datePublication: "2026-12-14", dateIntegre: "2026-11-19" }]).global).toBeNull();
  });
});

describe("RG-REC-53 : date de publication saisie", () => {
  it("publication après la clôture refusée ; date invalide refusée ; vide accepté (date du jour au serveur)", () => {
    expect(validerOffre({ ...offre, datePublication: "2027-01-30", dateCloture: "2027-01-29" }).datePublication).toBe("La date de publication doit précéder la date de clôture.");
    expect(validerOffre({ ...offre, datePublication: "2027-13-01" }).datePublication).toBe("La date de publication n'est pas une date valide.");
    expect(validerOffre({ ...offre, datePublication: "2026-12-14" }).datePublication).toBeUndefined();
    expect(validerOffre({ ...offre, datePublication: null }).datePublication).toBeUndefined();
  });
});
