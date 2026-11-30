/** Onboarding, PDF et création du collaborateur : droits et contrôles (RG-REC-28 à 34, 42 à 48 ; CT-RB-53 à 72). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { controlerCreation, lireSaisieCreation, ageA } from "@/lib/recrutement/creation";
import { enWinAnsi, genererPdfOnboarding } from "@/lib/recrutement/pdf";
import { appelsAuth, ctx, faussaire, monde, brancher, CARTE, ONBOARDING, type Monde } from "./aides-recrutement";

let m: Monde;
let o: typeof import("@/lib/recrutement/onboarding");
beforeEach(async () => {
  vi.resetModules();
  appelsAuth.length = 0;
  m = monde();
  m.tables.candidatures[0].colonne = "Intégré";
  m.tables.candidatures[0].nom = "ROUSSEAU"; m.tables.candidatures[0].prenom = "Julie";
  m.tables.collaborateurs = [{ id_collaborateur: 1002, nom: "FRANCOIS", prenom: "Adrien", profil_acces: "MANAGER", date_embauche: "2020-01-01", date_fin_contrat: null },
    { id_collaborateur: 1091, nom: "LEFEVRE", prenom: "Isabelle", profil_acces: "RH_ADMIN", date_embauche: "2020-01-01", date_fin_contrat: null },
    { id_collaborateur: 1015, nom: "X", prenom: "Y", profil_acces: "RH_ADMIN", date_embauche: "2020-01-01", date_fin_contrat: null }];
  brancher(m);
  o = await import("@/lib/recrutement/onboarding");
});
const rh = { ...ctx(1091, "RH_ADMIN", "rh"), dateRef: "2026-12-22" };
const mgr = { ...ctx(1002, "MANAGER", "manager"), dateRef: "2027-01-04" };
const valide = { nom: "rousseau", prenom: "Julie", email: "j.rousseau@entreprise.fr", dateNaissance: "1990-05-14", salaire: "2100,00", taux: "1,0", soldeCp: "0,0", soldeRtt: "0,0", niveau: "Employé N3", intitule: "Chargé(e) de paie", confirmation: true };

describe("Fiche d'onboarding : lecture (RG-REC-30)", () => {
  it("le manager rattaché voit les 6 tâches, 17 %, la fin d'essai du 03/03/2027, sans e-mail, sans identifiant de collaborateur", async () => {
    const r = await o.ficheOnboarding(mgr, ONBOARDING);
    if (r.statut !== "ok") throw new Error();
    expect(r.fiche.taches).toHaveLength(6);
    expect(r.fiche.avancement).toEqual({ faites: 1, total: 6, pourcent: 17 });
    expect(r.fiche.essai).toEqual({ genre: "date", fin: "2027-03-03", mois: 2 });
    expect(JSON.stringify(r)).not.toMatch(/example\.org|@|06 39/);
    expect(r.fiche.collaborateur).toEqual({ cree: false, peutCreer: false });
    expect(r.fiche.nomPdf).toBe("onboarding_ROUSSEAU_Julie_2027-01-04.pdf");
  });
  it("RG-REC-30 : 1094, 1004 et un RH en vue manager n'y accèdent pas, même par l'adresse", async () => {
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager")]) {
      expect(await o.ficheOnboarding(c, ONBOARDING)).toEqual({ statut: "refuse" });
      expect(await o.donneesPdf(c, ONBOARDING)).toEqual({ statut: "refuse" });
    }
  });
  it("RG-REC-32 : tâche 6 « À venir » avant la fin d'essai ; CDD : sans objet et avancement sur 5", async () => {
    const r = await o.ficheOnboarding(rh, ONBOARDING);
    expect(r.statut === "ok" && r.fiche.taches[5].etat).toBe("a_venir");
    m.tables.offres_emploi[0].type_contrat = "CDD";
    const cdd = await o.ficheOnboarding(rh, ONBOARDING);
    expect(cdd.statut === "ok" && cdd.fiche.avancement.total).toBe(5);
    expect(cdd.statut === "ok" && cdd.fiche.taches[5].etat).toBe("sans_objet");
  });
});

describe("Cochage et correction (RG-REC-28, 52)", () => {
  it("RG-REC-52 : le manager rattaché coche « Accueil RH » ; le RH_ADMIN est refusé AVANT la base, et la fiche le montre en lecture seule", async () => {
    m.reponses.rec_cocher_tache = { ok: true };
    expect(await o.cocherTache(mgr, ONBOARDING, 1, true)).toEqual({ statut: "ok" });
    expect(m.appels.find((a) => a.nom === "rec_cocher_tache")?.args).toMatchObject({ p_numero: 1, p_est_rh: false, p_auteur: 1002 });
    const avant = m.appels.filter((a) => a.nom === "rec_cocher_tache").length;
    expect(await o.cocherTache(rh, ONBOARDING, 2, true)).toMatchObject({ statut: "echec", code: "REC_TACHE_RESERVEE_MANAGER" });
    expect(m.appels.filter((a) => a.nom === "rec_cocher_tache").length).toBe(avant); // aucun appel à la base pour le RH
    const fRh = await o.ficheOnboarding(rh, ONBOARDING);
    expect(fRh.statut === "ok" && fRh.fiche.taches.every((t) => t.peutBasculer === false)).toBe(true);
    const fMgr = await o.ficheOnboarding(mgr, ONBOARDING);
    expect(fMgr.statut === "ok" && fMgr.fiche.taches[0]).toMatchObject({ libelle: "Accueil RH", responsable: "Manager", peutBasculer: true });
  });
  it("la tâche 6 d'un CDD est sans objet ; un numéro hors 1 à 6 est refusé avant la base", async () => {
    m.tables.offres_emploi[0].type_contrat = "CDD";
    expect(await o.cocherTache(mgr, ONBOARDING, 6, true)).toMatchObject({ code: "REC_TACHE_SANS_OBJET" });
    expect(await o.cocherTache(mgr, ONBOARDING, 7, true)).toMatchObject({ statut: "echec" });
    expect(m.appels.some((a) => a.nom === "rec_cocher_tache")).toBe(false);
  });
  it("RG-REC-28 : le manager ne corrige pas la date d'arrivée (refus tracé)", async () => {
    expect(await o.corrigerArrivee(mgr, ONBOARDING, "2027-01-11")).toEqual({ statut: "refuse" });
    expect(m.appels.some((a) => a.nom === "rec_corriger_arrivee")).toBe(false);
  });
});

describe("Créer le collaborateur : droits AVANT la clé de service (CT-RB-53 à 72, RG-REC-34)", () => {
  it("le manager rattaché 1002, 1094, 1004, un RH en vue manager et le freelance 1015 : refusés, aucun compte ni fiche créés", async () => {
    for (const c of [mgr, ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1015, "RH_ADMIN", "rh")]) {
      expect(await o.creerCollaborateur(c, ONBOARDING, valide)).toEqual({ statut: "refuse" });
      expect(await o.formulaireCreation(c, ONBOARDING)).toEqual({ statut: "refuse" });
    }
    expect(appelsAuth).toEqual([]);
    expect(m.appels.some((a) => a.nom === "rec_creer_collaborateur")).toBe(false);
  });
  it("le bouton n'est proposé qu'au RH (1015 exclu) sur la fiche", async () => {
    const r = await o.ficheOnboarding(rh, ONBOARDING);
    expect(r.statut === "ok" && r.fiche.collaborateur).toEqual({ cree: false, peutCreer: true });
    const f = await o.ficheOnboarding(ctx(1015, "RH_ADMIN", "rh"), ONBOARDING);
    expect(f.statut === "ok" && f.fiche.collaborateur).toEqual({ cree: false, peutCreer: false });
  });
  it("candidat non « Intégré » : refus ; déjà créé : « Un collaborateur a déjà été créé »", async () => {
    m.tables.candidatures[0].colonne = "Entretien planifié";
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ code: "REC_NON_INTEGRE" });
    m.tables.candidatures[0].colonne = "Intégré";
    m.tables.onboardings[0].id_collaborateur = 1101;
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ code: "REC_DEJA_CREE", message: expect.stringContaining("1101") });
    expect(appelsAuth).toEqual([]);
  });
  it("RG-REC-43 : e-mail déjà utilisé : refusé avant tout compte", async () => {
    m.tables.collaborateurs.push({ id_collaborateur: 1004, email: "j.rousseau@entreprise.fr", profil_acces: "COLLABORATEUR", date_embauche: "2020-01-01", date_fin_contrat: null, nom: "F", prenom: "C" });
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ code: "REC_EMAIL_PRIS" });
    expect(appelsAuth).toEqual([]);
  });
  it("RG-REC-44 : création réussie, profil forcé à COLLABORATEUR même si le navigateur en envoie un autre ; compte désactivé jusqu'à l'arrivée", async () => {
    m.reponses.rec_creer_collaborateur = { ok: true, id: 1101 };
    const r = await o.creerCollaborateur(rh, ONBOARDING, { ...valide, profil_acces: "RH_ADMIN", profilAcces: "RH_ADMIN", idManager: "1091" });
    expect(r).toMatchObject({ statut: "ok", id: 1101, actif: false });
    const rpc = m.appels.find((a) => a.nom === "rec_creer_collaborateur")!;
    expect(JSON.stringify(rpc.args)).not.toMatch(/RH_ADMIN/);
    expect(rpc.args.p_v).toMatchObject({ nom: "ROUSSEAU", email: "j.rousseau@entreprise.fr", id_manager: "1002", niveau_classification: "Employé N3" });
    expect(appelsAuth[0]).toMatchObject({ nom: "createUser", args: { email: "j.rousseau@entreprise.fr", ban_duration: "876000h", email_confirm: true } });
  });
  it("atomicité : si la fiche échoue, le compte créé est supprimé", async () => {
    m.reponses.rec_creer_collaborateur = { ok: false, code: "REC_EMAIL_PRIS" };
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ code: "REC_EMAIL_PRIS" });
    expect(appelsAuth.map((a) => a.nom)).toEqual(["createUser", "deleteUser"]);
  });
  it("RG-REC-44 pt 3 : manager de l'offre inactif : un autre manager actif est exigé (ou « aucun » confirmé)", async () => {
    m.tables.collaborateurs.find((c) => c.id_collaborateur === 1002)!.date_fin_contrat = "2026-01-01";
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ code: "REC_VALIDATION", champs: { idManager: expect.any(String) } });
    expect(appelsAuth).toEqual([]);
  });
});

describe("Création du collaborateur : atomicité en cas de panne (RG-REC-44, D-071 ; B-8)", () => {
  /** Remplace la couche « comptes » et la fonction SQL par des comportements choisis par le test. */
  const rebrancher = async (surcharge: { rpc?: (n: number) => unknown; deleteUser?: () => Promise<unknown> }) => {
    let n = 0;
    vi.resetModules();
    vi.doMock("@/lib/supabase/admin", () => {
      const f = faussaire(m);
      const base = f.rpc;
      return {
        motDePasseDemo: () => "demo-test",
        adminServeur: () => ({
          ...f,
          auth: { admin: { ...f.auth.admin, ...(surcharge.deleteUser ? { deleteUser: async (id: string) => { appelsAuth.push({ nom: "deleteUser", args: { id } }); return surcharge.deleteUser!(); } } : {}) } },
          rpc: async (nom: string, args: Record<string, unknown>) => {
            if (nom === "rec_creer_collaborateur" && surcharge.rpc) { n += 1; m.appels.push({ nom, args }); return surcharge.rpc(n); }
            return base(nom, args);
          },
        }),
      };
    });
    o = await import("@/lib/recrutement/onboarding");
  };

  it("la fonction SQL plante (erreur réseau ou base) : le compte est supprimé, message « rien n'a été créé »", async () => {
    await rebrancher({ rpc: () => ({ data: null, error: { message: "panne" } }) });
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ statut: "echec", code: "REC_COMPTE" });
    expect(appelsAuth.map((a) => a.nom)).toEqual(["createUser", "deleteUser"]);
  });

  it("la suppression du compte échoue après un échec de la fiche : le refus métier est quand même rendu, sans exception ni fiche", async () => {
    await rebrancher({ rpc: () => ({ data: { ok: false, code: "REC_EMAIL_PRIS" }, error: null }), deleteUser: async () => ({ error: { message: "refus" } }) });
    expect(await o.creerCollaborateur(rh, ONBOARDING, valide)).toMatchObject({ statut: "echec", code: "REC_EMAIL_PRIS" });
    expect(appelsAuth.filter((a) => a.nom === "deleteUser")).toHaveLength(1);
  });

  it("la suppression du compte plante (exception) : l'erreur n'est pas masquée en succès et aucune fiche n'est annoncée", async () => {
    await rebrancher({ rpc: () => ({ data: { ok: false, code: "REC_EMAIL_PRIS" }, error: null }), deleteUser: async () => { throw new Error("réseau"); } });
    const r = await o.creerCollaborateur(rh, ONBOARDING, valide).catch((e: Error) => e);
    expect(r instanceof Error || (r as { statut: string }).statut !== "ok").toBe(true);
  });

  it("double soumission simultanée : une seule fiche, la seconde reçoit « déjà créé » et son compte est supprimé", async () => {
    await rebrancher({ rpc: (n) => ({ data: n === 1 ? { ok: true, id: 1101 } : { ok: false, code: "REC_DEJA_CREE", id: 1101 }, error: null }) });
    const [a, b] = await Promise.all([o.creerCollaborateur(rh, ONBOARDING, valide), o.creerCollaborateur(rh, ONBOARDING, valide)]);
    const rep = [a, b];
    expect(rep.filter((r) => r.statut === "ok")).toHaveLength(1);
    const perdante = rep.find((r) => r.statut !== "ok");
    expect(perdante).toMatchObject({ statut: "echec", code: "REC_DEJA_CREE", message: expect.stringContaining("1101") });
    expect(appelsAuth.filter((x) => x.nom === "createUser")).toHaveLength(2);
    expect(appelsAuth.filter((x) => x.nom === "deleteUser")).toHaveLength(1);
  });
});

describe("Contrôles de saisie à la création (RG-REC-43, 45)", () => {
  const c = (o2: Record<string, unknown> = {}, ctxc = { arrivee: "2027-01-04", typeContrat: "CDI", soldesForces: false }) => controlerCreation(lireSaisieCreation({ ...valide, ...o2 }), ctxc);
  it("saisie complète : acceptée, nom en majuscules, e-mail en minuscules", () => {
    const r = c({ email: "J.Rousseau@Entreprise.fr" });
    expect(r.erreurs).toEqual({});
    expect(r.valeurs).toMatchObject({ nom: "ROUSSEAU", email: "j.rousseau@entreprise.fr", salaire: 2100, taux: 1, solde_cp: 0 });
  });
  it("taux « 80 » ou « 80 % », salaire à 3 décimales, solde négatif ou au centième, naissance le jour de l'arrivée : refusés", () => {
    expect(c({ taux: "80" }).erreurs.taux).toBe("Saisis un taux entre 0 et 1, par exemple 0,8.");
    expect(c({ taux: "80 %" }).erreurs.taux).toBeDefined();
    expect(c({ salaire: "2100,005" }).erreurs.salaire).toBeDefined();
    expect(c({ soldeCp: "-2,0" }).erreurs.soldeCp).toBeDefined();
    expect(c({ soldeCp: "2,55" }).erreurs.soldeCp).toBeDefined();
    expect(c({ dateNaissance: "2027-01-04" }).erreurs.dateNaissance).toContain("04/01/2027");
  });
  it("âge de 14 ans : accepté avec avertissement ; CDD sans fin : avertissement ; fin avant l'arrivée : refusée", () => {
    expect(c({ dateNaissance: "2012-06-01" }).avertissements).toContain("Âge à l'embauche inférieur à 16 ans : vérifie les dates.");
    expect(c({}, { arrivee: "2027-01-04", typeContrat: "CDD", soldesForces: false }).avertissements.join()).toContain("CDD sans date de fin");
    expect(c({ dateFinContrat: "2027-01-03" }).erreurs.dateFinContrat).toBeDefined();
  });
  it("formules refusées ; confirmation obligatoire ; Stage : soldes forcés à 0", () => {
    expect(c({ nom: "=1+1" }).erreurs.nom).toBeDefined();
    expect(c({ confirmation: false }).erreurs.confirmation).toBeDefined();
    const st = c({ soldeCp: "5" }, { arrivee: "2027-01-04", typeContrat: "Stage", soldesForces: true });
    expect(st.valeurs?.solde_cp).toBe(0);
  });
  it("RG-REC-32 pt 7 : le niveau retenu fixe la catégorie (TAM N1 → TAM)", () => {
    expect(c({ niveau: "TAM N1" }).valeurs?.categorie).toBe("TAM");
    expect(ageA("1990-05-14", "2027-01-04")).toBe(36);
  });
});

describe("PDF d'onboarding (RG-REC-33)", () => {
  const fiche = async () => { const r = await o.ficheOnboarding(rh, ONBOARDING); if (r.statut !== "ok") throw new Error(); return r.fiche; };
  const texte = (b: Uint8Array) => Buffer.from(b).toString("latin1");
  it("PDF valide, mention fictive, nom, poste, date d'arrivée, fin d'essai, 6 tâches, avancement 17 %, signatures ; aucune donnée interdite", async () => {
    const pdf = genererPdfOnboarding(await fiche(), null, new Date("2027-01-04T08:00:00Z"));
    const t = texte(pdf);
    expect(t.startsWith("%PDF-1.4")).toBe(true);
    expect(t).toContain(texte(enWinAnsi("Document fictif — projet pédagogique")));
    for (const mot of ["ROUSSEAU Julie", "Chargé(e) de paie", "04/01/2027", "03/03/2027", "Accueil RH", "Remise du matériel", "Accès informatiques", "Présentation de l'équipe", "Formation d'intégration", "Fin de période d'essai", "17 %", "Non créé", "Page 1 / 1", "Le nouvel arrivant"]) {
      expect(t, mot).toContain(texte(enWinAnsi(mot)).replace(/[()\\]/g, (c) => "\\" + c));
    }
    expect(t).not.toMatch(/@|example\.org|Bonne maîtrise|Compétences insuffisantes|salaire|naissance/i);
    const xref = Number(/startxref\n(\d+)/.exec(t)![1]);
    expect(t.slice(xref, xref + 4)).toBe("xref");
  });
  it("le PDF d'un manager rattaché est produit avec le même contenu et l'export est tracé sans donnée de candidat", async () => {
    const d = await o.donneesPdf(mgr, ONBOARDING);
    expect(d.statut).toBe("ok");
    const t = m.appels.find((a) => a.nom === "rec_tracer" && (a.args as { p_evenement: string }).p_evenement === "export_pdf");
    expect(t?.args).toMatchObject({ p_auteur: 1002, p_detail: "MANAGER" });
    expect(JSON.stringify(t)).not.toMatch(/ROUSSEAU|Julie/);
    void CARTE;
  });
  it("RG-REC-33 : caractères accentués et signes encodés en WinAnsi (tiret long = 0x97)", () => {
    expect([...enWinAnsi("é—")]).toEqual([0xe9, 0x97]);
  });
});

describe("PDF : champs longs coupés (PV M, mineure 10)", () => {
  it("un poste de 100 caractères ne déborde pas de la page", async () => {
    const r = await o.ficheOnboarding(ctx(1091, "RH_ADMIN", "rh"), ONBOARDING);
    if (r.statut !== "ok") throw new Error("refus");
    const pdf = Buffer.from(genererPdfOnboarding({ ...r.fiche, poste: "P".repeat(100) }, null, new Date("2027-01-04T08:00:00Z"))).toString("latin1");
    expect(pdf).not.toContain("P".repeat(80));
    expect(pdf).toContain("P".repeat(65) + "...");
  });
});

describe("Liste des onboardings : mêmes droits que la fiche (retour de recette du 19/11/2026)", () => {
  it("le RH voit le candidat intégré avec « 1/6 · 17 % » et son statut ; le manager rattaché aussi", async () => {
    for (const c of [rh, mgr]) {
      const r = await o.listeOnboardings(c);
      if (r.statut !== "ok") throw new Error();
      expect(r.lignes).toHaveLength(1);
      expect(r.lignes[0]).toMatchObject({ id: ONBOARDING, nom: "ROUSSEAU", prenom: "Julie", faites: 1, total: 6, pourcent: 17 });
    }
    const avenir = await o.listeOnboardings(rh); // arrivée le 04/01/2027, date de référence 22/12/2026
    expect(avenir.statut === "ok" && avenir.lignes[0].statutLibelle).toBe("Arrivée à venir");
    const encours = await o.listeOnboardings(mgr); // date de référence 04/01/2027 : arrivée atteinte
    expect(encours.statut === "ok" && encours.lignes[0].statutLibelle).toBe("En cours");
  });
  it("un manager non rattaché ne voit rien ; un collaborateur et un RH en vue manager sont refusés (contrôle serveur)", async () => {
    expect(await o.listeOnboardings(ctx(1094, "MANAGER", "manager"))).toEqual({ statut: "ok", lignes: [] });
    for (const c of [ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await o.listeOnboardings(c)).toEqual({ statut: "refuse" });
    }
  });
  it("collaborateur créé : statut « Collaborateur créé » ; aucune donnée sensible dans la liste", async () => {
    m.tables.onboardings[0].id_collaborateur = 1200;
    const r = await o.listeOnboardings(rh);
    expect(r.statut === "ok" && r.lignes[0].statutLibelle).toBe("Collaborateur créé");
    expect(JSON.stringify(r)).not.toMatch(/@|salaire|naissance/i);
  });
});

describe("Plancher SMIC et saisie horaire (RG-REC-49, 50, 51)", () => {
  const smic = async () => await import("@/lib/recrutement/smic");
  const cree = (o2: Record<string, unknown> = {}, typeContrat = "CDI", arrivee = "2027-01-04") => controlerCreation(lireSaisieCreation({ ...valide, ...o2 }), { arrivee, typeContrat, soldesForces: false });
  it("RG-REC-49 : valeur datée, 12,02 jusqu'au 31/05/2026, 12,31 dès le 01/06/2026, dernière ligne connue après", async () => {
    const t = await smic();
    expect(t.smicApplicable("2026-05-31").horaire).toBe(12.02);
    expect(t.smicApplicable("2026-06-01").horaire).toBe(12.31);
    expect(t.smicApplicable("2027-01-04").horaire).toBe(12.31);
    expect(t.smicMensuelTempsPlein("2026-05-31")).toBe(1823.03);
    expect(t.smicMensuelTempsPlein("2027-01-04")).toBe(1867.02);
  });
  it("RG-REC-50 : planchers 0,5 et 0,8 ; égalité acceptée, un centime de moins refusé", async () => {
    const t = await smic();
    expect(t.plancherSalaire("2027-01-04", 0.5)).toBe(933.51);
    expect(t.plancherSalaire("2027-01-04", 0.8)).toBe(1493.62);
    expect(cree({ salaire: "1867,02" }).erreurs.salaire).toBeUndefined();
    expect(cree({ salaire: "1867,01" }).erreurs.salaire).toContain("inférieur au SMIC");
    expect(cree({ salaire: "1800,00" }).valeurs).toBeNull();
    expect(cree({ salaire: "1493,61", taux: "0,8" }).smicRefuse).toBe(true);
    expect(cree({ salaire: "1493,62", taux: "0,8" }).erreurs.salaire).toBeUndefined();
    expect(cree({ salaire: "933,51", taux: "0,5" }).erreurs.salaire).toBeUndefined();
    expect(cree({ salaire: "933,50", taux: "0,5" }).erreurs.salaire).toBeDefined();
  });
  it("RG-REC-50 : message en tutoiement avec le minimum et la date du SMIC", () => {
    const m = cree({ salaire: "1800,00" }).erreurs.salaire.replace(/[  ]/g, " ");
    expect(m).toContain("1 867,02 €");
    expect(m).toContain("01/06/2026");
    expect(m).toContain("Augmente");
    expect(cree({ salaire: "1000", taux: "0,8" }).erreurs.salaire.replace(/[  ]/g, " ")).toContain("soit 1 493,62 € pour un taux de 0,8");
  });
  it("RG-REC-50 pt 4 : Stage, Alternance et Freelance exclus (alternance à 1 030,08 acceptée)", () => {
    for (const ct of ["Stage", "Alternance", "Freelance"]) expect(cree({ salaire: "1030,08" }, ct).erreurs.salaire).toBeUndefined();
    expect(cree({ salaire: "1030,08" }, "CDD").erreurs.salaire).toBeDefined();
    expect(cree({ salaire: "0" }, "Stage").erreurs.salaire).toBeDefined();
  });
  it("RG-REC-51 : conversion horaire, arrondi unique à la fin", async () => {
    const t = await smic();
    expect(t.mensuelDepuisHoraire(12.5, 0.8)).toBe(1516.67);
    expect(t.mensuelDepuisHoraire(12.31, 1)).toBe(1867.02);
    expect(t.mensuelDepuisHoraire(12.3, 1)).toBe(1865.5);
    expect(t.mensuelDepuisHoraire(12, 1)).toBe(1820);
    expect(t.phraseConversion(12.5, 0.8).replace(/[  ]/g, " ")).toBe("12,50 €/h × 121,33 h = 1 516,67 € brut par mois");
    expect(cree({ modeSalaire: "heure", salaire: "12,50", taux: "0,8" }).valeurs?.salaire).toBe(1516.67);
    expect(cree({ modeSalaire: "heure", salaire: "12,31" }).valeurs?.salaire).toBe(1867.02);
    expect(cree({ modeSalaire: "heure", salaire: "12,00" }).erreurs.salaire).toContain("inférieur au SMIC");
    expect(cree({ modeSalaire: "heure", salaire: "12,505" }).erreurs.salaire).toContain("taux horaire");
  });
  it("RG-REC-50 : appel direct (serveur) à 1 000 € pour un CDI : refusé, rien créé, refus journalisé sans montant", async () => {
    const r = await o.creerCollaborateur(rh, ONBOARDING, { ...valide, salaire: "1000,00", taux: "1,0" });
    expect(r).toMatchObject({ statut: "echec", code: "REC_VALIDATION", champs: { salaire: expect.stringContaining("SMIC") } });
    expect(appelsAuth).toEqual([]);
    expect(m.appels.some((a) => a.nom === "rec_creer_collaborateur")).toBe(false);
    const tr = m.appels.filter((a) => a.nom === "rec_tracer");
    expect(JSON.stringify(tr.map((a) => a.args))).toContain("collaborateur_creation_smic");
    expect(JSON.stringify(tr.map((a) => a.args))).not.toContain("1000");
  });
  it("appel direct en mode horaire : le serveur recalcule, un montant mensuel forgé n'est pas cru", async () => {
    m.reponses.rec_creer_collaborateur = { ok: true, id: 1101 };
    const r = await o.creerCollaborateur(rh, ONBOARDING, { ...valide, modeSalaire: "heure", salaire: "12,31", salaireMensuel: "9999" });
    expect(r).toMatchObject({ statut: "ok" });
    expect(m.appels.find((a) => a.nom === "rec_creer_collaborateur")!.args.p_v).toMatchObject({ salaire: 1867.02 });
  });
});
