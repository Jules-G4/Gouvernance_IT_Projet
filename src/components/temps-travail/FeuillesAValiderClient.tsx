"use client";
/**
 * « Feuilles de temps à valider » (RG-GTA-212) : prévu et déclaré de chaque jour, valider ou renvoyer à corriger avec un motif obligatoire.
 * Le droit de décider est recalculé sur le serveur à chaque appel.
 */
import { useState } from "react";
import Link from "next/link";
import { Bouton, Carte } from "@/components/ui/base";
import { actionDeciderFeuille } from "@/app/(app)/absences/feuille/actions";
import { FT } from "@/lib/libelles-temps-travail";
import type { FeuilleAValider } from "@/lib/temps-travail/feuille-services";
import type { ForfaitJour, PlagesJour } from "@/lib/temps-travail/feuille";
import { dateFr, heuresTexte, joursTexte, nomDuJour, plagesTexte } from "./feuille-format";
import s from "./feuille.module.css";

const lib = (f: ForfaitJour) => (f === "journee" ? FT.journee : f === "demi" ? FT.demi : FT.aucun);

export default function FeuillesAValiderClient({ feuilles }: { feuilles: FeuilleAValider[] }) {
  const [faites, setFaites] = useState<Record<string, string>>({});
  const [motifs, setMotifs] = useState<Record<string, string>>({});
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  async function decider(id: string, action: "valider" | "refuser") {
    setErreur(null);
    const r = await actionDeciderFeuille(id, action, action === "refuser" ? motifs[id] ?? "" : null);
    if (r.statut === "ok") { setFaites((f) => ({ ...f, [id]: action === "valider" ? FT.validee : FT.renvoyeeOk })); setOuvert(null); return; }
    if (r.statut === "echec") { setErreur(r.message); return; }
    setErreur(r.statut === "session" ? FT.session : r.statut === "refuse" ? FT.refus : FT.erreur);
  }

  const restantes = feuilles.filter((f) => !faites[f.id]);
  return (
    <div className={s.page}>
      <h1>{FT.titreAValider}</h1>
      <p><Link href="/absences/feuille">{FT.lien}</Link></p>
      {erreur && <p role="alert" className={s.alerte}>{erreur}</p>}
      {Object.entries(faites).map(([id, t]) => <p key={id} role="status" className={s.retour}>{t}</p>)}
      {restantes.length === 0 && <p>{FT.rien}</p>}
      {restantes.map((f) => (
        <Carte key={f.id}>
          <div className={s.carte}>
            <h2>{f.prenom} {f.nom} · {FT.semaineDu(dateFr(f.semaine))}</h2>
            {f.envoyeeLe && <p className={s.gris}>{FT.envoyeeLe(dateFr(f.envoyeeLe.slice(0, 10)))}</p>}
            <ul className={s.liste}>
              {f.jours.map((j) => (
                <li key={j.jour} className={s.jour}>
                  <h3>{nomDuJour(j.jour)} {dateFr(j.jour).slice(0, 5)}</h3>
                  {j.nature !== "travail" ? <p>{j.nature === "ferie" ? FT.ferie : FT.conge}</p> : (
                    <>
                      <p><span className={s.gris}>{FT.prevu} : </span>{j.regime === "horaire" ? plagesTexte(j.prevu as PlagesJour) : lib(j.prevu as ForfaitJour)}</p>
                      <p><span className={s.gris}>{FT.realise} : </span>{j.declare === null ? "—" : j.regime === "horaire" ? plagesTexte(j.declare as PlagesJour) : lib(j.declare as ForfaitJour)}{j.conforme ? ` (${FT.conformeJour})` : ""}</p>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {f.totaux.prevuHeures > 0 || f.totaux.realiseHeures > 0 ? <p className={s.total}>{FT.totalHeures(heuresTexte(f.totaux.prevuHeures), heuresTexte(f.totaux.realiseHeures))}</p> : null}
            {f.totaux.prevuJours > 0 || f.totaux.realiseJours > 0 ? <p className={s.total}>{FT.totalJours(joursTexte(f.totaux.prevuJours), joursTexte(f.totaux.realiseJours))}</p> : null}
            {ouvert === f.id ? (
              <div className={s.saisie}>
                <input aria-label={FT.motif} placeholder={FT.motif} maxLength={255} value={motifs[f.id] ?? ""} onChange={(e) => setMotifs((m) => ({ ...m, [f.id]: e.target.value }))} />
                <Bouton onClick={() => decider(f.id, "refuser")}>{FT.confirmerRenvoi}</Bouton>
                <Bouton variante="secondaire" onClick={() => setOuvert(null)}>{FT.annuler}</Bouton>
              </div>
            ) : (
              <div className={s.actions}>
                <Bouton onClick={() => decider(f.id, "valider")}>{FT.valider}</Bouton>
                <Bouton variante="secondaire" onClick={() => setOuvert(f.id)}>{FT.renvoyer}</Bouton>
              </div>
            )}
          </div>
        </Carte>
      ))}
    </div>
  );
}
