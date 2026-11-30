// Correspondance CV / offre et extrait (RG-REC-55 à 59, RG-FIL-19 à 21 ; D-140)
import { describe, expect, it } from "vitest";
import {
  arrondiPourcentage, atteintSeuil, calculerCorrespondance, correspondanceCv, cvContientMots, estSeuil, extraitCv, motsClesReference, trierParCorrespondance,
  type Correspondance,
} from "../src/lib/recrutement/correspondance";

const TITULAIRE_1001 = "Communication|SIRH|Recrutement|GPEC|Gestion admin RH";
const MOTS_GESTIONNAIRE_PAIE = motsClesReference(["SIRH", "Paie"], [TITULAIRE_1001]);
const CV_SAMIR = "Samir TEST — Gestionnaire paie. Expérience : SIRH (Oracle), paie de 120 salariés, recrutement des saisonniers, communication interne.";

describe("RG-REC-55 : mots-clés de référence sans saisie", () => {
  it("compétences de l'offre + titulaires actifs, doublons retirés : 6 mots-clés pour « Gestionnaire paie »", () => {
    // RG-REC-55 critère d'acceptation
    expect(MOTS_GESTIONNAIRE_PAIE).toEqual(["SIRH", "Paie", "Communication", "Recrutement", "GPEC", "Gestion admin RH"]);
  });
  it("doublon sans casse ni accent compté une fois ; libellé vide écarté", () => {
    expect(motsClesReference(["Paie", "paie", "  "], ["PAIE|Pàie"])).toEqual(["Paie"]);
  });
  it("RG-REC-55 point 3 : un mot-clé sensible (RG-FIL-16) n'est jamais utilisé", () => {
    expect(motsClesReference(["Référent handicap", "Handicap", "Excel"], [])).toEqual(["Référent handicap", "Excel"]);
  });
  it("offre sans compétence et poste sans titulaire : aucun mot-clé", () => {
    expect(motsClesReference([], [])).toEqual([]);
  });
});

describe("RG-REC-56 : calcul du pourcentage", () => {
  it("critère d'acceptation : 4 mots-clés sur 6 → 67 %, trouvés et manquants listés", () => {
    expect(calculerCorrespondance(CV_SAMIR, MOTS_GESTIONNAIRE_PAIE)).toEqual({
      etat: "calcule", pourcentage: 67, trouves: ["SIRH", "Paie", "Communication", "Recrutement"], manquants: ["GPEC", "Gestion admin RH"],
    });
  });
  it("aucun mot-clé trouvé → 0 % (calculé), pas « Non calculé »", () => {
    expect(calculerCorrespondance("Cuisinier, 10 ans d'expérience en restauration.", MOTS_GESTIONNAIRE_PAIE)).toMatchObject({ etat: "calcule", pourcentage: 0 });
  });
  it("mot entier exigé : « RH » n'est pas trouvé dans « DRH »", () => {
    expect(calculerCorrespondance("Poste de DRH adjoint", ["RH"])).toMatchObject({ pourcentage: 0 });
  });
  it("pas de synonyme : « Gestion admin RH » absent de « gestion administrative RH »", () => {
    expect(calculerCorrespondance("gestion administrative RH", ["Gestion admin RH"])).toMatchObject({ pourcentage: 0 });
  });
  it("ponctuation, majuscules et accents ignorés : « SIRH. » et « Pàie » trouvés", () => {
    expect(calculerCorrespondance("Maîtrise du SIRH. PAIE mensuelle.", ["sirh", "Pàie"])).toMatchObject({ pourcentage: 100 });
  });
  it("mot-clé de plusieurs mots : mots côte à côte et dans l'ordre", () => {
    expect(calculerCorrespondance("Gestion admin RH et paie", ["Gestion admin RH"])).toMatchObject({ pourcentage: 100 });
    expect(calculerCorrespondance("RH admin gestion", ["Gestion admin RH"])).toMatchObject({ pourcentage: 0 });
  });
  it("« s » et « x » finaux ignorés : « compétences » = « Compétence », « réseaux » = « réseau »", () => {
    expect(calculerCorrespondance("Mes compétences en réseaux sociaux", ["Compétence", "Réseau"])).toMatchObject({ pourcentage: 100 });
  });
  it("mot-clé répété dix fois : compte une fois", () => {
    expect(calculerCorrespondance("paie ".repeat(10), ["Paie", "GPEC"])).toMatchObject({ pourcentage: 50 });
  });
  it("arrondi à l'entier le plus proche, 0,5 vers le haut", () => {
    expect(arrondiPourcentage(1, 3)).toBe(33);
    expect(arrondiPourcentage(2, 3)).toBe(67);
    expect(arrondiPourcentage(1, 8)).toBe(13); // 12,5 → 13
  });
});

describe("RG-REC-57 : « Non calculé » et « Analyse en cours »", () => {
  const lu = (texte: string, lisible = true) => ({ chemin: "o/a.pdf", lisible, texte });
  it("pas de CV, CV en lien, CV sans texte lisible, offre sans mot-clé", () => {
    expect(correspondanceCv({ type: null, chemin: null, lu: null }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "non_calcule", raison: "sans_cv" });
    expect(correspondanceCv({ type: "lien", chemin: null, lu: null }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "non_calcule", raison: "cv_lien" });
    expect(correspondanceCv({ type: "pdf", chemin: "o/a.pdf", lu: lu("", false) }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "non_calcule", raison: "cv_illisible" });
    expect(correspondanceCv({ type: "pdf", chemin: "o/a.pdf", lu: lu("   ...  ") }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "non_calcule", raison: "cv_illisible" });
    expect(correspondanceCv({ type: "pdf", chemin: "o/a.pdf", lu: lu(CV_SAMIR) }, [])).toEqual({ etat: "non_calcule", raison: "offre_sans_mot_cle" });
  });
  it("CV pas encore lu, ou texte lu pour un ANCIEN fichier : « en cours », jamais l'ancien pourcentage", () => {
    expect(correspondanceCv({ type: "pdf", chemin: "o/a.pdf", lu: null }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "en_cours" });
    expect(correspondanceCv({ type: "pdf", chemin: "o/b.pdf", lu: lu(CV_SAMIR) }, MOTS_GESTIONNAIRE_PAIE)).toEqual({ etat: "en_cours" });
  });
  it("CV lu pour le bon fichier : pourcentage calculé", () => {
    expect(correspondanceCv({ type: "pdf", chemin: "o/a.pdf", lu: lu(CV_SAMIR) }, MOTS_GESTIONNAIRE_PAIE)).toMatchObject({ etat: "calcule", pourcentage: 67 });
  });
});

describe("RG-FIL-19 et 20 : filtre et tri", () => {
  const samir: Correspondance = { etat: "calcule", pourcentage: 67, trouves: [], manquants: [] };
  const christophe: Correspondance = { etat: "calcule", pourcentage: 33, trouves: [], manquants: [] };
  const lea: Correspondance = { etat: "non_calcule", raison: "cv_lien" };
  it("seuils autorisés : 25, 50, 75 seulement", () => {
    expect([25, 50, 75].every(estSeuil)).toBe(true);
    expect([0, 101, -1, "50", 60].some(estSeuil)).toBe(false);
  });
  it("« 50 % et plus » : seul Samir passe ; Léa (non calculée) ne passe pas", () => {
    expect([samir, christophe, lea].map((c) => atteintSeuil(c, 50))).toEqual([true, false, false]);
    expect(atteintSeuil(lea, null)).toBe(true);
  });
  it("tri décroissant, « Non calculé » à la fin, ordre reçu gardé à égalité", () => {
    const l = [{ n: "Léa", c: lea }, { n: "Christophe", c: christophe }, { n: "Samir", c: samir }, { n: "Ana", c: christophe }];
    expect(trierParCorrespondance(l, (x) => x.c).map((x) => x.n)).toEqual(["Samir", "Christophe", "Ana", "Léa"]);
  });
});

describe("RG-FIL-21 : recherche dans le texte du CV et extrait", () => {
  it("mots entiers ou débuts de mot, tous les mots (ET)", () => {
    expect(cvContientMots(CV_SAMIR, ["orac"])).toBe(true);
    expect(cvContientMots(CV_SAMIR, ["sirh", "saison"])).toBe(true);
    expect(cvContientMots(CV_SAMIR, ["sirh", "gpec"])).toBe(false);
    expect(cvContientMots(CV_SAMIR, ["acle"])).toBe(false); // pas de milieu de mot
    expect(cvContientMots(CV_SAMIR, [])).toBe(false);
  });
  it("extrait de 160 caractères au plus, mot trouvé en gras, « … » aux coupures", () => {
    const long = `${"Début du parcours dans la logistique. ".repeat(8)}Mise en place de la GPEC et suivi des entretiens professionnels. ${"Fin du CV. ".repeat(10)}`;
    const e = extraitCv(long, ["gpec"])!;
    const texte = e.map((m) => m.texte).join("");
    expect(texte.length).toBeLessThanOrEqual(162);
    expect(e[0].texte).toBe("…");
    expect(e[e.length - 1].texte).toBe("…");
    expect(e.filter((m) => m.fort).map((m) => m.texte)).toEqual(["GPEC"]);
  });
  it("aucun mot trouvé : pas d'extrait", () => {
    expect(extraitCv(CV_SAMIR, ["gpec"])).toBeNull();
  });
  it("ACV-S3 : une balise dans le CV reste du texte dans l'extrait", () => {
    const e = extraitCv("<script>alert(1)</script> expert SIRH", ["sirh"])!;
    expect(e.map((m) => m.texte).join("")).toContain("<script>");
  });
});
