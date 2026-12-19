/**
 * D-681 (RG-ONB-COK-01 à 06) : cockpit Onboarding/Offboarding. Règles PURES (aucun accès base ni Next.js) : risque, indicateurs, file « À traiter », charge par
 * responsable, frise multi-personnes. Aucune IA ici (calcul de risque et relances = règles). Aucun score de personne : le risque porte sur le DOSSIER d'arrivée.
 */
import { ajouterJours } from "@/lib/absences/calendrier";

export type Risque = "eleve" | "moyen" | "maitrise";
export const LIBELLE_RISQUE: Record<Risque, string> = { eleve: "Élevé", moyen: "Moyen", maitrise: "Sous contrôle" };

export interface TacheCockpit { libelle: string; responsable: "Service RH" | "Manager"; echeance: string | null; cochee: boolean; sansObjet: boolean }
export interface PiecesCockpit { total: number; deposees: number; validees: number; refusees: number; aVerifier: number }
export interface ArriveeCockpit {
  id: string; prenom: string; nom: string; poste: string; arrivee: string; taches: TacheCockpit[]; pieces: PiecesCockpit | null; collaborateurCree: boolean; avancementPourcent: number;
}
export interface DepartCockpit { id: number; nom: string; dateDepart: string; statut: "en_cours" | "termine" | "annule"; faites: number; total: number; transmissionFaite: boolean }

const jours = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
export const joursAvant = (cible: string, dateRef: string) => jours(dateRef, cible);
const enRetard = (t: TacheCockpit, dateRef: string) => !t.cochee && !t.sansObjet && t.echeance !== null && t.echeance < dateRef;

/** RG-ONB-COK-01 : Élevé = tâche en retard à moins de 7 jours de l'arrivée, ou pièce obligatoire non déposée à J-3 ; Moyen = une tâche en retard ou pièces refusées ; sinon Sous contrôle. */
export function risqueArrivee(a: ArriveeCockpit, dateRef: string): Risque {
  const j = joursAvant(a.arrivee, dateRef);
  const retards = a.taches.filter((t) => enRetard(t, dateRef)).length;
  const piecesManquantes = a.pieces ? a.pieces.total - a.pieces.deposees : 0;
  if (a.avancementPourcent === 100 && retards === 0) return "maitrise";
  if ((retards > 0 && j <= 7) || (a.pieces && j <= 3 && piecesManquantes > 0)) return "eleve";
  if (retards > 0 || (a.pieces && a.pieces.refusees > 0)) return "moyen";
  return "maitrise";
}

export interface Indicateurs { arriveesSous30: number; arriveesSous5: number; tachesEnRetard: number; tachesPlanifiees: number; checklistsALHeure: number | null; departsAVenir: number; departsSous7: number }
/** RG-ONB-COK-02 : quatre indicateurs. « À l'heure » = part des checklists sans tâche en retard (objectif 90 %). */
export function indicateurs(arrivees: ArriveeCockpit[], departs: DepartCockpit[], dateRef: string): Indicateurs {
  const avenir = arrivees.filter((a) => a.arrivee >= dateRef);
  const taches = arrivees.filter((a) => !a.collaborateurCree || a.avancementPourcent < 100).flatMap((a) => a.taches.filter((t) => !t.sansObjet));
  const actives = arrivees.filter((a) => !(a.collaborateurCree && a.avancementPourcent === 100));
  const aLHeure = actives.filter((a) => !a.taches.some((t) => enRetard(t, dateRef))).length;
  const dep = departs.filter((d) => d.statut === "en_cours" && d.dateDepart >= dateRef);
  return {
    arriveesSous30: avenir.filter((a) => joursAvant(a.arrivee, dateRef) <= 30).length,
    arriveesSous5: avenir.filter((a) => joursAvant(a.arrivee, dateRef) <= 5).length,
    tachesEnRetard: taches.filter((t) => enRetard(t, dateRef)).length, tachesPlanifiees: taches.length,
    checklistsALHeure: actives.length ? Math.round((aLHeure / actives.length) * 100) : null,
    departsAVenir: dep.length, departsSous7: dep.filter((d) => joursAvant(d.dateDepart, dateRef) <= 7).length,
  };
}

export interface LigneATraiter { cle: string; badge: string; gravite: "erreur" | "attention" | "information"; personne: string; texte: string; detail: string; href: string; action: string; responsable: string; tri: number }
/** RG-ONB-COK-03 : file triée par risque (retard bloquant, pièce à vérifier, arrivée sans pièces, départ sans passation). Une ligne = une action, jamais de décision automatique. */
export function aTraiter(arrivees: ArriveeCockpit[], departs: DepartCockpit[], dateRef: string): LigneATraiter[] {
  const l: LigneATraiter[] = [];
  const nom = (a: ArriveeCockpit) => `${a.prenom} ${a.nom}`;
  const fr = (d: string) => d.split("-").reverse().join("/");
  for (const a of arrivees) {
    const j = joursAvant(a.arrivee, dateRef);
    if (a.collaborateurCree && a.avancementPourcent === 100) continue;
    const retard = a.taches.filter((t) => enRetard(t, dateRef))[0];
    if (retard && j >= 0) l.push({ cle: `r-${a.id}`, badge: j <= 7 ? `J-${j} · bloquant` : `J-${j}`, gravite: j <= 7 ? "erreur" : "attention", personne: nom(a), texte: `${retard.libelle} en retard`, detail: `Arrivée le ${fr(a.arrivee)} · tâche due le ${fr(retard.echeance!)} · responsable : ${retard.responsable}`, href: `/onboarding/${a.id}`, action: "Ouvrir", responsable: retard.responsable, tri: j <= 7 ? 1 : 3 });
    else if (retard) l.push({ cle: `r-${a.id}`, badge: "En retard", gravite: "attention", personne: nom(a), texte: `${retard.libelle} en retard`, detail: `Tâche due le ${fr(retard.echeance!)} · responsable : ${retard.responsable}`, href: `/onboarding/${a.id}`, action: "Ouvrir", responsable: retard.responsable, tri: 3 });
    if (a.pieces && a.pieces.aVerifier > 0) l.push({ cle: `v-${a.id}`, badge: j >= 0 ? `J-${j} · à valider` : "À valider", gravite: "attention", personne: nom(a), texte: `${a.pieces.aVerifier} pièce${a.pieces.aVerifier > 1 ? "s" : ""} déposée${a.pieces.aVerifier > 1 ? "s" : ""}, à vérifier`, detail: `Pièces ${a.pieces.validees} validée${a.pieces.validees > 1 ? "s" : ""} sur ${a.pieces.total} · responsable : RH`, href: `/onboarding/${a.id}#dossier-arrivee`, action: "Vérifier", responsable: "Service RH", tri: 2 });
    else if (a.pieces && j >= 0 && j <= 7 && a.pieces.deposees < a.pieces.total && a.collaborateurCree) l.push({ cle: `p-${a.id}`, badge: `J-${j}`, gravite: j <= 3 ? "erreur" : "attention", personne: nom(a), texte: `${a.pieces.total - a.pieces.deposees} pièce${a.pieces.total - a.pieces.deposees > 1 ? "s" : ""} manquante${a.pieces.total - a.pieces.deposees > 1 ? "s" : ""}`, detail: `Relance automatique à J-7, J-3 et J-1 · arrivée le ${fr(a.arrivee)}`, href: `/onboarding/${a.id}#dossier-arrivee`, action: "Ouvrir", responsable: "Service RH", tri: j <= 3 ? 1 : 3 });
  }
  for (const d of departs) {
    if (d.statut !== "en_cours" || d.dateDepart < dateRef) continue;
    const j = joursAvant(d.dateDepart, dateRef);
    if (!d.transmissionFaite && j <= 30) l.push({ cle: `d-${d.id}`, badge: `Départ J-${j}`, gravite: j <= 7 ? "erreur" : "attention", personne: d.nom, texte: "passation non faite", detail: `Départ le ${fr(d.dateDepart)} · ${d.faites} tâche${d.faites > 1 ? "s" : ""} sur ${d.total}`, href: `/onboarding/departs/${d.id}`, action: "Ouvrir", responsable: "Manager", tri: j <= 7 ? 1 : 4 });
  }
  return l.sort((x, y) => x.tri - y.tri || x.cle.localeCompare(y.cle));
}

export interface ChargeResponsable { responsable: string; enRetard: number; total: number }
/** RG-ONB-COK-04 : tâches planifiées et en retard par responsable (se recalcule à chaque coche, rien n'est stocké). */
export function chargeParResponsable(arrivees: ArriveeCockpit[], dateRef: string): ChargeResponsable[] {
  const m = new Map<string, ChargeResponsable>();
  for (const a of arrivees) {
    if (a.collaborateurCree && a.avancementPourcent === 100) continue;
    for (const t of a.taches) {
      if (t.sansObjet) continue;
      const c = m.get(t.responsable) ?? { responsable: t.responsable, enRetard: 0, total: 0 };
      c.total++; if (enRetard(t, dateRef)) c.enRetard++;
      m.set(t.responsable, c);
    }
  }
  return [...m.values()].sort((x, y) => y.enRetard - x.enRetard || x.responsable.localeCompare(y.responsable, "fr"));
}

export type TypeMarqueur = "arrivee" | "depart" | "etape";
export interface Marqueur { type: TypeMarqueur; libelle: string; date: string; semaine: number }
export interface LigneFrise { cle: string; nom: string; href: string; marqueurs: Marqueur[] }
export interface Frise { semaines: { debut: string; fin: string }[]; lignes: LigneFrise[] }
/** RG-ONB-COK-05 : frise de 7 semaines (à partir du lundi de la semaine en cours) avec PLUSIEURS personnes ; arrivées, départs, étapes J+30/60/90. */
export function friseMultiPersonnes(arrivees: ArriveeCockpit[], departs: DepartCockpit[], dateRef: string, nb = 7): Frise {
  const d = new Date(`${dateRef}T00:00:00Z`);
  const lundi = ajouterJours(dateRef, -((d.getUTCDay() + 6) % 7));
  const semaines = Array.from({ length: nb }, (_, i) => ({ debut: ajouterJours(lundi, i * 7), fin: ajouterJours(lundi, i * 7 + 6) }));
  const sem = (date: string) => semaines.findIndex((s) => date >= s.debut && date <= s.fin);
  const jj = (date: string) => date.slice(8, 10) + "/" + date.slice(5, 7);
  const lignes: LigneFrise[] = [];
  for (const a of arrivees) {
    const marqueurs: Marqueur[] = [];
    const push = (type: TypeMarqueur, libelle: string, date: string) => { const s = sem(date); if (s >= 0) marqueurs.push({ type, libelle, date, semaine: s }); };
    push("arrivee", jj(a.arrivee), a.arrivee);
    for (const n of [30, 60, 90]) push("etape", `J+${n}`, ajouterJours(a.arrivee, n));
    if (marqueurs.length) lignes.push({ cle: `a-${a.id}`, nom: `${a.prenom} ${a.nom}`, href: `/onboarding/${a.id}`, marqueurs });
  }
  for (const x of departs) {
    if (x.statut !== "en_cours") continue;
    const s = sem(x.dateDepart);
    if (s >= 0) lignes.push({ cle: `d-${x.id}`, nom: x.nom, href: `/onboarding/departs/${x.id}`, marqueurs: [{ type: "depart", libelle: jj(x.dateDepart), date: x.dateDepart, semaine: s }] });
  }
  const premier = (l: LigneFrise) => Math.min(...l.marqueurs.map((m) => Date.parse(m.date)));
  lignes.sort((p, q) => premier(p) - premier(q));
  return { semaines, lignes };
}

/** Bandeau d'alerte synthétique sous la frise (RG-ONB-COK-06) : 3 messages au plus. */
export function bandeauAlertes(lignes: LigneATraiter[]): string[] {
  return lignes.filter((x) => x.gravite === "erreur").slice(0, 3).map((x) => `${x.personne} : ${x.texte}.`);
}
