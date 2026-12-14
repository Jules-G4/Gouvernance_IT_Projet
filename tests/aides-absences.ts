/** Aides de test des absences : personnes et soldes tirés du CSV fictif conforme (aucune donnée réelle). */
import { baseDepuisCsv } from "./aides-collaborateurs";
import type { PersonneAbs } from "@/lib/absences/valideur";
import { circuitRh, type ContexteControle, type TypeContrat } from "@/lib/absences/regles";
import type { Collaborateur } from "@/lib/import/types";

export const base: Collaborateur[] = baseDepuisCsv();
export const fiche = (id: number): Collaborateur => {
  const c = base.find((x) => x.id_collaborateur === id);
  if (!c) throw new Error(`fiche ${id} absente du fichier`);
  return c;
};

export const personnes = (modifs: Record<number, Partial<PersonneAbs>> = {}): Map<number, PersonneAbs> =>
  new Map(
    base.map((c): [number, PersonneAbs] => [
      c.id_collaborateur,
      {
        id: c.id_collaborateur, idManager: c.id_manager, profil: c.profil_acces, dateEmbauche: c.date_embauche, dateFin: c.date_fin_contrat,
        codeService: c.code_service, typeContrat: c.type_contrat, ...modifs[c.id_collaborateur],
      },
    ]),
  );

/** Contexte de contrôle d'envoi pour une personne du fichier, à une date donnée. */
export function contexteControle(id: number, aujourdhui: string, partiel: Partial<ContexteControle> = {}): ContexteControle {
  const c = fiche(id);
  return {
    typeContrat: c.type_contrat as TypeContrat, dateEmbauche: c.date_embauche, dateFinContrat: c.date_fin_contrat, aujourdhui,
    existantes: [], soldes: { cp: c.solde_cp, rtt: c.solde_rtt }, ...partiel,
  };
}

// ---------------------------------------------------------------------------
// Dépôt en mémoire des absences : reproduit le comportement des fonctions SQL de la migration
// (chevauchement, déduction du solde, recrédit, statuts définitifs). Les fonctions SQL elles-mêmes sont testées
// dans tests/absences-sql.test.ts avec une vraie base PostgreSQL embarquée.
// ---------------------------------------------------------------------------
import { calculerDuree, seChevauchent } from "@/lib/absences/calendrier";
import { typeDeduitSolde, type ArretMaladie, type TypeAbsence } from "@/lib/absences/regles";
import type { ContexteAbs, DemandeLigne, DepotAbsences, LigneJournal, ResultatRpc } from "@/lib/absences/services";
import type { DelegationAbs } from "@/lib/absences/valideur";

export interface EtatAbs {
  demandes: DemandeLigne[];
  delegations: DelegationAbs[];
  journal: (LigneJournal & { demandeId: string | null })[];
  soldes: Map<number, { cp: number | null; rtt: number | null }>;
  traces: { auteur: number; idDemande: string | null; raison: string }[];
  regularisationsRh: import("@/lib/absences/services").LigneRegularisationRh[];
  lectures: string[];
  /** Pièces jointes des arrêts (RG-GTA-166), par identifiant de demande. */
  arrets: Map<string, { nom: string | null; octets: Uint8Array; mime: string; deposeLe: string | null; verifieLe: string | null; verifiePar: number | null }>;
  /** Horodatage de décision (simule l'horloge du serveur). */
  maintenant: string;
}

let compteurId = 0;
const nouvelId = () => `00000000-0000-4000-8000-${String(++compteurId).padStart(12, "0")}`;

export function fabriquerDepotAbs(modifs: Record<number, Partial<PersonneAbs>> = {}): { depot: DepotAbsences; etat: EtatAbs } {
  const liste = [...personnes(modifs).values()];
  const etat: EtatAbs = {
    demandes: [], delegations: [], journal: [], traces: [], regularisationsRh: [], lectures: [], arrets: new Map(), maintenant: "2026-12-15T10:41:00.000Z",
    soldes: new Map(base.map((c) => [c.id_collaborateur, { cp: c.solde_cp, rtt: c.solde_rtt }])),
  };
  const periode = (d: DemandeLigne) => ({ debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi });
  const conflit = (collab: number, d: { debut: string; fin: string; debutApresMidi: boolean; finAMidi: boolean }, exclu: string | null) =>
    etat.demandes.find((x) => x.idCollaborateur === collab && (x.statut === "en_attente" || x.statut === "validee") && x.id !== exclu && seChevauchent(d, periode(x)));
  const jr = (l: Partial<LigneJournal> & { evenement: string; auteurLibelle: string }, demandeId: string | null) =>
    etat.journal.push({
      id: etat.journal.length + 1, creeLe: etat.maintenant, ancienStatut: null, nouveauStatut: null, duree: null, dureeDecomptee: null, soldeType: null,
      soldeAvant: null, soldeApres: null, motif: null, pourCompteDe: null, delegationId: null, detail: null, ...l, demandeId,
    });

  const depot: DepotAbsences = {
    async personnes() { etat.lectures.push("personnes"); return liste; },
    async identites(ids) {
      etat.lectures.push("identites");
      return base.filter((c) => ids.includes(c.id_collaborateur)).map((c) => ({ id: c.id_collaborateur, nom: c.nom, prenom: c.prenom, poste: c.intitule_poste }));
    },
    async soldes(id) { etat.lectures.push("soldes"); return { ...(etat.soldes.get(id) ?? { cp: null, rtt: null }) }; },
    async soldesDe(ids) { etat.lectures.push("soldesDe"); return new Map(ids.map((i) => [i, { ...(etat.soldes.get(i) ?? { cp: null, rtt: null }) }])); },
    async demandesDe(id) { etat.lectures.push("demandesDe"); return etat.demandes.filter((d) => d.idCollaborateur === id).map((d) => ({ ...d })); },
    async demande(id) { etat.lectures.push("demande"); const d = etat.demandes.find((x) => x.id === id); return d ? { ...d } : null; },
    async demandesEnAttente() { etat.lectures.push("enAttente"); return etat.demandes.filter((d) => d.statut === "en_attente").map((d) => ({ ...d })); },
    async valideesDans(ids, du, au) {
      etat.lectures.push("validees");
      return etat.demandes.filter((d) => d.statut === "validee" && d.debut <= au && d.fin >= du && (ids === null || ids.includes(d.idCollaborateur))).map((d) => ({ ...d }));
    },
    async demandesPourExport({ finApres, ids, statuts }) {
      etat.lectures.push("pourExport");
      return etat.demandes.filter((d) => d.statut !== "brouillon" && statuts.includes(d.statut) && d.fin >= finApres && (ids === null || ids.includes(d.idCollaborateur))).map((d) => ({ ...d }));
    },
    async decisionsDe(id) { return etat.demandes.filter((d) => d.decidePar === id || d.decidePourCompteDe === id).map((d) => ({ ...d })); },
    async delegations() { return etat.delegations.map((d) => ({ ...d })); },
    async journalDe(id) { return etat.journal.filter((j) => j.demandeId === id).map(({ demandeId: _d, ...j }) => j); },
    async arretFichierDe(id) {
      const x = etat.arrets.get(id);
      return x ? { nom: x.nom, deposeLe: x.deposeLe, verifieLe: x.verifieLe } : null;
    },
    async deposerArret({ idDemande, nom, octets, mime }) {
      etat.arrets.set(idDemande, { nom, octets, mime, deposeLe: etat.maintenant, verifieLe: null, verifiePar: null });
      return true;
    },
    async adresseArret(id) {
      return etat.arrets.has(id) ? `https://stockage.test/arrets/${id}?signature=60s` : null;
    },
    async verifierArret(id, idRh) {
      const x = etat.arrets.get(id);
      const d = etat.demandes.find((y) => y.id === id);
      if (!d || d.type !== "Maladie") return false;
      if (x) { x.verifieLe = etat.maintenant; x.verifiePar = idRh; } else etat.arrets.set(id, { nom: null, octets: new Uint8Array(), mime: "", deposeLe: null, verifieLe: etat.maintenant, verifiePar: idRh });
      return true;
    },
    async periodesPaternite() {
      return etat.demandes.filter((d) => (d.type === "PATERNITE" || d.type === "NAISSANCE_ADOPTION") && (d.statut === "en_attente" || d.statut === "validee"))
        .map((d) => ({ id: d.id, idCollaborateur: d.idCollaborateur, type: d.type, debut: d.debut, fin: d.fin }));
    },
    async arretsMaladie() {
      return etat.demandes.filter((d) => d.type === "Maladie" && (d.statut === "en_attente" || d.statut === "validee")).map((d) => ({ id: d.id, idCollaborateur: d.idCollaborateur, debut: d.debut, fin: d.fin }));
    },
    async arretsNonVerifies() {
      return etat.demandes
        .filter((d) => d.type === "Maladie" && (d.statut === "en_attente" || d.statut === "validee") && !etat.arrets.get(d.id)?.verifieLe)
        .map((d) => ({ id: d.id, idCollaborateur: d.idCollaborateur, envoyeeLe: d.envoyeeLe }));
    },
    async arretDe(id) {
      return ((etat.demandes.find((x) => x.id === id) as (DemandeLigne & { arret?: ArretMaladie | null }) | undefined)?.arret) ?? null;
    },
    async enregistrerBrouillon(collab, e, idBrouillon) {
      if (idBrouillon) {
        const d = etat.demandes.find((x) => x.id === idBrouillon && x.idCollaborateur === collab && x.statut === "brouillon");
        if (!d) return { ok: false };
        Object.assign(d, { type: e.type, debut: e.debut, fin: e.fin, debutApresMidi: e.debutApresMidi, finAMidi: e.finAMidi, commentaire: e.commentaire, arret: e.arret ?? null });
        return { ok: true, id: d.id };
      }
      const d: DemandeLigne = {
        id: nouvelId(), idCollaborateur: collab, type: e.type, debut: e.debut, fin: e.fin, debutApresMidi: e.debutApresMidi, finAMidi: e.finAMidi,
        statut: "brouillon", duree: null, dureeDecomptee: null, commentaire: e.commentaire, indisponibilite: false, motifRefus: null, commentaireRefus: null,
        motifAnnulation: null, annulationOrigine: null, decidePar: null, decidePourCompteDe: null, decideLe: null, creeLe: etat.maintenant, envoyeeLe: null, valideursConnus: [],
      };
      (d as DemandeLigne & { arret?: unknown }).arret = e.arret ?? null;
      etat.demandes.push(d);
      return { ok: true, id: d.id };
    },
    async supprimerBrouillon(collab, id) {
      const i = etat.demandes.findIndex((x) => x.id === id && x.idCollaborateur === collab && x.statut === "brouillon");
      if (i < 0) return false;
      etat.demandes.splice(i, 1);
      return true;
    },
    async envoyer(a): Promise<ResultatRpc> {
      const p = { debut: a.entree.debut, fin: a.entree.fin, debutApresMidi: a.entree.debutApresMidi, finAMidi: a.entree.finAMidi };
      const k = conflit(a.idCollaborateur, p, a.idBrouillon);
      if (k) return { ok: false, code: "chevauchement", conflit: { debut: k.debut, fin: k.fin, statut: k.statut } };
      let d = a.idBrouillon ? etat.demandes.find((x) => x.id === a.idBrouillon && x.idCollaborateur === a.idCollaborateur && x.statut === "brouillon") : undefined;
      if (a.idBrouillon && !d) return { ok: false, code: "brouillon_introuvable" };
      if (!d) {
        d = { id: nouvelId(), idCollaborateur: a.idCollaborateur, valideursConnus: [] } as unknown as DemandeLigne;
        etat.demandes.push(d);
      }
      Object.assign(d, {
        type: a.entree.type, debut: a.entree.debut, fin: a.entree.fin, debutApresMidi: a.entree.debutApresMidi, finAMidi: a.entree.finAMidi, commentaire: a.entree.commentaire, arret: a.entree.arret ?? null,
        duree: a.duree, dureeDecomptee: null, statut: a.statut, indisponibilite: a.statut === "validee", motifRefus: null, commentaireRefus: null, motifAnnulation: null,
        annulationOrigine: null, decidePar: null, decidePourCompteDe: null, creeLe: etat.maintenant, envoyeeLe: etat.maintenant,
        decideLe: a.statut === "validee" ? etat.maintenant : null, valideursConnus: a.valideurs,
      });
      jr({ evenement: a.statut === "validee" ? "indisponibilite" : "envoi", auteurLibelle: a.auteurLibelle, nouveauStatut: a.statut, duree: a.duree }, d.id);
      return { ok: true, id: d.id };
    },
    async regulariser(a): Promise<ResultatRpc> {
      if (a.auteur === a.idCollaborateur) return { ok: false, code: "propre_demande" };
      if (a.motif.trim().length < 5) return { ok: false, code: "motif_manquant" };
      if (circuitRh(a.type)) return { ok: false, code: "type_non_regularisable" };
      const p = { debut: a.debut, fin: a.fin, debutApresMidi: a.debutApresMidi, finAMidi: a.finAMidi };
      if (conflit(a.idCollaborateur, p, null)) return { ok: false, code: "chevauchement" };
      const t = typeDeduitSolde(a.type);
      const s = etat.soldes.get(a.idCollaborateur)!;
      let avant: number | null = null;
      if (t) {
        avant = (t === "cp" ? s.cp : s.rtt) ?? null;
        if (avant === null || a.duree > avant) return { ok: false, code: "solde_insuffisant", solde: avant, duree: a.duree };
        const apres = Math.round((avant - a.duree) * 10) / 10;
        if (t === "cp") s.cp = apres; else s.rtt = apres;
      }
      const d = {
        id: nouvelId(), idCollaborateur: a.idCollaborateur, type: a.type, ...p, statut: "validee", duree: a.duree, dureeDecomptee: t ? a.duree : null, commentaire: null,
        indisponibilite: false, motifRefus: null, commentaireRefus: null, motifAnnulation: null, annulationOrigine: null, decidePar: a.auteur, decidePourCompteDe: null,
        decideLe: etat.maintenant, creeLe: etat.maintenant, envoyeeLe: etat.maintenant, valideursConnus: [],
      } as DemandeLigne;
      etat.demandes.push(d);
      jr({ evenement: "regularisation", auteurLibelle: a.auteurLibelle, ancienStatut: null, nouveauStatut: "validee", duree: a.duree, dureeDecomptee: t ? a.duree : null, soldeType: t, soldeAvant: avant, soldeApres: avant !== null ? Math.round((avant - a.duree) * 10) / 10 : null, motif: a.motif.trim() }, d.id);
      return { ok: true, id: d.id, solde_type: t, solde_avant: avant, solde_apres: avant !== null ? Math.round((avant - a.duree) * 10) / 10 : null };
    },
    async accorderTeletravail(a): Promise<ResultatRpc> {
      const d = etat.demandes.find((x) => x.id === a.id);
      if (!d) return { ok: false, code: "introuvable" };
      if (d.type !== "TELETRAVAIL") return { ok: false, code: "action_inadaptee" };
      if (d.idCollaborateur === a.auteur) return { ok: false, code: "propre_demande" };
      if (d.statut !== "en_attente") return { ok: false, code: "pas_en_attente", statut: d.statut, decide_par: d.decidePar, decide_le: d.decideLe };
      if (d.accordManagerLe) return { ok: false, code: "deja_accorde", decide_par: a.auteur, decide_le: d.accordManagerLe };
      d.accordManagerLe = etat.maintenant;
      jr({ evenement: "accord_manager", auteurLibelle: a.auteurLibelle, ancienStatut: "en_attente", nouveauStatut: "en_attente", pourCompteDe: a.pourCompte }, d.id);
      return { ok: true, statut: "en_attente" };
    },
    async decider(a): Promise<ResultatRpc> {
      const d = etat.demandes.find((x) => x.id === a.id);
      if (!d) return { ok: false, code: "introuvable" };
      if (d.idCollaborateur === a.auteur) return { ok: false, code: "propre_demande" };
      if (d.statut !== "en_attente") return { ok: false, code: "pas_en_attente", statut: d.statut, decide_par: d.decidePar, decide_le: d.decideLe };
      if (a.action === "refuser") {
        if (circuitRh(d.type)) return { ok: false, code: "maladie_non_refusable" };
        if (!a.motif) return { ok: false, code: "motif_manquant" };
        if (a.motif === "Autre motif" && !a.commentaire) return { ok: false, code: "commentaire_manquant" };
        Object.assign(d, { statut: "refusee", motifRefus: a.motif, commentaireRefus: a.commentaire, decidePar: a.auteur, decidePourCompteDe: a.pourCompte, decideLe: etat.maintenant });
        jr({ evenement: "refus", auteurLibelle: a.auteurLibelle, ancienStatut: "en_attente", nouveauStatut: "refusee", motif: a.motif, pourCompteDe: a.pourCompte }, d.id);
        return { ok: true, statut: "refusee" };
      }
      if ((a.action === "prendre_en_compte") !== circuitRh(d.type)) return { ok: false, code: "action_inadaptee" };
      if (conflit(d.idCollaborateur, periode(d), d.id)) return { ok: false, code: "chevauchement" };
      const t = typeDeduitSolde(d.type);
      const s = etat.soldes.get(d.idCollaborateur)!;
      let avant: number | null = null;
      if (t) {
        avant = (t === "cp" ? s.cp : s.rtt) ?? null;
        if (avant === null || a.duree > avant) return { ok: false, code: "solde_insuffisant", solde: avant, duree: a.duree };
        const apres = Math.round((avant - a.duree) * 10) / 10;
        if (t === "cp") s.cp = apres; else s.rtt = apres;
      }
      Object.assign(d, { statut: "validee", duree: a.duree, dureeDecomptee: t ? a.duree : null, decidePar: a.auteur, decidePourCompteDe: a.pourCompte, decideLe: etat.maintenant });
      jr({
        evenement: a.action === "prendre_en_compte" ? "prise_en_compte" : "validation", auteurLibelle: a.auteurLibelle, ancienStatut: "en_attente", nouveauStatut: "validee",
        duree: a.duree, dureeDecomptee: t ? a.duree : null, soldeType: t, soldeAvant: avant, soldeApres: avant !== null ? Math.round((avant - a.duree) * 10) / 10 : null, pourCompteDe: a.pourCompte,
      }, d.id);
      return { ok: true, statut: "validee", solde_type: t, solde_avant: avant, solde_apres: avant !== null ? Math.round((avant - a.duree) * 10) / 10 : null };
    },
    async annuler(a): Promise<ResultatRpc> {
      const d = etat.demandes.find((x) => x.id === a.id);
      if (!d) return { ok: false, code: "introuvable" };
      if (a.origine === "auteur" && d.idCollaborateur !== a.auteur) return { ok: false, code: "pas_auteur" };
      if (a.origine === "rh" && d.idCollaborateur === a.auteur) return { ok: false, code: "propre_demande" };
      if (d.statut !== "en_attente" && d.statut !== "validee") return { ok: false, code: "statut_definitif", statut: d.statut };
      if (a.origine === "rh" && d.statut !== "validee") return { ok: false, code: "pas_validee" };
      const t = typeDeduitSolde(d.type);
      let avant: number | null = null;
      let apres: number | null = null;
      if (d.statut === "validee" && t && d.dureeDecomptee !== null) {
        const s = etat.soldes.get(d.idCollaborateur)!;
        avant = (t === "cp" ? s.cp : s.rtt) ?? 0;
        apres = Math.round((avant + d.dureeDecomptee) * 10) / 10;
        if (t === "cp") s.cp = apres; else s.rtt = apres;
      }
      const ancien = d.statut;
      Object.assign(d, { statut: "annulee", annulationOrigine: a.origine, motifAnnulation: a.motif });
      jr({
        evenement: a.origine === "auteur" ? "annulation_auteur" : a.origine === "rh" ? "annulation_rh" : "annulation_systeme", auteurLibelle: a.origine === "systeme" ? "Système" : a.auteurLibelle,
        ancienStatut: ancien, nouveauStatut: "annulee", soldeType: avant !== null ? t : null, soldeAvant: avant, soldeApres: apres, motif: a.motif,
      }, d.id);
      return { ok: true, ancien_statut: ancien, solde_type: avant !== null ? t : null, solde_avant: avant, solde_apres: apres };
    },
    async creerDelegation(a): Promise<ResultatRpc> {
      const ex = etat.delegations.find((d) => d.idDelegant === a.delegant && d.revoqueeLe === null && d.dateFin >= "2026-12-15");
      if (ex) return { ok: false, code: "deja_active", id_delegataire: ex.idDelegataire, fin: ex.dateFin };
      const d: DelegationAbs = { id: nouvelId(), idDelegant: a.delegant, idDelegataire: a.delegataire, dateDebut: a.debut, dateFin: a.fin, revoqueeLe: null };
      etat.delegations.push(d);
      jr({ evenement: "delegation_creee", auteurLibelle: a.auteurLibelle, pourCompteDe: a.delegant, delegationId: d.id }, null);
      return { ok: true, id: d.id };
    },
    async revoquerDelegation(a): Promise<ResultatRpc> {
      const d = etat.delegations.find((x) => x.id === a.id && x.idDelegant === a.auteur);
      if (!d || d.revoqueeLe) return { ok: false, code: "introuvable" };
      d.revoqueeLe = etat.maintenant;
      jr({ evenement: "delegation_revoquee", auteurLibelle: a.auteurLibelle, delegationId: d.id }, null);
      return { ok: true };
    },
    async enregistrerRegularisationRh(a) {
      const id = `rr-${etat.regularisationsRh.length + 1}`;
      etat.regularisationsRh.push({ id, idCollaborateur: a.idCollaborateur, code: a.code, dateEffet: a.dateEffet, valeur: a.valeur, unite: a.unite, motif: a.motif, auteurLibelle: a.auteurLibelle, creeLe: etat.maintenant });
      return { id };
    },
    async regularisationsRh(limite) { return [...etat.regularisationsRh].reverse().slice(0, limite); },
    async tracer(auteur, _l, idDemande, raison) { etat.traces.push({ auteur, idDemande, raison }); },
  };
  return { depot, etat };
}

/** Contexte de service pour une personne du fichier, à une date donnée (jamais de donnée réelle). */
export function contexteAbs(depot: DepotAbsences, id: number, dateRef: string, vue?: ContexteAbs["vue"]): ContexteAbs {
  const c = fiche(id);
  return {
    moi: { id, profil: c.profil_acces, prenom: c.prenom, nom: c.nom },
    vue: vue ?? (c.profil_acces === "RH_ADMIN" ? "rh" : c.profil_acces === "MANAGER" ? "manager" : "collaborateur"),
    dateRef, depot,
  };
}

export const typeDe = (t: string) => t as TypeAbsence;
export { calculerDuree };

/** RG-GTA-165 : une Maladie exige les trois champs de l'arrêt ; les tests qui n'en parlent pas reçoivent des valeurs valides (date d'effet = premier jour). */
export const avecArret = <T extends { type?: unknown; debut?: unknown; arretProlongation?: unknown }>(s: T): T =>
  s.type === "Maladie" && s.arretProlongation === undefined
    ? { ...s, arretProlongation: "non", arretDateEffet: String(s.debut), arretSortieAutorisee: "oui" }
    : s;

/**
 * RG-GTA-184 : le serveur refuse désormais d'envoyer une demande dépassant le solde. Pour tester ce qui arrive APRÈS (validation refusée
 * par solde insuffisant, cartes, comptes), on crée la demande avec un solde confortable puis on rétablit le solde d'origine.
 */
export async function envoyerSoldeRetabli<T>(etat: { soldes: Map<number, { cp: number | null; rtt: number | null }> }, id: number, envoi: () => Promise<T>): Promise<T> {
  const avant = etat.soldes.get(id);
  if (avant) etat.soldes.set(id, { cp: 99, rtt: 99 });
  try { return await envoi(); } finally { if (avant) etat.soldes.set(id, avant); }
}
