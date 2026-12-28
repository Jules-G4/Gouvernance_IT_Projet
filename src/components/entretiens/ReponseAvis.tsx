"use client";
/**
 * Vue limitée de la personne sollicitée (RG-ENT-99, matrice 11.15 AVI-06, 07) : bilan, souhaits selon sa position, une zone de commentaire.
 * Rien d'autre n'est affiché ni modifiable ; le serveur refait tous les contrôles (demande à son nom, statut, « Vu », longueur).
 */
import { useState } from "react";
import { actionRepondreAvis } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, ZoneTexte } from "@/components/ui/base";
import { AVIS_BANDEAU_BILAN, AVIS_BANDEAU_COMPLET, AVIS_MAX, type VueAvis } from "@/lib/entretiens/avis-libelles";
import { HORIZONS_SOUHAIT, TYPES_SOUHAIT } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie.";
const jour = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export default function ReponseAvis({ vue }: { vue: VueAvis }) {
  const [texte, setTexte] = useState(vue.commentaire ?? "");
  const [envoye, setEnvoye] = useState<string | null>(vue.reponduLe);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const sh = vue.souhaits;
  async function envoyer() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionRepondreAvis(vue.entretienId, texte);
      if (r.statut === "ok") { setEnvoye(new Date().toISOString().slice(0, 10)); setMessage({ ok: true, texte: `Avis envoyé. ${vue.demandeur} peut le lire.` }); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cet avis." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <Banniere statut="info" icone="oeil">{vue.souhaitsVisibles ? AVIS_BANDEAU_COMPLET : AVIS_BANDEAU_BILAN}</Banniere>
      <section aria-labelledby="avis-bilan-t" className={s.pile} data-testid="avis-bilan"><h3 id="avis-bilan-t">Bilan de l&apos;année</h3><p className={s.note}>{vue.bilan || "Pas encore rédigé."}</p></section>
      {vue.souhaitsVisibles && (
        <section aria-labelledby="avis-souhaits-t" className={s.pile} data-testid="avis-souhaits"><h3 id="avis-souhaits-t">Souhaits d&apos;évolution</h3>
          {!sh || (!sh.type && !sh.horizon && !sh.poste && !sh.competences && !sh.commentaire) ? <p className={s.note}>Aucun souhait exprimé.</p> : (
            <p className={s.note}>{[sh.type ? TYPES_SOUHAIT[sh.type as keyof typeof TYPES_SOUHAIT] : "", sh.horizon ? `horizon ${HORIZONS_SOUHAIT[sh.horizon as keyof typeof HORIZONS_SOUHAIT]}` : "", sh.poste ? `poste visé : ${sh.poste}` : "", sh.competences ? `compétences à développer : ${sh.competences}` : "", sh.commentaire].filter(Boolean).join(" · ")}</p>
          )}
        </section>
      )}
      <section aria-labelledby="avis-ton-t" className={s.pile}>
        <h3 id="avis-ton-t">Ton avis</h3>
        <ZoneTexte id="avis-commentaire" libelle="Ton avis" libelleMasque maxLength={AVIS_MAX} rows={6} value={texte} onChange={(e) => setTexte(e.target.value)} data-testid="avis-commentaire" aria-describedby="avis-compteur" />
        <p id="avis-compteur" className="legende" aria-live="polite">{texte.length} / {AVIS_MAX.toLocaleString("fr-FR")}</p>
        <div className={s.avisLigne}>
          <Bouton enCours={occupe} disabled={texte.trim().length === 0} data-testid="avis-envoyer" onClick={envoyer}>Envoyer mon avis</Bouton>
          {envoye && <Badge statut="succes">Avis envoyé le {jour(envoye)}</Badge>}
        </div>
        {message && <p className="legende" role={message.ok ? "status" : "alert"} data-ok={message.ok ? "1" : "0"}>{message.texte}</p>}
      </section>
    </div>
  );
}
