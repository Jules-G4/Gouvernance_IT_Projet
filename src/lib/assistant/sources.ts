/**
 * Sources de l'assistant : enveloppes des services EXISTANTS (aucune requête propre à l'assistant).
 *  - GTA : mesAbsences (soldes de la personne connectée) ;
 *  - Recrutement : listeOffres, kanbanDe (droits RH / manager rattaché vérifiés par ces services) ;
 *  - Module C : à brancher sur ses services (voir docs/produit/assistant-rh-architecture.md).
 */
import { mesAbsences, type ContexteAbs } from "@/lib/absences/services";
import { kanbanDe } from "@/lib/recrutement/candidats";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { listeOffres } from "@/lib/recrutement/offres";
import type { Sources } from "./types";

export function sourcesDepuisServices(abs: ContexteAbs, rec: CtxRec): Sources {
  const offresVisibles = async () => {
    const r = await listeOffres(rec);
    if (r.statut !== "ok") return null;
    // en cours = publiées ; le manager ne reçoit que les offres qui lui sont rattachées (kanban), jamais celles des autres
    return r.offres.filter((o) => o.statut === "publiee" && (rec.estRh || o.kanban));
  };
  return {
    async soldes() {
      const r = await mesAbsences(abs);
      return r.statut === "ok" ? r.soldes : null;
    },
    async offresEnCours() {
      const o = await offresVisibles();
      return o ? o.map((x) => ({ intitule: x.intitule, candidatures: x.candidatures })) : null;
    },
    async candidatsEnAttenteEntretien() {
      const o = await offresVisibles();
      if (!o) return null;
      const lignes: { nom: string; offre: string }[] = [];
      for (const offre of o) {
        const k = await kanbanDe(rec, offre.id);
        if (k.statut !== "ok") continue;
        for (const c of k.kanban.cartes) if (c.colonne === "Présélectionné") lignes.push({ nom: `${c.prenom} ${c.nom}`, offre: offre.intitule });
      }
      return lignes;
    },
  };
}
