"use client";
/**
 * Bloc « Temps de travail » de la fiche (onglet « Poste et contrat », RG-GTA-203 à 207). Affichage et saisie seulement : le régime par défaut, le crédit de RTT,
 * les alertes et les droits sont calculés et contrôlés sur le serveur (temps-travail/services.ts). Le navigateur n'envoie que ses choix.
 */
import ChampHeure24 from "@/components/ui/ChampHeure24";
import { useState } from "react";
import { Bouton, Carte, Champ, Choix } from "@/components/ui/base";
import { actionEnregistrerTempsTravail, actionReglerN1 } from "@/app/(app)/collaborateurs/temps-travail-actions";
import { TT } from "@/lib/libelles-temps-travail";
import type { Plages } from "@/lib/temps-travail/regles";
import type { BlocTempsTravail as Donnees, LigneTT } from "@/lib/temps-travail/services";
import s from "./temps-travail.module.css";

const fr = (iso: string) => iso.split("-").reverse().join("/");
const nomRegime = (r: string) => (r === "horaire" ? TT.horaire : TT.forfaitJours);
const resume = (p: Plages | null) => (p ? Object.keys(p).sort().map((j) => `${TT.jours[j]} ${p[j].map(([a, b]) => `${a}-${b}`).join(", ")}`) : []);

export default function BlocTempsTravail({ d, aujourdhui, className, n1 = null }: { d: Donnees; aujourdhui: string; className?: string; /** RG-GTA-226 : compteur N+1 (RH seulement), null sinon. */ n1?: number | null }) {
  const v = d.vigueur;
  const auteurVigueur = d.historique.find((h) => h.dateEffet === d.dateEffetVigueur)?.auteurLibelle ?? null;
  const demoLibelle = auteurVigueur?.startsWith("Démonstration") ? auteurVigueur : null;
  const [ouvert, setOuvert] = useState(false);
  const [regime, setRegime] = useState<"horaire" | "forfait_jours">(v.regime);
  const [dateEffet, setDateEffet] = useState(aujourdhui);
  const [heures, setHeures] = useState(v.heuresHebdo !== null ? String(v.heuresHebdo) : "35");
  const [plages, setPlages] = useState<Record<string, string[]>>(() => {
    const p = v.plages ?? {};
    return Object.fromEntries(["1", "2", "3", "4", "5"].map((j) => [j, [p[j]?.[0]?.[0] ?? "", p[j]?.[0]?.[1] ?? "", p[j]?.[1]?.[0] ?? "", p[j]?.[1]?.[1] ?? ""]]));
  });
  const [cycle, setCycle] = useState("");
  const [jours, setJours] = useState(v.joursForfait !== null ? String(v.joursForfait) : "");
  const [accord, setAccord] = useState(v.accordCollectif);
  const [convention, setConvention] = useState(v.conventionIndividuelle);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const [n1Valeur, setN1Valeur] = useState(n1 === null ? "" : String(n1).replace(".", ","));
  const [n1Motif, setN1Motif] = useState("");
  const [n1Retour, setN1Retour] = useState<string | null>(null);
  async function regler(e: React.FormEvent) {
    e.preventDefault();
    setN1Retour(null);
    const r = await actionReglerN1(d.idCollaborateur, n1Valeur, n1Motif);
    setN1Retour(r.statut === "ok" ? TT.n1Ok : r.statut === "echec" ? r.message : r.statut === "session" ? TT.session : r.statut === "refuse" ? TT.refus : TT.erreur);
    if (r.statut === "ok") setN1Motif("");
  }
  const majPlage = (j: string, i: number, val: string) => setPlages((p) => ({ ...p, [j]: p[j].map((x, k) => (k === i ? val : x)) }));

  async function valider(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true); setErreur(null); setMessage(null);
    const envoyees: Record<string, [string, string][]> = {};
    for (const j of Object.keys(plages)) {
      const [a, b, c, f] = plages[j];
      const l: [string, string][] = [];
      if (a || b) l.push([a, b]);
      if (c || f) l.push([c, f]);
      if (l.length) envoyees[j] = l;
    }
    const r = await actionEnregistrerTempsTravail(d.idCollaborateur, {
      regime, dateEffet, heuresHebdo: regime === "horaire" ? heures : null, plages: regime === "horaire" ? envoyees : null, cycle, joursForfait: regime === "forfait_jours" ? jours : null,
      accordCollectif: accord, conventionIndividuelle: convention,
    });
    setEnvoi(false);
    if (r.statut === "ok") { setMessage(r.rttCredites > 0 ? TT.creditRtt(String(r.rttCredites).replace(".", ",")) : TT.ok); setOuvert(false); return; }
    if (r.statut === "echec") { setErreur(r.message); return; }
    setErreur(r.statut === "session" ? TT.session : r.statut === "refuse" ? TT.refus : TT.erreur);
  }

  const lignesPlages = resume(v.plages);
  const histo = (l: LigneTT) => TT.histLigne(fr(l.dateEffet), `${nomRegime(l.regime)}${l.heuresHebdo !== null ? ` ${TT.heures(l.heuresHebdo)}` : ""}${l.joursForfait !== null ? ` ${l.joursForfait} j` : ""}`, l.auteurLibelle);

  return (
    <Carte className={className} aria-labelledby="bloc-temps-travail">
      <div className={s.bloc}>
        <h2 id="bloc-temps-travail">{TT.titre}</h2>
        {d.alertes.length > 0 && (
          <ul className={s.alertes} aria-label={TT.alertes}>{d.alertes.map((a) => <li key={a}>{a}</li>)}</ul>
        )}
        <p><strong>{nomRegime(v.regime)}</strong>{d.dateEffetVigueur ? ` · ${TT.effetDepuis(fr(d.dateEffetVigueur))}` : ""}</p>
        {v.parDefaut && <p className={s.note}>{TT.parDefaut}</p>}
        {v.regime === "horaire" ? (
          <>
            <p>{TT.duree} : {v.heuresHebdo !== null ? TT.heures(v.heuresHebdo) : TT.plagesAbsentes}</p>
            {lignesPlages.length > 0 ? <ul className={s.jours} aria-label={TT.plages}>{lignesPlages.map((l) => <li key={l}>{l}</li>)}</ul> : <p>{TT.plages} : {TT.plagesAbsentes}</p>}
          </>
        ) : (
          <>
            <p>{TT.forfait} : {v.joursForfait !== null ? `${v.joursForfait} j` : TT.forfaitAbsent}</p>
            {d.peutModifier || v.accordCollectif || v.conventionIndividuelle ? (
              <>
              <p>{TT.accord} : {v.accordCollectif ? TT.oui : TT.non} · {TT.convention} : {v.conventionIndividuelle ? TT.oui : TT.non}</p>
              {/* RG-GTA-249 : les accords cochés pour la démonstration sont marqués « démo » */}
              {demoLibelle && <p className="texte-2"><strong>{TT.demo}</strong> {demoLibelle.replace(/^Démonstration\s*:\s*/, "")}</p>}
              </>
            ) : null}
          </>
        )}
        {d.indicatif && <p>{d.indicatif.libelle} : <strong>{String(d.indicatif.jours).replace(".", ",")} j</strong></p>}
        <p className={s.note}>{v.regime === "forfait_jours" ? TT.noteForfait : TT.note35h}</p>
        {d.aVenir && <p>{TT.aVenir(fr(d.aVenir.dateEffet), nomRegime(d.aVenir.regime))}</p>}
        {message && <p role="status" className={s.retour}>{message}</p>}

        {d.peutModifier && !ouvert && <div className={s.actions}><Bouton variante="secondaire" onClick={() => { setOuvert(true); setMessage(null); }}>{TT.modifier}</Bouton></div>}
        {d.peutModifier && ouvert && (
          <form className={s.formulaire} onSubmit={valider} noValidate>
            <fieldset className={s.choixRegime}>
              <legend>{TT.regime}</legend>
              <Choix type="radio" name="regime" checked={regime === "horaire"} onChange={() => setRegime("horaire")}>{TT.horaire}</Choix>
              <Choix type="radio" name="regime" checked={regime === "forfait_jours"} onChange={() => setRegime("forfait_jours")}>{TT.forfaitJours}</Choix>
            </fieldset>
            <Champ id="tt-date" type="date" libelle={TT.dateEffet} aide={TT.dateEffetAide} value={dateEffet} min={aujourdhui} onChange={(e) => setDateEffet(e.target.value)} obligatoire />
            {regime === "horaire" ? (
              <>
                <Champ id="tt-heures" inputMode="decimal" libelle={TT.duree} value={heures} onChange={(e) => setHeures(e.target.value)} />
                <fieldset>
                  <legend>{TT.plages}</legend>
                  {["1", "2", "3", "4", "5"].map((j) => (
                    <div key={j} className={s.ligneJour}>
                      <span>{TT.jours[j]}</span>
                      {[0, 1, 2, 3].map((i) => (
                        <ChampHeure24 key={i} value={plages[j][i]} onChange={(v) => majPlage(j, i, v)}
                          aria-label={`${TT.jours[j]}, ${i < 2 ? TT.matin : TT.apresMidi}, ${i % 2 === 0 ? TT.debut : TT.fin}`} />
                      ))}
                    </div>
                  ))}
                </fieldset>
              </>
            ) : (
              <>
                <Champ id="tt-jours" inputMode="numeric" libelle={TT.forfait} value={jours} onChange={(e) => setJours(e.target.value)} />
                <Choix checked={accord} onChange={(e) => setAccord(e.target.checked)}>{TT.accord}</Choix>
                <Choix checked={convention} onChange={(e) => setConvention(e.target.checked)}>{TT.convention}</Choix>
              </>
            )}
            <Champ id="tt-cycle" libelle={TT.cycle} aide={TT.cycleAide} value={cycle} maxLength={60} onChange={(e) => setCycle(e.target.value)} />
            {erreur && <p role="alert" className={s.retour}>{erreur}</p>}
            <div className={s.actions}>
              <Bouton type="submit" disabled={envoi}>{TT.enregistrer}</Bouton>
              <Bouton variante="secondaire" type="button" onClick={() => setOuvert(false)}>{TT.annuler}</Bouton>
            </div>
          </form>
        )}
        {d.peutModifier && n1 !== null && (
          <form onSubmit={regler} aria-label={TT.n1Titre}>
            <h3>{TT.n1Titre}</h3>
            <p className="texte-2">{TT.n1Mention}</p>
            <div className={s.ligneChamps}>
              <Champ id="n1-valeur" libelle={TT.n1Valeur} value={n1Valeur} onChange={(e) => setN1Valeur(e.target.value)} inputMode="decimal" />
              <Champ id="n1-motif" libelle={TT.n1Motif} value={n1Motif} onChange={(e) => setN1Motif(e.target.value)} maxLength={255} />
              <Bouton type="submit" variante="secondaire" compact>{TT.n1Regler}</Bouton>
            </div>
            {n1Retour && <p role="status">{n1Retour}</p>}
          </form>
        )}
        {d.historique.length > 0 && (
          <details>
            <summary>{TT.historique}</summary>
            <ul className={s.histo}>{d.historique.map((l) => <li key={l.id}>{histo(l)}</li>)}</ul>
          </details>
        )}
      </div>
    </Carte>
  );
}
