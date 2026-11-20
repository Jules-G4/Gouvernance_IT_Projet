"use client";
/** Relancer en masse les évaluateurs en retard (RG-ENT-24, RH_ADMIN en vue RH) : une relance par évaluateur et par jour, dans l'application, sans courriel. */
import { useState } from "react";
import { actionRelancerEvaluateurs } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton } from "@/components/ui/base";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : aucune relance n'est partie. Vérifie ta connexion, puis réessaie.";

export default function RelancerEvaluateurs({ id }: { id: string }) {
  const [message, setMessage] = useState<{ statut: "succes" | "info" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function relancer() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionRelancerEvaluateurs(id);
      if (r.statut === "ok") {
        const n = r.envoyees; const d = r.deja;
        setMessage(n > 0
          ? { statut: "succes", texte: `${n} évaluateur${n > 1 ? "s" : ""} relancé${n > 1 ? "s" : ""}${d > 0 ? ` (${d} déjà relancé${d > 1 ? "s" : ""} aujourd'hui)` : ""}. Chacun voit une relance avec le nombre de ses entretiens en retard.` }
          : { statut: "info", texte: "Tous les évaluateurs en retard ont déjà été relancés aujourd'hui. Aucune seconde relance n'est envoyée." });
      } else setMessage({ statut: "erreur", texte: r.statut === "echec" ? r.message : ERR });
    } catch { setMessage({ statut: "erreur", texte: ERR }); } finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <div className={s.actions}>
        <Bouton variante="secondaire" onClick={relancer} disabled={occupe}>Relancer les évaluateurs</Bouton>
        <span className="legende">Une relance par évaluateur et par jour, dans l&apos;application (aucun courriel).</span>
      </div>
      <div aria-live="polite">{message && <Banniere statut={message.statut}><p>{message.texte}</p></Banniere>}</div>
    </div>
  );
}
