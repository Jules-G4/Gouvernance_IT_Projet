"use client";
/**
 * Modèles de message de refus à copier (D-090). Affichés seulement pour une candidature en « Refusé », dans la fiche que seuls le RH et le manager
 * rattaché peuvent ouvrir (contrôle serveur). Aucun envoi d'e-mail ; le motif interne et le commentaire RH ne sont jamais repris.
 */
import { useState } from "react";
import { actionEnvoyerMailAuto } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import { MENTION_NON_ENVOYE, MENTION_RELIRE, modelesRefus } from "@/lib/recrutement/modeles-refus";
import s from "./recrutement.module.css";

/** `carteId` n'est donné qu'au RH gestionnaire (le serveur relit le droit) : il active « Envoyer le mail » (D-555). */
export default function ModelesRefus({ prenom, nom, poste, carteId }: { prenom: string; nom: string; poste: string; carteId?: string }) {
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);
  async function envoyer(id: string) {
    if (!carteId) return;
    setEnvoi(id); setRetour(null);
    try {
      const r = await actionEnvoyerMailAuto(carteId, id === "direct" ? "refus_direct" : "refus_apres_entretien", false);
      if ("statut" in r && r.statut === "ok" && "mode" in r) setRetour({ ok: true, texte: r.mode === "demo" ? "Mode démonstration : le mail est enregistré, aucun envoi réel." : "Mail de refus envoyé." });
      else setRetour({ ok: false, texte: "code" in r && r.code === "REC_MAIL_DEJA" ? "Ce mail a déjà été envoyé." : "message" in r && typeof r.message === "string" ? r.message : "Envoi impossible. Le mail n'est pas parti." });
    } catch { setRetour({ ok: false, texte: "Envoi impossible. Le mail n'est pas parti." }); } finally { setEnvoi(null); }
  }
  const [copie, setCopie] = useState<string | null>(null);
  const [echec, setEchec] = useState(false);
  const modeles = modelesRefus({ prenom, nom, poste });
  async function copier(id: string, texte: string) {
    setEchec(false);
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(id);
    } catch {
      setCopie(null); setEchec(true);
    }
  }
  return (
    <section aria-labelledby="h-modeles-refus">
      <h3 id="h-modeles-refus">Message de refus</h3>
      <p><strong>{MENTION_RELIRE}</strong> <span className="legende">{MENTION_NON_ENVOYE}</span></p>
      <div className={s.pile}>
        {modeles.map((m) => (
          <Repliable key={m.id} resume={m.libelle}>
            <div className={s.pile}>
              <ZoneTexte id={`modele-${m.id}`} libelle={`Texte du modèle « ${m.libelle} »`} libelleMasque readOnly rows={12} value={m.texte} />
              <div className={s.actions}>
                {carteId && <Bouton compact disabled={envoi !== null} onClick={() => envoyer(m.id)} aria-label={`Envoyer le mail « ${m.libelle} » au candidat`}>{envoi === m.id ? "Envoi…" : "Envoyer le mail"}</Bouton>}
                <Bouton variante="secondaire" compact onClick={() => copier(m.id, m.texte)} aria-label={`Copier le modèle « ${m.libelle} »`}>{copie === m.id ? "Copié" : "Copier"}</Bouton></div>
            </div>
          </Repliable>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {retour && <Banniere statut={retour.ok ? "succes" : "erreur"}><p>{retour.texte}</p></Banniere>}
        {copie && <p className="legende">Texte copié. {MENTION_RELIRE}</p>}
        {echec && <Banniere statut="attention"><p>La copie n&apos;a pas fonctionné. Sélectionne le texte dans la zone, puis copie-le avec Ctrl+C (Cmd+C sur Mac).</p></Banniere>}
      </div>
    </section>
  );
}
