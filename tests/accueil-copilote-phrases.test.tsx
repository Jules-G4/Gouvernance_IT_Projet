// @vitest-environment node
/**
 * Accueil copilote (D-094, D-095 ; docs/maquettes/accueil-copilote.md) : phrases de Jules, état du jour, actions, visite guidée.
 * Fonctions pures et composants rendus pour de vrai ; aucune lecture de base. Règles : RG-GTA-137, 139 (carte « À faire maintenant »),
 * RG-GTA-118 (texte des demandes du manager inchangé).
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionAction: vi.fn() }));
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

import BandeauJules from "@/components/accueil/BandeauJules";
import BlocAide from "@/components/accueil/BlocAide";
import EtatDuJour from "@/components/accueil/EtatDuJour";
import VisiteGuidee from "@/components/accueil/VisiteGuidee";
import {
  actionsAide, cartesVisite, etatDuJour, heureParis, introJules, jourDeAnnee, phraseEtape, phraseJules, phraseSignes, poseAccueil, toutEstFait, varianteDuJour,
} from "@/lib/accueil-phrases";
import { composerCarte, lignesEntretiensCollaborateur, lignesEntretiensGestion, lignesImport, ligneRappel, sourceOk, sourcePanne, ligneDemandesManager, sourceDemandesRh, type CarteFaire } from "@/lib/accueil-faire-maintenant";
import { suggestionsPour } from "@/lib/assistant/fiches";
import { ACTIONS_AIDE, PHRASES, VARIANTES, VISITE } from "@/lib/libelles-accueil";
import { CLE_VISITE, marquerVisiteVue, visiteDejaVue } from "@/lib/visite-guidee";
import { urlImports } from "@/lib/liens";
import type { RappelCollab } from "@/lib/absences/services";

const aJour: CarteFaire = { etat: "a_jour" };
const carte = (...s: ReturnType<typeof sourceOk>[]) => composerCarte(s);
const e = (p: Partial<{ aLire: number; aTraiter: number; enRetard: number; objectifsEnRetard: number }> = {}) => ({ aLire: 0, aTraiter: 0, enRetard: 0, objectifsEnRetard: 0, ...p });
const refus: RappelCollab = { genre: "refusee", idDemande: "d1", debut: "2027-01-04", fin: "2027-01-05" } as unknown as RappelCollab;

describe("Phrases d'accueil : variante du jour déterministe (section 8)", () => {
  it("jour de l'année : 1er janvier = 1, 15 décembre 2026 = 349, date illisible = 1", () => {
    expect(jourDeAnnee("2026-01-01")).toBe(1);
    expect(jourDeAnnee("2026-12-15")).toBe(349);
    expect(jourDeAnnee("n'importe quoi")).toBe(1);
  });
  it("même jour = même phrase, quel que soit le nombre d'appels (pas de hasard serveur ou client)", () => {
    const une = introJules("2026-12-15", 9, false);
    for (let i = 0; i < 20; i++) expect(introJules("2026-12-15", 9, false)).toBe(une);
    expect(VARIANTES.matin).toContain(une);
  });
  it("avant 12 h : phrases du matin ; à partir de 12 h : phrases de l'après-midi ; tout fait : phrases d'humour", () => {
    expect(VARIANTES.matin).toContain(introJules("2026-12-16", 11, false));
    expect(VARIANTES.apresMidi).toContain(introJules("2026-12-16", 12, false));
    expect(VARIANTES.toutFait).toContain(introJules("2026-12-16", 9, true));
  });
  it("les jours consécutifs tournent sur toutes les variantes", () => {
    const vues = new Set(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"].map((j) => varianteDuJour(VARIANTES.matin, j)));
    expect(vues.size).toBe(VARIANTES.matin.length);
  });
  it("l'heure à Paris ne dépend pas du fuseau du serveur : 10:30 UTC en décembre = 11 h, 22:30 UTC en juillet = minuit", () => {
    expect(heureParis(new Date("2026-12-15T10:30:00Z"))).toBe(11);
    expect(heureParis(new Date("2026-07-15T22:30:00Z"))).toBe(0);
  });
  it("aucune phrase de Jules ne contient de santé, de 9-box, de potentiel ni de score", () => {
    const toutes = [...VARIANTES.matin, ...VARIANTES.apresMidi, ...VARIANTES.toutFait, PHRASES.collabReponse, PHRASES.managerRien, PHRASES.managerEntretiens(2), PHRASES.rhImport(3), PHRASES.rhDemandesEntretiens(2, 1), PHRASES.rhDemandes(1), PHRASES.rhEntretiens(4)];
    for (const t of toutes) expect(t).not.toMatch(/maladie|9-box|potentiel|score|arrêt|santé/i);
    for (const t of toutes) expect(t).not.toMatch(/\p{Extended_Pictographic}/u); // aucun émoji porteur d'information
  });
});

describe("Phrase de Jules par rôle (section 2) : la première condition vraie gagne", () => {
  it("collaborateur : un refus à lire gagne sur le reste", () => {
    expect(phraseJules("collaborateur", carte(sourceOk([ligneRappel(refus)])), "Ton solde : 10 j")).toBe(PHRASES.collabReponse);
  });
  it("collaborateur : un entretien prêt à lire gagne", () => {
    expect(phraseJules("collaborateur", carte(sourceOk(lignesEntretiensCollaborateur(e({ aLire: 1 })))), "x")).toBe(PHRASES.collabReponse);
  });
  it("collaborateur : rien à faire = le texte de solde existant ; une panne ou une carte absente = aucune phrase (jamais un faux « rien à faire »)", () => {
    expect(phraseJules("collaborateur", aJour, "Ton solde : 25 j de CP et 5 j de RTT.")).toBe("Ton solde : 25 j de CP et 5 j de RTT.");
    expect(phraseJules("collaborateur", { etat: "panne" }, "x")).toBeNull();
    expect(phraseJules("collaborateur", null, "x")).toBeNull();
  });
  it("RG-GTA-118 manager : demandes en attente = le nombre seul, sans date d'envoi (D-153) ni nom", () => {
    const l = ligneDemandesManager(2, "2026-12-14")!;
    const p = phraseJules("manager", carte(sourceOk([l])))!;
    expect(p).toBe(l.texte);
    expect(p).toContain("2 demandes d'absence attendent ta décision");
    expect(p).not.toContain("14/12/2026"); // D-153
  });
  it("manager : sans demande mais avec des entretiens à traiter ; tout fait", () => {
    expect(phraseJules("manager", carte(sourceOk(lignesEntretiensGestion(e({ aTraiter: 3 }), 2))))).toBe("Tes demandes sont à jour. 3 entretiens attendent ta main.");
    expect(phraseJules("manager", carte(sourceOk(lignesEntretiensGestion(e({ aTraiter: 1 }), 2))))).toBe("Tes demandes sont à jour. 1 entretien attend ta main.");
    expect(phraseJules("manager", aJour)).toBe(PHRASES.managerRien);
  });
  it("RH : lignes d'import d'abord, puis demandes et entretiens, puis aucune phrase si tout est fait", () => {
    const imp = lignesImport({ enAttente: 4, propres: 0, dernierImport: null });
    const dem = sourceDemandesRh({ aValider: 2 });
    expect(phraseJules("rh", carte(sourceOk(imp), dem))).toBe("4 lignes d'import attendent ta correction.");
    expect(phraseJules("rh", carte(dem, sourceOk(lignesEntretiensGestion(e({ aTraiter: 3 }), 3))))).toBe("2 demandes d'absence et 3 entretiens sont à traiter.");
    expect(phraseJules("rh", carte(dem))).toBe("2 demandes d'absence sont à traiter.");
    expect(phraseJules("rh", aJour)).toBeNull();
  });
  it("la phrase ne nomme personne et ne dit rien de la santé, même avec une demande de type Maladie comptée pour le RH", () => {
    const p = phraseJules("rh", carte(sourceDemandesRh({ aValider: 5 })))!;
    expect(p).not.toMatch(/maladie|[A-Z]{3,}/);
  });
  it("pose : bravo seulement quand tout est fait ; coucou sinon (jamais de pose gênée sur une donnée de personne)", () => {
    expect(poseAccueil(aJour)).toBe("bravo");
    expect(poseAccueil({ etat: "panne" })).toBe("coucou");
    expect(poseAccueil(null)).toBe("coucou");
    expect(toutEstFait(carte(sourceOk(lignesEntretiensGestion(e({ aTraiter: 1 }), 2))))).toBe(false);
  });
});

describe("État du jour (section 3) : le nombre égale le total des lignes, y compris « les autres »", () => {
  const lignes = (n: number) => sourceOk(Array.from({ length: n }, (_, i) => ({ id: `l${i}`, ordre: i + 1, texte: `t${i}`, lien: { href: "/", libelle: "x" } })));
  it("0 ligne : Tout est à jour ; 1 : « 1 tâche t&#x27;attend » ; 3 : pas de « autres »", () => {
    expect(etatDuJour(aJour)).toEqual({ genre: "a_jour" });
    expect(etatDuJour(composerCarte([lignes(1)]))).toEqual({ genre: "actions", total: 1, enRetard: 0 });
    expect(etatDuJour(composerCarte([lignes(3)]))).toEqual({ genre: "actions", total: 3, enRetard: 0 });
  });
  it("7 lignes sources : 5 affichées + « 2 autres » = 7 actions (le vrai total, plafond de 5 par groupe)", () => {
    const c = composerCarte([lignes(7)]);
    expect(c.etat === "lignes" && c.lignes.length).toBe(5);
    expect(c.etat === "lignes" && c.autres).toBe(2);
    expect(etatDuJour(c)).toEqual({ genre: "actions", total: 7, enRetard: 0 });
  });
  it("une ligne en retard : « dont 1 en retard » ; panne : jamais « Tout est à jour » ; carte absente : rien d'affirmé", () => {
    expect(etatDuJour(carte(sourceOk(lignesEntretiensGestion(e({ aTraiter: 2, enRetard: 1 }), 2))))).toEqual({ genre: "actions", total: 1, enRetard: 1 });
    expect(etatDuJour({ etat: "panne" })).toEqual({ genre: "panne" });
    expect(etatDuJour(composerCarte([sourcePanne]))).toEqual({ genre: "panne" });
    expect(etatDuJour(null)).toBeNull();
  });
  const html = (c: CarteFaire | null) => renderToString(<EtatDuJour etat={etatDuJour(c)} />);
  it("rendu : région role=status, icône + mot, singulier et pluriel", () => {
    expect(html(aJour)).toContain('role="status"');
    expect(html(aJour)).toContain("Tout est à jour");
    expect(html(composerCarte([lignes(1)]))).toContain("1 tâche t&#x27;attend");
    expect(html(composerCarte([lignes(7)]))).toContain("7 tâches t&#x27;attendent");
    expect(html(composerCarte([lignes(1)]))).toContain("<svg"); // icône ET mot : jamais la couleur seule
    expect(html(carte(sourceOk(lignesEntretiensGestion(e({ aTraiter: 2, enRetard: 1 }), 2))))).toContain("dont 1 en retard");
  });
  it("rendu en panne : message honnête, lien « Réessayer », aucun « Tout est à jour »", () => {
    const h = html({ etat: "panne" });
    expect(h).toContain("Je n&#x27;arrive pas à tout lire pour l&#x27;instant.");
    expect(h).toContain("Réessayer");
    expect(h).not.toContain("Tout est à jour");
  });
  it("rendu sans carte : conteneur de statut vide et masqué, aucune affirmation", () => {
    const h = html(null);
    expect(h).toContain("hidden");
    expect(h).not.toContain("Tout est à jour");
  });
});

describe("Bandeau « Bonjour {prénom} »", () => {
  it("titre de niveau 1, phrase d'accueil et phrase de Jules dites dans la bulle de Jules, Jules en grand (alt renseigné) ; l'état du jour est dans « Mes tâches »", () => {
    const h = renderToString(<BandeauJules prenom="Camille" intro="Je fais le point pour toi." phrase="Une réponse t'attend." pose="bravo" />);
    expect(h).toContain("data-bulle-jules");
    expect(h).toContain("<h1>Bonjour Camille</h1>");
    expect(h).toContain("Je fais le point pour toi.");
    expect(h).not.toContain("Tout est à jour"); // l'état du jour n'est dit qu'une fois, dans l'en-tête de « Mes tâches »
    expect(h).toContain("Jules, la mascotte, qui saute de joie");
    expect(h).not.toContain("Salut");
  });
});

describe("Bloc « Comment puis-je t'aider ? » (section 4, simplifié par la recette du 19/11/2026)", () => {
  const bloc = (vue: "collaborateur" | "manager" | "rh", personnes: boolean) => renderToString(<BlocAide vue={vue} rechercheDePersonnes={personnes} questions={suggestionsPour(vue === "collaborateur" ? "COLLABORATEUR" : vue === "manager" ? "MANAGER" : "RH_ADMIN", vue)} />);
  it("région nommée, grande barre « Demande à Jules » (porte d'entrée du tiroir, D-102) ; plus de puces, de lien « toutes les questions » ni de mention « tape / »", () => {
    for (const [v, p] of [["manager", true], ["rh", true], ["collaborateur", false]] as const) {
      const h = bloc(v, p);
      expect(h).toContain('aria-labelledby="titre-aide"');
      expect(h).toContain("Comment puis-je t&#x27;aider ?");
      expect(h).toContain("Demande à Jules");
      expect(h).toContain("Demande n&#x27;importe quoi à Jules…");
      expect(h).toContain('id="question-jules"');
      expect(h).not.toContain("Voir toutes");
      expect(h).not.toContain("Chercher une personne");
      expect(h).not.toContain("<kbd");
      expect((h.match(/<li><button/g) ?? []).length).toBe(0);
    }
  });
  it("plus de boutons d'action directe (doublon avec la barre latérale) : ni import, ni nouvelle offre, ni campagne, ni incohérences", () => {
    for (const v of ["collaborateur", "manager", "rh"] as const) {
      const h = bloc(v, v !== "collaborateur");
      for (const a of ACTIONS_AIDE[v]) expect(h).not.toContain(`href="${a.href}"`);
      for (const mot of ["Importer", "Nouvelle offre", "Lancer une campagne", "Voir les incohérences"]) expect(h).not.toContain(mot);
    }
  });
  it("les données des actions restent dans la bibliothèque (non affichées) : 4 par vue, lien des incohérences = page Imports", () => {
    for (const v of ["collaborateur", "manager", "rh"] as const) expect(actionsAide(v)).toHaveLength(4);
    expect(ACTIONS_AIDE.rh[3].href).toBe(urlImports("a-traiter"));
    expect(ACTIONS_AIDE.rh[0].href).toBe("/imports");
  });
});

describe("Visite guidée (section 9)", () => {
  it("3 cartes par rôle ; l'exemple de la carte 3 est une question que Jules sait traiter (sinon la première du rôle)", () => {
    const profils = { collaborateur: "COLLABORATEUR", manager: "MANAGER", rh: "RH_ADMIN" } as const;
    for (const vue of ["collaborateur", "manager", "rh"] as const) {
      const questions = suggestionsPour(profils[vue], vue);
      const cartes = cartesVisite(vue, questions);
      expect(cartes).toHaveLength(3);
      const exemple = cartes[2].texte.replace(VISITE.exemplePrefixe, "");
      expect(questions.map((q) => q.toLowerCase())).toContain(exemple.toLowerCase());
      for (const c of cartes) expect(c.texte + c.titre).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
  it("question inconnue du rôle : on prend la première question du rôle", () => {
    expect(cartesVisite("rh", ["Combien de candidatures ?"])[2].texte).toBe("Par exemple : combien de candidatures ?");
  });
  it("le rendu serveur est vide (pas d'écart à l'hydratation) ; D-141 : plus de lien « Revoir la visite »", async () => {
    expect(renderToString(<VisiteGuidee cartes={cartesVisite("rh", [])} />)).toBe("");
    expect("LienRevoirVisite" in (await import("@/components/accueil/VisiteGuidee"))).toBe(false);
  });
  const faux = (init: Record<string, string> = {}) => {
    const m = new Map(Object.entries(init));
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, m };
  };
  it("la visite ne s'affiche pas deux fois : une fois passée, l'indicateur « 1 » (sans donnée personnelle) est posé", () => {
    const s = faux();
    expect(visiteDejaVue(s)).toBe(false);
    expect(marquerVisiteVue(s)).toBe(true);
    expect(visiteDejaVue(s)).toBe(true);
    expect([...s.m.entries()]).toEqual([[CLE_VISITE, "1"]]);
    expect(CLE_VISITE).toBe("visite-vue");
  });
  it("stockage indisponible (absent, interdit, plein) : rendu dégradé, la visite est reproposée, aucune erreur", () => {
    const interdit = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("QuotaExceeded"); } };
    expect(visiteDejaVue(null)).toBe(false);
    expect(marquerVisiteVue(null)).toBe(false);
    expect(visiteDejaVue(interdit)).toBe(false);
    expect(marquerVisiteVue(interdit)).toBe(false);
  });
});

describe("Progression (section 7) : seulement des nombres déjà calculés", () => {
  it("« 5 entretiens signés sur 9 », « 1 entretien signé sur 1 », rien à compter = rien", () => {
    expect(phraseSignes(5, 9)).toBe("5 entretiens signés sur 9");
    expect(phraseSignes(1, 1)).toBe("1 entretien signé sur 1");
    expect(phraseSignes(0, 0)).toBeNull();
  });
  it("« Ton entretien : étape N sur 4 » avec le mot du statut ; un statut hors parcours n'a pas d'étape", () => {
    expect(phraseEtape("brouillon", "Brouillon")).toBe("Ton entretien : étape 1 sur 4 (Brouillon)");
    expect(phraseEtape("en_cours", "En cours")).toBe("Ton entretien : étape 2 sur 4 (En cours)");
    expect(phraseEtape("soumis", "Soumis")).toBe("Ton entretien : étape 3 sur 4 (Soumis)");
    expect(phraseEtape("signe", "Signé")).toBe("Ton entretien : étape 4 sur 4 (Signé)");
    expect(phraseEtape("non_realise_depart", "Non réalisé — départ")).toBeNull();
  });
});

describe("ANO-AC-01 : l'état du jour ne compte que les vraies actions", () => {
  it("une carte faite seulement de lignes d'information ne dit pas « 1 action »", () => {
    const info: CarteFaire = { etat: "lignes", lignes: [{ id: "x", ordre: 9, texte: "Ta demande est en attente", information: true } as never] };
    expect(etatDuJour(info)).toEqual({ genre: "en_cours", total: 1 }); // D-153 : jamais « Tout est à jour » face à un suivi
    expect(toutEstFait(info)).toBe(false);
  });
});

describe("D-384 (audit C8) : phrase de nuit", () => {
  it("entre minuit et 5 h, la phrase est une phrase de nuit (jamais « belle journée »)", () => {
    for (const h of [0, 1, 4]) expect(VARIANTES.nuit).toContain(introJules("2026-12-16", h, false));
    expect(VARIANTES.nuit.join(" ")).not.toMatch(/belle journée/i);
    expect(VARIANTES.matin).toContain(introJules("2026-12-16", 5, false));
  });
});
