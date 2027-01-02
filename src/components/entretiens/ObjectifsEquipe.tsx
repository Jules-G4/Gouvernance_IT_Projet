"use client";
/**
 * Objectifs de l'équipe (E-02b, RG-ENT-42) : avancement moyen pondéré, répartition par statut, alertes de retard, mises à jour à valider
 * (validation en masse : le serveur contrôle, pour chaque objectif, que la personne connectée en est l'évaluateur), total en euros des objectifs chiffrés.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionDeciderAvancement } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Champ, Choix, EtatVide } from "@/components/ui/base";
import { dateFr, LIBELLE_OBJECTIF } from "@/lib/entretiens/regles";
import type { SyntheseObjectifs } from "@/lib/entretiens/objectifs";
import c from "./entretiens.module.css";

const eur = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} €`;

export default function ObjectifsEquipe({ syn }: { syn: SyntheseObjectifs | null }) {
  const routeur = useRouter();
  const [coches, setCoches] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [erreurMotif, setErreurMotif] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [refusId, setRefusId] = useState<string | null>(null);   // RG-ENT-104 : refus avec motif depuis ce bloc (RG-ENT-41)
  const [motif, setMotif] = useState("");
  if (!syn || syn.total === 0) return <section aria-label="Objectifs de l'équipe" className={c.objectifsEquipe}><h3>Objectifs de l&apos;équipe</h3><EtatVide titre="Aucun objectif fixé." /></section>;
  const statuts = Object.keys(syn.parStatut) as (keyof typeof syn.parStatut)[];
  const validables = syn.enAttente.filter((x) => x.evaluateurMoi);
  async function refuser(id: string) {
    if (motif.trim() === "") { setErreurMotif("Écris le motif du refus : la personne le lira."); return; }
    setOccupe(true); setMessage(""); setErreurMotif(null);
    try {
      const r = await actionDeciderAvancement(id, "refuse", motif.trim());
      setMessage(r.statut === "ok" ? "Mise à jour refusée : l'ancien avancement reste." : "Oups, ça n'a pas marché : rien n'a été modifié.");
      if (r.statut === "ok") { setRefusId(null); setMotif(""); routeur.refresh(); }
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été modifié."); }
    setOccupe(false);
  }
  async function valider() {
    setOccupe(true); setMessage("");
    let ok = 0, ko = 0;
    for (const id of coches) { try { const r = await actionDeciderAvancement(id, "valide", ""); if (r.statut === "ok") ok++; else ko++; } catch { ko++; } }
    setOccupe(false); setCoches(new Set());
    setMessage(ko === 0 ? `${ok} mise${ok > 1 ? "s" : ""} à jour validée${ok > 1 ? "s" : ""}.` : `${ok} validée${ok > 1 ? "s" : ""}, ${ko} non validée${ko > 1 ? "s" : ""} : réessaie ou ouvre l'entretien concerné.`);
    routeur.refresh();
  }
  return (
    <section aria-label="Objectifs de l'équipe" className={c.objectifsEquipe}>
      <h3>Objectifs de l&apos;équipe</h3>
      <div className={c.chiffresObjectifs}>
        <div className={c.chiffreObjectif}><strong>{syn.avancementMoyen === null ? "—" : `${syn.avancementMoyen} %`}</strong><span>Avancement moyen pondéré</span></div>
        <div className={c.chiffreObjectif}><strong>{syn.total}</strong><span>Objectifs suivis</span></div>
        {syn.euros.nombre > 0 && <div className={c.chiffreObjectif}><strong>{eur(syn.euros.realise)}</strong><span>réalisés sur {eur(syn.euros.cible)} visés ({syn.euros.nombre} objectif{syn.euros.nombre > 1 ? "s" : ""} chiffré{syn.euros.nombre > 1 ? "s" : ""} en €)</span></div>}
      </div>
      <ul className={c.barresStatut} aria-label="Objectifs par statut">
        {statuts.map((k) => (
          <li key={k}>
            <span className={c.etiquetteBarre}>{LIBELLE_OBJECTIF[k]} ({syn.parStatut[k]})</span>
            <span className={c.pisteBarre}><span className={`${c.remplissageBarre} ${c[`barre_${k}`]}`} style={{ width: `${Math.round((syn.parStatut[k] * 100) / syn.total)}%` }} /></span>
          </li>
        ))}
      </ul>
      {syn.alertes.length > 0 && (
        <div>
          <h4>Objectifs à surveiller ({syn.alertes.length})</h4>
          <ul className={c.listeAlertes}>{syn.alertes.map((o) => <li key={o.id}><Badge statut="attention">{o.pct} %</Badge> {o.personne} : {o.intitule} (échéance {dateFr(o.echeance)})</li>)}</ul>
        </div>
      )}
      {syn.enAttente.length > 0 && (
        <div>
          <h4>{validables.length > 0 ? "Mises à jour à valider" : "Mises à jour en attente"} ({syn.enAttente.length})</h4>
          <ul className={c.listeAlertes}>
            {syn.enAttente.map((o) => (
              <li key={o.id}>
                {o.evaluateurMoi
                  ? (
                    <>
                      <Choix checked={coches.has(o.id)} onChange={() => setCoches((s) => { const n = new Set(s); if (n.has(o.id)) n.delete(o.id); else n.add(o.id); return n; })}>{o.personne} : {o.intitule}{o.propose !== null ? ` — ${o.propose} % proposé` : ""}</Choix>
                      {o.commentaire && <p className="legende">{`« ${o.commentaire} »`}</p>}
                      {refusId === o.id ? (
                        <div className={c.actions}>
                          <Champ id={`motif-equipe-${o.id}`} libelle="Motif du refus" maxLength={500} value={motif} erreur={erreurMotif} onChange={(x) => { setMotif(x.target.value); setErreurMotif(null); }} />
                          <Bouton variante="secondaire" compact disabled={occupe} onClick={() => refuser(o.id)}>Confirmer le refus</Bouton>
                          <Bouton variante="discret" compact onClick={() => { setRefusId(null); setMotif(""); setErreurMotif(null); }}>Annuler</Bouton>
                        </div>
                      ) : <Bouton variante="discret" compact onClick={() => { setRefusId(o.id); setMotif(""); setMessage(""); setErreurMotif(null); }}>Refuser</Bouton>}
                    </>
                  )
                  : <span>{o.personne} : {o.intitule} <span className="legende">(à valider par son évaluateur)</span></span>}
              </li>
            ))}
          </ul>
          {validables.length > 0 && <Bouton variante="principal" compact disabled={coches.size === 0 || occupe} onClick={valider}>Valider les mises à jour sélectionnées ({coches.size})</Bouton>}
        </div>
      )}
      {message && <p role="status" className="legende">{message}</p>}
    </section>
  );
}
