"use client";
/**
 * Créneaux d'entretien (E-05, RG-ENT-62, RG-ENT-71, RG-ENT-72) : l'évaluateur propose 1 à 5 créneaux, la personne évaluée en accepte un ou répond « Aucun ne me convient »
 * (motif facultatif lu par l'évaluateur seulement), l'entretien est « planifié » et l'invitation .ics se télécharge. Les conflits avec l'agenda (absences, autres entretiens,
 * événements du calendrier de recrutement) sont signalés sans détail. Affichage seulement : contrôles et droits côté serveur (creneaux-service.ts).
 */
import { useEffect, useState } from "react";
import { actionChoisirCreneau, actionOccupationsAgenda, actionRefuserCreneaux } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Champ } from "@/components/ui/base";
import { conflitsDe, LIBELLE_PLANIFICATION, MAX_MOTIF_REFUS, phraseConflit, statutPlanification, type CreneauVue, type Occupation, type Planification } from "@/lib/entretiens/creneaux";
import { dateFr } from "@/lib/entretiens/regles";
import { Icone } from "@/components/ui/Icone";
import PagePlanification from "./PagePlanification";
import c from "./entretiens.module.css";

interface Props { entretienId: string; evalueNom?: string; creneaux: CreneauVue[]; role: "evalue" | "evaluateur" | "lecture"; ouvert: boolean; motifRefus?: string; apres: () => Promise<void> | void }
const libelle = (x: { jour: string; heure: string }) => `${dateFr(x.jour)} à ${x.heure.replace(":", " h ")}`;
const STYLE_PLANIF: Record<Planification, "succes" | "info" | "attention" | "neutre"> = { planifie: "succes", propose: "info", reprogramme: "info", refuse: "attention", a_proposer: "neutre" };

export default function CreneauxEntretien({ entretienId, evalueNom = "la personne évaluée", creneaux, role, ouvert, motifRefus, apres }: Props) {
  const [selection, setSelection] = useState("");
  const [message, setMessage] = useState("");
  const [refus, setRefus] = useState(false);
  const [agenda, setAgenda] = useState(false);
  const [motif, setMotif] = useState("");
  const [occupations, setOccupations] = useState<Occupation[]>([]);
  const choisi = creneaux.find((x) => x.statut === "choisi");
  const proposes = creneaux.filter((x) => x.statut === "propose");
  const refuses = creneaux.filter((x) => x.statut === "refuse");
  const planif = statutPlanification(creneaux);
  useEffect(() => {
    if (!ouvert || role === "lecture") return;
    let actif = true;
    actionOccupationsAgenda(entretienId).then((r) => { if (actif && r.statut === "ok" && "occupations" in r) setOccupations(r.occupations); }).catch(() => undefined);
    return () => { actif = false; };
  }, [entretienId, ouvert, role, creneaux.length]);
  async function agir(f: () => Promise<{ statut: string; message?: string }>) {
    setMessage("");
    try { const r = await f(); if (r.statut === "ok") await apres(); else setMessage(r.message ?? "Oups, ça n'a pas marché. Réessaie dans un instant."); }
    catch { setMessage("Oups, ça n'a pas marché. Réessaie dans un instant."); }
  }
  if (role === "lecture") return null;
  if (!ouvert && !choisi) return null;
  const peutProposer = role === "evaluateur" && ouvert;
  if (!peutProposer && creneaux.length === 0) return <p className="legende">Ton manager va te proposer des créneaux pour cet entretien.</p>;
  const alertes = (x: { jour: string; heure: string; duree: number }) => conflitsDe(x, occupations).map((o) => phraseConflit(o, role === "evaluateur" ? "evaluateur" : "evalue"));
  const Alertes = ({ x }: { x: { jour: string; heure: string; duree: number } }) => {
    const l = alertes(x);
    return l.length ? <p className="legende" role="note">⚠ {[...new Set(l)].join(" ")}</p> : null;
  };
  return (
    <section className={c.creneaux} aria-labelledby="titre-creneaux">
      <h4 id="titre-creneaux">Date de l&apos;entretien <Badge statut={STYLE_PLANIF[planif]}>{LIBELLE_PLANIFICATION[planif]}</Badge></h4>
      {choisi && (
        <p>
          {libelle(choisi)} ({choisi.dureeMin} min){" "}
          <a className={c.lienPersonne} href={`/entretiens/${entretienId}/ics`} download>Ajouter à mon agenda</a>
        </p>
      )}
      {peutProposer && planif === "refuse" && (
        <p role="status"><strong>Aucun créneau ne convient à la personne évaluée.</strong>{motifRefus ? <> Motif : « {motifRefus} »</> : " Elle n'a pas donné de motif."} Propose d&apos;autres dates ci-dessous.</p>
      )}
      {role === "evalue" && ouvert && proposes.length > 0 && (
        <>
          <div className={c.blocDate} role="radiogroup" aria-label="Créneaux proposés" data-testid="choix-creneaux">
            <p className={c.consigneDate}>Tu as {proposes.length > 1 ? `${proposes.length} créneaux possibles` : "un créneau possible"} avec ton manager pour ton entretien.</p>
            {proposes.map((x) => {
              const cle = `${x.jour}${x.heure}`;
              return (
                <label key={cle} className={c.choixDate}>
                  <input type="radio" name="creneau" checked={selection === cle} onChange={() => setSelection(cle)} />
                  <span className={c.tuileDate} aria-hidden="true"><i>{["JAN", "FÉV", "MAR", "AVR", "MAI", "JUN", "JUL", "AOÛ", "SEP", "OCT", "NOV", "DÉC"][Number(x.jour.slice(5, 7)) - 1]}</i><b>{x.jour.slice(8, 10)}</b></span>
                  <span><strong>{libelle(x)}</strong><span className="legende">{x.dureeMin} min</span><Alertes x={{ jour: x.jour, heure: x.heure, duree: x.dureeMin }} /></span>
                </label>
              );
            })}
            <Bouton disabled={!selection} onClick={() => { const x = proposes.find((y) => `${y.jour}${y.heure}` === selection); if (x) void agir(() => actionChoisirCreneau(entretienId, x.jour, x.heure)); }}><Icone nom="coche" taille={18} />{choisi ? "Choisir celui-ci à la place" : "Confirmer ce créneau"}</Bouton>
          </div>
          {!choisi && !refus && <Bouton variante="discret" compact onClick={() => setRefus(true)}>Aucun ne me convient</Bouton>}
          {!choisi && refus && (
            <div className={c.pile}>
              <Champ id="motif-refus-creneau" libelle="Motif (facultatif, seul ton manager le lit)" value={motif} maxLength={MAX_MOTIF_REFUS} onChange={(e) => setMotif(e.target.value)} aide={`${motif.length} / ${MAX_MOTIF_REFUS} caractères`} />
              <span className={c.actionsProposition}>
                <Bouton variante="discret" compact onClick={() => { setRefus(false); setMotif(""); }}>Annuler</Bouton>
                <Bouton compact onClick={() => agir(async () => { const r = await actionRefuserCreneaux(entretienId, motif); if (r.statut === "ok") { setRefus(false); setMotif(""); } return r; })}>Envoyer ma réponse</Bouton>
              </span>
            </div>
          )}
        </>
      )}
      {role === "evalue" && ouvert && proposes.length === 0 && planif === "refuse" && <p className="legende">Tu as répondu qu&apos;aucun créneau ne convenait : ton manager va te proposer d&apos;autres dates.</p>}
      {refuses.length > 0 && (
        <details>
          <summary>Créneaux refusés ({refuses.length})</summary>
          <ul>{refuses.map((x) => <li key={`${x.jour}${x.heure}`}>{libelle(x)} ({x.dureeMin} min) <Badge statut="attention">Refusé</Badge></li>)}</ul>
        </details>
      )}
      {peutProposer && (
        <div className={c.pile}>
          <span className={c.actionsProposition}><Bouton compact onClick={() => setAgenda(true)} data-testid="bouton-programmer-entretien"><Icone nom="calendrier" taille={18} />{creneaux.length === 0 ? "Programmer l'entretien" : "Programmer / modifier"}</Bouton></span>
          {agenda && <PagePlanification entretienId={entretienId} evalueNom={evalueNom} onFermer={() => setAgenda(false)} apres={apres} />}
        </div>
      )}
      {message && <p role="alert" className="erreur">{message}</p>}
    </section>
  );
}
