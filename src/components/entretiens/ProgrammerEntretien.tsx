"use client";
/**
 * « Programmer l'entretien » (E-05, RG-ENT-71, RG-ENT-72) : agenda de la semaine de l'ÉVALUATEUR. Il y voit ses propres événements (absences validées, autres entretiens,
 * calendrier de recrutement), l'indisponibilité de la personne évaluée (sans détail), et clique sur les plages libres pour proposer 1 à 5 créneaux.
 * Affichage seulement : occupations, droits et contrôles sont recalculés côté serveur (creneaux-service.ts).
 */
import { useEffect, useMemo, useState } from "react";
import { actionOccupationsAgenda, actionProposerCreneaux } from "@/app/(app)/entretiens/actions";
import { Bouton } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import { conflitsDe, DEMI_HEURES, DUREES_CRENEAU, decalerJours, joursOuvresDeLaSemaine, lundiDe, MAX_CRENEAUX, type CreneauSaisie, type Occupation } from "@/lib/entretiens/creneaux";
import { dateFr } from "@/lib/entretiens/regles";
import c from "./entretiens.module.css";

const NOMS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi"];
const h = (t: string) => t.replace(":", " h ");

export default function ProgrammerEntretien({ entretienId, evalueNom, onFermer, apres }: { entretienId: string; evalueNom: string; onFermer: () => void; apres: () => Promise<void> | void }) {
  const aujourdhui = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [lundi, setLundi] = useState(() => lundiDe(new Date().toISOString().slice(0, 10)));
  const [occupations, setOccupations] = useState<Occupation[] | null>(null);
  const [duree, setDuree] = useState<number>(60);
  const [choix, setChoix] = useState<CreneauSaisie[]>([]);
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  useEffect(() => {
    let actif = true;
    actionOccupationsAgenda(entretienId).then((r) => { if (actif) { if (r.statut === "ok" && "occupations" in r) setOccupations(r.occupations); else setMessage("L'agenda n'a pas pu être chargé. Ferme cette fenêtre et réessaie."); } }).catch(() => { if (actif) setMessage("L'agenda n'a pas pu être chargé. Ferme cette fenêtre et réessaie."); });
    return () => { actif = false; };
  }, [entretienId]);
  const jours = joursOuvresDeLaSemaine(lundi);
  const occ = occupations ?? [];
  const etat = (jour: string, heure: string): { type: "libre" | "moi" | "autre" | "passe"; libelle: string } => {
    if (jour < aujourdhui) return { type: "passe", libelle: "passé" };
    const cf = conflitsDe({ jour, heure, duree: 30 }, occ);
    if (cf.some((o) => o.de === "autre")) return { type: "autre", libelle: "Indisponible" };
    const moi = cf.find((o) => o.de === "toi");
    if (moi) return { type: "moi", libelle: moi.nature === "absence" ? "Absence" : "Occupé" };
    return { type: "libre", libelle: "Libre" };
  };
  const estChoisi = (jour: string, heure: string) => choix.some((x) => x.jour === jour && x.heure === heure);
  function basculer(jour: string, heure: string) {
    setMessage("");
    if (estChoisi(jour, heure)) { setChoix((l) => l.filter((x) => !(x.jour === jour && x.heure === heure))); return; }
    if (choix.length >= MAX_CRENEAUX) { setMessage(`Tu peux proposer ${MAX_CRENEAUX} créneaux au plus. Retire-en un pour en ajouter un autre.`); return; }
    setChoix((l) => [...l, { jour, heure, duree }].sort((a, b) => `${a.jour}${a.heure}`.localeCompare(`${b.jour}${b.heure}`)));
  }
  const problemes = choix.map((x) => ({ x, cf: conflitsDe(x, occ) })).filter((y) => y.cf.length > 0);
  async function proposer() {
    setEnvoi(true); setMessage("");
    try {
      const r = await actionProposerCreneaux(entretienId, choix);
      if (r.statut === "ok") { await apres(); onFermer(); } else setMessage("message" in r && r.message ? r.message : "Oups, ça n'a pas marché. Réessaie dans un instant.");
    } catch { setMessage("Oups, ça n'a pas marché. Réessaie dans un instant."); }
    setEnvoi(false);
  }
  // Parcours en 3 gestes : 1) un jour, 2) des heures, 3) « Proposer ». Les jours sont des onglets, les heures des pastilles (matin / après-midi).
  const premierJourLibre = (js: string[]) => js.find((j) => j >= aujourdhui) ?? js[0];
  const [jourActif, setJourActif] = useState<string | null>(null);
  const jour = jourActif && jours.includes(jourActif) ? jourActif : premierJourLibre(jours);
  const nbChoisisLe = (j: string) => choix.filter((x) => x.jour === j).length;
  const nbLibres = (j: string) => DEMI_HEURES.filter((hh) => etat(j, hh).type === "libre").length;
  const moment = (titre: string, heures: string[]) => (
    <div className={c.momentJour}>
      <h4 className={c.momentTitre}>{titre}</h4>
      <div className={c.pastilles}>
        {heures.map((hh) => {
          const e = etat(jour, hh);
          const i = jours.indexOf(jour);
          const nom = `${NOMS[i]} ${dateFr(jour)} à ${h(hh)}`;
          if (estChoisi(jour, hh)) return <button key={hh} type="button" className={`${c.pastille} ${c.pastilleChoisie}`} aria-pressed="true" aria-label={`Retirer le créneau du ${nom}`} onClick={() => basculer(jour, hh)}>✓ {h(hh)}</button>;
          if (e.type === "libre") return <button key={hh} type="button" className={c.pastille} aria-pressed="false" aria-label={`Proposer le ${nom}`} onClick={() => basculer(jour, hh)}>{h(hh)}</button>;
          return <span key={hh} className={`${c.pastille} ${c.pastilleBloquee}`} aria-label={`${nom} : ${e.libelle.toLowerCase()}`}>{h(hh)}<small>{e.type === "autre" ? "Indisponible" : e.libelle}</small></span>;
        })}
      </div>
    </div>
  );
  return (
    <PanneauLateral titre="Programmer l'entretien" sousTitre={<p className="legende">Avec {evalueNom}</p>} libelleFermer="Fermer l'agenda" onFermer={onFermer} centre>
      <div className={c.pile}>
        <p className="legende">Choisis jusqu&apos;à {MAX_CRENEAUX} créneaux : {evalueNom} en acceptera un. Tes absences et tes autres rendez-vous sont déjà pris en compte.</p>
        <div className={c.agendaBarre}>
          <Bouton variante="secondaire" compact onClick={() => { setLundi((l) => decalerJours(l, -7)); setJourActif(null); }} aria-label="Semaine précédente">←</Bouton>
          <strong className={c.agendaSemaine}>Du {dateFr(jours[0])} au {dateFr(jours[4])}</strong>
          <Bouton variante="secondaire" compact onClick={() => { setLundi((l) => decalerJours(l, 7)); setJourActif(null); }} aria-label="Semaine suivante">→</Bouton>
          <Bouton variante="discret" compact onClick={() => { setLundi(lundiDe(aujourdhui)); setJourActif(null); }}>Cette semaine</Bouton>
        </div>
        <div className={c.dureesBarre} role="group" aria-label="Durée du créneau">
          <span className="legende">Durée</span>
          {DUREES_CRENEAU.map((d) => <button key={d} type="button" className={c.dureeChoix} aria-pressed={duree === d} onClick={() => setDuree(d)}>{d} min</button>)}
        </div>
        {occupations === null && !message ? <p className="legende" role="status">Chargement de l&apos;agenda…</p> : (
          <>
            <div className={c.joursOnglets} role="group" aria-label="Jour de la semaine">
              {jours.map((j, i) => (
                <button key={j} type="button" className={c.jourOnglet} aria-pressed={j === jour} disabled={j < aujourdhui} onClick={() => setJourActif(j)}>
                  <span>{NOMS[i].slice(0, 3)}.</span><strong>{dateFr(j).slice(0, 2)}</strong>
                  <small>{j < aujourdhui ? "passé" : nbChoisisLe(j) > 0 ? `${nbChoisisLe(j)} choisi${nbChoisisLe(j) > 1 ? "s" : ""}` : `${nbLibres(j)} libres`}</small>
                </button>
              ))}
            </div>
            {moment("Matin", DEMI_HEURES.filter((hh) => hh < "12:00"))}
            {moment("Après-midi", DEMI_HEURES.filter((hh) => hh >= "12:00"))}
          </>
        )}
        <section aria-labelledby="titre-choix" className={c.barrePropose}>
          <h3 id="titre-choix">Créneaux à proposer ({choix.length} sur {MAX_CRENEAUX})</h3>
          {choix.length === 0 ? <p className="legende">Aucun créneau choisi pour l&apos;instant.</p> : (
            <ul className={c.puces}>{choix.map((x) => <li key={`${x.jour}${x.heure}`} className={c.pucePropose}>{dateFr(x.jour).slice(0, 5)} · {h(x.heure)} · {x.duree} min <button type="button" aria-label={`Retirer le créneau du ${dateFr(x.jour)} à ${h(x.heure)}`} onClick={() => basculer(x.jour, x.heure)}>×</button></li>)}</ul>
          )}
          {problemes.map(({ x, cf }) => (
            <p key={`${x.jour}${x.heure}`} role="alert" className="erreur">Le créneau du {dateFr(x.jour)} à {h(x.heure)} ({x.duree} min) déborde sur {cf.some((o) => o.de === "autre") ? `une plage où ${evalueNom} est indisponible` : "un de tes événements"}. Retire-le ou choisis une durée plus courte.</p>
          ))}
          {message && <p role="alert" className="erreur">{message}</p>}
          <span className={c.actionsProposition}>
            <Bouton variante="discret" compact onClick={onFermer}>Annuler</Bouton>
            <Bouton compact disabled={choix.length === 0 || problemes.length > 0 || envoi} onClick={proposer}>Proposer ces créneaux</Bouton>
          </span>
        </section>
      </div>
    </PanneauLateral>
  );
}
