"use client";
/**
 * « Programmer l'entretien » (E-05, RG-ENT-71, RG-ENT-72) : agenda de la semaine de l'ÉVALUATEUR. Il y voit ses propres événements (absences validées, autres entretiens,
 * calendrier de recrutement), l'indisponibilité de la personne évaluée (sans détail), et clique sur les plages libres pour proposer 1 à 5 créneaux.
 * Affichage seulement : occupations, droits et contrôles sont recalculés côté serveur (creneaux-service.ts).
 */
import { useEffect, useMemo, useState } from "react";
import { actionOccupationsAgenda, actionProposerCreneaux } from "@/app/(app)/entretiens/actions";
import { Bouton, Selecteur } from "@/components/ui/base";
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
  return (
    <PanneauLateral titre="Programmer l'entretien" sousTitre={<p className="legende">Avec {evalueNom}</p>} libelleFermer="Fermer l'agenda" onFermer={onFermer} centre tresLarge>
      <div className={c.pile}>
        <p className="legende">Clique sur les plages <strong>libres</strong> pour proposer jusqu&apos;à {MAX_CRENEAUX} créneaux : {evalueNom} en acceptera un. Tes absences, tes autres entretiens et tes événements du calendrier de recrutement sont déjà affichés ; la personne évaluée apparaît « Indisponible » quand elle ne peut pas (sans détail).</p>
        <div className={c.agendaBarre}>
          <Bouton variante="secondaire" compact onClick={() => setLundi((l) => decalerJours(l, -7))} aria-label="Semaine précédente">←</Bouton>
          <strong className={c.agendaSemaine}>Du {dateFr(jours[0])} au {dateFr(jours[4])}</strong>
          <Bouton variante="secondaire" compact onClick={() => setLundi((l) => decalerJours(l, 7))} aria-label="Semaine suivante">→</Bouton>
          <Bouton variante="discret" compact onClick={() => setLundi(lundiDe(aujourdhui))}>Cette semaine</Bouton>
          <Selecteur id="duree-programmation" libelle="Durée du créneau" largeur="auto" value={String(duree)} onChange={(e) => setDuree(Number(e.target.value))}>
            {DUREES_CRENEAU.map((d) => <option key={d} value={d}>{d} min</option>)}
          </Selecteur>
        </div>
        <ul className={c.agendaLegende} aria-label="Légende">
          <li><span className={`${c.agendaPastille} ${c.agendaLibre}`} /> Libre</li>
          <li><span className={`${c.agendaPastille} ${c.agendaMoi}`} /> Toi : occupé ou absent</li>
          <li><span className={`${c.agendaPastille} ${c.agendaAutre}`} /> {evalueNom} : indisponible</li>
          <li><span className={`${c.agendaPastille} ${c.agendaChoisi}`} /> Choisi</li>
        </ul>
        {occupations === null && !message ? <p className="legende" role="status">Chargement de l&apos;agenda…</p> : (
          <div className={c.agendaDefilant}>
            <table className={c.agenda}>
              <caption className="sr-only">Agenda de la semaine du {dateFr(jours[0])}</caption>
              <thead><tr><th scope="col"><span className="sr-only">Heure</span></th>{jours.map((j, i) => <th key={j} scope="col">{NOMS[i]} <span className="legende">{dateFr(j).slice(0, 5)}</span></th>)}</tr></thead>
              <tbody>
                {DEMI_HEURES.map((hh) => (
                  <tr key={hh}>
                    <th scope="row" className={c.agendaHeure}>{hh.endsWith("00") ? h(hh) : ""}</th>
                    {jours.map((j, i) => {
                      const e = etat(j, hh);
                      const ch = estChoisi(j, hh);
                      const nom = `${NOMS[i]} ${dateFr(j)} à ${h(hh)}`;
                      if (ch) return <td key={j} className={`${c.agendaCase} ${c.agendaChoisi}`}><button type="button" onClick={() => basculer(j, hh)} aria-label={`Retirer le créneau du ${nom}`} aria-pressed="true">✓ Choisi</button></td>;
                      if (e.type === "libre") return <td key={j} className={`${c.agendaCase} ${c.agendaLibre}`}><button type="button" onClick={() => basculer(j, hh)} aria-label={`Proposer le ${nom}`} aria-pressed="false"><span aria-hidden="true">+</span></button></td>;
                      if (e.type === "passe") return <td key={j} className={`${c.agendaCase} ${c.agendaPasse}`} aria-label={`${nom} : passé`} />;
                      return <td key={j} className={`${c.agendaCase} ${e.type === "moi" ? c.agendaMoi : c.agendaAutre}`}><span>{e.libelle}</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <section aria-labelledby="titre-choix" className={c.pile}>
          <h3 id="titre-choix">Créneaux à proposer ({choix.length} sur {MAX_CRENEAUX})</h3>
          {choix.length === 0 ? <p className="legende">Aucun créneau choisi pour l&apos;instant.</p> : (
            <ul className={c.liste}>{choix.map((x) => <li key={`${x.jour}${x.heure}`}>{dateFr(x.jour)} à {h(x.heure)} ({x.duree} min) <Bouton variante="discret" compact onClick={() => basculer(x.jour, x.heure)}>Retirer</Bouton></li>)}</ul>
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
