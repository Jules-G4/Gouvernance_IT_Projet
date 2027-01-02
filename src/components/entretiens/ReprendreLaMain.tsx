"use client";
/**
 * « Reprendre la main » (RG-ENT-90, PIL-07) : l'évaluateur rouvre un entretien Soumis tant que la personne n'a pas validé « Vu et pris connaissance ».
 * Le bouton n'est affiché que si le serveur l'autorise (droits.reprendre) ; le serveur revérifie le rôle, le statut et « Vu » à l'appel.
 */
import { useRef, useState } from "react";
import { actionReprendreMain } from "@/app/(app)/entretiens/actions";
import { Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { COMMENTAIRE_MAX, MOTIFS_REPRISE } from "@/lib/entretiens/piloter-libelles";
import c from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : l'entretien n'a pas été rouvert. Vérifie ta connexion, puis réessaie.";

export default function ReprendreLaMain({ id, evalue, apres }: { id: string; evalue: string; apres: () => void | Promise<void> }) {
  const [ouvert, setOuvert] = useState(false);
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [erreurMotif, setErreurMotif] = useState<string | null>(null);
  const declencheur = useRef<HTMLButtonElement>(null);
  function fermer() { setOuvert(false); setErreurMotif(null); setMotif(""); setCommentaire(""); setErreur(null); declencheur.current?.focus(); }
  async function confirmer() {
    if (occupe) return;
    if (motif === "") { setErreurMotif("Choisis un motif pour rouvrir l'entretien."); return; }
    setOccupe(true); setErreur(null);
    try {
      const r = await actionReprendreMain(id, motif, commentaire);
      if (r.statut === "ok") { fermer(); await apres(); }
      else setErreur(r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action.");
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  return (
    <>
      <Bouton ref={declencheur} variante="discret" data-testid="bouton-reprendre-main" onClick={() => setOuvert(true)}>Reprendre la main</Bouton>
      {ouvert && (
        <dialog className={c.modalePilotage} aria-labelledby={`titre-reprise-${id}`} data-testid="modale-reprise" ref={(el) => { if (el && !el.open) el.showModal(); }} onCancel={(e) => { e.preventDefault(); fermer(); }}>
          <div className={c.modaleCorps}>
            <h2 id={`titre-reprise-${id}`}>Pourquoi rouvrir l&apos;entretien ?</h2>
            <p className="legende">Le parcours de {evalue} montre que l&apos;entretien est rouvert, mais aucune notification n&apos;est envoyée avant que tu le renvoies. {evalue} devra le relire avant de signer. Tes saisies sont conservées.</p>
            <Selecteur id={`motif-reprise-${id}`} libelle="Motif" obligatoire ordreFixe value={motif} erreur={erreurMotif ?? undefined} onChange={(e) => { setMotif(e.target.value); setErreurMotif(null); }}>
              <option value="">Choisis un motif</option>
              {MOTIFS_REPRISE.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
            </Selecteur>
            <div>
              <ZoneTexte id={`com-reprise-${id}`} libelle="Commentaire" aide="Facultatif." maxLength={COMMENTAIRE_MAX} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
              <p className={c.compteurCommentaire}>{commentaire.length} / {COMMENTAIRE_MAX}</p>
            </div>
            {erreur && <p role="alert">{erreur}</p>}
            <div className={c.modaleActions}>
              <Bouton variante="secondaire" onClick={fermer}>Annuler</Bouton>
              <Bouton enCours={occupe} onClick={confirmer}>Rouvrir l&apos;entretien</Bouton>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
