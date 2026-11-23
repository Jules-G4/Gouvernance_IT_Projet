/**
 * Calculs purs du tableau de bord RH (docs/regles/tableau-de-bord-rh.md) : seuil d'anonymat, taux d'absence, arrondis, effectifs.
 * Chaque test cite la règle vérifiée.
 */
import { describe, expect, it } from "vitest";
import {
  compter, decouper, delaiMoyen, diviserArrondi, effectifs, joursOuvresEcoules, LIBELLE_AUTRES, pourcentDixieme, suiviEntretiens, suiviOnboarding,
  tauxAbsence, trierContrats, trierServices, type PersonneTbrh,
} from "@/lib/tableau-de-bord-rh/calculs";

const p = (id: number, dateEmbauche: string, dateFin: string | null = null): PersonneTbrh => ({ id, dateEmbauche, dateFin, typeContrat: "CDI", codeService: "RH" });

describe("RG-TBRH-12 : arrondis sur des entiers, la moitié à l'écart de zéro", () => {
  it("4 jours sur 1 122 : 0,36 % → 0,4 % (RG-TBRH-12)", () => expect(tauxAbsence(8, 17, 66)).toBe(0.4));
  it("2 jours sur 11 × 66 : 0,3 % (RG-TBRH-07 critère Maladie)", () => expect(tauxAbsence(4, 11, 66)).toBe(0.3));
  it("aucune absence : 0 % réel, différent de « non applicable » (RG-TBRH-12 point 3)", () => expect(tauxAbsence(0, 11, 66)).toBe(0));
  it("la moitié est arrondie vers le haut : 0,5 sur 8 → 0,06 → 0,1 ; 1 sur 16 = 6,25 % → 6,3 %", () => {
    expect(diviserArrondi(1, 2)).toBe(1);
    expect(diviserArrondi(1, 3)).toBe(0);
    expect(pourcentDixieme(1, 16)).toBe(6.3);
  });
  it("RG-TBRH-05 : 7 sur 73 → 9,6 %", () => expect(pourcentDixieme(7, 73)).toBe(9.6));
  it("RG-TBRH-12 point 2 : jamais de division par zéro", () => {
    expect(pourcentDixieme(3, 0)).toBeNull();
    expect(tauxAbsence(0, 0, 66)).toBeNull();
  });
  it("RG-TBRH-12 : 2 ÷ 13 → 15 % (entretiens) ; 1 tâche sur 6 → 17 % (onboarding)", () => {
    expect(diviserArrondi(200, 13)).toBe(15);
    expect(suiviOnboarding([{ faites: 1, total: 6 }])).toEqual({ enCours: 1, avancementMoyen: 17 });
  });
  it("RG-TBRH-09 : délai moyen au dixième de jour ; 14/12 → 22/12 = 8,0 ; aucune offre = null", () => {
    expect(delaiMoyen([{ datePublication: "2026-12-14", dateIntegre: "2026-12-22" }])).toEqual({ jours: 8, offres: 1 });
    expect(delaiMoyen([{ datePublication: "2026-12-14", dateIntegre: "2026-12-22" }, { datePublication: "2026-12-01", dateIntegre: "2026-12-10" }])).toEqual({ jours: 8.5, offres: 2 });
    expect(delaiMoyen([])).toBeNull();
  });
});

describe("RG-TBRH-07 : jours ouvrés écoulés et population", () => {
  it("le 15/12/2026 : 11 jours ouvrés (01 au 04, 07 au 11, 14 et 15)", () => expect(joursOuvresEcoules("2026-12-15")).toBe(11));
  it("le 23/12/2026 : 17 jours ouvrés", () => expect(joursOuvresEcoules("2026-12-23")).toBe(17));
  it("le 02/01/2027 (samedi, 01/01 férié) : aucun jour ouvré → taux « non applicable »", () => {
    expect(joursOuvresEcoules("2027-01-02")).toBe(0);
    expect(tauxAbsence(0, joursOuvresEcoules("2027-01-02"), 66)).toBeNull();
  });
  it("le 13/01/2027 : 8 jours ouvrés (RG-TBRH-16)", () => expect(joursOuvresEcoules("2027-01-13")).toBe(8));
  it("RG-TBRH-06 point 7 : population de moins de 5 personnes → non applicable ; 5 personnes → calculé", () => {
    expect(tauxAbsence(2, 11, 4)).toBeNull();
    expect(tauxAbsence(2, 11, 5)).not.toBeNull();
  });
});

describe("RG-TBRH-04 : actifs, entrées, sorties", () => {
  const J = "2026-12-15";
  it("le jour de la fin de contrat, la personne est encore active : pas encore sortie", () => {
    expect(effectifs([p(1, "2020-01-01", "2026-12-15")], J)).toEqual({ actifs: 1, entrees: 0, sorties: 0 });
    expect(effectifs([p(1, "2020-01-01", "2026-12-14")], J)).toEqual({ actifs: 0, entrees: 0, sorties: 1 });
  });
  it("embauche à venir : ni active ni comptée en entrée avant son jour d'arrivée", () => {
    expect(effectifs([p(1, "2027-01-04")], "2026-12-23")).toEqual({ actifs: 0, entrees: 0, sorties: 0 });
    expect(effectifs([p(1, "2027-01-04")], "2027-01-04")).toEqual({ actifs: 1, entrees: 1, sorties: 0 });
  });
  it("embauchée et sortie dans le même mois : comptée dans les deux", () => {
    expect(effectifs([p(1, "2026-12-02", "2026-12-10")], J)).toEqual({ actifs: 0, entrees: 1, sorties: 1 });
  });
  it("sortie du mois précédent : non comptée", () => expect(effectifs([p(1, "2020-01-01", "2026-11-30")], J).sorties).toBe(0));
});

describe("RG-TBRH-06 : seuil d'anonymat de 5", () => {
  const lignes = (d: ReturnType<typeof decouper>) => (d.statut === "ok" ? d.lignes.map((l) => `${l.libelle}:${l.nombre}`) : d.statut);
  it("toutes les modalités ≥ 5 : affichées seules", () => {
    expect(lignes(decouper([{ libelle: "RH", nombre: 7 }, { libelle: "IT", nombre: 9 }]))).toEqual(["RH:7", "IT:9"]);
  });
  it("une modalité de 4 est regroupée avec la plus petite modalité ≥ 5 (jamais seule, jamais « RH : 4 »)", () => {
    const d = decouper([{ libelle: "IT", nombre: 30 }, { libelle: "RH", nombre: 4 }, { libelle: "LOG", nombre: 6 }]);
    expect(lignes(d)).toEqual(["IT:30", `${LIBELLE_AUTRES}:10`]);
    expect(JSON.stringify(d)).not.toMatch(/RH|LOG/);
  });
  it("plusieurs petites modalités dont la somme atteint 5 : regroupées sans fusion supplémentaire", () => {
    expect(lignes(decouper([{ libelle: "IT", nombre: 30 }, { libelle: "A", nombre: 3 }, { libelle: "B", nombre: 2 }]))).toEqual(["IT:30", `${LIBELLE_AUTRES}:5`]);
  });
  it("deux petites modalités de 2 et 1 : regroupement de 3 < 5, fusionné avec la plus petite modalité ≥ 5 (point 2)", () => {
    expect(lignes(decouper([{ libelle: "IT", nombre: 30 }, { libelle: "A", nombre: 2 }, { libelle: "B", nombre: 1 }, { libelle: "C", nombre: 8 }]))).toEqual(["IT:30", `${LIBELLE_AUTRES}:11`]);
  });
  it("une seule petite modalité de 3 : fusionnée avec la plus petite ≥ 5, sinon la différence avec le total la révélerait", () => {
    expect(lignes(decouper([{ libelle: "IT", nombre: 30 }, { libelle: "A", nombre: 3 }]))).toEqual([`${LIBELLE_AUTRES}:33`]);
  });
  it("total inférieur à 5 : « effectif trop réduit », aucun découpage (point 3) ; total nul : vide", () => {
    expect(decouper([{ libelle: "RH", nombre: 3 }, { libelle: "IT", nombre: 1 }])).toEqual({ statut: "trop_reduit" });
    expect(decouper([{ libelle: "RH", nombre: 0 }])).toEqual({ statut: "vide" });
  });
  it("une modalité à 0 n'est pas une modalité (point 4)", () => {
    expect(lignes(decouper([{ libelle: "RH", nombre: 7 }, { libelle: "IT", nombre: 0 }]))).toEqual(["RH:7"]);
  });
  it("RG-TBRH-05 : pourcentages au dixième ; la ligne regroupée est marquée", () => {
    const d = decouper([{ libelle: "IT", nombre: 66 }, { libelle: "RH", nombre: 7 }]);
    expect(d).toEqual({ statut: "ok", lignes: [
      { libelle: "IT", nombre: 66, pourcent: 90.4, regroupe: false }, { libelle: "RH", nombre: 7, pourcent: 9.6, regroupe: false },
    ] });
  });
  it("tris figés : services du plus nombreux au moins nombreux ; contrats dans l'ordre de D-005", () => {
    expect(trierServices(compter(["B", "A", "A", "C", "C"])).map((x) => x.libelle)).toEqual(["A", "C", "B"]);
    expect(trierContrats(compter(["Freelance", "CDD", "CDI", "Alternance"])).map((x) => x.libelle)).toEqual(["CDI", "CDD", "Alternance", "Freelance"]);
  });
});

describe("RG-TBRH-10 : entretiens", () => {
  const e = (statut: string, dateCloture = "2027-03-31", campagneId = "c1", campagneAnnulee = false) => ({ statut, dateCloture, campagneId, campagneAnnulee });
  const venteS = [...Array(2).fill(0).map(() => e("signe")), ...Array(11).fill(0).map(() => e("en_cours"))];
  it("campagne VENTES, 13 entretiens dont 2 signés : 15 % (2 ÷ 13), 1 campagne suivie", () => {
    expect(suiviEntretiens(venteS, "2027-03-15")).toEqual({ campagnes: 1, pourcentSignes: 15, enRetard: 0 });
  });
  it("le 01/04/2027, clôture au 31/03/2027 : 11 entretiens en retard (13 − 2) ; la clôture elle-même n'est pas en retard", () => {
    expect(suiviEntretiens(venteS, "2027-04-01")?.enRetard).toBe(11);
    expect(suiviEntretiens(venteS, "2027-03-31")?.enRetard).toBe(0);
  });
  it("tous signés : campagne non suivie → null (« Aucune campagne en cours »)", () => {
    expect(suiviEntretiens(Array(13).fill(0).map(() => e("signe")), "2027-04-01")).toBeNull();
  });
  it("« non réalisé — départ » et « annulé » : hors numérateur et dénominateur ; campagne annulée : non suivie", () => {
    expect(suiviEntretiens([e("signe"), e("en_cours"), e("non_realise_depart"), e("annule")], "2027-01-01")).toMatchObject({ pourcentSignes: 50 });
    expect(suiviEntretiens([e("en_cours", "2027-03-31", "c1", true)], "2027-04-01")).toBeNull();
  });
  it("campagne sans entretien signé : 0 %", () => expect(suiviEntretiens([e("en_cours")], "2027-01-01")?.pourcentSignes).toBe(0));
});

describe("RG-TBRH-11 : onboarding", () => {
  it("aucune tâche cochée : 1 fiche en cours, avancement 0 %", () => expect(suiviOnboarding([{ faites: 0, total: 6 }])).toEqual({ enCours: 1, avancementMoyen: 0 }));
  it("3 tâches sur 6 : 50 % ; fiche terminée : plus en cours ; aucune fiche en cours : null", () => {
    expect(suiviOnboarding([{ faites: 3, total: 6 }, { faites: 6, total: 6 }])).toEqual({ enCours: 1, avancementMoyen: 50 });
    expect(suiviOnboarding([{ faites: 6, total: 6 }, { faites: 5, total: 5 }])).toBeNull();
  });
  it("tâche 6 sans objet : 5 tâches applicables (2 sur 5 = 40 %)", () => expect(suiviOnboarding([{ faites: 2, total: 5 }])?.avancementMoyen).toBe(40));
  it("moyenne simple des avancements de plusieurs fiches (0 % et 50 % → 25 %)", () => {
    expect(suiviOnboarding([{ faites: 0, total: 6 }, { faites: 3, total: 6 }])).toEqual({ enCours: 2, avancementMoyen: 25 });
  });
});

describe("Délai moyen : donnée incohérente (RG-REC-36, D-099)", () => {
  // RG-REC-36 : intégration antérieure à la publication = exclue ; aucune valeur négative
  it("exclut le délai négatif", () => {
    expect(delaiMoyen([{ datePublication: "2026-12-14", dateIntegre: "2026-11-19" }, { datePublication: "2026-11-02", dateIntegre: "2026-11-30" }])).toEqual({ jours: 28, offres: 1 });
    expect(delaiMoyen([{ datePublication: "2026-12-14", dateIntegre: "2026-11-19" }])).toBeNull();
  });
});
