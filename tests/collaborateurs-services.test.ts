/**
 * Services serveur (recherche, fiche, vue) : contrôles AVANT lecture, contournements CT-REC et CT-VUE
 * de docs/rgpd/rectifications-d053.md, sur le CSV fictif.
 */
import { describe, expect, it } from "vitest";
import { changerVue, etatVue, lireFiche, listerCollaborateurs, rechercherCollaborateurs, reveler } from "@/lib/collaborateurs/services";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const ids = (r: Awaited<ReturnType<typeof rechercherCollaborateurs>>) => (r.statut === "ok" ? r.resultats.map((x) => x.id) : r.statut);

describe("Recherche : contrôles avant lecture", () => {
  // CT-REC-01, RG-GTA-100 critère 4
  it("COLLABORATEUR 1004 : refus immédiat, aucune lecture, tentative tracée sans texte", async () => {
    const { ctx, espions } = contexteDe(base, 1004);
    const r = await rechercherCollaborateurs(ctx, { terme: "durand" });
    expect(r).toEqual({ statut: "refuse" });
    expect(espions.lectures).toEqual([]);
    expect(espions.journal).toEqual([{ auteur: 1004, evenement: "recherche_refusee", detail: undefined }]);
  });
  it("même un cookie de vue « rh » ne change rien pour 1004", async () => {
    const { ctx, espions } = contexteDe(base, 1004, { vue: "rh" });
    expect(await rechercherCollaborateurs(ctx, { terme: "durand" })).toEqual({ statut: "refuse" });
    expect(espions.lectures).toEqual([]);
  });
  // CT-VUE-01 : manager avec une vue « rh » forgée
  it("MANAGER 1002 avec la vue « rh » enregistrée : refus « vue changée », repli manager, aucune donnée", async () => {
    const { ctx, espions } = contexteDe(base, 1002, { vue: "rh" });
    const r = await rechercherCollaborateurs(ctx, { terme: "durand" });
    expect(r).toEqual({ statut: "vue_changee", vue: "manager" });
    expect(espions.lectures).not.toContain("candidats");
    expect(espions.vues).toEqual(["manager"]);
  });
  it("la vue collaborateur interdit la recherche, même pour un RH_ADMIN (RG-GTA-98 point 3)", async () => {
    const { ctx, espions } = contexteDe(base, 1091, { vue: "collaborateur" });
    expect(await rechercherCollaborateurs(ctx, { terme: "durand" })).toEqual({ statut: "refuse" });
    expect(espions.lectures).not.toContain("candidats");
  });
  it("vue non précisée : vue par défaut du profil (RH pour 1091)", async () => {
    const { ctx } = contexteDe(base, 1091);
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "christophe fontaine" }))).toEqual([1004]);
  });
  // CT-REC-08 : longueurs et débit
  it("texte trop court ou trop long : refus clair, rien n'est lu ni compté", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    expect(await rechercherCollaborateurs(ctx, { terme: "f" })).toEqual({ statut: "terme_court" });
    expect(await rechercherCollaborateurs(ctx, { terme: "x".repeat(500) })).toEqual({ statut: "terme_long" });
    expect(await rechercherCollaborateurs(ctx, { terme: undefined })).toEqual({ statut: "terme_court" });
    expect(espions.lectures).toEqual([]);
    expect(espions.debits).toEqual([]);
  });
  it("60 recherches par minute : la 61e est refusée (message neutre) et tracée", async () => {
    const { ctx, espions } = contexteDe(base, 1002, { limiteDepasseeApres: 60 });
    let derniere;
    for (let i = 0; i < 61; i++) derniere = await rechercherCollaborateurs(ctx, { terme: "fo" });
    expect(derniere).toEqual({ statut: "limite" });
    expect(espions.debits.every((c) => c === "recherche:1002")).toBe(true);
    expect(espions.journal.filter((j) => j.evenement === "limite_recherche").length).toBe(1);
  });
  it("la limite est refusée avant toute lecture de la structure", async () => {
    const { ctx, espions } = contexteDe(base, 1002, { limiteDepasseeApres: 0 });
    expect(await rechercherCollaborateurs(ctx, { terme: "fo" })).toEqual({ statut: "limite" });
    expect(espions.lectures).toEqual([]);
  });
  // CT-REC-03 : réponse identique hors périmètre / inexistant
  it("1002 : « meyer » (1001 hors ligne) et un nom inexistant donnent EXACTEMENT la même réponse", async () => {
    const { ctx } = contexteDe(base, 1002);
    const horsLigne = await rechercherCollaborateurs(ctx, { terme: "meyer" });
    const inexistant = await rechercherCollaborateurs(ctx, { terme: "zzzzzz" });
    expect(horsLigne).toEqual(inexistant);
    expect(horsLigne).toEqual({ statut: "ok", resultats: [], plusDeResultats: false });
  });
  it("1002 : l'inactif 1008 (sa propre équipe) n'est pas trouvé et la réponse est la même qu'un inexistant", async () => {
    const { ctx } = contexteDe(base, 1002);
    const inactif = base.find((c) => c.id_collaborateur === 1008)!;
    const r = await rechercherCollaborateurs(ctx, { terme: inactif.nom });
    expect(ids(r)).not.toContain(1008);
    expect(await rechercherCollaborateurs(ctx, { terme: "1008" })).toEqual(await rechercherCollaborateurs(ctx, { terme: "zzzzzz" }));
  });
  // CT-REC-04, 05
  it("1094 trouve 1004 et 1001 (à travers 1006 inactif), pas 1006", async () => {
    const { ctx } = contexteDe(base, 1094);
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "christophe fontaine" }))).toEqual([1004]);
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "meyer" }))).toEqual([1045, 1001]);
  });
  // CT-REC-02
  it("1091 trouve toujours les inactifs, sans case à cocher (D-084) ; un manager n'en voit jamais, même en forçant le paramètre (D-032)", async () => {
    const { ctx } = contexteDe(base, 1091);
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "1008" }))).toEqual([1008]);
    const m = contexteDe(base, 1002).ctx;
    expect(ids(await rechercherCollaborateurs(m, { terme: "1008", inclureInactifs: true } as never))).toEqual([]);
  });
  it("RH_ADMIN en vue collaborateur ne reçoit rien ; manager en vue collaborateur non plus", async () => {
    expect(await rechercherCollaborateurs(contexteDe(base, 1002, { vue: "collaborateur" }).ctx, { terme: "fo" })).toEqual({ statut: "refuse" });
  });
  // CT-REC-13
  it("RH_ADMIN en vue manager (copie où 1091 a un subordonné) ne trouve que sa ligne", async () => {
    const copie = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, id_manager: 1091 } : c));
    const { ctx } = contexteDe(copie, 1091, { vue: "manager" });
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "christophe fontaine" }))).toEqual([1004]);
    expect(ids(await rechercherCollaborateurs(ctx, { terme: "meyer" }))).toEqual([]);
  });
  // CT-VUE-10
  it("RH_ADMIN sans subordonné demandant la vue manager : refus « vue changée »", async () => {
    const { ctx } = contexteDe(base, 1091, { vue: "manager" });
    expect(await rechercherCollaborateurs(ctx, { terme: "fo" })).toMatchObject({ statut: "vue_changee", vue: "rh" });
  });
  // CT-REC-11 : le serveur lit seulement les personnes du périmètre pour un manager
  it("pour un manager, seules les personnes de son périmètre sont lues dans la base", async () => {
    const lues: (number[] | null)[] = [];
    const { ctx } = contexteDe(base, 1002);
    const d = ctx.depot.candidats;
    ctx.depot.candidats = async (i) => { lues.push(i); return d(i); };
    await rechercherCollaborateurs(ctx, { terme: "fo" });
    expect(lues).toEqual([[1004, 1009, 1010, 1002].sort((a, b) => a - b)].map((l) => expect.arrayContaining(l)));
  });
  it("la réponse ne contient aucun champ sensible (CT-REC-07)", async () => {
    const r = await rechercherCollaborateurs(contexteDe(base, 1091).ctx, { terme: "10" });
    expect(JSON.stringify(r)).not.toMatch(/@entreprise|salaire|naissance|solde|profil|id_manager/i);
  });
});

describe("Fiche Profil : contrôle du périmètre à chaque ouverture", () => {
  // RG-GTA-98 critère 1 ; CT-REC-10 ; RG-GTA-103
  it("1091 (vue RH) ouvre 1005 ; en vue collaborateur, la même demande est refusée", async () => {
    expect((await lireFiche(contexteDe(base, 1091).ctx, "1005")).statut).toBe("ok");
    expect(await lireFiche(contexteDe(base, 1091, { vue: "collaborateur" }).ctx, "1005")).toEqual({ statut: "refuse" });
  });
  it("1004 : la fiche d'un autre (1005) et une fiche inexistante (9999) donnent la même réponse", async () => {
    const { ctx, espions } = contexteDe(base, 1004);
    const autre = await lireFiche(ctx, "1005");
    const inexistant = await lireFiche(ctx, "9999");
    expect(autre).toEqual({ statut: "refuse" });
    expect(inexistant).toEqual(autre);
    expect(espions.lectures).not.toContain("fiche"); // rien lu avant le contrôle
  });
  it("1002 : la fiche de 1001 (hors ligne) = fiche inexistante = fiche inactive 1008 (1002 est son manager)", async () => {
    const { ctx, espions } = contexteDe(base, 1002);
    const a = await lireFiche(ctx, "1001");
    expect(a).toEqual({ statut: "refuse" });
    expect(await lireFiche(ctx, "9999")).toEqual(a);
    expect(await lireFiche(ctx, "1008")).toEqual(a);
    expect(espions.lectures).not.toContain("fiche");
  });
  it("un identifiant mal formé est refusé de la même façon, sans lecture", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    for (const mauvais of ["abc", "-1", "1004 OR 1=1", "", "0", "1.5", null, undefined, {}, "99999999999"]) {
      expect(await lireFiche(ctx, mauvais)).toEqual({ statut: "refuse" });
    }
    expect(espions.lectures).not.toContain("fiche");
  });
  it("1002 ouvre 1004 (sa ligne) et sa propre fiche", async () => {
    const { ctx } = contexteDe(base, 1002);
    expect((await lireFiche(ctx, "1004")).statut).toBe("ok");
    expect((await lireFiche(ctx, "1002")).statut).toBe("ok");
  });
  it("RH_ADMIN ouvre la fiche d'un inactif avec la date d'échéance ; un manager jamais", async () => {
    const r = await lireFiche(contexteDe(base, 1091).ctx, "1008");
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") {
      expect(r.fiche.actif).toBe(false);
      expect(r.fiche.echuLe).toBeTruthy();
    }
    expect(await lireFiche(contexteDe(base, 1094).ctx, "1006")).toEqual({ statut: "refuse" });
  });
  // CT-REC-09 : la ligne a changé entre la recherche et l'ouverture
  it("1004 change de manager après la recherche : l'ouverture par 1002 est recontrôlée", async () => {
    const copie = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, id_manager: 1096 } : c));
    expect(await lireFiche(contexteDe(copie, 1002).ctx, "1004")).toEqual({ statut: "refuse" });
  });
  it("vue enregistrée « rh » forgée par 1004 : « vue changée », aucune fiche lue", async () => {
    const { ctx, espions } = contexteDe(base, 1004, { vue: "rh" });
    expect(await lireFiche(ctx, "1005")).toEqual({ statut: "vue_changee", vue: "collaborateur" });
    expect(espions.lectures).not.toContain("fiche");
  });
  it("le refus est tracé avec l'auteur, sans nom", async () => {
    const { ctx, espions } = contexteDe(base, 1004);
    await lireFiche(ctx, "1005");
    expect(espions.journal).toEqual([{ auteur: 1004, evenement: "fiche_refusee", detail: undefined }]);
  });
});

describe("Fiche Profil : contenu selon le rôle (RG-GTA-47 à 49, D-060)", () => {
  const ok = async (base_: typeof base, qui: number, cible: string, vue?: unknown) => {
    const r = await lireFiche(contexteDe(base_, qui, { vue }).ctx, cible);
    if (r.statut !== "ok") throw new Error("refusé");
    return r.fiche;
  };
  // RG-GTA-47 critère 2
  it("MANAGER : identité réduite (e-mail visible, D-194), aucune naissance, âge, salaire, catégorie, formation, compétences, profil", async () => {
    const f = await ok(base, 1002, "1004");
    const clefs = JSON.stringify(f);
    expect(clefs).not.toMatch(/salaire|naissance|"age"|formation|competences|profil|categorie/i);
    expect(f.email).toBeTruthy(); // D-194 : l'e-mail professionnel est visible du manager
    expect(f.niveau).toBe("manager");
    expect(f.poste).toBe("Chargé de recrutement");
    expect(f.service).toBe("RH");
    expect(f.soldes).toEqual({ cp: 13.4, rtt: 2 });
    expect(f.contrat).toMatchObject({ type: "CDI", dateEmbauche: "2007-10-01", dateFin: null, taux: 1 });
    expect(f.revelables).toEqual([]);
    expect(f.manager).toMatchObject({ id: 1002, actif: true, lien: true });
  });
  // RG-GTA-47 critère 1 : 19 ans et 2 mois, 39 ans ; salaire et naissance JAMAIS dans la fiche
  it("RH_ADMIN : e-mail, ancienneté, âge, soldes ; salaire et date de naissance absents (révélables seulement)", async () => {
    const f = await ok(base, 1091, "1004");
    expect(f.niveau).toBe("rh");
    expect(f.email).toBe("c.fontaine@entreprise.fr");
    expect(f.age).toBe(39);
    expect(f.contrat.anciennete).toEqual({ ans: 19, mois: 2 });
    expect(f.profilAcces).toBe("COLLABORATEUR");
    expect(f.revelables.sort()).toEqual(["date_naissance", "salaire_brut_mensuel"]);
    expect(f.manager).toMatchObject({ id: 1002, nom: "FRANCOIS", prenom: "Adrien" });
    expect(JSON.stringify(f)).not.toMatch(/2452|1986-12-22|salaire_brut_mensuel":\d/);
  });
  it("COLLABORATEUR : sa fiche complète sans profil d'accès, lien manager absent", async () => {
    const f = await ok(base, 1004, "1004");
    expect(f.niveau).toBe("soi");
    expect(f.email).toBe("c.fontaine@entreprise.fr");
    expect(f.profilAcces).toBeUndefined();
    expect(f.revelables.length).toBe(2);
    expect(f.manager).toMatchObject({ id: 1002, lien: false });
  });
  it("RH_ADMIN en vue collaborateur sur sa fiche : lecture « soi »", async () => {
    const f = await ok(base, 1091, "1091", "collaborateur");
    expect(f.niveau).toBe("soi");
    expect(f.profilAcces).toBeUndefined();
  });
  it("un manager lit sa propre fiche en vue manager SANS salaire ni naissance (RG-GTA-48 point 2)", async () => {
    const f = await ok(base, 1002, "1002");
    expect(f.niveau).toBe("soi"); // D-163 : sa propre fiche est complète (e-mail, catégorie, compétences), même en vue manager
    expect(f.email).toBeTruthy();
    expect(f.competencesCles).toBeDefined();
    expect(f.revelables).toEqual([]); // jamais de salaire ni de naissance en vue manager (RG-GTA-48 point 2)
    expect(f.profilAcces).toBeUndefined();
    // la révélation reste refusée côté serveur en vue manager, même pour sa propre fiche
    expect(await reveler(contexteDe(base, 1002, {}).ctx, "1002", "salaire_brut_mensuel")).toEqual({ statut: "refuse" });
    expect(await reveler(contexteDe(base, 1002, {}).ctx, "1002", "date_naissance")).toEqual({ statut: "refuse" });
    // la fiche d'un collaborateur de sa ligne reste limitée (niveau « manager »)
    const autre = await ok(base, 1002, "1004");
    expect(autre.niveau).toBe("manager");
    expect(autre.email).toBeTruthy(); // D-194 : e-mail visible du manager de la ligne
    // RG-GTA-49 : son propre manager 1094 hors de sa ligne, sans lien
    expect(f.manager).toMatchObject({ id: 1094, lien: false });
  });
  // RG-GTA-49
  it("manager inactif : nom seul sans lien pour 1094 ; lien pour le RH_ADMIN avec mention inactif", async () => {
    expect((await ok(base, 1094, "1001")).manager).toMatchObject({ id: 1006, actif: false, lien: false });
    expect((await ok(base, 1091, "1001")).manager).toMatchObject({ id: 1006, actif: false, lien: true });
  });
  it("collaborateur sans manager : manager nul", async () => {
    expect((await ok(base, 1091, "1094")).manager).toBeNull();
  });
  it("soldes négatifs conservés, non applicables (freelance) nuls (D-017)", async () => {
    const copie = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, solde_cp: -2 } : c));
    expect((await ok(copie, 1002, "1004")).soldes.cp).toBe(-2);
    const freelance = base.find((c) => c.type_contrat === "Freelance")!;
    expect((await ok(base, 1091, String(freelance.id_collaborateur))).soldes.cp).toBeNull();
  });
  it("le salaire n'est même pas lu en base à l'ouverture d'une fiche", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    await lireFiche(ctx, "1004");
    expect(espions.lectures.some((l) => l.startsWith("sensible"))).toBe(false);
  });
});

describe("Bouton « Afficher » : révélation contrôlée (RG-GTA-48)", () => {
  // RG-GTA-48 critère 1
  it("1091 affiche le salaire de 1001 puis sa date de naissance ; trace sans valeur", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    expect(await reveler(ctx, "1001", "salaire_brut_mensuel")).toEqual({ statut: "ok", champ: "salaire_brut_mensuel", valeur: "2151.01" });
    expect(await reveler(ctx, "1001", "date_naissance")).toEqual({ statut: "ok", champ: "date_naissance", valeur: "1981-11-24" });
    expect(espions.journal).toEqual([
      { auteur: 1091, evenement: "revelation", detail: "salaire:1001" },
      { auteur: 1091, evenement: "revelation", detail: "naissance:1001" },
    ]);
    expect(JSON.stringify(espions.journal)).not.toMatch(/2151|1981/);
  });
  it("sa propre valeur : aucune trace (RH_ADMIN en vue collaborateur, RG-GTA-48)", async () => {
    const { ctx, espions } = contexteDe(base, 1091, { vue: "collaborateur" });
    expect((await reveler(ctx, "1091", "salaire_brut_mensuel")).statut).toBe("ok");
    expect(espions.journal).toEqual([]);
  });
  // RG-GTA-48 critère 2 : manager refusé
  it("1002 (manager) : révélation du salaire ou de la naissance de 1004 refusée, aucune valeur lue", async () => {
    const { ctx, espions } = contexteDe(base, 1002);
    expect(await reveler(ctx, "1004", "salaire_brut_mensuel")).toEqual({ statut: "refuse" });
    expect(await reveler(ctx, "1004", "date_naissance")).toEqual({ statut: "refuse" });
    expect(await reveler(ctx, "1002", "salaire_brut_mensuel")).toEqual({ statut: "refuse" }); // même sa fiche en vue manager
    expect(espions.lectures.some((l) => l.startsWith("sensible"))).toBe(false);
  });
  // critère 3
  it("1004 : sa date de naissance oui ; le salaire de 1005 non", async () => {
    const { ctx } = contexteDe(base, 1004);
    expect(await reveler(ctx, "1004", "date_naissance")).toMatchObject({ statut: "ok", valeur: "1986-12-22" });
    expect(await reveler(ctx, "1005", "salaire_brut_mensuel")).toEqual({ statut: "refuse" });
  });
  // critère 4 (RG-GTA-98)
  it("1091 en vue collaborateur : le salaire de 1001 est refusé", async () => {
    expect(await reveler(contexteDe(base, 1091, { vue: "collaborateur" }).ctx, "1001", "salaire_brut_mensuel")).toEqual({ statut: "refuse" });
  });
  it("champ inconnu (profil_acces, solde, injection) : refusé", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    for (const champ of ["profil_acces", "email", "solde_cp", "*", "", undefined, 1]) expect(await reveler(ctx, "1004", champ)).toEqual({ statut: "refuse" });
    expect(espions.lectures.some((l) => l.startsWith("sensible"))).toBe(false);
  });
});

describe("Vue active : lecture et changement (RG-GTA-95 à 99)", () => {
  it("nouvelle session : vue la plus haute, sans écriture", async () => {
    const { ctx, espions } = contexteDe(base, 1091);
    expect(await etatVue(ctx)).toEqual({ vue: "rh", disponibles: ["rh", "collaborateur"], changee: false });
    expect(espions.vues).toEqual([]);
  });
  it("vue enregistrée devenue non autorisée (rôle rétrogradé) : repli et signalement (RG-GTA-99)", async () => {
    const { ctx, espions } = contexteDe(base, 1002, { vue: "rh" });
    expect(await etatVue(ctx)).toMatchObject({ vue: "manager", changee: true });
    expect(espions.vues).toEqual(["manager"]);
  });
  // CT-VUE-03 : appel direct avec une vue interdite
  it("1004 puis 1002 demandent la vue RH, « inconnue », vide : refus, vue inchangée, refus tracé", async () => {
    for (const [id, vue] of [[1004, "rh"], [1002, "rh"], [1002, "inconnue"], [1002, ""], [1002, undefined], [1004, { v: 1 }]] as const) {
      const { ctx, espions } = contexteDe(base, id);
      expect(await changerVue(ctx, vue)).toEqual({ statut: "refuse" });
      expect(espions.vues).toEqual([]);
      expect(espions.journal[0].evenement).toBe("vue_refusee");
    }
  });
  it("seul un nom de vue connu est journalisé (jamais une valeur libre)", async () => {
    const { ctx, espions } = contexteDe(base, 1004);
    await changerVue(ctx, "<script>alert(1)</script>");
    expect(espions.journal[0].detail).toBe("inconnue");
  });
  it("1002 passe en vue collaborateur ; 1091 passe en vue RH (tracé)", async () => {
    const a = contexteDe(base, 1002);
    expect(await changerVue(a.ctx, "collaborateur")).toEqual({ statut: "ok", vue: "collaborateur" });
    expect(a.espions.vues).toEqual(["collaborateur"]);
    expect(a.espions.journal).toEqual([]); // sans enjeu : non tracé
    const b = contexteDe(base, 1091, { vue: "collaborateur" });
    expect(await changerVue(b.ctx, "rh")).toEqual({ statut: "ok", vue: "rh" });
    expect(b.espions.journal.map((j) => j.evenement)).toEqual(["vue_rh"]);
  });
  // CT-VUE-10
  it("RH_ADMIN sans subordonné : la vue manager est refusée ; avec un subordonné actif, acceptée", async () => {
    expect(await changerVue(contexteDe(base, 1091).ctx, "manager")).toEqual({ statut: "refuse" });
    const copie = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, id_manager: 1091 } : c));
    expect(await changerVue(contexteDe(copie, 1091).ctx, "manager")).toEqual({ statut: "ok", vue: "manager" });
  });
});

describe("Liste des collaborateurs (RG-GTA-44, 45, 46)", () => {
  const liste = async (qui: number, vue?: unknown, b = base) => listerCollaborateurs(contexteDe(b, qui, { vue }).ctx);
  // RG-GTA-46 critère 1 : 1091 voit toute l'entreprise (statut filtré à l'écran) ; 73 actifs
  it("RH_ADMIN en vue RH : 98 lignes dont 73 actives, triées par nom, 1006 inactif présent avec son statut", async () => {
    const r = await liste(1091);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.length).toBe(98);
    expect(r.lignes.filter((l) => l.actif).length).toBe(73);
    expect(r.lignes.find((l) => l.id === 1006)?.actif).toBe(false);
    const noms = r.lignes.map((l) => l.nom);
    expect(noms).toEqual([...noms].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" })));
  });
  // RG-GTA-45 : deux MEYER classés par prénom (Camille avant Sophie)
  it("à nom égal : prénom puis identifiant (MEYER Camille avant MEYER Sophie)", async () => {
    const r = await liste(1091);
    if (r.statut !== "ok") throw new Error("refusé");
    const m = r.lignes.filter((l) => l.nom === "MEYER").map((l) => l.id);
    expect(m.indexOf(1006)).toBeLessThan(m.indexOf(1001));
  });
  // RG-GTA-46 critère 2
  it("1094 : contient 1001 (via 1006 inactif) et 1002, jamais 1006", async () => {
    const r = await liste(1094);
    if (r.statut !== "ok") throw new Error("refusé");
    const ids = r.lignes.map((l) => l.id);
    expect(ids).toEqual(expect.arrayContaining([1001, 1002, 1094]));
    expect(ids).not.toContain(1006);
    expect(r.lignes.find((l) => l.id === 1094)?.toi).toBe(true);
  });
  // RG-GTA-46 critère 3
  it("1002 : 1002 (« Toi ») et 1004, ni 1001 ni 1094", async () => {
    const r = await liste(1002);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.map((l) => l.id).sort()).toEqual([1002, 1004, 1009, 1010]);
    expect(r.lignes.find((l) => l.id === 1002)?.toi).toBe(true);
  });
  // RG-GTA-44 : colonnes du manager, jamais salaire ni naissance
  it("manager : aucune colonne e-mail, statut, catégorie, taux, fin, formation, compétences, salaire, naissance", async () => {
    const r = await liste(1002);
    if (r.statut !== "ok") throw new Error("refusé");
    for (const l of r.lignes) expect(Object.keys(l).filter((k) => !["toi"].includes(k)).sort()).toEqual(
      ["dateEmbauche", "id", "manager", "nom", "poste", "prenom", "service", "soldeCp", "soldeRtt", "typeContrat"]);
    expect(JSON.stringify(r)).not.toMatch(/@entreprise|salaire|naissance|profil/i);
  });
  it("RH_ADMIN : colonnes complètes mais jamais salaire, naissance, âge ni profil d'accès", async () => {
    const r = await liste(1091);
    expect(JSON.stringify(r)).not.toMatch(/salaire|naissance|"age"|profil|2452\.42/i);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.find((l) => l.id === 1004)).toMatchObject({ email: "c.fontaine@entreprise.fr", categorie: "TAM", taux: 1 });
  });
  // RG-GTA-44 : soldes négatif et freelance
  it("solde négatif conservé ; freelance : solde nul (« Non applicable » à l'écran)", async () => {
    const copie = base.map((c) => (c.id_collaborateur === 1004 ? { ...c, solde_cp: -2 } : c));
    const r = await liste(1002, undefined, copie);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.find((l) => l.id === 1004)?.soldeCp).toBe(-2);
  });
  it("manager du manager : nom présent même hors périmètre, marqué inactif si besoin (D-032)", async () => {
    const r = await liste(1094);
    if (r.statut !== "ok") throw new Error("refusé");
    expect(r.lignes.find((l) => l.id === 1001)?.manager).toMatchObject({ id: 1006, actif: false });
  });
  // RG-GTA-44 point 3 ; RG-GTA-98
  it("COLLABORATEUR, ou n'importe qui en vue collaborateur : refus sans lecture", async () => {
    for (const [id, vue] of [[1004, undefined], [1004, "rh"], [1091, "collaborateur"], [1002, "collaborateur"]] as const) {
      const { ctx, espions } = contexteDe(base, id, { vue });
      expect(await listerCollaborateurs(ctx)).toMatchObject({ statut: expect.stringMatching(/refuse|vue_changee/) });
      expect(espions.lectures).not.toContain("liste");
    }
  });
  it("manager : seules les personnes de sa ligne sont demandées à la base", async () => {
    const demandes: (number[] | null)[] = [];
    const { ctx } = contexteDe(base, 1002);
    const d = ctx.depot.liste;
    ctx.depot.liste = async (i, n) => { demandes.push(i); return d(i, n); };
    await listerCollaborateurs(ctx);
    expect(demandes.length).toBe(1);
    expect([...(demandes[0] ?? [])].sort()).toEqual([1002, 1004, 1009, 1010]);
  });
});

// D-164, RG-FIC-01 à 08 : droits de modification d'une fiche (service), sur le CSV fictif
import { modifierFiche } from "@/lib/collaborateurs/services";
describe("Modification de fiche : droits relus par le serveur (D-164)", () => {
  const copie = () => baseDepuisCsv();
  it("RH_ADMIN 1091 en vue RH : modifie un champ du RH ; la fiche annonce ses champs modifiables ; tracé côté base", async () => {
    const b = copie();
    const { ctx, espions } = contexteDe(b, 1091, { vue: "rh" });
    const f = await lireFiche(ctx, "1004");
    expect(f.statut === "ok" && f.fiche.modifiables).toContain("intitule_poste");
    expect(f.statut === "ok" && f.fiche.modifiables).not.toContain("salaire_brut_mensuel");
    expect(await modifierFiche(ctx, "1004", { intitule_poste: "Responsable recrutement" })).toEqual({ statut: "ok", champs: 1 });
    expect(b.find((c) => c.id_collaborateur === 1004)!.intitule_poste).toBe("Responsable recrutement");
    expect(espions.lectures).toContain("modifier:1004");
  });
  it("RH_ADMIN en vue COLLABORATEUR (ou manager) : droits d'un collaborateur, pas ceux du RH", async () => {
    const b = copie();
    const { ctx, espions } = contexteDe(b, 1091, { vue: "collaborateur" });
    expect(await modifierFiche(ctx, "1004", { niveau_formation: "x" })).toEqual({ statut: "refuse" }); // pas sa fiche, pas la vue RH
    expect(espions.journal.at(-1)).toMatchObject({ auteur: 1091, evenement: "fiche_modification_refusee" });
    expect(await modifierFiche(ctx, "1091", { intitule_poste: "x" })).toMatchObject({ statut: "echec" }); // sa fiche : champs de « soi » seulement
    expect(await modifierFiche(ctx, "1091", { niveau_formation: "Master" })).toEqual({ statut: "ok", champs: 1 });
  });
  it("MANAGER 1002 : ne modifie rien chez ses subordonnés (refus neutre, tracé) ; modifie ses propres compétences", async () => {
    const b = copie();
    const { ctx, espions } = contexteDe(b, 1002, { vue: "manager" });
    expect(await modifierFiche(ctx, "1004", { niveau_formation: "x" })).toEqual({ statut: "refuse" });
    expect(espions.journal.at(-1)).toMatchObject({ evenement: "fiche_modification_refusee" });
    expect(espions.lectures.filter((l) => l.startsWith("modifier"))).toEqual([]);
    expect(await modifierFiche(ctx, "1002", { competences_cles: "SIRH|GPEC" })).toEqual({ statut: "ok", champs: 1 });
  });
  it("COLLABORATEUR 1004 : sa fiche (coordonnées, formation, compétences) oui, jamais l'e-mail, le poste non ; la fiche d'un collègue refusée ; valeur invalide refusée avant la base", async () => {
    const b = copie();
    const { ctx, espions } = contexteDe(b, 1004);
    expect(await modifierFiche(ctx, "1004", { intitule_poste: "Directeur" })).toMatchObject({ statut: "echec", message: "Tu ne peux pas modifier ce champ." });
    expect(await modifierFiche(ctx, "1005", { niveau_formation: "x" })).toEqual({ statut: "refuse" });
    expect(await modifierFiche(ctx, "1004", { email: "Nouveau@Entreprise.fr" })).toMatchObject({ statut: "echec", message: "Tu ne peux pas modifier ce champ." }); // D-171
    expect(await modifierFiche(ctx, "1004", { code_postal: "7501" })).toMatchObject({ statut: "echec", champs: { code_postal: "Le code postal comporte 5 chiffres." } });
    expect(espions.lectures.filter((l) => l.startsWith("modifier"))).toEqual([]);
    expect(await modifierFiche(ctx, "1004", { telephone: "06 12 34 56 78" })).toEqual({ statut: "ok", champs: 1 });
    expect((b.find((c) => c.id_collaborateur === 1004) as unknown as { telephone: string }).telephone).toBe("06 12 34 56 78");
  });
});
