"use client";
/**
 * « Changer d'évaluateur » (RG-ENT-89, matrice 11.14 PIL-01 à 06) : RH en vue RH seulement. Le navigateur envoie un choix (nouvel évaluateur, motif,
 * commentaire) ; l'évaluateur affiché sert de garde contre un changement simultané ; tout le reste est relu et contrôlé sur le serveur.
 */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { actionChoixReaffectation, actionReaffecterEvaluateur } from "@/app/(app)/entretiens/actions";
import { Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { MOTIFS_REAFFECTATION, COMMENTAIRE_MAX, type ChoixReaffectation } from "@/lib/entretiens/piloter-libelles";
import c from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été changé. Vérifie ta connexion, puis réessaie.";

export default function ChangerEvaluateur({ id, evalue, evaluateur }: { id: string; evalue: string; evaluateur: { id: number; nom: string } }) {
  const routeur = useRouter();
  const [choix, setChoix] = useState<ChoixReaffectation | null>(null);
  const [nouveau, setNouveau] = useState("");
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);

  function fermer() { setChoix(null); setNouveau(""); setMotif(""); setCommentaire(""); declencheur.current?.focus(); }
  async function ouvrir() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionChoixReaffectation(id);
      if (r.statut === "ok") { setChoix(r.choix); setNouveau(String(r.choix.possibles[0]?.id ?? "")); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  async function confirmer() {
    if (occupe || !choix) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionReaffecterEvaluateur(id, Number(nouveau), motif, commentaire, choix.actuel.id);
      if (r.statut === "ok") {
        const nom = choix.possibles.find((p) => String(p.id) === nouveau)?.nom ?? "le nouvel évaluateur";
        fermer(); setMessage({ ok: true, texte: `C'est fait : ${choix.evalue} sera évalué(e) par ${nom}. L'entretien et ses saisies n'ont pas changé.` });
        routeur.refresh();
      } else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  const pret = nouveau !== "" && motif !== "" && (motif !== "erreur_affectation" || commentaire.trim().length > 0);
  return (
    <>
      <Bouton ref={declencheur} variante="secondaire" compact enCours={occupe && !choix} data-testid="bouton-changer-evaluateur" aria-label={`Changer d'évaluateur de ${evalue}`} onClick={ouvrir}>Changer d&apos;évaluateur</Bouton>
      {message && <p className="legende" role="status" aria-live="polite" data-ok={message.ok ? "1" : "0"}>{message.texte}</p>}
      {choix && (
        <dialog
          className={c.modalePilotage} aria-labelledby={`titre-reaff-${id}`} data-testid="modale-evaluateur"
          ref={(el) => { if (el && !el.open) el.showModal(); }}
          onCancel={(e) => { e.preventDefault(); fermer(); }}
        >
          <div className={c.modaleCorps}>
            <h2 id={`titre-reaff-${id}`}>Changer l&apos;évaluateur de {choix.evalue}</h2>
            <p className="legende">Évaluateur actuel : {choix.actuel.nom}. L&apos;entretien, ses saisies et son statut ne changent pas.</p>
            {choix.possibles.length === 0 ? (
              <p role="alert">Aucun évaluateur disponible. Vérifie les contrats des managers.</p>
            ) : (
              <>
                <Selecteur id={`nouvel-${id}`} libelle="Nouvel évaluateur" obligatoire ordreFixe value={nouveau} onChange={(e) => setNouveau(e.target.value)} data-testid="select-nouvel-evaluateur">
                  {choix.possibles.map((p) => <option key={p.id} value={p.id}>{p.nom}{p.propose ? " (proposé : il encadre l'évaluateur actuel)" : ""}</option>)}
                </Selecteur>
                <Selecteur id={`motif-${id}`} libelle="Pourquoi ?" obligatoire ordreFixe value={motif} onChange={(e) => setMotif(e.target.value)} data-testid="select-motif-evaluateur">
                  <option value="">Choisis un motif</option>
                  {MOTIFS_REAFFECTATION.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
                </Selecteur>
                <div>
                  <ZoneTexte id={`com-${id}`} libelle="Commentaire" aide={motif === "erreur_affectation" ? "Obligatoire pour ce motif." : "Facultatif."} maxLength={COMMENTAIRE_MAX} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
                  <p className={c.compteurCommentaire}>{commentaire.length} / {COMMENTAIRE_MAX}</p>
                </div>
              </>
            )}
            <div className={c.modaleActions}>
              <Bouton variante="secondaire" onClick={fermer}>Annuler</Bouton>
              {choix.possibles.length > 0 && <Bouton enCours={occupe} disabled={!pret} onClick={confirmer}>Confirmer le changement</Bouton>}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
