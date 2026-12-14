// @vitest-environment node
/**
 * Pages publiques du site carrière rendues pour de vrai (SC-01 à SC-08, RG-CAR-01 à 08, 16, 21 ; CT-CAR-01, 02, 27, 28 ; D-122).
 * Seule la base est simulée (même faux client que les services) ; les pages, le cadre et le formulaire sont ceux de l'application.
 */
import type { PGlite } from "@electric-sql/pglite";
import type { ReactElement } from "react";
import { renderToString as rendre } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, offrePubliee, q } from "./aides-vivier";

const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/carrieres" }));
vi.mock("@/app/carrieres/actions", () => ({ actionDeposer: vi.fn() }));

import PageCandidatureRecue from "@/app/carrieres/candidature-recue/page";
import LayoutCarrieres, { generateMetadata as metaLayout } from "@/app/carrieres/layout";
import PageMentions from "@/app/carrieres/mentions-legales/page";
import PageOffres from "@/app/carrieres/page";
import PageOffre from "@/app/carrieres/[reference]/page";
import PagePostuler from "@/app/carrieres/[reference]/postuler/page";
import IntrouvableCarrieres from "@/app/carrieres/not-found";
import AccuseReception from "@/components/carriere/AccuseReception";
import ContactCv, { estCvManquant } from "@/components/carriere/ContactCv";
import { MSG_CAR } from "@/lib/carriere/messages";

let db: PGlite;
let ref: string;
let id: string;
let refBrouillon: string;

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  id = await offrePubliee(db, { date_cloture: "2099-12-31", description: "Gérer la paie.\nSecond paragraphe <b>gras</b>.", profil_recherche: "Rigueur", competences: ["Paie", "SIRH", "DSN"] });
  ref = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [id]))[0].r);
  const b = (await q(db, "select rec_enregistrer_offre(null, '{\"intitule\":\"Brouillon secret\"}'::jsonb, 1091, 'RH') r"))[0].r as { id: string };
  refBrouillon = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [b.id]))[0].r);
}, 60000);
afterAll(async () => { await db.close(); });
afterEach(() => { vi.unstubAllEnvs(); });

const VARIABLES = ["CARRIERE_DEPOT_ACTIF", "CARRIERE_RESPONSABLE", "CARRIERE_EMAIL_RH", "CARRIERE_SECRET", "CARRIERE_HEBERGEUR_SITE", "CARRIERE_HEBERGEUR_BASE", "CARRIERE_REGION"];
const sansConfig = () => { for (const k of [...VARIABLES, "CARRIERE_DEMO", "CARRIERE_NOM_ORGANISATION", "CARRIERE_ADRESSE", "CARRIERE_DIRECTEUR_PUBLICATION", "CARRIERE_DATE_FERMETURE"]) vi.stubEnv(k, ""); };
// D-124 : « complète » inclut désormais l'hébergeur du site, l'hébergeur de la base et la région
const complete = () => {
  sansConfig(); vi.stubEnv("CARRIERE_DEPOT_ACTIF", "oui"); vi.stubEnv("CARRIERE_RESPONSABLE", "Organisation test"); vi.stubEnv("CARRIERE_EMAIL_RH", "rh@example.org"); vi.stubEnv("CARRIERE_SECRET", "s");
  vi.stubEnv("CARRIERE_HEBERGEUR_SITE", "Hébergeur test du site"); vi.stubEnv("CARRIERE_HEBERGEUR_BASE", "Hébergeur test de la base"); vi.stubEnv("CARRIERE_REGION", "Région test");
};
const page = async (p: Promise<ReactElement | null>) => renderToString(<LayoutCarrieres>{await p}</LayoutCarrieres>);
/** Le contenu de la page seulement : l'en-tête du site (nom de l'organisation) est la même marque pour toutes les pages, il ne fait pas partie de l'écran « dépôt fermé ». */
const contenu = (h: string) => h.match(/<main[\s\S]*<\/main>/)![0];
const params = (reference: string) => ({ params: Promise.resolve({ reference }) });

describe("RG-CAR-21 ; SC-08 : bandeau de démonstration piloté par la configuration", () => {
  it("en démonstration, le bandeau est visible sur TOUTES les pages publiques (liste, offre, formulaire, mentions, introuvable, déjà affichée)", async () => {
    complete(); vi.stubEnv("CARRIERE_DEMO", "oui");
    const pages = [
      await page(PageOffres({ searchParams: Promise.resolve({}) })),
      await page(PageOffre(params(ref))),
      await page(PagePostuler(params(ref))),
      await page(Promise.resolve(<PageMentions />)),
      await page(Promise.resolve(<PageCandidatureRecue />)),
      await page(PageOffre(params("0".repeat(32)))),
      await page(Promise.resolve(<IntrouvableCarrieres />)),
    ];
    for (const h of pages) {
      expect(h).toContain("Démonstration : offres et candidatures fictives. N&#x27;envoyez aucune donnée réelle.");
      expect(h).toContain('data-bandeau-demo="oui"');
      expect(h).toContain("Projet M2 SIRH 2026-2027 · données fictives");
    }
    // le formulaire répète le rappel au-dessus du bouton et l'encart avant le texte d'information (M-CAR-30)
    expect(pages[2].match(/Démonstration : offres et candidatures fictives/g)!.length).toBeGreaterThanOrEqual(2);
    expect(pages[2]).not.toContain("Environnement de démonstration"); // D-166 : encart supprimé avant le texte d'information
    expect((await metaLayout()).robots).toEqual({ index: false, follow: false });
  });
  it("en environnement réel : aucun bandeau de démonstration, indexation autorisée", async () => {
    complete();
    for (const h of [await page(PageOffres({ searchParams: Promise.resolve({}) })), await page(PagePostuler(params(ref))), await page(Promise.resolve(<PageMentions />))]) {
      expect(h).not.toContain("Démonstration");
      expect(h).not.toContain("données fictives");
      expect(h).not.toContain("data-bandeau-demo");
    }
    expect((await metaLayout()).robots).toEqual({ index: true, follow: true });
  });
});

describe("SC-01, SC-02 : liste et détail sans connexion, aucune donnée interne", () => {
  it("la liste montre l'offre (service lisible, contrat, dates) et rien d'interne ; ni brouillon ni identifiant", async () => {
    complete();
    const h = await page(PageOffres({ searchParams: Promise.resolve({}) }));
    expect(h).toContain("Nos offres d&#x27;emploi");
    expect(h).toContain("Chargé(e) de paie");
    expect(h).toContain("Ressources humaines");
    expect(h).toContain("CDI");
    expect(h).toContain("jusqu&#x27;au 31/12/2099 inclus");
    expect(h).toContain(`/carrieres/${ref}`);
    expect(h).not.toContain("Vous êtes salarié"); // D-160 : phrase supprimée
    expect(h).not.toMatch(/FRANCOIS|1002|Employé N3|Gestionnaire paie|Brouillon secret/);
    expect(h).not.toContain(id);
    expect(h).not.toContain(refBrouillon);
    expect(h).toContain("Mentions légales et confidentialité");
  });
  it("le détail affiche description, profil et compétences en TEXTE (aucune balise interprétée) ; jamais manager, niveau, poste de référence, nombre de candidats", async () => {
    complete();
    const h = await page(PageOffre(params(ref)));
    expect(h).toContain("Description du poste");
    expect(h).toContain("Profil recherché");
    expect(h).toContain("Compétences souhaitées");
    expect(h).toContain("Second paragraphe &lt;b&gt;gras&lt;/b&gt;.");
    expect(h).not.toContain("<b>gras</b>");
    expect(h).toContain(`/carrieres/${ref}/postuler`);
    expect(h).not.toMatch(/FRANCOIS|1002|Employé N3|Gestionnaire paie|candidature\(s\)|candidats/);
    expect(h).not.toContain(id);
  });
  it("RG-CAR-04 : offre inexistante, mal formée, en brouillon ou avec l'identifiant interne : EXACTEMENT la même page « Cette offre n'est plus disponible. »", async () => {
    complete();
    const pages = await Promise.all([ref.replace(/./g, "0"), "abc", refBrouillon, id, "x".repeat(32)].map((r) => page(PageOffre(params(r)))));
    for (const h of pages) { expect(h).toContain("Cette offre n&#x27;est plus disponible."); expect(h).toContain("Voir les offres ouvertes"); expect(h).not.toContain("Brouillon secret"); }
    expect(new Set(pages).size).toBe(1);
    expect((await page(PagePostuler(params("0".repeat(32)))))).toContain("Cette offre n&#x27;est plus disponible.");
  });
  it("CT-CAR-27 : aucune ressource ni lien vers un autre domaine ; aucun cookie ni script de suivi dans les pages", async () => {
    complete();
    for (const h of [await page(PageOffres({ searchParams: Promise.resolve({}) })), await page(PageOffre(params(ref))), await page(PagePostuler(params(ref)))]) {
      // D-328 : le bloc JSON-LD (données structurées, non exécuté) porte des URL absolues de ce site ; il n'est pas une ressource chargée
      const sansLd = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
      expect(sansLd).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
      expect(h).not.toMatch(/googletagmanager|analytics|facebook|linkedin|twitter|gravatar/i);
    }
  });
});

describe("SC-03 : formulaire et interrupteur de sécurité (D-122)", () => {
  it("par défaut (dépôt désactivé) : M-CAR-81 (sans « n'a pas été enregistrée », aucune candidature n'ayant été envoyée), AUCUN champ, AUCUN formulaire", async () => {
    sansConfig();
    const h = await page(PagePostuler(params(ref)));
    expect(h).toContain("Le dépôt de candidature n&#x27;est pas ouvert pour le moment. Revenez nous voir un peu plus tard.");
    expect(h).not.toContain("n&#x27;a pas été enregistrée");
    expect(h).toContain("Revenir à l&#x27;offre");
    expect(h).toContain("Voir les offres ouvertes");
    expect(h).not.toContain("<form");
    expect(h).not.toContain("<input");
    expect(h).not.toContain("Envoyer ma candidature");
    // la liste des offres reste affichable avec le dépôt fermé
    expect(await page(PageOffres({ searchParams: Promise.resolve({}) }))).toContain("Chargé(e) de paie");
  });
  it("D-124 : chaque variable manquante (7) ferme le formulaire ; TOUS les motifs de fermeture donnent EXACTEMENT la même page, sans rien dévoiler de la configuration", async () => {
    sansConfig();
    const reference = contenu(await page(PagePostuler(params(ref))));
    for (const k of VARIABLES) {
      complete(); vi.stubEnv(k, "");
      const h = contenu(await page(PagePostuler(params(ref))));
      expect(h, k).not.toContain("<form");
      expect(h, k).toBe(reference);
    }
    // un interrupteur éteint alors que tout le reste est renseigné : même écran
    complete(); vi.stubEnv("CARRIERE_DEPOT_ACTIF", "non");
    expect(contenu(await page(PagePostuler(params(ref))))).toBe(reference);
    // rien de la configuration : ni nom de réglage, ni mot technique, ni valeur, ni adresse de contact
    expect(reference).not.toMatch(/hébergeur|région|configuration|information manquante|interrupteur|CARRIERE_|rh@example|Organisation test|à renseigner|\[/i);
    expect(reference).toContain('role="status"');
  });
  it("D-124 (QU-CAR-33) : dépôt fermé, la page de l'offre remplace le bouton « Postuler » par la même phrase (aucun lien vers le formulaire) ; dépôt ouvert, le bouton est là", async () => {
    sansConfig();
    const ferme = contenu(await page(PageOffre(params(ref))));
    expect(ferme).toContain("Le dépôt de candidature n&#x27;est pas ouvert pour le moment. Revenez nous voir un peu plus tard.");
    expect(ferme).not.toContain("Postuler à cette offre");
    expect(ferme).not.toContain(`/carrieres/${ref}/postuler`);
    complete(); vi.stubEnv("CARRIERE_REGION", "");
    expect(contenu(await page(PageOffre(params(ref))))).toBe(ferme);
    complete();
    const ouvert = await page(PageOffre(params(ref)));
    expect(ouvert).toContain("Postuler à cette offre");
    expect(ouvert).toContain(`/carrieres/${ref}/postuler`);
    expect(ouvert).not.toContain("n&#x27;est pas ouvert pour le moment");
  });
  it("activé : champs de la maquette, case non précochée, texte d'information EN ENTIER, aucun champ interdit, aucune case « vivier »", async () => {
    complete();
    const h = await page(PagePostuler(params(ref)));
    for (const t of ["Postuler : Chargé(e) de paie", "1. Vos coordonnées", "2. Votre CV", "3. Votre message (facultatif)", "4. Conditions générales",
      "Les champs marqués d&#x27;une étoile (*) sont obligatoires.", "Envoyer ma candidature", "Annuler et revenir à l&#x27;offre", "J&#x27;ai lu et j&#x27;accepte les conditions générales de candidature.",
      "Un seul fichier PDF, 2 Mo au plus.", "0 / 1 000 caractères", "Aucun e-mail de confirmation n&#x27;est envoyé : un accusé s&#x27;affiche à l&#x27;écran après l&#x27;envoi."]) expect(h, t).toContain(t);
    expect(h).toContain('accept="application/pdf"');
    // D-123 (SC-03, M-CAR-20, M-CAR-15) : CV obligatoire, jamais « facultatif », aucune erreur avant le clic sur « Envoyer »
    expect(h).not.toContain("2. Votre CV (facultatif)");
    expect(h).toMatch(/<label[^>]*for="cv"[^>]*>Votre CV <span[^>]*aria-hidden="true">\*<\/span>(<span[^>]*> \(obligatoire\)<\/span>)?<\/label>/);
    expect(h).toMatch(/<input id="cv"[^>]*\srequired(="")?[^>]*aria-required="true"|<input id="cv"[^>]*aria-required="true"[^>]*\srequired(="")?/);
    expect(h).toContain("Obligatoire. Un seul fichier PDF, 2 Mo au plus. N&#x27;y joignez ni photo ni pièce d&#x27;identité.");
    expect(h).not.toContain("Joignez votre CV");
    expect(h).not.toContain("Votre candidature n&#x27;a pas été envoyée");
    expect(h).not.toMatch(/id="cv"[^>]*aria-invalid/);
    expect(h).toContain("CV en PDF (obligatoire, 2 Mo au plus)");
    expect(h).not.toContain("CV en PDF (facultatif)");
    expect(h).toContain('type="email"');
    expect(h).toContain('type="tel"');
    expect(h).toContain('autoComplete="family-name"');
    expect(h).not.toMatch(/<input[^>]*type="checkbox"[^>]*checked/);
    expect(h.match(/type="checkbox"/g)).toHaveLength(1);
    // RG-CAR-05 point 2 : seuls ces champs existent (aucune date de naissance, photo, nationalité, adresse, situation familiale) ; RG-CAR-08 point 3 : aucune case « vivier »
    const champs = [...h.matchAll(/<(?:input|textarea|select)[^>]*\sid="([^"]+)"/g)].map((m) => m[1]).sort();
    expect(champs).toEqual(["case", "cv", "doc_motivation", "doc_recommandation", "email", "message", "nom", "prenom", "telephone"]); // D-208 : deux documents complémentaires facultatifs
    expect(h).not.toMatch(/vivier|autres offres|\bnaissance\b|nationalité/i);
    expect(h).toContain("supprimées 2 ans après la décision");
    expect(h).toContain("Organisation test");
    expect(h).toContain("rh@example.org");
    expect(h).not.toMatch(/FRANCOIS|1002/);
    expect(h).toContain("Hébergeur test du site");
    expect(h).toContain("Hébergeur test de la base");
    expect(h).toContain("Région test");
    // D-124 : jamais un crochet ni « à renseigner » côté public
    expect(h).not.toMatch(/à renseigner|\[[a-zàéèê ]+\]/i);
  });
  it("champ-piège : hors écran, caché des lecteurs d'écran et du clavier, sans libellé ; jamais display:none ; le jeton n'est pas dans le HTML en clair d'un identifiant interne", async () => {
    complete();
    const h = await page(PagePostuler(params(ref)));
    expect(h).toMatch(/aria-hidden="true"><input type="text" tabindex="-1" autoComplete="off" name="site_web"/);
    expect(h).not.toContain("display:none");
    expect(h).not.toMatch(/<label[^>]*for="site_web"/);
    expect(h).not.toContain(id);
  });
});

describe("SC-04, SC-07 : accusé de réception et mentions légales", () => {
  it("l'accusé montre l'offre, la date et l'heure, la référence, 2 ans, « Aucun e-mail de confirmation n'est envoyé. » ; jamais le manager ni le contenu envoyé", () => {
    const h = renderToString(<AccuseReception intitule="Chargé(e) de paie" quand={{ date: "2026-12-16", heure: "09:10" }} reference="K7QM-4D9X-ZT2B" emailRh="rh@example.org" />);
    for (const t of ["Candidature reçue", "« Chargé(e) de paie » le 16/12/2026 à 09:10", "K7QM-4D9X-ZT2B", "Copier", "Imprimer", "Aucun e-mail de confirmation n&#x27;est envoyé. Conservez cette page ou notez la référence.",
      "Il n&#x27;y a pas de suivi en ligne de votre candidature.", "supprimées 2 ans après la décision", "2 ans après le dernier mouvement", "rh@example.org", "Réponse sous un mois", "Voir les autres offres",
      "Si une candidature existe déjà pour cette offre avec cette adresse, elle est conservée et aucune nouvelle candidature n&#x27;a été créée."]) expect(h, t).toContain(t);
    expect(h).not.toMatch(/FRANCOIS|manager|Nouveau|CV de/);
  });
  it("accusé sans adresse RH configurée (cas qui ne peut pas se produire dépôt ouvert) : aucune fausse adresse, aucun « à renseigner »", () => {
    const h = renderToString(<AccuseReception intitule="x" quand={{ date: "2026-12-16", heure: "09:10" }} reference="AAAA-BBBB-CCCC" emailRh={null} />);
    expect(h).not.toMatch(/à renseigner|écrivez à/);
  });
  it("page rechargée : message « ne s'affiche qu'une seule fois », sans aucune donnée de candidature", async () => {
    complete();
    const h = await page(Promise.resolve(<PageCandidatureRecue />));
    expect(h).toContain("Cette page ne s&#x27;affiche qu&#x27;une seule fois, juste après l&#x27;envoi.");
    expect(h).toContain("rh@example.org");
  });
  it("mentions légales, configuration complète : sections 1 à 6 (« Fin du site » seulement avec une date), texte v5 identique à celui du formulaire, aucun cookie de suivi, aucun crochet", async () => {
    complete();
    const h = await page(Promise.resolve(<PageMentions />));
    for (const t of ["1. Qui publie ce site", "2. Où le site est hébergé", "3. Vos données de candidature", "4. Vos droits", "5. Cookies et suivi", "6. Les données techniques",
      "aucun cookie de suivi, aucun outil de mesure d&#x27;audience", "au plus 24 heures", "version 6", "CV en PDF (obligatoire, 2 Mo au plus)",
      "Ce message ne remplace pas une candidature.", "Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.",
      "Le site est hébergé par Hébergeur test du site. Les données de candidature et les CV sont conservés chez Hébergeur test de la base, dans la région suivante : Région test."]) expect(h, t).toContain(t);
    expect(h).not.toContain("Fin du site");
    expect(h).not.toMatch(/à renseigner|\[[a-zàéèê ]+\]/i);
    const f = await page(PagePostuler(params(ref)));
    const info = (x: string) => x.match(/Qui est responsable de vos données[\s\S]*?le responsable de l&#x27;offre peut voir votre nom/)![0].replace(/<[^>]+>/g, "");
    expect(info(h)).toBe(info(f));
    // avec une date de fermeture : la section existe, sans promesse sur le sort des données (décision de l'équipe attendue)
    vi.stubEnv("CARRIERE_DATE_FERMETURE", "31/01/2027");
    const fin = await page(Promise.resolve(<PageMentions />));
    expect(fin).toContain("7. Fin du site");
    expect(fin).toContain("Ce site est ouvert jusqu&#x27;au 31/01/2027.");
    expect(fin).not.toMatch(/à renseigner|\[[a-zàéèê ]+\]/i);
  });
  it("D-124 (QU-CAR-32) : information légale manquante = la section concernée est OMISE (avec son entrée au sommaire), jamais un crochet ni « à renseigner »", async () => {
    sansConfig();
    const vide = await page(Promise.resolve(<PageMentions />));
    for (const t of ["Qui publie ce site", "Où le site est hébergé", "Vos données de candidature", "Vos droits", "Fin du site"]) expect(vide, t).not.toContain(t);
    expect(vide).toContain("1. Cookies et suivi");
    expect(vide).toContain("2. Les données techniques");
    expect(vide).not.toMatch(/à renseigner|\[[a-zàéèê ]+\]|version \d/i);
    // hébergeurs absents : seule la section « Où le site est hébergé » et le texte d'information disparaissent
    complete(); vi.stubEnv("CARRIERE_REGION", "");
    const partiel = await page(Promise.resolve(<PageMentions />));
    expect(partiel).toContain("Qui publie ce site");
    expect(partiel).toContain("Vos droits");
    expect(partiel).not.toContain("Où le site est hébergé");
    expect(partiel).not.toContain("Vos données de candidature");
    expect(partiel).not.toMatch(/à renseigner|\[[a-zàéèê ]+\]/i);
    // sommaire et sections restent d'accord : autant d'entrées que de sections
    expect((partiel.match(/href="#(?!contenu)/g) ?? []).length).toBe((partiel.match(/<section id=/g) ?? []).length);
    expect(partiel).not.toContain("Région test");
  });
});

describe("D-123 : messages du CV obligatoire (M-CAR-15, M-CAR-20, M-CAR-23)", () => {
  it("les textes exacts de la maquette : manquant (a) et à rechoisir (b)", () => {
    expect(MSG_CAR.CV_MANQUANT).toBe("Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature.");
    expect(MSG_CAR.CV_RETIRE).toBe("Votre CV n'a pas été conservé. Choisissez-le à nouveau : il est obligatoire pour envoyer votre candidature.");
  });
});

describe("Messages : aucune cause technique ni tutoiement côté candidat", () => {
  it("la liste unique des messages publics ne contient aucun jargon technique ni tutoiement", () => {
    const tout = Object.values(MSG_CAR).join(" ");
    expect(tout).not.toMatch(/\b(403|404|500|null|payload|serveur|base de données|SQL|token|jeton|honeypot)\b/i);
    expect(tout).not.toMatch(/(^|[^\p{L}])(tu|ton|ta|tes|toi)(?![\p{L}])/iu);
  });
});

describe("RG-CAR-01 : aucune offre ouverte", () => {
  it("message « Aucune offre ouverte pour le moment. », sans filtres ; une offre devenue pourvue ou annulée disparaît au rechargement", async () => {
    complete();
    const avant = await page(PageOffres({ searchParams: Promise.resolve({}) }));
    expect(avant).toContain(ref);
    await db.query("select rec_annuler_offre($1, 1091, 'RH')", [id]);
    const apres = await page(PageOffres({ searchParams: Promise.resolve({}) }));
    expect(apres).not.toContain(ref);
    expect(apres).toContain("Aucune offre ouverte pour le moment.");
    expect(apres).toContain("Revenez nous voir un peu plus tard.");
    expect(apres).not.toContain("Rechercher et filtrer");
    expect(await page(PageOffre(params(ref)))).toContain("Cette offre n&#x27;est plus disponible.");
  });
});

describe("D-124 : contact RH pour un candidat sans CV, aucune voie de candidature alternative (M-CAR-78, 79, 80 ; QU-CAR-31)", () => {
  it("M-CAR-80 : texte exact avec l'adresse RH configurée en vrai lien mailto ; aucune adresse sans configuration", () => {
    const h = renderToString(<ContactCv emailRh="rh@example.org" />);
    expect(h.replace(/<[^>]+>/g, "")).toBe("Vous ne pouvez pas déposer de CV ? Ce site n&#x27;accepte pas de candidature sans CV. Pour toute question, écrivez à rh@example.org.");
    expect(h).toContain('<a href="mailto:rh@example.org">rh@example.org</a>');
    expect(h).toContain('id="cv-contact"');
    expect(renderToString(<ContactCv emailRh={null} />)).toBe("");
  });
  it("QU-CAR-31 : le contact n'accompagne que « CV manquant » (a) ; pas « à rechoisir » (b), ni un fichier refusé, ni une autre erreur", () => {
    expect(estCvManquant(MSG_CAR.CV_MANQUANT)).toBe(true);
    for (const autre of [MSG_CAR.CV_RETIRE, MSG_CAR.CV_TYPE, MSG_CAR.CV_ILLISIBLE, MSG_CAR.CV_ACTIF, "Ce fichier fait 2,5 Mo : c'est trop lourd. Choisissez un PDF de 2 Mo au plus.", undefined, null, ""]) expect(estCvManquant(autre as string)).toBe(false);
  });
  it("la seule adresse e-mail écrite sur les pages publiques est celle de la configuration (jamais une adresse inventée) ; le texte d'information porte M-CAR-78 et M-CAR-79", async () => {
    complete();
    // l'offre de départ a été annulée par le test précédent : une offre toute neuve
    const neuve = await offrePubliee(db, { intitule: "Offre contact", date_cloture: "2099-12-31" });
    const refNeuve = String((await q(db, "select reference_publique r from offres_emploi where id=$1", [neuve]))[0].r);
    const pages = [await page(PagePostuler(params(refNeuve))), await page(Promise.resolve(<PageMentions />)), await page(Promise.resolve(<PageCandidatureRecue />))];
    for (const h of pages) {
      const adresses = new Set(h.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []);
      expect([...adresses].every((a) => a === "rh@example.org"), [...adresses].join(",")).toBe(true);
    }
    const f = pages[0].replace(/<[^>]+>/g, "");
    expect(f).toContain("Le CV est obligatoire : ce site ne propose pas d&#x27;autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à rh@example.org. Ce message ne remplace pas une candidature.");
    expect(f).toContain("Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.");
    // le formulaire ne propose toujours que ses champs : aucun champ ni bouton « candidater sans CV »
    expect(f).not.toMatch(/sans CV\s*<\/(button|a)>|Postuler sans|Candidater sans/i);
  });
  it("la liste unique des messages publics reste au vouvoiement ; M-CAR-81 et M-CAR-82 exacts", () => {
    expect(MSG_CAR.INDISPONIBLE).toBe("Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard.");
    expect(MSG_CAR.INDISPONIBLE_ENVOI).toBe("Le dépôt de candidature n'est pas ouvert pour le moment. Votre candidature n'a pas été enregistrée. Revenez nous voir un peu plus tard.");
    expect(MSG_CAR.CONTACT_CV_AVANT + "rh@example.org" + MSG_CAR.CONTACT_CV_APRES).toBe("Vous ne pouvez pas déposer de CV ? Ce site n'accepte pas de candidature sans CV. Pour toute question, écrivez à rh@example.org.");
  });
});
