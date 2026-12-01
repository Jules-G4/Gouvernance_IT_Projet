/**
 * Purge des arrêts maladie 2 ans après le départ du collaborateur (RG-GTA-169, D-169). SERVEUR UNIQUEMENT, tâche planifiée quotidienne.
 * Ordre : le FICHIER d'abord, la base ensuite ; si le fichier ne part pas, rien n'est effacé et le passage suivant recommence (même principe que la purge du site carrière).
 * Effacés : le fichier et les trois champs de l'arrêt. Conservés : la demande d'absence (type, dates, durée, statut) et la date et l'auteur de la vérification.
 * Le jour de référence vient du serveur. Le bilan ne contient que des nombres : ni nom, ni identifiant, ni chemin.
 * Tests : tests/absences-purge-arrets.test.ts.
 */
import { adminServeur } from "@/lib/supabase/admin";
import { arretAPurger } from "./regles";
import type { DateIso } from "./calendrier";

export interface CandidatPurgeArret { id: string; chemin: string; dateFinContrat: DateIso | null }

/** Dépendances injectables : la logique se teste sans base ni stockage. */
export interface DepotPurgeArrets {
  candidats(): Promise<CandidatPurgeArret[]>;
  supprimerFichier(chemin: string): Promise<boolean>;
  effacerArret(idDemande: string): Promise<boolean>;
}

export interface BilanPurgeArrets { purges: number; echecs: number; conserves: number }

export async function purgerArretsAvec(depot: DepotPurgeArrets, aujourdhui: DateIso): Promise<BilanPurgeArrets> {
  const bilan: BilanPurgeArrets = { purges: 0, echecs: 0, conserves: 0 };
  for (const c of await depot.candidats()) {
    if (!arretAPurger(c.dateFinContrat, aujourdhui)) { bilan.conserves++; continue; }
    if (!(await depot.supprimerFichier(c.chemin))) { bilan.echecs++; continue; } // le fichier reste, la base aussi : nouvel essai demain
    if (await depot.effacerArret(c.id)) bilan.purges++; else bilan.echecs++;
  }
  return bilan;
}

const BUCKET_ARRETS = "arrets-maladie";
const PLAFOND = 5000;

/** Tâche planifiée : lit les demandes qui portent un fichier, la date de départ de chaque personne, puis purge celles qui sont échues. */
export async function purgerArrets(aujourdhui: DateIso): Promise<BilanPurgeArrets> {
  const a = adminServeur();
  if (!a) throw new Error("purge_arrets"); // service non configuré : la route répond 500, rien n'est supprimé
  return purgerArretsAvec({
    async candidats() {
      const d = await a.from("demandes_absence").select("id, id_collaborateur, arret_fichier").not("arret_fichier", "is", null).limit(PLAFOND);
      if (d.error) throw new Error("purge_arrets");
      const lignes = d.data ?? [];
      const ids = [...new Set(lignes.map((x) => x.id_collaborateur as number))];
      const fin = new Map<number, DateIso | null>();
      if (ids.length) {
        const p = await a.from("collaborateurs").select("id_collaborateur, date_fin_contrat").in("id_collaborateur", ids);
        if (p.error) throw new Error("purge_arrets");
        for (const x of p.data ?? []) fin.set(x.id_collaborateur as number, (x.date_fin_contrat as string | null) ?? null);
      }
      return lignes.map((x) => ({ id: x.id as string, chemin: x.arret_fichier as string, dateFinContrat: fin.get(x.id_collaborateur as number) ?? null }));
    },
    async supprimerFichier(chemin) {
      try { return !(await a.storage.from(BUCKET_ARRETS).remove([chemin])).error; } catch { return false; }
    },
    async effacerArret(id) {
      const r = await a.from("demandes_absence")
        .update({ arret_fichier: null, arret_fichier_nom: null, arret_depose_le: null, arret_prolongation: null, arret_date_effet: null, arret_sortie_autorisee: null })
        .eq("id", id).select("id");
      return !r.error && (r.data?.length ?? 0) > 0;
    },
  }, aujourdhui);
}
