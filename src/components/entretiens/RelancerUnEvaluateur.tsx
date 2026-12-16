"use client";
/** Bouton « Relancer » d'une ligne de « À relancer en premier » (D-496, RG-ENT-24, RH_ADMIN en vue RH) : une relance par campagne en retard et par jour, vue par l'évaluateur dans « À faire maintenant ». Aucun courriel. */
import { useState } from "react";
import { actionRelancerUnEvaluateur } from "@/app/(app)/entretiens/actions";
import { Bouton } from "@/components/ui/base";
import c from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : aucune relance n'est partie. Vérifie ta connexion, puis réessaie.";

export default function RelancerUnEvaluateur({ id, nom, enRetard }: { id: number; nom: string; enRetard: number }) {
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function relancer() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionRelancerUnEvaluateur(id);
      if (r.statut === "ok") setMessage({ ok: true, texte: r.envoyees > 0 ? `${nom} est relancé(e) : le message apparaît sur son accueil.` : `${nom} a déjà été relancé(e) aujourd'hui. Aucune seconde relance n'est envoyée.` });
      else if (r.statut === "aucune") setMessage({ ok: false, texte: `${nom} n'a aucun entretien en retard pour le moment : rien à relancer.` });
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : ERR });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  if (enRetard === 0) return <span className={`legende ${c.pasEnRetard}`}>Pas encore en retard</span>;
  return (
    <>
      <Bouton variante="secondaire" compact enCours={occupe} aria-label={`Relancer ${nom}`} onClick={relancer}>Relancer</Bouton>
      <p className={c.messageRelance} role="status" aria-live="polite" data-ok={message ? (message.ok ? "1" : "0") : undefined}>{message?.texte}</p>
    </>
  );
}
