/**
 * Enregistrement d'un import et des décisions sur les incohérences (D-049), et création des comptes
 * de connexion (RG-GTA-29, D-024). Utilisé :
 *  - par le serveur de l'application, APRÈS vérification en base que la personne est RH_ADMIN actif (P-06) ;
 *  - par le script de pré-chargement (D-050), auteur « Pré-chargement (système) ».
 * Le client reçu utilise la clé de service : ce module ne doit JAMAIS être importé côté navigateur.
 * Aucune donnée personnelle ni aucun secret n'est écrit dans les journaux techniques (P-10).
 *
 * Limite connue : l'API Supabase n'offre pas de transaction sur plusieurs tables sans modifier la base.
 * En cas d'erreur technique en cours d'enregistrement, l'import est marqué « Interrompu » et l'erreur est
 * signalée ; les écritures déjà faites ne sont pas annulées automatiquement (voir README).
 */
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { RAPPORT } from "@/lib/libelles";
import { AUTEUR_PRECHARGEMENT, TOUTES_COLONNES, type NomColonne } from "./constantes";
import { analyserImport, estActif } from "./moteur";
import { dateDuJourParis } from "./outils";
import type { Anomalie, Collaborateur, CollaborateurEnBase, ContexteImport, ResultatImport, ValeursLigne } from "./types";
import { erreurService } from "@/lib/erreurs-base";

type Admin = SupabaseClient;

const COLONNES_FICHE: (keyof Collaborateur)[] = [
  "id_collaborateur", "nom", "prenom", "email", "date_naissance", "date_embauche", "type_contrat", "code_service",
  "intitule_poste", "niveau_classification", "categorie", "salaire_brut_mensuel", "taux_temps_travail", "solde_cp",
  "solde_rtt", "id_manager", "profil_acces", "niveau_formation", "competences_cles", "date_fin_contrat",
];

/* ---------------------------------------------------------------------------
 * Masquage (D-026 QR-02) : salaire et date de naissance dans le rapport et l'historique
 * ------------------------------------------------------------------------- */
const MASQUES: Partial<Record<NomColonne, string>> = {
  salaire_brut_mensuel: RAPPORT.masqueSalaire,
  date_naissance: RAPPORT.masqueNaissance,
};

export function masquerAnomalie(a: Anomalie): Anomalie {
  const masque = a.colonne ? MASQUES[a.colonne] : undefined;
  if (!masque) return a;
  let raison = a.raison;
  if (a.valeur) raison = raison.split(a.valeur).join(masque);
  return { ...a, valeur: masque, raison };
}
const masquerValeur = (colonne: string | null, v: string | null) => (colonne && MASQUES[colonne as NomColonne] ? MASQUES[colonne as NomColonne]! : v);

/* ---------------------------------------------------------------------------
 * Lecture de la base
 * ------------------------------------------------------------------------- */
export interface EtatBase {
  existants: Map<number, CollaborateurEnBase>;
  comptes: Map<number, string | null>; // id → auth_user_id
  enAttente: Set<number>;
}

const versNombre = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export async function lireEtatBase(admin: Admin): Promise<EtatBase> {
  const existants = new Map<number, CollaborateurEnBase>();
  const comptes = new Map<number, string | null>();
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await admin.from("collaborateurs").select("*").order("id_collaborateur").range(debut, debut + 999);
    if (error) throw erreurService(error, "lecture collaborateurs");
    for (const r of data ?? []) {
      const c = {} as Record<string, unknown>;
      for (const k of COLONNES_FICHE) c[k] = r[k] ?? null;
      c.salaire_brut_mensuel = Number(r.salaire_brut_mensuel);
      c.taux_temps_travail = Number(r.taux_temps_travail);
      c.solde_cp = versNombre(r.solde_cp);
      c.solde_rtt = versNombre(r.solde_rtt);
      c.id_manager = versNombre(r.id_manager);
      existants.set(r.id_collaborateur, c as unknown as CollaborateurEnBase);
      comptes.set(r.id_collaborateur, r.auth_user_id ?? null);
    }
    if (!data || data.length < 1000) break;
  }
  const { data: attente, error } = await admin.from("lignes_incoherence").select("id_collaborateur");
  if (error) throw erreurService(error, "lecture incohérences");
  return { existants, comptes, enAttente: new Set((attente ?? []).map((l) => l.id_collaborateur as number)) };
}

/* ---------------------------------------------------------------------------
 * Comptes de connexion (RG-GTA-29, D-024) : actifs → compte ; inactifs → compte désactivé
 * ------------------------------------------------------------------------- */
async function tousLesComptes(admin: Admin): Promise<Map<string, { id: string; banni: boolean }>> {
  const m = new Map<string, { id: string; banni: boolean }>();
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw erreurService(error, "lecture comptes");
    for (const u of data.users) {
      if (u.email) m.set(u.email.toLowerCase(), { id: u.id, banni: Boolean(u.banned_until && new Date(u.banned_until) > new Date()) });
    }
    if (data.users.length < 1000) break;
  }
  return m;
}

export interface BilanComptes {
  crees: number;
  relies: number;
  desactives: number;
  reactives: number;
}

/**
 * Met les comptes en accord avec les fiches : un collaborateur actif a un compte (créé avec le mot de passe
 * de démonstration s'il n'existe pas), un inactif a un compte désactivé. Idempotent.
 */
export async function synchroniserComptes(
  admin: Admin,
  ids: Iterable<number>,
  motDePasse: string,
  dateRef: string,
  auteur: { id: number | null; libelle: string },
): Promise<BilanComptes> {
  const bilan: BilanComptes = { crees: 0, relies: 0, desactives: 0, reactives: 0 };
  const liste = [...new Set(ids)];
  if (liste.length === 0) return bilan;
  const fiches = new Map<number, { email: string; auth_user_id: string | null; date_embauche: string; date_fin_contrat: string | null }>();
  for (let i = 0; i < liste.length; i += 500) {
    const { data, error } = await admin
      .from("collaborateurs")
      .select("id_collaborateur, email, auth_user_id, date_embauche, date_fin_contrat")
      .in("id_collaborateur", liste.slice(i, i + 500));
    if (error) throw erreurService(error, "lecture collaborateurs");
    for (const f of data ?? []) fiches.set(f.id_collaborateur, f);
  }
  const comptes = await tousLesComptes(admin);
  // D-265 : un futur collaborateur issu d'un onboarding n'est PAS bloqué avant l'arrivée : il active son accès (lien + code) et n'atteint que « Mon arrivée » (contrôle serveur de la session)
  const enOnboarding = new Set<number>();
  {
    const { data } = await admin.from("onboardings").select("id_collaborateur").not("id_collaborateur", "is", null);
    for (const x of data ?? []) enOnboarding.add(x.id_collaborateur as number);
  }
  const tracer = async (id: number, nouvelle: string) => {
    await admin.from("journal_modifications").insert({
      auteur_id: auteur.id, auteur_libelle: auteur.libelle, id_collaborateur: id, champ: "compte", ancienne_valeur: null, nouvelle_valeur: nouvelle,
      origine: "comptes de connexion",
    });
  };

  for (const [id, f] of fiches) {
    const actif = estActif(f, dateRef);
    const email = f.email.toLowerCase();
    let compte = f.auth_user_id ? [...comptes.values()].find((c) => c.id === f.auth_user_id) ?? null : null;
    if (!compte && comptes.has(email)) {
      // Compte existant non rattaché (relance après interruption) : on le rattache.
      compte = comptes.get(email)!;
      const { error } = await admin.from("collaborateurs").update({ auth_user_id: compte.id }).eq("id_collaborateur", id);
      if (error) throw erreurService(error, "rattachement compte");
      bilan.relies++;
    }
    if (actif) {
      if (!compte) {
        const { data, error } = await admin.auth.admin.createUser({ email, password: motDePasse, email_confirm: true });
        if (error || !data.user) throw erreurService(error, "création compte");
        const r = await admin.from("collaborateurs").update({ auth_user_id: data.user.id }).eq("id_collaborateur", id);
        if (r.error) throw erreurService(r.error, "rattachement compte");
        bilan.crees++;
        await tracer(id, "créé");
      } else {
        // E-mail modifié par un réimport : le compte suit l'adresse de la fiche.
        const emailCompte = [...comptes.entries()].find(([, c]) => c.id === compte!.id)?.[0];
        if (emailCompte && emailCompte !== email) {
          const { error } = await admin.auth.admin.updateUserById(compte.id, { email, email_confirm: true });
          if (error) throw erreurService(error, "mise à jour compte");
        }
        if (compte.banni) {
          const { error } = await admin.auth.admin.updateUserById(compte.id, { ban_duration: "none" });
          if (error) throw erreurService(error, "réactivation compte");
          bilan.reactives++;
          await tracer(id, "réactivé");
        }
      }
    } else if (compte && !compte.banni && !(enOnboarding.has(id) && f.date_embauche > dateRef)) {
      // D-024 : compte des inactifs désactivé
      const { error } = await admin.auth.admin.updateUserById(compte.id, { ban_duration: "876000h" });
      if (error) throw erreurService(error, "désactivation compte");
      bilan.desactives++;
      await tracer(id, "désactivé");
    }
  }
  return bilan;
}

/* ---------------------------------------------------------------------------
 * Écritures communes
 * ------------------------------------------------------------------------- */
async function insererParLots(admin: Admin, table: string, lignes: Record<string, unknown>[]) {
  for (let i = 0; i < lignes.length; i += 500) {
    const { error } = await admin.from(table).insert(lignes.slice(i, i + 500));
    if (error) throw erreurService(error, `écriture ${table}`);
  }
}

const fiche = (c: Collaborateur & { ligne?: number }) => {
  const r: Record<string, unknown> = {};
  for (const k of COLONNES_FICHE) r[k] = c[k];
  return r;
};

async function ecrireFiches(admin: Admin, r: ResultatImport) {
  const lignes = [
    ...r.creations.map(fiche),
    ...r.misesAJour.map((m) => ({ ...fiche(m.apres), modifie_le: new Date().toISOString() })),
  ];
  for (let i = 0; i < lignes.length; i += 500) {
    const { error } = await admin.from("collaborateurs").upsert(lignes.slice(i, i + 500), { onConflict: "id_collaborateur" });
    if (error) throw erreurService(error, "écriture collaborateurs");
  }
}

async function ecrireJournal(admin: Admin, r: ResultatImport, auteur: { id: number | null; libelle: string }, origine: string, importId: string | null) {
  await insererParLots(
    admin,
    "journal_modifications",
    r.journal.map((j) => ({
      auteur_id: auteur.id, auteur_libelle: auteur.libelle, id_collaborateur: j.idCollaborateur, champ: j.champ,
      ancienne_valeur: j.ancienne, nouvelle_valeur: j.nouvelle, origine, import_id: importId,
    })),
  );
}

const details = (anomalies: Anomalie[]) =>
  anomalies.map(masquerAnomalie).map((a) => ({ colonne: a.colonne, valeur: a.valeur, raison: a.raison }));

/* ---------------------------------------------------------------------------
 * Import complet
 * ------------------------------------------------------------------------- */
export type IssueImport =
  | { statut: "termine"; importId: string; comptes: BilanComptes; resultat: ResultatImport }
  | { statut: "refuse"; importId: string; message: string }
  | { statut: "occupe" }
  | { statut: "interrompu"; importId: string | null };

export async function enregistrerImport(
  admin: Admin,
  p: { octets: Uint8Array; nomFichier: string; auteurId: number | null; auteurLibelle: string; motDePasse: string; dateReference?: string },
): Promise<IssueImport> {
  const dateRef = p.dateReference ?? dateDuJourParis();
  const empreinte = createHash("sha256").update(p.octets).digest("hex");
  const auteur = { id: p.auteurId, libelle: p.auteurLibelle };
  // Un import resté « en cours » plus de 15 minutes (serveur arrêté brutalement) est marqué « Interrompu »,
  // sinon il bloquerait tous les imports suivants (un seul import à la fois).
  await admin
    .from("imports")
    .update({ statut: "interrompu", termine_le: new Date().toISOString() })
    .eq("statut", "en_cours")
    .lt("debute_le", new Date(Date.now() - 15 * 60 * 1000).toISOString());
  const debut = await admin
    .from("imports")
    .insert({
      auteur_id: p.auteurId, auteur_libelle: p.auteurLibelle, nom_fichier: p.nomFichier.slice(0, 100),
      taille_octets: p.octets.byteLength, empreinte_sha256: empreinte, statut: "en_cours",
    })
    .select("id, numero")
    .single();
  if (debut.error) {
    if (debut.error.code === "23505") return { statut: "occupe" }; // un seul import à la fois (M-IMP-09)
    return { statut: "interrompu", importId: null };
  }
  const importId = debut.data.id as string;
  const numero = debut.data.numero as number;

  try {
    const etat = await lireEtatBase(admin);
    const ctx: ContexteImport = { dateReference: dateRef, auteurId: p.auteurId, existants: etat.existants, enAttente: etat.enAttente };
    const r = analyserImport(p.octets, ctx);

    if (r.statut === "refuse") {
      const { error } = await admin
        .from("imports")
        .update({ statut: "refuse", motif_refus: r.refus!.message, conversions: r.conversions, compteurs: r.compteurs, termine_le: new Date().toISOString() })
        .eq("id", importId);
      if (error) throw erreurService(error, "fin import");
      return { statut: "refuse", importId, message: r.refus!.message };
    }

    await ecrireFiches(admin, r);

    // RG-GTA-34 : lignes en attente remplacées par ce réimport
    if (r.remplacees.length) {
      const { data: anciennes, error } = await admin.from("lignes_incoherence").select("*").in("id_collaborateur", r.remplacees);
      if (error) throw erreurService(error, "lecture incohérences");
      await insererParLots(
        admin,
        "historique_rejets",
        (anciennes ?? []).map((l) => ({
          import_id: l.import_id, ligne: l.ligne, id_collaborateur: l.id_collaborateur, type: "remplacee",
          details: details(l.anomalies as Anomalie[]), auteur_id: null,
          auteur_libelle: `Système — remplacée par l'import n° ${numero}`,
        })),
      );
      const del = await admin.from("lignes_incoherence").delete().in("id_collaborateur", r.remplacees);
      if (del.error) throw erreurService(del.error, "suppression incohérences");
    }

    await insererParLots(
      admin,
      "lignes_incoherence",
      r.incoherences.map((i) => ({
        import_id: importId, ligne: i.ligne, id_collaborateur: i.idCollaborateur, nom: i.nom, prenom: i.prenom, existant: i.existant,
        valeurs: i.valeurs, anomalies: i.anomalies, proposition_taux: i.propositionTaux, intitule_corrige: i.intituleCorrige,
      })),
    );
    await insererParLots(
      admin,
      "historique_rejets",
      r.rejets.map((x) => ({
        import_id: importId, ligne: x.ligne, id_collaborateur: x.idCollaborateur, type: "rejet_automatique",
        details: details(x.anomalies), auteur_id: p.auteurId, auteur_libelle: p.auteurLibelle,
      })),
    );
    await insererParLots(
      admin,
      "anomalies_import",
      r.anomalies.map(masquerAnomalie).map((a, ordre) => ({
        import_id: importId, ordre, ligne: a.ligne, id_collaborateur: a.idCollaborateur, colonne: a.colonne, valeur: a.valeur,
        niveau: a.niveau, code: a.code, raison: a.raison, action: a.action,
      })),
    );
    await ecrireJournal(admin, r, auteur, `import n° ${numero}`, importId);

    const touches = [...r.creations.map((c) => c.id_collaborateur), ...r.misesAJour.map((m) => m.apres.id_collaborateur), ...r.sansChangement];
    const comptes = await synchroniserComptes(admin, touches, p.motDePasse, dateRef, auteur);

    const fin = await admin
      .from("imports")
      .update({ statut: "termine", conversions: r.conversions, compteurs: r.compteurs, modifie_fiche_auteur: r.modifieSaPropreFiche, termine_le: new Date().toISOString() })
      .eq("id", importId);
    if (fin.error) throw erreurService(fin.error, "fin import");
    return { statut: "termine", importId, comptes, resultat: r };
  } catch {
    await admin.from("imports").update({ statut: "interrompu", termine_le: new Date().toISOString() }).eq("id", importId);
    return { statut: "interrompu", importId };
  }
}

/* ---------------------------------------------------------------------------
 * Décisions sur une ligne en incohérence (RG-GTA-32, 33 ; D-036)
 * ------------------------------------------------------------------------- */

/** Ligne CSV (en-tête + valeurs) à partir des valeurs d'une ligne, pour réutiliser TOUS les contrôles du moteur. */
export function versCsv(valeurs: ValeursLigne): Uint8Array {
  const q = (v: string) => `"${(v ?? "").replace(/"/g, '""')}"`;
  const texte = `${TOUTES_COLONNES.join(",")}\n${TOUTES_COLONNES.map((c) => q(valeurs[c])).join(",")}\n`;
  return new TextEncoder().encode(texte);
}

export { AUTEUR_PRECHARGEMENT, masquerValeur };
