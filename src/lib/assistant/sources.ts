/**
 * Sources de l'assistant : enveloppes des services EXISTANTS (aucune requête propre à l'assistant).
 *  - GTA : mesAbsences (soldes de la personne connectée) ;
 *  - Recrutement : listeOffres, kanbanDe (droits RH / manager rattaché vérifiés par ces services) ;
 *  - Module C : services de src/lib/entretiens/ (listeEntretiens, syntheseObjectifs, grille9box, listeCampagnes + suiviCampagne), jamais de requête propre.
 *    Chaque service relit le rôle et la vue de `rec` et refuse (null ici) hors périmètre ; ni potentiel, ni case 9-box, ni texte libre ne sont renvoyés.
 */
import { demandesAValider, mesAbsences, type ContexteAbs } from "@/lib/absences/services";
import { libelleType } from "@/lib/absences/ecrans";
import { dateFr as dateAbs, nombreJours } from "@/lib/absences/messages";
import { kanbanDe } from "@/lib/recrutement/candidats";
import { ficheCandidat } from "@/lib/recrutement/fiche";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { listeCampagnes, suiviCampagne } from "@/lib/entretiens/campagnes";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { syntheseObjectifs } from "@/lib/entretiens/objectifs";
import { dateFr } from "@/lib/entretiens/regles";
import { grille9box } from "@/lib/entretiens/talents";
import { listeOffres, postesDeReference } from "@/lib/recrutement/offres";
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { lireCarte } from "@/lib/tableau-de-bord-rh/services";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { TACHES } from "@/lib/recrutement/regles";
import { tachesRecrutement } from "@/lib/recrutement/a-faire";
import { nbDemandesEnAttente } from "@/lib/recrutement/demandes";
import { calculerValideur, delegationEnCours, estActifLe, JAMAIS_DELEGATAIRE, type PersonneAbs } from "@/lib/absences/valideur";
import { MAX_CONTACTS_RH, type PersonneIdentite, type SourcesIdentite } from "./identite";
import type { FicheResume, LigneListe, OffreSuivi, Sources } from "./types";

/** L3 : au plus 30 offres lues pour une question (publiées d'abord) ; le périmètre vient des services, jamais du texte tapé. */
const MAX_OFFRES_LUES = 30;

/** Lecture des adresses professionnelles (J-ID) : branchée côté serveur seulement, jamais pour une personne que la fonction ne désigne pas elle-même. */
export interface LecteursIdentite { emails(ids: number[]): Promise<Map<number, string>> }

/**
 * Identité de la personne connectée (J-ID, chantier D-099) : tout part de `abs.moi`, relu côté serveur ; aucun nom ni identifiant ne vient du texte tapé.
 * Manager direct actif, contacts RH actifs du service RH (trois au plus, adresse professionnelle), valideur et évaluateur : les mêmes calculs que GTA et Entretiens.
 */
function identiteDepuisServices(abs: ContexteAbs, rec: CtxRec, lecteurs?: LecteursIdentite): SourcesIdentite {
  const personnes = async (): Promise<Map<number, PersonneAbs>> => new Map((await abs.depot.personnes()).map((p) => [p.id, p]));
  const nommer = async (id: number, avecEmail: boolean): Promise<PersonneIdentite | null> => {
    const [i] = await abs.depot.identites([id]);
    if (!i) return null;
    const email = avecEmail ? (await lecteurs?.emails([id]))?.get(id) : undefined;
    return { prenom: i.prenom, nom: i.nom, poste: i.poste, ...(email ? { email } : {}) };
  };
  return {
    async manager() {
      const ps = await personnes();
      const idM = ps.get(abs.moi.id)?.idManager;
      const m = idM ? ps.get(idM) : undefined;
      return m && estActifLe(m, abs.dateRef) ? nommer(m.id, true) : null; // manager inactif ou absent : jamais un ancien nom
    },
    async contactsRh() {
      const ids = [...(await personnes()).values()]
        .filter((p) => p.profil === "RH_ADMIN" && p.codeService === "RH" && p.typeContrat !== "Freelance" && p.id !== abs.moi.id && !JAMAIS_DELEGATAIRE.includes(p.id) && estActifLe(p, abs.dateRef))
        .map((p) => p.id).sort((a, b) => a - b).slice(0, MAX_CONTACTS_RH);
      const l = (await Promise.all(ids.map((id) => nommer(id, true)))).filter((x): x is PersonneIdentite => !!x);
      return l.length ? l.map(({ prenom, nom, email }) => ({ prenom, nom, email })) : null;
    },
    async valideur() {
      const ps = await personnes();
      const moi = ps.get(abs.moi.id);
      if (!moi) return null;
      const v = calculerValideur(moi, "CP", ps, abs.dateRef);
      if (v.via === "aucun") return null;
      if (v.via === "repli") return { serviceRh: true };
      const deleg = (await abs.depot.delegations()).find((d) => d.idDelegant === v.ids[0] && delegationEnCours(d, abs.dateRef));
      const p = await nommer(deleg ? deleg.idDelegataire : v.ids[0], false);
      return p ? { personne: { prenom: p.prenom, nom: p.nom } } : null;
    },
    async evaluateur() {
      // l'entretien de la personne (statut non terminé) donne son évaluateur ; sans entretien, réponse neutre
      const r = await listeEntretiens(rec, "mes");
      if (r.statut !== "ok") return null;
      const e = r.lignes.find((l) => l.statut !== "signe" && l.statut !== "annule");
      return e ? { prenom: e.evaluateur, nom: "" } : null;
    },
    async fiche() {
      const moi = (await personnes()).get(abs.moi.id);
      const [i] = moi ? await abs.depot.identites([moi.id]) : [];
      return moi && i ? { poste: i.poste, service: moi.codeService } : null;
    },
    async equipeDirecte() {
      return [...(await personnes()).values()].filter((p) => p.idManager === abs.moi.id && estActifLe(p, abs.dateRef)).length;
    },
  };
}

export function sourcesDepuisServices(abs: ContexteAbs, rec: CtxRec, lecteurs?: LecteursIdentite): Sources {
  const offresVisibles = async () => {
    const r = await listeOffres(rec);
    if (r.statut !== "ok") return null;
    // en cours = publiées ; le manager ne reçoit que les offres qui lui sont rattachées (kanban), jamais celles des autres
    return r.offres.filter((o) => o.statut === "publiee" && (rec.estRh || o.kanban));
  };
  return {
    identite: identiteDepuisServices(abs, rec, lecteurs),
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
    /**
     * D-270 : RH en vue RH = les tâches de l'accueil du recrutement (tachesRecrutement + demandes en attente) ; manager en vue Manager = candidatures « Nouveau »
     * et « Présélectionné » des offres qui lui sont rattachées (kanbanDe refuse les autres). Nombres et intitulés d'offre seuls, jamais de nom de candidat.
     * Le RH en vue Manager et toute vue Collaborateur sont arrêtés avant (intention RH_MANAGER) ; ce garde-fou refuse aussi ici (défense en profondeur).
     */
    async resteAFaireRecrutement() {
      if (!rec.estRh && !(rec.moi.profil === "MANAGER" && rec.vue === "manager")) return null;
      const r = await listeOffres(rec);
      if (r.statut !== "ok") return null;
      const pluriel = (n: number, un: string, plus: string) => `${n} ${n > 1 ? plus : un}`;
      if (rec.estRh) {
        const nb = await nbDemandesEnAttente(rec).catch(() => 0);
        return tachesRecrutement(r.offres, rec.dateRef, nb).map((x) => ({ texte: x.texte, href: x.href }));
      }
      const lignes: { texte: string; href: string }[] = [];
      for (const o of r.offres.filter((x) => x.statut === "publiee" && x.kanban)) {
        const k = await kanbanDe(rec, o.id);
        if (k.statut !== "ok") continue;
        const n = (col: string) => k.kanban.cartes.filter((c) => c.colonne === col).length;
        if (n("Nouveau")) lignes.push({ texte: `${o.intitule} : ${pluriel(n("Nouveau"), "candidature à trier", "candidatures à trier")}`, href: `/recrutement/offres/${o.id}` });
        if (n("Présélectionné")) lignes.push({ texte: `${o.intitule} : ${pluriel(n("Présélectionné"), "candidat présélectionné, entretien à planifier", "candidats présélectionnés, entretiens à planifier")}`, href: `/recrutement/offres/${o.id}` });
      }
      return lignes;
    },
    /**
     * D-342 (J4) : demandes que la personne peut traiter (demandesAValider : valideur, délégataire, RH désigné ; jamais les siennes, jamais une Maladie
     * pour un manager). Confirmable depuis Jules seulement le cas simple : pas de Maladie, solde suffisant, pas de télétravail, pas d'alerte de réserve.
     */
    async absencesAValider() {
      const r = await demandesAValider(abs);
      if (r.statut !== "ok") return null;
      return r.cartes.map((c) => ({
        id: c.id,
        texte: `${c.demandeur.prenom} ${c.demandeur.nom} : ${libelleType(c.type)} du ${dateAbs(c.debut)} au ${dateAbs(c.fin)} (${nombreJours(c.duree)} j)`,
        confirmable: !c.maladie && !c.solde?.insuffisant && c.etapeTeletravail === null && !c.alerteReserve,
      }));
    },
    /**
     * L3 (D-467) : même périmètre que l'écran. Seuls le RH en vue RH et le manager en vue Manager lisent (défense en profondeur, l'intention est déjà filtrée) ;
     * kanbanDe refuse une offre non rattachée au manager. La fiche est lue en aperçu (le repère « non consultée » n'est pas vidé) et réduite à des comptes.
     */
    recrutement: {
      async postes() { return rec.estRh ? postesDeReference(rec) : null; },
      async offres() {
        if (!rec.estRh && !(rec.moi.profil === "MANAGER" && rec.vue === "manager")) return null;
        const r = await listeOffres(rec);
        if (r.statut !== "ok") return null;
        const lues = r.offres.filter((o) => o.kanban && o.statut !== "annulee").sort((a, b) => Number(b.statut === "publiee") - Number(a.statut === "publiee")).slice(0, MAX_OFFRES_LUES);
        const sortie: OffreSuivi[] = [];
        for (const o of lues) {
          const k = await kanbanDe(rec, o.id);
          if (k.statut !== "ok") continue;
          sortie.push({
            id: o.id, numero: o.numero ?? null, intitule: o.intitule, statut: o.statut, clotureDepassee: k.kanban.offre.clotureDepassee, ouverte: k.kanban.ouverte,
            cartes: k.kanban.cartes.map((c) => ({ id: c.id, numero: c.numero ?? null, prenom: c.prenom, nom: c.nom, colonne: c.colonne, joursEtape: c.joursEtape ?? null, correspondance: c.correspondance ?? null, nonConsultee: !!c.nonConsultee, motifAPreciser: !!c.motifAPreciser })),
          });
        }
        return sortie;
      },
      async fiche(carteId: string): Promise<FicheResume | null> {
        const f = await ficheCandidat(rec, carteId, true);
        if (f.statut !== "ok") return null;
        const x = f.fiche;
        const maintenant = Date.now();
        return {
          cv: !!x.cv,
          entretiensAVenir: x.entretiens.filter((e) => e.statut === "planifie" && Date.parse(e.debut) > maintenant).length,
          entretiensRealises: x.entretiens.filter((e) => e.statut === "realise" || (e.statut === "planifie" && Date.parse(e.debut) <= maintenant)).length,
          grillesTerminees: x.avis?.grillesTerminees ?? 0, grillesEnCours: x.avis?.grillesEnCours ?? 0, criteresNonRemplis: x.criteres?.length ?? 0,
        };
      },
    },
    /**
     * Plan Jules expert L4/L7 : onboardings en cours avec au moins une tâche en retard ou à faire (listeOnboardings : RH en vue RH seulement, sinon refus).
     * La tâche proposée à la case à cocher est la prochaine tâche non cochée dont l'échéance est atteinte ; la case reste une écriture de l'écran (cocherTache), relue côté serveur.
     */
    async onboardingsARelever() {
      const r = await listeOnboardings(rec);
      if (r.statut !== "ok") return null;
      return r.lignes.filter((l) => l.statut !== "collaborateur_cree" && (l.enRetard > 0 || l.prochaine)).slice(0, 25).map((l) => {
        const def = l.prochaine ? TACHES.find((t) => t.libelle === l.prochaine!.libelle) : undefined;
        const atteinte = !!l.prochaine && l.prochaine.echeance <= rec.dateRef;
        const suite = l.prochaine ? `${l.prochaine.libelle}${l.enRetard > 0 ? " (en retard)" : ` (pour le ${dateFr(l.prochaine.echeance)})`}` : "rien à faire";
        return { id: l.id, texte: `${l.prenom} ${l.nom} : ${suite}`, href: `/onboarding/${l.id}`, tache: def && atteinte ? { numero: def.numero, libelle: def.libelle } : null };
      });
    },
    /** L4 : arrivées du mois en cours, même périmètre que la liste d'onboarding (RH en vue RH seulement, sinon refus du service). */
    async arriveesDuMois() {
      const r = await listeOnboardings(rec);
      if (r.statut !== "ok") return null;
      const mois = rec.dateRef.slice(0, 7);
      return r.lignes.filter((l) => l.arrivee.slice(0, 7) === mois).sort((a, b) => a.arrivee.localeCompare(b.arrivee))
        .map((l) => ({ id: l.id, texte: `${l.prenom} ${l.nom} : arrive le ${dateFr(l.arrivee)} (${l.poste})`, href: `/onboarding/${l.id}` }));
    },
    /** L4 : lit la carte Recrutement du tableau de bord RH (droits, seuil et débit contrôlés par ce service) ; rien n'est recalculé ici. */
    async delaiEmbauche() {
      const c = await contexteTbrh();
      if (c.etat !== "actif") return null;
      const r = await lireCarte(c.ctx, "recrutement");
      if (r.statut !== "ok" || !("delai" in r)) return null;
      return r.delai.statut === "ok" ? { jours: r.delai.jours, offres: r.delai.offres } : { jours: null, offres: 0 };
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
