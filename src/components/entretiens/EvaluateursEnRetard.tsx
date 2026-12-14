"use client";
/**
 * Évaluateurs en retard (C-04, RG-ENT-60) : une carte par évaluateur avec sa barre d'avancement, sélection et « Relancer les évaluateurs sélectionnés ».
 * La relance est contrôlée par le serveur (RH seule, campagne clôturée, une relance par évaluateur et par jour) ; le navigateur n'envoie que des identifiants.
 */
import { useState } from "react";
import { actionRelancerEvaluateurs } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, Choix } from "@/components/ui/base";
import type { ManagerIncomplet } from "@/lib/entretiens/campagnes";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : aucune relance n'est partie. Vérifie ta connexion, puis réessaie.";
const pluriel = (n: number) => (n > 1 ? "s" : "");

export default function EvaluateursEnRetard({ campagneId, evaluateurs, peutRelancer }: { campagneId: string; evaluateurs: ManagerIncomplet[]; peutRelancer: boolean }) {
  const [coches, setCoches] = useState<Set<number>>(new Set());
  const [message, setMessage] = useState<{ statut: "succes" | "info" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const basculer = (id: number) => setCoches((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  async function relancer() {
    if (occupe || coches.size === 0) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionRelancerEvaluateurs(campagneId, [...coches]);
      if (r.statut === "ok") {
        setMessage(r.envoyees > 0
          ? { statut: "succes", texte: `${r.envoyees} évaluateur${pluriel(r.envoyees)} relancé${pluriel(r.envoyees)}${r.deja > 0 ? ` (${r.deja} déjà relancé${pluriel(r.deja)} aujourd'hui)` : ""}.` }
          : { statut: "info", texte: "Les évaluateurs sélectionnés ont déjà été relancés aujourd'hui." });
        setCoches(new Set());
      } else setMessage({ statut: "erreur", texte: r.statut === "echec" ? r.message : ERR });
    } catch { setMessage({ statut: "erreur", texte: ERR }); } finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <ul className={s.cartesEvaluateurs}>
        {evaluateurs.map((m) => {
          const faits = Math.max(0, m.total - m.restants);
          const pc = m.total > 0 ? Math.round((faits / m.total) * 100) : 0;
          return (
            <li key={m.id} className={s.carteEvaluateur}>
              {peutRelancer
                ? <Choix checked={coches.has(m.id)} onChange={() => basculer(m.id)}><strong>{m.nom}</strong></Choix>
                : <strong>{m.nom}</strong>}
              <Badge statut="attention">{m.restants} sur {m.total} à terminer</Badge>
              <span className={s.piste} role="progressbar" aria-label={`Avancement de ${m.nom}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc}>
                <span className={s.remplissage} style={{ width: `${pc}%` }} />
              </span>
              <span className={s.meta}>{faits} terminé{pluriel(faits)} sur {m.total}</span>
            </li>
          );
        })}
      </ul>
      {peutRelancer && (
        <div className={s.actions}>
          <Bouton variante="secondaire" compact onClick={() => setCoches(coches.size === evaluateurs.length ? new Set() : new Set(evaluateurs.map((m) => m.id)))}>{coches.size === evaluateurs.length ? "Tout désélectionner" : "Tout sélectionner"}</Bouton>
          <Bouton variante="principal" compact disabled={coches.size === 0} enCours={occupe} onClick={relancer}>Relancer les évaluateurs sélectionnés ({coches.size})</Bouton>
        </div>
      )}
      <div aria-live="polite">{message && <Banniere statut={message.statut}><p>{message.texte}</p></Banniere>}</div>
    </div>
  );
}
