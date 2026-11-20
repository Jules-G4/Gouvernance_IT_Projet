/**
 * Sources de l'assistant : enveloppes des services EXISTANTS (aucune requête propre à l'assistant).
 *  - GTA : mesAbsences (soldes de la personne connectée) ;
 *  - Recrutement : listeOffres, kanbanDe (droits RH / manager rattaché vérifiés par ces services) ;
 *  - Module C : services de src/lib/entretiens/ (listeEntretiens, syntheseObjectifs, grille9box, listeCampagnes + suiviCampagne), jamais de requête propre.
 *    Chaque service relit le rôle et la vue de `rec` et refuse (null ici) hors périmètre ; ni potentiel, ni case 9-box, ni texte libre ne sont renvoyés.
 */
import { mesAbsences, type ContexteAbs } from "@/lib/absences/services";
import { kanbanDe } from "@/lib/recrutement/candidats";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { listeCampagnes, suiviCampagne } from "@/lib/entretiens/campagnes";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { syntheseObjectifs } from "@/lib/entretiens/objectifs";
import { dateFr } from "@/lib/entretiens/regles";
import { grille9box } from "@/lib/entretiens/talents";
import { listeOffres } from "@/lib/recrutement/offres";
import type { LigneListe, Sources } from "./types";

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
    moduleC: {
      /** Entretiens non signés dont la personne est l'évaluateur (onglet « À réaliser »). */
      async entretiensARealiser() {
        const r = await listeEntretiens(rec, "a_realiser");
        if (r.statut !== "ok") return null;
        return r.lignes.filter((l) => l.statut !== "signe")
          .map((l): LigneListe => ({ libelle: `${l.evalue} (${l.statutLibelle.toLowerCase()}${l.enRetard ? ", en retard" : ""})`, personneId: l.evalueId }));
      },
      /** Vue Collaborateur : ses propres objectifs ; vue Manager : sa ligne ; vue RH : toute l'entreprise (lecture seule). */
      async objectifsEnRetard() {
        const perimetre = rec.vue === "collaborateur" ? "moi" : rec.estRh ? "tous" : "ligne";
        const s = await syntheseObjectifs(rec, perimetre);
        if (!s) return null;
        return s.enRetard.map((o): LigneListe => ({ libelle: `${o.personne} : ${o.intitule.slice(0, 80)} (échéance ${dateFr(o.echeance)})`, personneId: o.personneId }));
      },
      /** Case « performance forte, potentiel fort » : réservée par le service au RH et au manager (sa ligne, sans lui-même). Aucune valeur de potentiel. */
      async talentsFortPotentiel() {
        const g = await grille9box(rec, null);
        if (g.statut !== "ok") return null;
        return g.grille.talents.map((p): LigneListe => ({ libelle: `${p.prenom} ${p.nom} (${p.service})`, personneId: p.id }));
      },
      /** Campagnes lancées non terminées : managers qui ont encore des entretiens à signer (RH en vue RH seulement, contrôlé par les services). */
      async campagnesIncompletes() {
        const l = await listeCampagnes(rec);
        if (l.statut !== "ok") return null;
        const lignes: LigneListe[] = [];
        for (const c of l.campagnes.filter((x) => x.etat !== "annulee" && x.lancee && x.pourcent < 100)) {
          const s = await suiviCampagne(rec, c.id);
          if (s.statut !== "ok") return null;
          for (const m of s.suivi.managersIncomplets) lignes.push({ libelle: `${m.nom} : ${m.restants} sur ${m.total} à signer (${c.nom})`, personneId: m.id });
        }
        return lignes;
      },
    },
  };
}
