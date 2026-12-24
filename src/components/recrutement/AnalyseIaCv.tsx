"use client";
/**
 * D-662, RG-REC-IA-05 à 12 : bloc « Analyse du CV par IA » de la fiche candidat (RH et manager de l'offre). PRÉSENTATION seule : tout vient calculé et
 * vérifié du serveur. Statuts « Couvert », « Partiel », « Non repéré, à vérifier » (jamais « Manquant ») ; chaque extrait est cliquable jusqu'à la page du CV.
 * Aucun score, aucun classement ; la mention « à vérifier » est toujours visible ; le bouton « Analyser le CV » est permanent.
 */
import { useState } from "react";
import { actionReglerAnalyseIa } from "@/app/(app)/recrutement/actions";
import { Badge, Bouton, LienBouton, Tableau, type Statut } from "@/components/ui/base";
import { LIBELLE_CATEGORIE, LIBELLE_STATUT, type StatutCritere } from "@/lib/cv/analyse-llm-regles";
import type { AnalyseIaVue } from "@/lib/recrutement/analyse-cv-llm";
import { dateHeure } from "@/lib/format";
import s from "./recrutement.module.css";

const TON: Record<StatutCritere, Statut> = { couvert: "succes", partiel: "attention", non_repere: "neutre" };

export default function AnalyseIaCv({ carteId, analyse, lectureSeule, relancer, voirPage }: { carteId: string; analyse: AnalyseIaVue; lectureSeule: boolean; relancer: () => Promise<void>; voirPage: (page: number) => void }) {
  const [occupe, setOccupe] = useState(false);
  const r = analyse.resultat;
  const enCours = analyse.etat === "en_cours" || analyse.etat === "en_attente";
  const peutRelancer = !lectureSeule && analyse.etat !== "sans_pdf";
  async function lancer() { setOccupe(true); try { await relancer(); } finally { setOccupe(false); } }
  const lien = (page: number | null) => (page ? <Bouton variante="discret" type="button" onClick={() => voirPage(page)}>voir dans le CV (p. {page})</Bouton> : null);
  return (
    <div role="group" aria-labelledby="h-ia" data-analyse-ia={analyse.etat}>
      <h4 id="h-ia">Analyse du CV par IA</h4>
      <p className="legende">
        {r && analyse.genereLe ? <>Générée le {dateHeure(analyse.genereLe)} · modèle {analyse.modele} · <strong>à vérifier</strong></> : <strong>Aide à la lecture, à vérifier</strong>}
        {" "}Elle ne note pas, ne classe pas et ne décide de rien.
      </p>
      {analyse.message && <p className="legende" role="status">{analyse.message}</p>}
      {enCours && <p className="legende" role="status">Analyse en cours… Rechargez la fiche dans quelques secondes.</p>}
      {peutRelancer && analyse.etat !== "non_configuree" && analyse.etat !== "desactivee" && (
        <p><Bouton variante="secondaire" compact type="button" disabled={occupe} onClick={lancer}>{occupe ? "Analyse en cours…" : r ? "Relancer l'analyse" : "Analyser le CV"}</Bouton></p>
      )}
      {r && (
        <div className={s.pile}>
          {r.summary && <p>{r.summary}</p>}
          <p><LienBouton variante="secondaire" compact href={`/recrutement/cv/${carteId}/analyse-pdf`}>Exporter l&apos;analyse en PDF</LienBouton></p>
          <h5>Compétences repérées</h5>
          {r.skills.length === 0 ? <p className="vide">Aucune compétence appuyée par un extrait du CV.</p> : (
            <ul className={s.pile}>
              {r.skills.map((x) => (
                <li key={x.label}>
                  <Badge statut="neutre">{x.label}</Badge> <span className="legende">{LIBELLE_CATEGORIE[x.category]}</span> {lien(x.page)}
                  <br /><span className="legende">« {x.evidence} »</span>
                </li>
              ))}
            </ul>
          )}
          {r.criteria.length > 0 && (
            <>
              <h5>Correspondance avec l&apos;offre, critère par critère</h5>
              <Tableau
                legende="Critères de l'offre et ce que dit le CV"
                colonnes={[{ cle: "c", titre: "Critère de l'offre", sansTri: true }, { cle: "s", titre: "Statut", sansTri: true }, { cle: "e", titre: "Ce que dit le CV", sansTri: true }]}
                lignes={r.criteria.map((c) => ({
                  cle: c.criterion,
                  cellules: {
                    c: c.criterion,
                    s: <Badge statut={TON[c.status]}>{LIBELLE_STATUT[c.status]}</Badge>,
                    e: c.evidence ? <>« {c.evidence} » {lien(c.page)}{c.reason && <><br /><span className="legende">{c.reason}</span></>}</> : <span className="legende">{c.reason}</span>,
                  },
                }))}
              />
            </>
          )}
          {(r.experiences?.length ?? 0) > 0 && (
            <>
              <h5>Frise d&apos;expériences</h5>
              <p className="legende">Dates telles qu&apos;écrites dans le CV, sans calcul d&apos;ancienneté.</p>
              <ol className={s.pile} data-frise-experiences>
                {r.experiences!.map((e, i) => (
                  <li key={`${e.title}-${i}`}>
                    <strong>{[e.start, e.end].filter(Boolean).join(" – ") || "Dates non précisées"}</strong> · {e.title}{e.organisation ? `, ${e.organisation}` : ""} {lien(e.page)}
                    <br /><span className="legende">« {e.evidence} »</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {r.interview_questions.length > 0 && (
            <>
              <h5>À creuser en entretien</h5>
              <ul>{r.interview_questions.map((q) => <li key={q}>{q}</li>)}</ul>
            </>
          )}
          <p className="legende">Version du prompt {analyse.versionPrompt}. Les extraits sont vérifiés mot pour mot dans le CV ; un critère « non repéré » ne prouve pas une absence.</p>
        </div>
      )}
      {analyse.compteur && <ReglageIa c={analyse.compteur} />}
    </div>
  );
}

function ReglageIa({ c }: { c: NonNullable<AnalyseIaVue["compteur"]> }) {
  const [active, setActive] = useState(c.active);
  const [occupe, setOccupe] = useState(false);
  async function basculer() { setOccupe(true); try { const r = await actionReglerAnalyseIa(!active, null); if (r.statut === "ok") setActive(!active); } finally { setOccupe(false); } }
  return (
    <p className="legende" data-reglage-ia>
      Ce mois-ci : {c.analyses} analyse{c.analyses > 1 ? "s" : ""}, coût estimé {c.coutUsd.toFixed(2).replace(".", ",")} US$ sur un plafond de {c.plafondUsd.toFixed(0)} US$. Analyse par IA {active ? "activée" : "désactivée"}.{" "}
      <Bouton variante="discret" type="button" disabled={occupe} onClick={basculer}>{active ? "Désactiver l'analyse par IA" : "Activer l'analyse par IA"}</Bouton>
    </p>
  );
}
