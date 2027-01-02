"use client";
/**
 * « Ma feuille de temps » (RG-GTA-208 à 213) : prévu et réalisé côte à côte par jour, total de la semaine, « Conforme au planning », correction des plages,
 * envoi au manager. Affichage et saisie seulement : le prévu, les droits et la semaine sont recalculés sur le serveur.
 */
import ChampHeure24 from "@/components/ui/ChampHeure24";
import Link from "next/link";
import { useState } from "react";
import { Bouton, Carte } from "@/components/ui/base";
import { actionEnregistrerFeuille } from "@/app/(app)/absences/feuille/actions";
import { FT } from "@/lib/libelles-temps-travail";
import type { FeuilleVue, JourVue } from "@/lib/temps-travail/feuille-services";
import { totauxSemaine, type ForfaitJour, type PlagesJour } from "@/lib/temps-travail/feuille";
import { dateFr, heuresTexte, joursTexte, nomDuJour, plagesTexte } from "./feuille-format";
import s from "./feuille.module.css";

type Etat = { conforme: boolean; declare: PlagesJour | ForfaitJour | null; edition: boolean };
const libForfait = (f: ForfaitJour) => (f === "journee" ? FT.journee : f === "demi" ? FT.demi : FT.aucun);

export default function FeuilleClient({ v }: { v: FeuilleVue }) {
  const travail = v.jours.filter((j) => j.nature === "travail");
  const [etat, setEtat] = useState<Record<string, Etat>>(() => Object.fromEntries(travail.map((j) => [j.jour, { conforme: j.conforme, declare: j.declare, edition: false }])));
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const maj = (jour: string, p: Partial<Etat>) => setEtat((e) => ({ ...e, [jour]: { ...e[jour], ...p } }));

  const toutConforme = () => setEtat((e) => Object.fromEntries(Object.entries(e).map(([k, x]) => [k, { ...x, conforme: true, edition: false }])));
  const rempli = travail.every((j) => etat[j.jour].conforme || etat[j.jour].declare !== null);

  async function soumettre(envoyer: boolean) {
    setEnvoi(true); setErreur(null); setMessage(null);
    const jours = Object.fromEntries(travail.map((j) => [j.jour, etat[j.jour].conforme ? { conforme: true } : { conforme: false, declare: etat[j.jour].declare }]));
    const r = await actionEnregistrerFeuille(v.semaine, jours, envoyer);
    setEnvoi(false);
    if (r.statut === "ok") { setMessage(envoyer ? FT.envoyee : FT.enregistree); if (envoyer) window.location.reload(); return; }
    if (r.statut === "echec") { setErreur(r.message); return; }
    setErreur(r.statut === "session" ? FT.session : r.statut === "refuse" ? FT.refus : FT.erreur);
  }

  // RG-GTA-220 : total recalculé en direct à partir de la saisie, sans attendre l'enregistrement
  // RG-GTA-235 : le total PRÉVU est affiché dès l'ouverture (tous les jours travaillés), le réalisé suit la saisie.
  const prevuTotal = totauxSemaine(Object.fromEntries(travail.flatMap((j) => (j.prevu === null ? [] : [[j.jour, { regime: j.regime, prevu: j.prevu, conforme: true, declare: j.prevu }]]))));
  const realise = totauxSemaine(Object.fromEntries(travail.flatMap((j) => {
    const e = etat[j.jour];
    const declare = e.conforme ? j.prevu : e.declare;
    return declare === null || j.prevu === null ? [] : [[j.jour, { regime: j.regime, prevu: j.prevu, conforme: e.conforme, declare }]];
  })));
  const totaux = { prevuHeures: prevuTotal.prevuHeures, prevuJours: prevuTotal.prevuJours, realiseHeures: realise.realiseHeures, realiseJours: realise.realiseJours };
  const horaire = travail.some((j) => j.regime === "horaire");
  const forfait = travail.some((j) => j.regime === "forfait_jours");
  const ecartH = totaux.realiseHeures - totaux.prevuHeures;

  const cellulePrevu = (j: JourVue) => j.nature !== "travail" ? (j.nature === "ferie" ? FT.ferie : FT.conge)
    : j.regime === "horaire" ? ((j.prevu as PlagesJour).length ? plagesTexte(j.prevu as PlagesJour) : FT.aucunPrevu) : libForfait(j.prevu as ForfaitJour);

  return (
    <div className={s.page}>
      <div className={s.nav}>
        <h1>{FT.titre}</h1>
        <span className={s.statut}>{FT.etats[v.statut]}</span>
      </div>
      <p>{FT.intro}</p>
      <div className={s.nav}>
        {v.precedente ? <Link href={`/absences/feuille?semaine=${v.precedente}`}>{FT.precedente}</Link> : <span />}
        <strong>{FT.semaineDu(dateFr(v.semaine))}</strong>
        {v.suivante ? <Link href={`/absences/feuille?semaine=${v.suivante}`}>{FT.suivante}</Link> : <span />}
      </div>
      {v.destinataire && <p className={s.gris}>{FT.adresseeA(v.destinataire)}</p>}
      {v.aVenir && <p className={s.gris}>{FT.aVenir}</p>}
      {v.motif && <p role="status" className={s.alerte}>{FT.aCorriger(v.motif)}</p>}
      {!v.modifiable && !v.aVenir && <p className={s.alerte}>{FT.nonModifiable}</p>}

      {v.modifiable && travail.length > 0 && <div className={s.actions}><Bouton variante="secondaire" onClick={toutConforme}>{FT.conforme}</Bouton></div>}

      <ul className={s.liste}>
        {v.jours.map((j) => {
          const e = etat[j.jour];
          const lecture = j.nature !== "travail" || !v.modifiable;
          return (
            <li key={j.jour} className={s.jour}>
              <h3>{nomDuJour(j.jour)} {dateFr(j.jour).slice(0, 5)}</h3>
              <p><span className={s.gris}>{FT.prevu} : </span>{cellulePrevu(j)}</p>
              <div>
                <span className={s.gris}>{FT.realise} : </span>
                {j.nature !== "travail" ? <span>{j.nature === "ferie" ? FT.ferie : FT.conge}</span>
                  : lecture ? <span>{j.declare === null ? "—" : j.regime === "horaire" ? plagesTexte(j.declare as PlagesJour) : libForfait(j.declare as ForfaitJour)}</span>
                  : e.edition ? (
                    <div className={s.saisie}>
                      {j.regime === "horaire" ? <PlagesSaisie jour={j.jour} valeur={(e.declare as PlagesJour | null) ?? (j.prevu as PlagesJour)} onChange={(d) => maj(j.jour, { declare: d, conforme: false })} />
                        : (
                          <select aria-label={`${nomDuJour(j.jour)}, ${FT.realise}`} value={(e.declare as ForfaitJour | null) ?? "journee"} onChange={(ev) => maj(j.jour, { declare: ev.target.value as ForfaitJour, conforme: false })}>
                            <option value="journee">{FT.journee}</option><option value="demi">{FT.demi}</option><option value="aucun">{FT.aucun}</option>
                          </select>
                        )}
                      <Bouton variante="secondaire" onClick={() => maj(j.jour, { edition: false })}>OK</Bouton>
                    </div>
                  ) : (
                    <span className={s.saisie}>
                      <span>{e.conforme ? (j.regime === "horaire" ? plagesTexte(j.prevu as PlagesJour) : libForfait(j.prevu as ForfaitJour)) : e.declare === null ? "—" : j.regime === "horaire" ? plagesTexte(e.declare as PlagesJour) : libForfait(e.declare as ForfaitJour)}</span>
                      <Bouton variante="secondaire" onClick={() => maj(j.jour, { edition: true, declare: e.declare ?? (j.prevu as PlagesJour | ForfaitJour), conforme: false })}>{FT.corriger}</Bouton>
                    </span>
                  )}
              </div>
            </li>
          );
        })}
      </ul>

      <Carte>
        <div className={s.carte}>
          <p className={s.total}>{FT.total}</p>
          {horaire && <p>{FT.totalHeures(heuresTexte(totaux.prevuHeures), heuresTexte(totaux.realiseHeures))}{Math.abs(ecartH) > 0.04 ? ` · ${FT.ecart(heuresTexte(ecartH))}` : ""}</p>}
          {forfait && <p>{FT.totalJours(joursTexte(totaux.prevuJours), joursTexte(totaux.realiseJours))}</p>}
          <p className={s.gris}>{FT.notePasHeuresSup}</p>
          {message && <p role="status" className={s.retour}>{message}</p>}
          {erreur && <p role="alert" className={s.retour}>{erreur}</p>}
          {v.modifiable && (
            <div className={s.actions}>
              <Bouton variante="secondaire" disabled={envoi} onClick={() => soumettre(false)}>{FT.enregistrer}</Bouton>
              <Bouton disabled={envoi || !rempli} onClick={() => soumettre(true)}>{FT.envoyer}</Bouton>
            </div>
          )}
        </div>
      </Carte>
    </div>
  );
}

function PlagesSaisie({ jour, valeur, onChange }: { jour: string; valeur: PlagesJour; onChange: (d: PlagesJour) => void }) {
  const v = [valeur[0]?.[0] ?? "", valeur[0]?.[1] ?? "", valeur[1]?.[0] ?? "", valeur[1]?.[1] ?? ""];
  const set = (i: number, x: string) => {
    const n = [...v]; n[i] = x;
    const l: PlagesJour = [];
    if (n[0] || n[1]) l.push([n[0], n[1]]);
    if (n[2] || n[3]) l.push([n[2], n[3]]);
    onChange(l);
  };
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <ChampHeure24 key={i} value={v[i]} onChange={(x) => set(i, x)}
          aria-label={`${nomDuJour(jour)}, ${i < 2 ? FT.matin : FT.apresMidi}, ${i % 2 === 0 ? FT.debut : FT.fin}`} />
      ))}
    </>
  );
}
