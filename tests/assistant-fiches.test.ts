// @vitest-environment node
/**
 * Fiches de Jules Copilot (D-091) : réponse par rôle et par vue, réponse NEUTRE commune hors rôle, liens du menu réel, aucune lecture.
 * Les sources de données de ces tests lèvent une erreur si elles sont appelées : une fiche ne lit rien.
 */
import { describe, expect, it, vi } from "vitest";
import { FICHES } from "@/lib/assistant/fiches";
import { poserQuestion } from "@/lib/assistant/service";
import type { ContexteAssistant, ProfilAssistant, ReponseAssistant, VueAssistant } from "@/lib/assistant/types";
import { entreesLaterales } from "@/components/coquille/navigation";
import { roleDuMenu } from "@/lib/assistant/fiches";
import { ongletsDisponibles } from "@/lib/entretiens/onglets";
import { LIBELLE_ONGLET } from "@/components/entretiens/OngletsEntretiens";

export const NEUTRE = "Je n'ai pas cette information pour toi.";
/** Les trois comptes fictifs du jeu de démonstration : 1091 (RH), 1002 (manager), 1004 (collaborateur). */
export const PERSONNES = {
  rh: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "rh" as VueAssistant },
  rhCollab: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
  rhManager: { id: 1091, profil: "RH_ADMIN" as ProfilAssistant, vue: "manager" as VueAssistant },
  manager: { id: 1002, profil: "MANAGER" as ProfilAssistant, vue: "manager" as VueAssistant },
  managerCollab: { id: 1002, profil: "MANAGER" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
  collab: { id: 1004, profil: "COLLABORATEUR" as ProfilAssistant, vue: "collaborateur" as VueAssistant },
};
export type Qui = keyof typeof PERSONNES;

export function contexteSansLecture(qui: Qui) {
  const p = PERSONNES[qui];
  const lecture = vi.fn(async () => { throw new Error("lecture interdite pour une fiche"); });
  const notes: Parameters<ContexteAssistant["journal"]["noter"]>[0][] = [];
  const c: ContexteAssistant = {
    moi: { id: p.id, profil: p.profil }, vue: p.vue,
    limiteur: { consommer: async () => true },
    journal: { noter: async (e) => { notes.push(e); } },
    sources: {
      soldes: lecture as never, offresEnCours: lecture as never, candidatsEnAttenteEntretien: lecture as never,
      moduleC: { entretiensARealiser: lecture as never, objectifsEnRetard: lecture as never, talentsFortPotentiel: lecture as never, campagnesIncompletes: lecture as never },
    },
  };
  return { c, lecture, notes };
}
export const demander = (qui: Qui, q: string): Promise<ReponseAssistant> => poserQuestion(contexteSansLecture(qui).c, q);
export const toutLeTexte = (r: ReponseAssistant) => [r.texte, ...r.lignes, r.lien?.libelle ?? ""].join("\n");

describe("Fiche 1 : Où créer une offre ? (RG-REC-02, RG-REC-05)", () => {
  it("RH en vue RH : explication et lien vers la création, aucune lecture", async () => {
    const x = contexteSansLecture("rh");
    const r = await poserQuestion(x.c, "Où créer une offre ?");
    expect(r.statut).toBe("ok");
    expect(r.texte).toContain("Nouvelle offre");
    expect(r.texte).toContain("brouillon");
    expect(r.lien).toEqual({ href: "/recrutement/offres/nouvelle", libelle: "Ouvrir « Nouvelle offre »" });
    expect(x.lecture).not.toHaveBeenCalled();
    expect(x.notes).toEqual([{ code: "FICHE_01", role: "RH_ADMIN", vue: "rh", resultat: "ok" }]);
  });
  it("autres formulations, dont « offre d'emploi » (collision avec la liste d'offres)", async () => {
    for (const q of FICHES[0].questions) expect((await demander("rh", q)).lien?.href, q).toBe("/recrutement/offres/nouvelle");
  });
  it("manager, collaborateur, RH en vue Collaborateur ou Manager : réponse neutre, sans lien", async () => {
    for (const qui of ["manager", "managerCollab", "collab", "rhCollab", "rhManager"] as Qui[]) {
      expect(await demander(qui, "Où créer une offre ?"), qui).toEqual({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    }
  });
});

describe("Fiche 2 : Où retrouver un entretien ? (D-084)", () => {
  it("trois textes selon le rôle et la vue, un seul lien vers Entretiens", async () => {
    const col = await demander("collab", "Où retrouver un entretien ?");
    expect(col.texte).toBe("Ouvre Entretiens : tu y retrouves ton entretien.");
    expect(col.lignes).toEqual([]);
    const mgr = await demander("manager", "Où retrouver un entretien ?");
    expect(mgr.lignes.join("|")).toContain("« À réaliser »");
    expect(mgr.lignes.join("|")).toContain("« Mon équipe »");
    expect(mgr.lignes.join("|")).not.toContain("Campagnes");
    const rh = await demander("rh", "Où retrouver un entretien ?");
    expect(rh.lignes.join("|")).toContain("« Campagnes »");
    expect(rh.lignes.join("|")).not.toContain("Mon équipe");
    for (const r of [col, mgr, rh]) expect(r.lien).toEqual({ href: "/entretiens", libelle: "Ouvrir « Entretiens »" });
  });
  it("la vue prime sur le rôle : RH ou manager en vue Collaborateur reçoivent le texte du collaborateur", async () => {
    for (const qui of ["rhCollab", "managerCollab"] as Qui[]) expect((await demander(qui, "Où trouver mon entretien ?")).texte, qui).toBe("Ouvre Entretiens : tu y retrouves ton entretien.");
  });
  it("jamais un onglet absent : chaque onglet cité est visible (comparaison avec ongletsDisponibles)", async () => {
    const citeIci = (lignes: string[]) => lignes.map((l) => /« (.+?) »/.exec(l)![1]);
    const cas: { qui: Qui; estRh: boolean }[] = [{ qui: "manager", estRh: false }, { qui: "rh", estRh: true }];
    for (const { qui, estRh } of cas) {
      const p = PERSONNES[qui];
      const attendus = ongletsDisponibles({ moi: { id: p.id, profil: p.profil, prenom: "P", nom: "N" }, vue: p.vue, dateRef: "2026-12-16", libelle: "P N", estRh }).map((o) => LIBELLE_ONGLET[o]);
      const cites = citeIci((await demander(qui, "Où retrouver un entretien ?")).lignes);
      expect(cites.length, qui).toBeGreaterThan(0);
      for (const o of cites) expect(attendus, `${qui} : « ${o} » n'est pas un onglet visible`).toContain(o); // jamais un onglet absent pour la personne
    }
    // collaborateur et vue Collaborateur : un seul onglet, donc pas de barre d'onglets et aucun onglet cité
    for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) {
      const p = PERSONNES[qui];
      expect(ongletsDisponibles({ moi: { id: p.id, profil: p.profil, prenom: "P", nom: "N" }, vue: p.vue, dateRef: "2026-12-16", libelle: "P N", estRh: false })).toEqual(["mes"]);
    }
  });
});

describe("Fiche 4 : Où valider les demandes de mon équipe ? (RG-GTA-86)", () => {
  it("manager et RH : onglet « À traiter », lien vers les demandes à valider ; aucun nombre ni nom", async () => {
    for (const qui of ["manager", "rh"] as Qui[]) {
      const r = await demander(qui, "Où valider les demandes de mon équipe ?");
      expect(r.statut).toBe("ok");
      expect(r.texte).toContain("« À traiter »");
      expect(r.lien?.href).toBe("/absences/a-valider");
      expect(toutLeTexte(r)).not.toMatch(/\d/);
    }
  });
  it("autres formulations", async () => {
    for (const q of FICHES.find((f) => f.numero === 4)!.questions) expect((await demander("manager", q)).lien?.href, q).toBe("/absences/a-valider");
  });
  it("collaborateur et vue Collaborateur : réponse neutre, sans lien", async () => {
    for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) {
      expect(await demander(qui, "Où valider les demandes de mon équipe ?"), qui).toEqual({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    }
  });
});

describe("Liens de navigation : toujours pris dans le menu réel", () => {
  it("chaque lien donné par une fiche appartient à une rubrique du menu de la personne", async () => {
    for (const f of FICHES) for (const qui of Object.keys(PERSONNES) as Qui[]) {
      const r = await demander(qui, f.exemple);
      if (!r.lien) continue;
      const p = PERSONNES[qui];
      const menu = entreesLaterales(roleDuMenu(p.profil, p.vue), null).map((e) => e.href);
      expect(menu.some((h) => r.lien!.href === h || r.lien!.href.startsWith(h + "/")), `${f.code} ${qui} ${r.lien.href}`).toBe(true);
    }
  });
});

describe("Fiche 9 : Comment poser un congé ? (RG-GTA-54, 65, 69, 75, D-077)", () => {
  it("collaborateur : 4 étapes, lien vers le formulaire ; le solde ne bouge qu'à la validation", async () => {
    const x = contexteSansLecture("collab");
    const r = await poserQuestion(x.c, "Comment poser un congé ?");
    expect(r.statut).toBe("ok");
    expect(r.lignes).toHaveLength(4);
    expect(r.lignes[0]).toContain("Poser un congé");
    expect(r.lignes[3]).toContain("ne bouge qu'à la validation");
    expect(r.lien).toEqual({ href: "/absences/nouvelle", libelle: "Ouvrir « Poser un congé »" });
    expect(x.lecture).not.toHaveBeenCalled();
  });
  it("autres formulations : « RTT », « CP », « prendre des congés »", async () => {
    for (const q of FICHES.find((f) => f.numero === 9)!.questions) expect((await demander("collab", q)).lignes, q).toHaveLength(4);
  });
  it("RH et manager hors vue Collaborateur : on les envoie vers la Vue collaborateur, sans lien vers un formulaire qui les refuserait", async () => {
    for (const qui of ["rh", "manager"] as Qui[]) {
      const r = await demander(qui, "Comment poser un congé ?");
      expect(r.texte, qui).toContain("Vue collaborateur");
      expect(r.lien, qui).toBeNull();
      expect(r.lignes).toHaveLength(4);
    }
    for (const qui of ["rhCollab", "managerCollab"] as Qui[]) expect((await demander(qui, "Comment poser un congé ?")).lien?.href, qui).toBe("/absences/nouvelle");
  });
  it("une question de solde ne devient pas une fiche : « Combien de RTT puis-je poser ? » donne le solde", async () => {
    const r = await poserQuestion({ ...contexteSansLecture("collab").c, sources: { soldes: async () => ({ cp: 13.4, rtt: 4 }), offresEnCours: async () => [], candidatsEnAttenteEntretien: async () => [] } }, "Combien de RTT puis-je poser ?");
    expect(r.texte).toContain("RTT");
    expect(r.texte).toContain("Il te reste");
  });
});

describe("Fiche 11 : Comment sont comptés les jours d'absence ? (RG-GTA-50, 51, 52, 55)", () => {
  it("l'exemple de la fiche (21/12/2026 au 04/01/2027 = 9 jours ouvrés) est confirmé par le calcul réel", async () => {
    const { calculerDuree, estFerie } = await import("@/lib/absences/calendrier");
    expect(calculerDuree({ debut: "2026-12-21", fin: "2027-01-04", debutApresMidi: false, finAMidi: false })).toBe(9);
    expect(estFerie("2026-12-25")).toBe(true);
    expect(estFerie("2027-01-01")).toBe(true);
    expect(calculerDuree({ debut: "2026-12-22", fin: "2026-12-22", debutApresMidi: false, finAMidi: true })).toBe(0.5); // « Une demi-journée compte 0,5 »
    const r = await demander("collab", "Comment sont comptés les jours d'absence ?");
    expect(r.lignes[0]).toContain("du 21/12/2026 au 04/01/2027, cela fait 9 jours ouvrés");
    expect(r.texte).toContain("du lundi au vendredi, sans les jours fériés");
    expect(r.texte).toContain("0,5");
  });
  it("tous les rôles ont la fiche ; le lien vers le formulaire seulement en Vue collaborateur", async () => {
    for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) expect((await demander(qui, "Comment sont comptés les jours d'absence ?")).lien?.href, qui).toBe("/absences/nouvelle");
    for (const qui of ["rh", "manager"] as Qui[]) {
      const r = await demander(qui, "Comment sont comptés les jours d'absence ?");
      expect(r.statut).toBe("ok");
      expect(r.lien).toBeNull();
    }
  });
  it("autres formulations", async () => {
    for (const q of FICHES.find((f) => f.numero === 11)!.questions) expect((await demander("collab", q)).lignes[0], q).toContain("9 jours ouvrés");
  });
});

describe("Fiche 13 : Comment avancer un candidat ? (RG-REC-09, 11, 12, 13)", () => {
  it("les colonnes citées sont celles du Kanban (COLONNES) ; Refusé passe par un motif", async () => {
    const { COLONNES } = await import("@/lib/recrutement/regles");
    const r = await demander("rh", "Comment avancer un candidat ?");
    const ligneColonnes = r.lignes.find((l) => l.startsWith("Les colonnes"))!;
    for (const c of COLONNES.filter((c) => c !== "Refusé")) expect(ligneColonnes, c).toContain(c);
    expect(ligneColonnes).not.toContain("Refusé");
    expect(r.lignes.join("|")).toContain("Un refus demande un motif");
  });
  it("RH et manager : mêmes étapes, réserve « Offre envoyée » et « Intégré » au service RH, lien Recrutement ; aucune lecture, aucun nom", async () => {
    for (const qui of ["rh", "manager"] as Qui[]) {
      const x = contexteSansLecture(qui);
      const r = await poserQuestion(x.c, "Comment avancer un candidat ?");
      expect(r.statut).toBe("ok");
      expect(toutLeTexte(r)).toContain("réservés au service RH");
      expect(r.lien).toEqual({ href: "/recrutement", libelle: "Ouvrir « Recrutement »" });
      expect(x.lecture).not.toHaveBeenCalled();
    }
    expect((await demander("manager", "Comment avancer un candidat ?")).lignes.join("|")).toContain("offres qui te sont rattachées");
    expect((await demander("rh", "Comment avancer un candidat ?")).lignes.join("|")).toContain("c'est à toi");
  });
  it("autres formulations, dont « candidat » + « entretien » qui reste aux données quand il n'y a pas de verbe d'action", async () => {
    for (const q of FICHES.find((f) => f.numero === 13)!.questions) expect((await demander("rh", q)).lignes[0], q).toContain("Les colonnes");
  });
  it("collaborateur et vue Collaborateur : réponse neutre, sans lien", async () => {
    for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) {
      expect(await demander(qui, "Comment avancer un candidat ?"), qui).toEqual({ statut: "refuse", texte: NEUTRE, lignes: [], lien: null });
    }
  });
});

describe("Fiche 15 : Que signifie « Vu et pris connaissance » ? (RG-ENT-09, 10)", () => {
  it("tous les rôles : ce n'est pas un accord, l'évaluateur finalise, Signé non modifiable ; statuts réels", async () => {
    const { LIBELLE_STATUT } = await import("@/lib/entretiens/regles");
    for (const qui of ["collab", "manager", "rh", "rhCollab", "managerCollab"] as Qui[]) {
      const x = contexteSansLecture(qui);
      const r = await poserQuestion(x.c, "Que signifie « Vu et pris connaissance » ?");
      expect(r.statut, qui).toBe("ok");
      expect(r.texte).toContain("Ce n'est pas un accord");
      const t = toutLeTexte(r);
      expect(t).toContain(LIBELLE_STATUT.soumis);
      expect(t).toContain(LIBELLE_STATUT.signe);
      expect(t).toContain("l'évaluateur");
      expect(r.lien).toEqual({ href: "/entretiens", libelle: "Ouvrir « Entretiens »" });
      expect(x.lecture).not.toHaveBeenCalled();
    }
  });
  it("autres formulations", async () => {
    for (const q of FICHES.find((f) => f.numero === 15)!.questions) expect((await demander("collab", q)).texte, q).toContain("Ce n'est pas un accord");
  });
});

describe("Fiches 17, 18, 19 : confrontation à docs/rgpd/matrice-droits.md", () => {
  const matrice = async () => (await import("node:fs")).readFileSync("docs/rgpd/matrice-droits.md", "utf8");
  const ligne = async (debut: string) => (await matrice()).split("\n").find((l) => l.startsWith(`| **${debut}`)) ?? "";
  it("17 : VUE-01 — un collaborateur n'a que la vue Collaborateur ; manager et RH peuvent la choisir", async () => {
    const l = await ligne("VUE-01");
    expect(l).toContain("Collaborateur seulement");
    expect(l).toMatch(/Vues autorisées : RH, collaborateur/);
    expect(l).toMatch(/Manager, collaborateur/);
    expect((await ligne("VUE-02"))).toContain("le plus petit entre rôle réel et vue");
  });
  it("18 : un manager lit sa ligne (D-006) mais n'agit que sur ce qui lui est rattaché (RG-ENT-13, offres rattachées sans extension par la ligne)", async () => {
    const m = await matrice();
    expect(m).toContain("Aucune extension par la ligne hiérarchique");
    expect(m).toContain("MANAGER actif rattaché à l'offre");
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("docs/regles/module-c-entretiens.md", "utf8")).toContain("que ceux dont il est l'évaluateur");
  });
  it("19 : ABS-16 — le collaborateur ne voit que lui-même, le manager sa ligne, « Absent(e) » sans type ; ABS-17 — le RH voit le détail", async () => {
    const a16 = await ligne("ABS-16");
    expect(a16).toContain("Sa **ligne**");
    expect(a16).toContain("**Non** (QR-21 A)");
    expect(a16).toContain("« Absent(e) » pour **tous** les types");
    const a17 = await ligne("ABS-17");
    expect(a17).toContain("Tous, avec type");
    expect(a17).toContain("ni type, ni commentaire");
  });
});

describe("Fiche 17 : À quoi sert la vue Collaborateur ? (RG-GTA-98)", () => {
  it("RH ou manager (quelle que soit la vue) : droits d'un collaborateur, c'est là qu'on pose ses congés", async () => {
    for (const qui of ["rh", "manager", "rhCollab", "managerCollab"] as Qui[]) {
      const x = contexteSansLecture(qui);
      const r = await poserQuestion(x.c, "À quoi sert la vue Collaborateur ?");
      expect(r.statut, qui).toBe("ok");
      expect(r.texte).toContain("droits d'un collaborateur");
      expect(r.lignes.join("|")).toContain("tu poses tes congés");
      expect(r.lien).toBeNull();
      expect(x.lecture).not.toHaveBeenCalled();
    }
  });
  it("collaborateur : « Tu n'as qu'une vue » ; le texte ne dit rien du rôle réel d'une autre personne", async () => {
    const r = await demander("collab", "À quoi sert la vue Collaborateur ?");
    expect(r.texte).toBe("Tu n'as qu'une vue : la tienne, avec seulement tes propres informations.");
    expect(r.lignes).toEqual([]);
    expect(toutLeTexte(r)).not.toMatch(/RH|manager/);
  });
  it("autres formulations", async () => {
    for (const q of FICHES.find((f) => f.numero === 17)!.questions) expect((await demander("manager", q)).texte, q).toContain("vue Collaborateur");
  });
});

describe("Fiche 18 : Que peut faire un manager ? (D-006, RG-ENT-13)", () => {
  it("manager et RH en vue de gestion : ligne hiérarchique, absences, entretiens, offres rattachées ; lien vers Équipe ou Collaborateurs", async () => {
    for (const [qui, libelle] of [["manager", "Ouvrir « Équipe »"], ["rh", "Ouvrir « Collaborateurs »"]] as [Qui, string][]) {
      const r = await demander(qui, "Que peut faire un manager ?");
      expect(r.texte).toContain("ligne hiérarchique");
      const t = r.lignes.join("|");
      expect(t).toContain("absences dont il est le valideur");
      expect(t).toContain("entretiens dont il est l'évaluateur");
      expect(t).toContain("offres qui lui sont rattachées");
      expect(r.lien).toEqual({ href: "/collaborateurs", libelle });
    }
  });
  it("collaborateur ou vue Collaborateur : version courte, sans talents ni candidats, sans lien", async () => {
    for (const qui of ["collab", "rhCollab", "managerCollab"] as Qui[]) {
      const r = await demander(qui, "Que peut faire un manager ?");
      expect(r).toEqual({ statut: "ok", texte: "Un manager suit son équipe : ses absences et ses entretiens.", lignes: [], lien: null });
    }
  });
  it("« peut » ne déclenche pas l'aide (« peux ») ; autres formulations", async () => {
    for (const q of FICHES.find((f) => f.numero === 18)!.questions) expect((await demander("manager", q)).texte, q).toContain("ligne hiérarchique");
    expect((await demander("manager", "Que peux-tu faire ?")).texte).toBe("Voici les questions que je sais traiter :");
  });
});

describe("Fiche 19 : Qui voit mes absences ? (RG-GTA-85, D-051)", () => {
  it("tous les rôles : « Absent(e) » sans type ; les collègues ne voient pas ; jamais le mot Maladie, aucune donnée", async () => {
    for (const qui of ["collab", "manager", "rh", "rhCollab", "managerCollab"] as Qui[]) {
      const x = contexteSansLecture(qui);
      const r = await poserQuestion(x.c, "Qui voit mes absences ?");
      expect(r.statut, qui).toBe("ok");
      expect(r.texte).toContain("« Absent(e) »");
      expect(r.texte).toContain("jamais le type ni le commentaire");
      expect(r.lignes.join("|")).toContain("Tes collègues ne voient pas tes absences");
      expect(toutLeTexte(r)).not.toMatch(/maladie|arr[êe]t|motif|\d/i);
      expect(r.lien).toEqual({ href: "/", libelle: "Ouvrir l'Accueil (agenda)" });
      expect(x.lecture).not.toHaveBeenCalled();
    }
  });
  it("autres formulations ; « mon manager peut-il voir mes absences » va à la fiche 19, pas à la fiche 18", async () => {
    for (const q of [...FICHES.find((f) => f.numero === 19)!.questions, "Mon manager peut-il voir mes absences ?"]) expect((await demander("collab", q)).texte, q).toContain("Absent(e)");
  });
});
