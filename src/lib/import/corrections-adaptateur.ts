/**
 * Branchement du service de correction sur Supabase. SERVEUR UNIQUEMENT, À n'appeler QU'APRÈS rhAdminActif()
 * (RH_ADMIN actif en vue RH). La clé de service n'est utilisée qu'ici, après ce contrôle (D-049).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { dateDuJourParis } from "./outils";
import { lireEtatBase, synchroniserComptes } from "./persistance";
import type { AnomalieRapport, DepotCorrections } from "./corrections-service";
import { erreurService } from "@/lib/erreurs-base";

export function depotCorrections(admin: SupabaseClient, motDePasse: string, auteur: { id: number; libelle: string }): DepotCorrections {
  return {
    async anomalie(id) {
      const { data, error } = await admin
        .from("anomalies_import")
        .select("id, import_id, ligne, id_collaborateur, colonne, code, niveau, imports(debute_le)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw erreurService(error, "lecture");
      if (!data) return null;
      const imp = data.imports as unknown as { debute_le: string } | { debute_le: string }[] | null;
      const debut = Array.isArray(imp) ? imp[0]?.debute_le : imp?.debute_le;
      if (!debut) return null;
      return {
        id: data.id, importId: data.import_id, ligne: data.ligne, idCollaborateur: data.id_collaborateur, colonne: data.colonne,
        code: data.code, niveau: data.niveau, dateImport: dateDuJourParis(new Date(debut)),
      } satisfies AnomalieRapport;
    },
    async traces(anomalieId) {
      const { data, error } = await admin.from("corrections_avertissements").select("type, auteur_id, auteur_libelle, cree_le").eq("anomalie_id", anomalieId);
      if (error) throw erreurService(error, "lecture");
      return (data ?? []).map((t) => ({ type: t.type, auteurId: t.auteur_id, auteurLibelle: t.auteur_libelle, creeLe: t.cree_le }));
    },
    async fiches() {
      const e = await lireEtatBase(admin);
      return { fiches: new Map(e.existants), enAttente: e.enAttente };
    },
    async appliquer(p) {
      const { data, error } = await admin.rpc("appliquer_correction_avertissement", {
        p_anomalie: p.anomalieId, p_type: p.type, p_auteur_id: p.auteurId, p_auteur_libelle: p.auteurLibelle, p_id: p.idCollaborateur,
        p_colonnes: p.colonnes, p_attendu: p.attendu, p_changements: p.changements, p_motif: p.motif, p_commentaire: p.commentaire,
        p_journal: p.journal, p_nouveaux: p.nouveaux,
      });
      if (error) throw erreurService(error, "écriture");
      const r = data as { statut: string; par?: string; par_id?: number; le?: string };
      if (r.statut === "ok") return { statut: "ok" };
      if (r.statut === "deja") return { statut: "deja", par: r.par ?? "", parId: r.par_id ?? 0, le: r.le ?? new Date().toISOString() };
      return { statut: r.statut === "modifiee" ? "modifiee" : "introuvable" };
    },
    async refuser(auteurId, motif) {
      try {
        // Un seul événement fermé, détail court sans valeur ni nom ; l'abus est limité côté serveur (ANO-A-06 : voir limiteur)
        await admin.from("journal_acces").insert({ auteur_id: auteurId, evenement: "correction_refusee", detail: motif.slice(0, 30) });
      } catch { /* trace impossible : le refus reste appliqué */ }
    },
    async synchroniser(id) {
      await synchroniserComptes(admin, [id], motDePasse, dateDuJourParis(), auteur);
    },
  };
}
