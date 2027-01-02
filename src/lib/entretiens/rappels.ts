/**
 * Rappels d'entretien dans la cloche et « À faire maintenant » (RG-ENT-74, D-478) : calculs PURS.
 * D-699 (RG-ENT-71) : créneaux proposés sans réponse (personne évaluée) et créneaux refusés (évaluateur) : une ligne par entretien.
 * (1) un entretien PLANIFIÉ (créneau accepté) dans les 7 prochains jours, pour la personne évaluée comme pour l'évaluateur ;
 * (2) la clôture d'une campagne dans les 7 prochains jours, pour l'évaluateur qui a encore des entretiens à finaliser.
 * (3) RG-ENT-92 : à J-3, la personne évaluée qui n'a pas préparé son entretien annuel lit « prépare-le avant » (cette ligne remplace celle des 7 jours).
 * RG-ENT-101 : l'évaluateur est prévenu (une ligne par entretien) quand la personne évaluée choisit un créneau, prépare son entretien ou fait « Vu et pris connaissance » ; aucune confirmation du manager.
 * Aucun contenu d'entretien : un prénom-nom, une date, un nombre. La lecture des lignes (droits de RG-ENT-26 et RG-ENT-28) est faite par le service.
 */
import type { LigneFaire } from "@/lib/accueil-faire-maintenant";
import { dateFr } from "./regles";

export const HORIZON_RAPPEL_JOURS = 7;
/** RG-ENT-92 : la préparation est rappelée à partir de J-3 (jours calendaires). */
export const HORIZON_PREPARATION_JOURS = 3;
/** Une ligne de liste d'entretiens, réduite à ce que le rappel lit. */
export interface LigneRappel {
  id: string; evalue: string; evaluateur: string; statut: string; campagne: string; dateEntretien?: string | null; dateCloture?: string; evaluateurEstMoi?: boolean; annuel?: boolean; preparationFaite?: boolean; vu?: boolean; signal?: "reprise" | "rappel_signature"; planification?: string; creneauxProposes?: { jour: string; heure: string }[];
}

const OUVERT = new Set(["brouillon", "en_cours", "soumis"]);
const jours = (du: string, au: string) => Math.round((Date.parse(`${au}T00:00:00Z`) - Date.parse(`${du}T00:00:00Z`)) / 86400000);
const quand = (n: number) => (n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`);

export function lignesRappels(lignes: readonly LigneRappel[], aujourdhui: string, gestion: boolean): LigneFaire[] {
  const sortie: LigneFaire[] = [];
  for (const l of lignes) {
    // RG-ENT-90 et 91 : textes fixes, sans motif ni contenu ; ils disparaissent d'eux-mêmes quand le statut change (Vu, nouvelle soumission, signature)
    if (!gestion && l.signal === "reprise" && l.statut === "en_cours") {
      sortie.push({ id: `rappel-reprise-${l.id}`, ordre: 0.3, attention: false, nombre: 1, texte: "Ton manager a rouvert ton entretien pour le corriger. Tu seras prévenu quand il sera de nouveau prêt.", lien: { href: `/entretiens?onglet=mes&ouvrir=${encodeURIComponent(l.id)}`, libelle: "Ouvrir mon entretien" } });
    }
    if (!gestion && l.signal === "rappel_signature" && l.statut === "soumis") {
      sortie.push({ id: `rappel-signature-${l.id}`, ordre: 0.2, attention: true, nombre: 1, texte: "Ton entretien t'attend : prends connaissance du formulaire pour le signer.", lien: { href: `/entretiens?onglet=mes&ouvrir=${encodeURIComponent(l.id)}`, libelle: "Ouvrir mon entretien" } });
    }
    // D-699 (RG-ENT-71) : des créneaux sont proposés à la personne évaluée et elle n'a pas répondu : une ligne par entretien, avec les créneaux
    if (!gestion && (l.statut === "brouillon" || l.statut === "en_cours") && (l.planification === "propose" || l.planification === "reprogramme") && l.creneauxProposes?.length) {
      const dates = l.creneauxProposes.map((c) => `${dateFr(c.jour).slice(0, 5)} à ${c.heure.replace(":", " h ").trim()}`).join(" ou ");
      sortie.push({
        id: `rappel-creneaux-${l.id}`, ordre: 0.1, attention: true, nombre: 1,
        texte: `${l.planification === "reprogramme" ? "Ton manager a reprogrammé ton entretien" : "Choisis la date de ton entretien"} avec ${l.evaluateur} : ${dates}.`,
        lien: { href: `/calendrier?invitation=ent-${encodeURIComponent(l.id)}`, libelle: "Choisir mon créneau" },
      });
      continue;
    }
    if (!OUVERT.has(l.statut) || !l.dateEntretien) continue;
    const [jour, heure = ""] = l.dateEntretien.split(" ");
    const n = jours(aujourdhui, jour);
    if (n < 0 || n > HORIZON_RAPPEL_JOURS) continue;
    if (!gestion && l.annuel === true && l.preparationFaite === false && n <= HORIZON_PREPARATION_JOURS) {
      sortie.push({
        id: `rappel-preparation-${l.id}`, ordre: 0.4 + n / 100, attention: true, nombre: 1,
        texte: `Ton entretien avec ${l.evaluateur} a lieu le ${dateFr(jour)} : prépare-le avant.`,
        lien: { href: `/entretiens?onglet=mes&ouvrir=${encodeURIComponent(l.id)}`, libelle: "Préparer mon entretien" },
      });
      continue;
    }
    const h = heure ? ` à ${heure.replace(":", " h ").trim()}` : "";
    const autre = gestion ? l.evalue : l.evaluateur;
    sortie.push({
      id: `rappel-entretien-${l.id}`, ordre: 0.5 + n / 100, attention: n <= 1, nombre: 1,
      texte: gestion ? `Entretien avec ${autre} ${quand(n)}${h} (${dateFr(jour)}).` : `Ton entretien avec ${autre} a lieu ${quand(n)}${h} (${dateFr(jour)}).`,
      lien: { href: `/entretiens?onglet=${gestion ? "a_realiser" : "mes"}&ouvrir=${encodeURIComponent(l.id)}`, libelle: "Ouvrir l'entretien" },
    });
  }
  if (gestion) {
    // D-699 (RG-ENT-71) : la personne évaluée a répondu « Aucun ne me convient » : une ligne (regroupée s'il y en a plusieurs) pour l'évaluateur ; jamais le motif
    const refuses = lignes.filter((l) => (l.statut === "brouillon" || l.statut === "en_cours") && l.planification === "refuse" && l.evaluateurEstMoi === true);
    if (refuses.length > 0) {
      sortie.push({
        id: refuses.length === 1 ? `rappel-creneaux-refuses-${refuses[0].id}` : "rappel-creneaux-refuses", ordre: 0.25, attention: true, nombre: refuses.length,
        texte: refuses.length === 1 ? `Créneaux refusés : ${refuses[0].evalue} n'a pas pu retenir les créneaux proposés.` : `Créneaux refusés : ${refuses.length} personnes évaluées n'ont pas pu retenir les créneaux proposés.`,
        lien: { href: refuses.length === 1 ? `/entretiens?onglet=a_realiser&ouvrir=${encodeURIComponent(refuses[0].id)}` : "/entretiens?onglet=a_realiser", libelle: "Proposer d'autres dates" },
      });
    }
    // RG-ENT-101 : avancées de la personne évaluée, calculées d'après l'état (elles disparaissent d'elles-mêmes) ; textes fixes, jamais de contenu
    for (const l of lignes) {
      if (l.evaluateurEstMoi !== true) continue;
      const lien = (libelle: string) => ({ href: `/entretiens?onglet=a_realiser&ouvrir=${encodeURIComponent(l.id)}`, libelle });
      if (l.statut === "soumis" && l.vu === true) {
        sortie.push({ id: `avance-vu-${l.id}`, ordre: 0.15, attention: true, nombre: 1, texte: `${l.evalue} a pris connaissance de son entretien : il est à signer.`, lien: lien("Signer l'entretien") });
      }
      if (l.dateEntretien && (l.statut === "brouillon" || l.statut === "en_cours" || l.statut === "soumis")) {
        const [jour, heure = ""] = l.dateEntretien.split(" ");
        if (jours(aujourdhui, jour) > HORIZON_RAPPEL_JOURS) {
          sortie.push({ id: `avance-creneau-${l.id}`, ordre: 0.3, attention: false, nombre: 1, texte: `${l.evalue} a choisi la date de votre entretien : ${dateFr(jour).slice(0, 5)} à ${heure.replace(":", " h ").trim()}.`, lien: lien("Ouvrir l'entretien") });
        }
      }
      if (l.annuel === true && l.preparationFaite === true && (l.statut === "brouillon" || l.statut === "en_cours")) {
        sortie.push({ id: `avance-preparation-${l.id}`, ordre: 0.45, attention: false, nombre: 1, texte: `${l.evalue} a préparé son entretien.`, lien: lien("Ouvrir l'entretien") });
      }
    }
    const parCampagne = new Map<string, { n: number; cloture: string }>();
    for (const l of lignes) {
      if (!OUVERT.has(l.statut) || !l.dateCloture || l.evaluateurEstMoi === false) continue;
      const d = jours(aujourdhui, l.dateCloture);
      if (d < 0 || d > HORIZON_RAPPEL_JOURS) continue;
      const c = parCampagne.get(l.campagne) ?? { n: 0, cloture: l.dateCloture }; c.n++; parCampagne.set(l.campagne, c);
    }
    for (const [campagne, c] of parCampagne) {
      const n = jours(aujourdhui, c.cloture);
      sortie.push({
        id: `rappel-cloture-${campagne}`, ordre: 0.6 + n / 100, attention: n <= 2, nombre: c.n,
        texte: `La campagne « ${campagne} » se clôture ${quand(n)} : ${c.n} entretien${c.n > 1 ? "s" : ""} à finaliser.`,
        lien: { href: "/entretiens?onglet=a_realiser", libelle: "Voir mes entretiens" },
      });
    }
  }
  return sortie.sort((a, b) => a.ordre - b.ordre);
}
