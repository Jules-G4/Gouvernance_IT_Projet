"use server";
/**
 * Export Excel : action serveur appelée par le bouton « Exporter en Excel » des 6 tableaux (RG-GTA-104 à 109).
 * Les actions serveur de Next.js n'acceptent que POST depuis la même origine (contrôle de l'origine contre le CSRF) ;
 * il n'existe aucun lien d'export permanent ni partageable. Le navigateur n'envoie QUE : le nom du tableau, les colonnes
 * affichées, les filtres, le tri et le texte de recherche. Rôle, vue, périmètre et lignes sont calculés ici, avec les
 * droits de la personne connectée (jamais depuis des lignes envoyées par le navigateur). Le fichier n'est pas conservé.
 */
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { preparerListe } from "@/lib/collaborateurs/export";
import { correctionsDuRapport, historiqueCorrections, historiqueRejets, listeImports, rapportImport } from "@/lib/donnees-import";
import { produireExport, MESSAGES_EXPORT, EXPORTS_PAR_TRANCHE, TRANCHE_SECONDES, type DepotExport, type Preparation, type TableauId } from "@/lib/export/moteur";
import { depotCorrections } from "@/lib/import/corrections-adaptateur";
import { rapportCorrigeable } from "@/lib/import/corrections";
import { suiteAvertissement } from "@/lib/import/etat-rapport";
import { preparerAvertissements, preparerHistoriqueImports, preparerRejets } from "@/lib/import/export-import";
import { estActif } from "@/lib/import/moteur";
import { dateDuJourParis } from "@/lib/import/outils";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { preparerExportAbsences } from "@/lib/absences/export";
import { contexteRec } from "@/lib/recrutement/contexte";
import { preparerExportCandidats } from "@/lib/recrutement/export";
import { estTableauStats, preparerExportStats } from "@/lib/recrutement/export-statistiques";
import { contexteEffectifs } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { preparerExportEffectifs } from "@/lib/tableau-de-bord-rh/export-effectifs";
import { preparerExportEntretiens } from "@/lib/entretiens/export";
import { preparerExportObjectifs } from "@/lib/entretiens/export-objectifs";
import { COR } from "@/lib/libelles";
import { preparerExportTableau } from "@/lib/tableau-de-bord/services";
import { lireSession, rhAdminActif } from "@/lib/session";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";

export interface DemandeClient {
  tableau: string;
  colonnes: string[];
  filtres?: Record<string, string>;
  tri?: { cle: string; sens: string } | null;
  recherche?: string;
  format?: string;
  /** Rapport d'import concerné (tableau « Avertissements du rapport »). */
  rapportId?: string;
  /** Tableau de bord manager : périmètre et semaine affichés, SEULS choix du navigateur ; le serveur les valide (deux valeurs, un lundi dans les bornes). */
  perimetre?: string;
  semaine?: string;
  /** D-144 : période des jours d'absence (deux dates), revalidée par le serveur (periodeJours). */
  du?: string;
  au?: string;
  /** Candidats : identifiant interne de l'offre (le serveur revérifie le rattachement). Entretiens : identifiant interne de la campagne. */
  offreId?: string;
  campagneId?: string;
  /** D-140 : filtres des statistiques (codes de service, identifiants d'offre, statuts, dates) ; relus par le serveur (lireFiltreStats). */
  stats?: { services?: string[]; offres?: string[]; statuts?: string[]; du?: string; au?: string };
  /** D-142 : filtres du tableau de bord des effectifs (codes), relus par le serveur (lireFiltreEffectifs). */
  effectifs?: Record<string, string>;
}
export type ReponseActionExport =
  | { statut: "ok"; nomFichier: string; base64: string; nbLignes: number }
  | { statut: "refus"; message: string; motif: string }
  | { statut: "session" }
  | { statut: "erreur" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function actionExporter(d: DemandeClient): Promise<ReponseActionExport> {
  try {
    const session = await lireSession();
    if (session.etat === "anonyme" || session.etat === "inactif") return { statut: "session" };
    if (session.etat !== "actif") return { statut: "erreur" };
    const admin = adminServeur();
    if (!admin) return { statut: "erreur" };
    const moi = session.moi;

    const depot: DepotExport = {
      async tracer(t) {
        const { error } = await admin.from("journal_exports").insert({
          auteur_id: t.auteurId, profil: t.profil, vue: t.vue, tableau: t.tableau, colonnes: t.colonnes, nb_lignes: t.nbLignes,
          filtres: t.filtres, format: t.format ?? "xlsx", resultat: t.resultat, motif: t.motif,
        });
        if (!error) {
          // Conservation de 12 mois (avis RGPD N-03, D-106) : les traces plus anciennes sont purgées au passage. Sans effet sur l'export si la purge échoue.
          try { await admin.rpc("purger_journal_exports"); } catch { /* sans effet */ }
        }
        return !error;
      },
      async consommer(auteurId) {
        const { data, error } = await admin.rpc("consommer_debit_tranche", { p_cle: `export:${auteurId}`, p_max: EXPORTS_PAR_TRANCHE, p_secondes: TRANCHE_SECONDES });
        return !error && data === true; // dans le doute on refuse
      },
    };

    const refusRh = (): Preparation => ({ ok: false, motif: "droits", auteurId: moi.id, profil: moi.role, vue: "inconnue" });
    const preparer = async (t: TableauId): Promise<Preparation> => {
      if (t === "collaborateurs") {
        const c = await contexteServeur();
        if (c.etat !== "actif") return refusRh();
        return preparerListe(c.ctx);
      }
      if (t === "absents-semaine" || t === "jours-absence-mois") {
        // Tableau de bord manager (RG-GTA-125) : mêmes contrôles et mêmes lignes que l'écran (vue active manager relue en base,
        // périmètre recalculé, colonnes fixées par le serveur, aucun type d'absence).
        const a = await contexteAbsences();
        if (a.etat !== "actif") return refusRh();
        return preparerExportTableau(a.ctx, t, { perimetre: d.perimetre, semaine: d.semaine, ...(d.du !== undefined || d.au !== undefined ? { du: d.du, au: d.au } : {}) });
      }
      if (t === "absences") {
        // RG-EXP-01, 03, 04 : mêmes lignes que l'écran « Demandes d'absence » (vue active relue en base, périmètre recalculé)
        const a = await contexteAbsences();
        if (a.etat !== "actif") return refusRh();
        return preparerExportAbsences(a.ctx);
      }
      if (t === "candidats") {
        // RG-EXP-05, 06 : offre désignée par son identifiant interne, droit relu en base à partir de l'offre (rattachement), jamais cru sur parole
        const r = await contexteRec();
        if (r.etat !== "actif") return refusRh();
        return preparerExportCandidats(r.ctx, d.offreId);
      }
      if (t === "tdb-effectifs") {
        // D-142, RG-TBRH-21 : RH_ADMIN en vue RH relu ici ; tableau recalculé avec les filtres relus (codes) ; seuil de 5 conservé
        const r = await contexteEffectifs();
        if (r.etat !== "actif") return refusRh();
        return preparerExportEffectifs(r.ctx, d.effectifs && typeof d.effectifs === "object" && !Array.isArray(d.effectifs) ? d.effectifs : {});
      }
      if (estTableauStats(t)) {
        // D-140, RG-STA-06 : statistiques recalculées ici (RH_ADMIN en vue RH relu en base), filtres revérifiés ; agrégats seulement
        const r = await contexteRec();
        if (r.etat !== "actif") return refusRh();
        const f = d.stats && typeof d.stats === "object" && !Array.isArray(d.stats) ? d.stats : {};
        return preparerExportStats(r.ctx, t, { services: f.services, offres: f.offres, statuts: f.statuts, du: f.du, au: f.au });
      }
      if (t === "entretiens") {
        // RG-EXP-07, 08 : campagne désignée par son identifiant interne ; vue, rôle et ligne hiérarchique relus et recalculés ici
        const r = await contexteRec();
        if (r.etat !== "actif") return refusRh();
        return preparerExportEntretiens(r.ctx, d.campagneId);
      }
      if (t === "objectifs") {
        // RG-ENT-95 : aucune donnée envoyée par le navigateur ; vue, rôle et ligne hiérarchique relus et recalculés ici
        const r = await contexteRec();
        if (r.etat !== "actif") return refusRh();
        return preparerExportObjectifs(r.ctx);
      }
      // Tableaux de l'import : RH_ADMIN actif EN VUE RH (relu en base à chaque demande, ANO-003)
      const rh = await rhAdminActif();
      if (!rh) return refusRh();
      if (t === "import-historique") return preparerHistoriqueImports(rh, await listeImports());
      if (t === "import-historique-rejets") return preparerRejets(rh, await historiqueRejets(), await historiqueCorrections());
      // import-avertissements : états calculés comme sur l'écran du rapport
      if (typeof d.rapportId !== "string" || !UUID.test(d.rapportId)) return refusRh();
      const rapport = await rapportImport(d.rapportId);
      if (!rapport) return refusRh();
      const dateRef = dateDuJourParis();
      const mdp = motDePasseDemo();
      let fiches = new Map<number, import("@/lib/import/types").Collaborateur>();
      if (mdp) fiches = (await depotCorrections(admin, mdp, { id: rh.id, libelle: "" }).fiches()).fiches;
      const traces = (await correctionsDuRapport(rapport.import.id).catch(() => [])).map((x) => ({ anomalieId: x.anomalie_id, type: x.type, auteurId: x.auteur_id, creeLe: x.cree_le }));
      const ctx = {
        fiches, moiId: rh.id, rapportOuvert: rapportCorrigeable(dateDuJourParis(new Date(rapport.import.debute_le)), dateRef),
        autreRhActif: [...fiches.values()].some((f) => f.profil_acces === "RH_ADMIN" && f.id_collaborateur !== rh.id && estActif(f, dateRef)),
      };
      return preparerAvertissements(rh, rapport.anomalies, (a) => {
        const s = suiteAvertissement({ id: a.id, code: a.code, niveau: a.niveau, idCollaborateur: a.id_collaborateur }, traces, ctx);
        return (s ? COR.etats[s.etat] : "") + (a.issu_correction ? ` — ${COR.issuCorrection}` : "");
      });
    };

    const preparerAvecAuteur = async (t: TableauId): Promise<Preparation> => { const p = await preparer(t); return p.ok ? { ...p, auteurNom: `${moi.prenom} ${moi.nom}` } : p; }; // D-212 : l'auteur figure dans la feuille « Informations »
    const r = await produireExport(d.tableau, preparerAvecAuteur, depot, { tableau: d.tableau, colonnes: d.colonnes, filtres: d.filtres, tri: d.tri, recherche: d.recherche, format: d.format }, new Date(), { auteurId: moi.id, profil: moi.role, vue: "inconnue" });
    if (r.statut === "refus") return { statut: "refus", motif: r.motif, message: r.message || MESSAGES_EXPORT.droits };
    return { statut: "ok", nomFichier: r.nomFichier, base64: Buffer.from(r.octets).toString("base64"), nbLignes: r.nbLignes };
  } catch {
    return { statut: "erreur" };
  }
}
