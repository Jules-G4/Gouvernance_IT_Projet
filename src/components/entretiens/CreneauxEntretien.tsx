"use client";
/**
 * Créneaux d'entretien (E-05, RG-ENT-62, RG-ENT-71, RG-ENT-72) : l'évaluateur propose 1 à 5 créneaux, la personne évaluée en accepte un ou répond « Aucun ne me convient »
 * (motif facultatif lu par l'évaluateur seulement), l'entretien est « planifié » et l'invitation .ics se télécharge. Les conflits avec l'agenda (absences, autres entretiens,
 * événements du calendrier de recrutement) sont signalés sans détail. Affichage seulement : contrôles et droits côté serveur (creneaux-service.ts).
 */
import { useEffect, useState } from "react";
import { actionChoisirCreneau, actionOccupationsAgenda, actionProposerCreneaux, actionRefuserCreneaux } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Champ, Selecteur } from "@/components/ui/base";
import { conflitsDe, DUREES_CRENEAU, LIBELLE_PLANIFICATION, MAX_CRENEAUX, MAX_MOTIF_REFUS, phraseConflit, statutPlanification, type CreneauSaisie, type CreneauVue, type Occupation, type Planification } from "@/lib/entretiens/creneaux";
import { dateFr } from "@/lib/entretiens/regles";
import ProgrammerEntretien from "./ProgrammerEntretien";
import c from "./entretiens.module.css";

interface Props { entretienId: string; evalueNom?: string; creneaux: CreneauVue[]; role: "evalue" | "evaluateur" | "lecture"; ouvert: boolean; motifRefus?: string; apres: () => Promise<void> | void }
const VIDE: CreneauSaisie = { jour: "", heure: "09:00", duree: 60 };
const libelle = (x: { jour: string; heure: string }) => `${dateFr(x.jour)} à ${x.heure.replace(":", " h ")}`;
const STYLE_PLANIF: Record<Planification, "succes" | "info" | "attention" | "neutre"> = { planifie: "succes", propose: "info", reprogramme: "info", refuse: "attention", a_proposer: "neutre" };

export default function CreneauxEntretien({ entretienId, evalueNom = "la personne évaluée", creneaux, role, ouvert, motifRefus, apres }: Props) {
  const [saisie, setSaisie] = useState<CreneauSaisie[]>([{ ...VIDE }]);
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
          <ul className={c.cartesPistes} aria-label="Créneaux proposés">
            {proposes.map((x) => (
              <li key={`${x.jour}${x.heure}`} className={c.cartePiste}>
                <strong>{libelle(x)}</strong><span className="legende">{x.dureeMin} min</span>
                <Alertes x={{ jour: x.jour, heure: x.heure, duree: x.dureeMin }} />
                <Bouton variante="secondaire" compact onClick={() => agir(() => actionChoisirCreneau(entretienId, x.jour, x.heure))}>{choisi ? "Choisir celui-ci à la place" : "Accepter ce créneau"}</Bouton>
              </li>
            ))}
          </ul>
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
          <span className={c.actionsProposition}><Bouton compact onClick={() => setAgenda(true)}>Programmer avec l&apos;agenda</Bouton></span>
          {agenda && <ProgrammerEntretien entretienId={entretienId} evalueNom={evalueNom} onFermer={() => setAgenda(false)} apres={apres} />}
          <p className="legende">{choisi ? "Tu peux proposer de nouveaux créneaux : ils remplacent le créneau accepté (reprogrammation)." : "Propose jusqu'à 5 créneaux : la personne en acceptera un. Les conflits d'agenda sont signalés."}</p>
          {saisie.map((x, i) => (
            <div key={i}>
              <div className={c.ligneCreneau}>
                <Champ id={`cr-jour-${i}`} libelle={`Jour ${i + 1}`} type="date" aide="" value={x.jour} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, jour: e.target.value } : y)))} />
                <Champ id={`cr-heure-${i}`} libelle="Heure" type="time" value={x.heure} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, heure: e.target.value } : y)))} />
                <Selecteur id={`cr-duree-${i}`} libelle="Durée" value={String(x.duree)} onChange={(e) => setSaisie((p) => p.map((y, k) => (k === i ? { ...y, duree: Number(e.target.value) } : y)))}>
                  {DUREES_CRENEAU.map((d) => <option key={d} value={d}>{d} min</option>)}
                </Selecteur>
                {saisie.length > 1 && <Bouton variante="discret" compact onClick={() => setSaisie((p) => p.filter((_, k) => k !== i))}>Retirer</Bouton>}
              </div>
              {x.jour && <Alertes x={x} />}
            </div>
          ))}
          <span className={c.actionsProposition}>
            {saisie.length < MAX_CRENEAUX && <Bouton variante="discret" compact onClick={() => setSaisie((p) => [...p, { ...VIDE }])}>Ajouter un créneau</Bouton>}
            <Bouton compact disabled={saisie.some((x) => !x.jour || !x.heure)} onClick={() => agir(async () => { const r = await actionProposerCreneaux(entretienId, saisie); if (r.statut === "ok") setSaisie([{ ...VIDE }]); return r; })}>Proposer ces créneaux</Bouton>
          </span>
        </div>
      )}
      {message && <p role="alert" className="erreur">{message}</p>}
    </section>
  );
}
