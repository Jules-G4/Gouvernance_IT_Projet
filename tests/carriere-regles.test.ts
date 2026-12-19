// @vitest-environment node
/**
 * Site carrière public : règles pures (RG-CAR-01 à 08, 11, 16 ; CT-CAR-16, 19, 21 ; D-122). Aucune base : validation des champs, contrôle du PDF,
 * visibilité d'une offre, référence, jeton signé, hachage des compteurs, interrupteur de sécurité, texte d'information.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SOURCES, SOURCES_SAISIE, validerCandidat } from "@/lib/recrutement/regles";
import { configCarriere } from "@/lib/carriere/config";
import { fabriquerJeton, hacher, lireJeton } from "@/lib/carriere/jeton";
import { MSG_CAR } from "@/lib/carriere/messages";
import {
  ALPHABET_REFERENCE, controlerPdfPublic, genererReference, libelleCv, libelleService, ligneAvecFormule, lireSaisieDepot, messageCv, messageSensiblePublic,
  offreVisible, referenceOffreValide, validerDepot, type SaisieDepot,
} from "@/lib/carriere/regles";
import { GABARIT_V1, GABARIT_V2, GABARIT_V3, GABARIT_V4, GABARIT_V5, GABARIT_V6, PARAGRAPHES_V2, PARAGRAPHES_V3, VERSION_TEXTE_COURANTE, informationComplete, paragraphesInformation, segmentsGras } from "@/lib/carriere/texte-information";

const complete = {
  CARRIERE_DEPOT_ACTIF: "oui", CARRIERE_RESPONSABLE: "Organisation test", CARRIERE_EMAIL_RH: "rh@example.org", CARRIERE_SECRET: "s",
  CARRIERE_HEBERGEUR_SITE: "Hébergeur du site", CARRIERE_HEBERGEUR_BASE: "Hébergeur de la base", CARRIERE_REGION: "Région test",
};
const bonne: SaisieDepot = { nom: "TEST", prenom: "Samir", email: "samir.test@example.org", telephone: "", message: "", case: true };
const avec = (v: Partial<SaisieDepot>) => validerDepot({ ...bonne, ...v });
const pdf = (n = 100, extra = "") => {
  const t = new TextEncoder().encode(`%PDF-1.4\n${extra}\n`);
  const o = new Uint8Array(Math.max(n, t.length));
  o.set(t);
  return o;
};

describe("RG-CAR-01, 02 : une offre est visible si elle est Publiée et que la clôture n'est pas dépassée", () => {
  const o = { statut: "publiee", dateCloture: "2027-01-29" };
  it("visible le jour de la clôture (29/01/2027), invisible le lendemain", () => {
    expect(offreVisible(o, "2026-12-15")).toBe(true);
    expect(offreVisible(o, "2027-01-29")).toBe(true);
    expect(offreVisible(o, "2027-01-30")).toBe(false);
  });
  it("jamais visible en Brouillon, Pourvue ou Annulée", () => {
    for (const statut of ["brouillon", "pourvue", "annulee"]) expect(offreVisible({ statut, dateCloture: "2027-01-29" }, "2026-12-15")).toBe(false);
  });
  it("la référence publique est 32 caractères hexadécimaux : une autre forme (id interne, nombre, vide) est refusée", () => {
    expect(referenceOffreValide("0123456789abcdef0123456789abcdef")).toBe(true);
    for (const v of ["12", "", null, undefined, "0123456789ABCDEF0123456789ABCDEF", "00000000-0000-4000-8000-000000000001", "x".repeat(32)]) expect(referenceOffreValide(v)).toBe(false);
  });
  it("RG-CAR-03 : le service s'affiche en libellé lisible, jamais en code", () => {
    expect(libelleService("RH")).toBe("Ressources humaines");
    expect(libelleService("ZZ")).toBeNull();
  });
});

describe("RG-CAR-13 point 2 : la source « Site carrière » n'est jamais proposée à la saisie manuelle", () => {
  it("elle fait partie de la liste fermée des sources mais pas des sources de saisie ; une saisie du RH avec cette source est refusée", () => {
    expect((SOURCES as readonly string[]).includes("Site carrière")).toBe(true);
    expect((SOURCES_SAISIE as readonly string[]).includes("Site carrière")).toBe(false);
    const e = validerCandidat({ nom: "A", prenom: "B", email: "a@example.org", telephone: "", source: "Site carrière", dateCandidature: "2026-12-16", competences: [] }, "2026-12-16");
    expect(e.source).toBeTruthy();
  });
});

describe("RG-CAR-05 : identité", () => {
  it("un dossier correct n'a aucune erreur", () => expect(avec({})).toEqual({}));
  it("nom et prénom obligatoires ; 101 caractères refusés avec le compte", () => {
    expect(avec({ nom: "" }).nom).toBe("Indiquez votre nom.");
    expect(avec({ prenom: "" }).prenom).toBe("Indiquez votre prénom.");
    expect(avec({ nom: "A".repeat(100) }).nom).toBeUndefined();
    expect(avec({ nom: "A".repeat(101) }).nom).toBe("Votre nom fait 101 caractères : 1 de trop. Raccourcissez-le (100 au plus).");
  });
  it("prénom composé et nom avec apostrophe acceptés (le tiret à l'intérieur n'est pas visé)", () => {
    expect(avec({ prenom: "Marie-Hélène", nom: "D'ARCY" })).toEqual({});
  });
  it("e-mail : forme valide, 254 caractères au plus, majuscules acceptées", () => {
    expect(avec({ email: "samir.test" }).email).toBe(MSG_CAR.EMAIL_FORME);
    expect(avec({ email: "" }).email).toBe(MSG_CAR.EMAIL_VIDE);
    expect(avec({ email: "SAMIR.TEST@Example.org" }).email).toBeUndefined();
    expect(avec({ email: `${"a".repeat(250)}@x.org` }).email).toBe(MSG_CAR.EMAIL_LONG);
  });
  it("D-026 : une valeur qui commence par = + - @ est refusée (nom, prénom, e-mail)", () => {
    for (const c of ["=CMD", "+1", "-1", "@x"]) {
      expect(avec({ nom: c }).nom).toBe(MSG_CAR.FORMULE);
      expect(avec({ prenom: c }).prenom).toBe(MSG_CAR.FORMULE);
    }
    expect(avec({ email: "=cmd@x.org" }).email).toBe(MSG_CAR.FORMULE);
  });
  it("téléphone : facultatif, + autorisé en première position seulement, 20 caractères au plus", () => {
    expect(avec({ telephone: "+33 6 39 98 12 34" }).telephone).toBeUndefined();
    expect(avec({ telephone: "06 39 98 12 34" }).telephone).toBeUndefined();
    expect(avec({ telephone: "abc" }).telephone).toBe(MSG_CAR.TELEPHONE);
    expect(avec({ telephone: "06+39" }).telephone).toBe(MSG_CAR.TELEPHONE);
    expect(avec({ telephone: "=1+1" }).telephone).toBe(MSG_CAR.FORMULE);
    expect(avec({ telephone: "-0639981234" }).telephone).toBe(MSG_CAR.FORMULE);
    expect(avec({ telephone: "0".repeat(21) }).telephone).toBe(MSG_CAR.TELEPHONE);
  });
  it("CT-CAR-18 : un caractère de contrôle (retour à la ligne, nul) est refusé dans un nom", () => {
    expect(avec({ nom: "TE\nST" }).nom).toBe(MSG_CAR.CARACTERE);
    expect(avec({ nom: "TE\u0000ST" }).nom).toBe(MSG_CAR.CARACTERE);
  });
  it("apostrophes, guillemets et point-virgule sont acceptés comme du texte", () => {
    expect(avec({ nom: `O'BRIEN; "x"` })).toEqual({});
  });
  it("lireSaisieDepot ignore les champs inconnus (colonne, source, statut, auteur, date) et les types inattendus", () => {
    const s = lireSaisieDepot({ nom: " TEST ", prenom: 12, email: "a@b.org", colonne: "Intégré", source: "Interne", statut: "x", auteur: 1, date: "2020-01-01", case: "on" });
    expect(s).toEqual({ nom: "TEST", prenom: "", email: "a@b.org", telephone: "", message: "", case: true });
  });
});

describe("RG-CAR-07, E-08, E-09 : message", () => {
  it("1 000 caractères acceptés, 1 001 refusés avec le compte (milliers avec une espace)", () => {
    expect(avec({ message: "a".repeat(1000) }).message).toBeUndefined();
    expect(avec({ message: "a".repeat(1001) }).message).toBe("Votre message fait 1 001 caractères : 1 de trop. Raccourcissez-le (1 000 au plus).");
    expect(avec({ message: "a".repeat(1012) }).message).toContain("12 de trop");
  });
  it("message vide accepté", () => expect(avec({ message: "" }).message).toBeUndefined());
  it("E-09 : une ligne qui commence par = + - @ est refusée avec son numéro, pas seulement la première", () => {
    expect(avec({ message: "Bonjour\nJe suis intéressé\n=SOMME(A1)" }).message).toBe("La ligne 3 de votre message commence par un signe qui n'est pas accepté (= + - @). Retirez-le.");
    expect(ligneAvecFormule("a\n  +b")).toBe(2);
    expect(ligneAvecFormule("a\nb")).toBeNull();
  });
  it("mots sensibles refusés (RG-FIL-16) ; « mur d'enceinte » toléré ; E-08 : « arrêt maladie » refusé sur le site public", () => {
    expect(avec({ message: "Je suis enceinte" }).message).toBe(MSG_CAR.MESSAGE_SENSIBLE);
    expect(avec({ message: "Je suis malade depuis un an" }).message).toBe(MSG_CAR.MESSAGE_SENSIBLE);
    expect(avec({ message: "Je suis en arrêt maladie" }).message).toBe(MSG_CAR.MESSAGE_SENSIBLE);
    expect(avec({ message: "Je refais un mur d'enceinte" }).message).toBeUndefined();
    expect(messageSensiblePublic("Poste de gestionnaire de paie")).toBe(false);
  });
  it("XSS : un texte avec des balises est du texte, jamais refusé ni interprété ici (le rendu le traite en texte)", () => {
    expect(avec({ message: "<script>alert(1)</script>" }).message).toBeUndefined();
  });
});

describe("RG-CAR-08 : case obligatoire", () => {
  it("sans la case cochée, l'envoi est refusé avec le message de la maquette", () => {
    expect(avec({ case: false }).case).toBe("Pour envoyer votre candidature, cochez la case ci-dessus.");
  });
});

describe("RG-CAR-06 + QRC-10 : CV PDF seulement, 2 Mo au plus, contenu réel", () => {
  it("un vrai PDF est accepté", () => expect(controlerPdfPublic("cv.pdf", "application/pdf", pdf())).toBe("ok"));
  it("CT-CAR-21 : docx, odt, jpg refusés ; une image renommée .pdf refusée (contenu)", () => {
    for (const n of ["cv.docx", "lettre.odt", "photo.jpg"]) expect(controlerPdfPublic(n, "", pdf())).toBe("type");
    expect(controlerPdfPublic("cv.pdf", "image/png", pdf())).toBe("type");
    expect(controlerPdfPublic("cv.pdf", "", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("type");
  });
  it("2 097 152 octets pile acceptés ; 2 097 153 et 2,5 Mo refusés avec « 2,5 Mo »", () => {
    expect(controlerPdfPublic("cv.pdf", "", pdf(2097152))).toBe("ok");
    expect(controlerPdfPublic("cv.pdf", "", pdf(2097153))).toBe("taille");
    const gros = Math.round(2.5 * 1024 * 1024);
    expect(controlerPdfPublic("cv.pdf", "", new Uint8Array(0), gros)).toBe("taille");
    expect(messageCv("taille", gros)).toBe("Ce fichier fait 2,5 Mo : c'est trop lourd. Choisissez un PDF de 2 Mo au plus.");
  });
  it("fichier vide ou PDF chiffré : « ne peut pas être lu »", () => {
    expect(controlerPdfPublic("cv.pdf", "", new Uint8Array(0))).toBe("illisible");
    expect(controlerPdfPublic("cv.pdf", "", pdf(100, "/Encrypt 5 0 R"))).toBe("illisible");
    expect(messageCv("illisible", 0)).toBe(MSG_CAR.CV_ILLISIBLE);
  });
  it("QRC-10 A : un PDF avec une action (JavaScript, Launch, OpenAction, fichier joint) est refusé ; un nom proche ne l'est pas", () => {
    for (const m of ["/JavaScript", "/JS (x)", "/Launch", "/OpenAction", "/OpenAction << /S /JavaScript >>", "/OpenAction 5 0 R", "/EmbeddedFile", "/RichMedia"]) expect(controlerPdfPublic("cv.pdf", "", pdf(100, m))).toBe("actif");
    expect(controlerPdfPublic("cv.pdf", "", pdf(100, "/JSON /Jsx"))).toBe("ok");
    expect(messageCv("actif", 0)).toBe(MSG_CAR.CV_ACTIF);
  });
  it("le CV est présenté sous un libellé neutre, jamais le nom d'origine", () => expect(libelleCv("Samir", "TEST")).toBe("CV de Samir TEST"));
});

describe("RG-CAR-16 : référence de candidature", () => {
  it("12 caractères en 3 groupes de 4, sans I, L, O, 0, 1", () => {
    let i = 0;
    const r = genererReference(() => (i++ * 7) % ALPHABET_REFERENCE.length);
    expect(r).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(ALPHABET_REFERENCE).not.toMatch(/[ILO01]/);
  });
});

describe("Jeton de formulaire signé et hachage (CT-CAR-16, QRC-13)", () => {
  const S = "secret-de-test";
  const ref = "0123456789abcdef0123456789abcdef";
  it("un jeton valide est relu ; l'offre, la version et l'ouverture ne peuvent pas être modifiées", () => {
    const j = fabriquerJeton(S, { reference: ref, version: 1, ouvertLe: 1000 });
    const l = lireJeton(S, j, 10000);
    expect(l).toEqual({ ok: true, reference: ref, version: 1, ouvertLe: 1000, tropRapide: false });
    expect(lireJeton(S, j.replace(".1.", ".2."), 10000)).toEqual({ ok: false, raison: "invalide" });
    expect(lireJeton(S, j.replace(ref, "f".repeat(32)), 10000)).toEqual({ ok: false, raison: "invalide" });
    expect(lireJeton(S, j.replace(".1000.", ".1.").replace(/\.[^.]+$/, ".zz"), 10000)).toEqual({ ok: false, raison: "invalide" });
    expect(lireJeton("autre-secret", j, 10000)).toEqual({ ok: false, raison: "invalide" });
    expect(lireJeton(S, "n'importe quoi", 10000)).toEqual({ ok: false, raison: "invalide" });
    expect(lireJeton(S, undefined, 10000)).toEqual({ ok: false, raison: "invalide" });
  });
  it("RG-CAR-11 : un envoi 2 secondes après l'ouverture est « trop rapide » ; 3 secondes passent ; au-delà de 24 h : expiré", () => {
    const j = fabriquerJeton(S, { reference: ref, version: 1, ouvertLe: 1000 });
    expect(lireJeton(S, j, 3000)).toMatchObject({ ok: true, tropRapide: true });
    expect(lireJeton(S, j, 4000)).toMatchObject({ ok: true, tropRapide: false });
    expect(lireJeton(S, j, 1000 + 25 * 3600 * 1000)).toEqual({ ok: false, raison: "expire" });
  });
  it("le hachage ne contient jamais la valeur d'origine, ignore la casse et les espaces, dépend du secret et du domaine", () => {
    const h = hacher(S, "email", "Samir.Test@Example.org ");
    expect(h).not.toContain("samir");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(hacher(S, "email", "samir.test@example.org")).toBe(h);
    expect(hacher("autre", "email", "samir.test@example.org")).not.toBe(h);
    expect(hacher(S, "ip", "samir.test@example.org")).not.toBe(h);
  });
});

describe("D-122 : interrupteur de sécurité (dépôt désactivé par défaut)", () => {
  const tout = {
    CARRIERE_DEPOT_ACTIF: "oui", CARRIERE_RESPONSABLE: "Organisation test", CARRIERE_EMAIL_RH: "rh@example.org", CARRIERE_SECRET: "s",
    CARRIERE_HEBERGEUR_SITE: "Hébergeur du site", CARRIERE_HEBERGEUR_BASE: "Hébergeur de la base", CARRIERE_REGION: "Région test",
  };
  it("sans aucune variable : dépôt fermé, aucune valeur inventée", () => {
    const c = configCarriere({});
    expect(c.depotActif).toBe(false);
    // D-124 (ANO-CAR-04) : l'hébergeur du site, l'hébergeur de la base et la région font désormais partie des conditions (test adapté : l'ancienne liste de 4 motifs est complétée)
    expect(c.manques).toEqual(["interrupteur", "responsable", "adresse_rh", "hebergeur_site", "hebergeur_base", "region", "secret"]);
    expect(c.responsable).toBeNull();
    expect(c.emailRh).toBeNull();
    expect(c.demo).toBe(false);
  });
  it("D-124 : actif seulement avec l'interrupteur ET le responsable ET l'adresse RH ET l'hébergeur du site ET l'hébergeur de la base ET la région ET le secret", () => {
    expect(configCarriere(tout).depotActif).toBe(true);
    expect(configCarriere({ ...tout, CARRIERE_DEPOT_ACTIF: "non" }).depotActif).toBe(false);
    expect(configCarriere({ ...tout, CARRIERE_DEPOT_ACTIF: "" }).depotActif).toBe(false);
    for (const k of ["CARRIERE_RESPONSABLE", "CARRIERE_EMAIL_RH", "CARRIERE_HEBERGEUR_SITE", "CARRIERE_HEBERGEUR_BASE", "CARRIERE_REGION", "CARRIERE_SECRET"]) {
      expect(configCarriere({ ...tout, [k]: "" }).depotActif, `${k} vide`).toBe(false);
      expect(configCarriere({ ...tout, [k]: "   " }).depotActif, `${k} en espaces`).toBe(false);
      expect(configCarriere({ ...tout, [k]: undefined }).depotActif, `${k} absent`).toBe(false);
    }
    // sans interrupteur : fermé même si tout le reste est renseigné
    const { CARRIERE_DEPOT_ACTIF: _ignore, ...sansInterrupteur } = tout;
    expect(configCarriere(sansInterrupteur).depotActif).toBe(false);
    // les quatre anciennes conditions ne suffisent plus
    expect(configCarriere({ CARRIERE_DEPOT_ACTIF: "oui", CARRIERE_RESPONSABLE: "x", CARRIERE_EMAIL_RH: "y@z.org", CARRIERE_SECRET: "s" }).depotActif).toBe(false);
  });
  it("RG-CAR-21 : le bandeau de démonstration est piloté par la configuration", () => {
    expect(configCarriere({ CARRIERE_DEMO: "oui" }).demo).toBe(true);
    expect(configCarriere({ CARRIERE_DEMO: "non" }).demo).toBe(false);
  });
});

describe("RG-CAR-08 : texte d'information versionné", () => {
  const lire = (f: string) => readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", f), "utf8");
  it("le gabarit v1 est identique, mot pour mot, à celui conservé en base par la migration", () => {
    expect(lire("20261128000001_site_carriere.sql")).toContain(GABARIT_V1.replaceAll("'", "''"));
  });
  it("CT-CAR-34 (D-123) : le gabarit v2 reste identique, mot pour mot, à celui conservé en base par la migration 20261128000002 (immuable, non modifiée)", () => {
    expect(lire("20261128000002_site_carriere_cv_obligatoire.sql")).toContain(GABARIT_V2.replaceAll("'", "''"));
    expect(GABARIT_V2).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
    expect(GABARIT_V2).not.toContain("CV en PDF (facultatif)");
    expect(GABARIT_V2).not.toContain("Ce message ne remplace pas une candidature");
    // la version 1 reste la TRACE d'origine (immuable) : « CV facultatif », jamais proposée
    expect(GABARIT_V1).toContain("CV en PDF (facultatif)");
  });
  it("CT-CAR-34 (D-124) : le gabarit v3 est identique, mot pour mot, à celui conservé en base par la NOUVELLE migration 20261128000003 ; la version courante est 6 (D-208)", () => {
    expect(lire("20261128000003_site_carriere_texte_version_3.sql")).toContain(GABARIT_V3.replaceAll("'", "''"));
    expect(VERSION_TEXTE_COURANTE).toBe(6); // D-208 : la version 6 remplace la 5 (documents complémentaires)
    expect(lire("20261201000022_site_carriere_texte_version_4.sql")).toContain(GABARIT_V4.replaceAll("'", "''"));
    expect(lire("20261201000024_site_carriere_texte_version_5.sql")).toContain(GABARIT_V5.replaceAll("'", "''"));
    expect(lire("20261202000016_site_carriere_texte_version_6.sql")).toContain(GABARIT_V6.replaceAll("'", "''"));
    expect(GABARIT_V3).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
    expect(GABARIT_V3).not.toContain("CV en PDF (facultatif)");
    expect(paragraphesInformation(configCarriere(complete)).join(" ")).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
  });
  it("M-CAR-78 et M-CAR-79 : les deux phrases ajoutées sont écrites EXACTEMENT, avec l'adresse RH de la configuration ; la version 2 ne les contient pas", () => {
    const m78 = "Le CV est obligatoire : ce site ne propose pas d'autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à rh@example.org. Ce message ne remplace pas une candidature.";
    const m79 = "Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.";
    const texte = paragraphesInformation(configCarriere(complete));
    const recus = texte.find((p) => p.startsWith("**Ce que nous recevons**"))!;
    const droits = texte.find((p) => p.startsWith("**Vos droits**"))!;
    expect(recus.replaceAll("**", "")).toContain(m78);
    expect(droits.replaceAll("**", "")).toContain(m79);
    // le reste du texte est identique à la version 2 (seules deux phrases changent)
    expect(PARAGRAPHES_V3.filter((p, i) => p !== PARAGRAPHES_V2[i]).length).toBe(2);
    expect(GABARIT_V2).not.toContain("suppression de votre CV seul");
    // aucune voie de candidature alternative : jamais « envoyez votre CV par e-mail », « nous accepterons », « candidature sans CV acceptée »
    expect(GABARIT_V3).not.toMatch(/envoyez votre CV|par e-mail votre|nous accepterons|sans CV est acceptée|CV d'une page/i);
  });
  it("D-208 : la version 6 cite les documents complémentaires facultatifs et les réponses aux questions, précise qu'ils ne sont pas analysés ; la version 5 reste telle que publiée", () => {
    expect(GABARIT_V6).toContain("une lettre de motivation et une lettre de recommandation en PDF (facultatives, 2 Mo au plus chacune)");
    expect(GABARIT_V6).toContain("réponses aux questions éventuellement posées pour cette offre");
    expect(GABARIT_V6).toContain("ne sont pas analysés par l'application");
    expect(GABARIT_V5).not.toContain("lettre de motivation");
    expect(GABARIT_V6).toContain("lit le texte de votre CV"); // le reste est inchangé
    expect(GABARIT_V6.split("\n").filter((p, i) => p !== GABARIT_V5.split("\n")[i])).toHaveLength(1); // seul « Ce que nous recevons » change
  });
  it("il cite la durée « 2 ans », l'absence de décision automatique, ne cite aucun nom de manager et ne propose aucune case vivier", () => {
    const t = GABARIT_V5;
    expect(t).toContain("lit le texte de votre CV");
    expect(t).toContain("le texte lu n'est pas conservé");
    expect(GABARIT_V4).not.toContain("lit le texte de votre CV"); // la version 4 reste telle que publiée
    expect(t).toContain("2 ans");
    // D-179 : le pourcentage de correspondance est annoncé ; la phrase « pas de score » de la version 3 n'y figure plus (elle resterait inexacte)
    expect(t).toContain("Aucune décision n'est prise automatiquement");
    expect(t).toContain("pourcentage de correspondance");
    expect(t).toContain("n'entre pas dans un classement");
    expect(t).not.toContain("pas de score, pas de tri automatique");
    expect(GABARIT_V3).toContain("pas de score, pas de tri automatique"); // la version 3 reste telle que les candidats l'ont acceptée
    expect(t).not.toMatch(/vivier|autres offres|FRANCOIS|1002/i);
  });
  it("D-124 : jamais de crochet ni de « à renseigner » côté public : information incomplète = AUCUN paragraphe ; complète = toutes les valeurs de la configuration, aucun crochet", () => {
    expect(paragraphesInformation(configCarriere({}))).toEqual([]);
    for (const k of ["CARRIERE_RESPONSABLE", "CARRIERE_EMAIL_RH", "CARRIERE_HEBERGEUR_SITE", "CARRIERE_HEBERGEUR_BASE", "CARRIERE_REGION"]) {
      expect(paragraphesInformation(configCarriere({ ...complete, [k]: "" })), `${k} manquant`).toEqual([]);
    }
    expect(informationComplete(configCarriere({}))).toBe(false);
    const rempli = paragraphesInformation(configCarriere(complete)).join(" ");
    for (const v of ["Organisation test", "rh@example.org", "Hébergeur du site", "Hébergeur de la base", "Région test"]) expect(rempli).toContain(v);
    expect(rempli).not.toMatch(/[[\]]|à renseigner/);
  });
  it("les passages en gras sont rendus en éléments, jamais en HTML", () => {
    expect(segmentsGras(PARAGRAPHES_V3[1])[2]).toEqual({ texte: "à cette offre", gras: true });
  });
});
