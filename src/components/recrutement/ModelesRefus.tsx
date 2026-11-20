"use client";
/**
 * Modèles de message de refus à copier (D-090). Affichés seulement pour une candidature en « Refusé », dans la fiche que seuls le RH et le manager
 * rattaché peuvent ouvrir (contrôle serveur). Aucun envoi d'e-mail ; le motif interne et le commentaire RH ne sont jamais repris.
 */
import { useState } from "react";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import { MENTION_NON_ENVOYE, MENTION_RELIRE, modelesRefus } from "@/lib/recrutement/modeles-refus";
import s from "./recrutement.module.css";

export default function ModelesRefus({ prenom, nom, poste }: { prenom: string; nom: string; poste: string }) {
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
      <h3 id="h-modeles-refus">Message de refus à copier</h3>
      <p><strong>{MENTION_RELIRE}</strong> <span className="legende">{MENTION_NON_ENVOYE}</span></p>
      <div className={s.pile}>
        {modeles.map((m) => (
          <Repliable key={m.id} resume={m.libelle}>
            <div className={s.pile}>
              <ZoneTexte id={`modele-${m.id}`} libelle={`Texte du modèle « ${m.libelle} »`} libelleMasque readOnly rows={12} value={m.texte} />
              <div><Bouton variante="secondaire" compact onClick={() => copier(m.id, m.texte)} aria-label={`Copier le modèle « ${m.libelle} »`}>{copie === m.id ? "Copié" : "Copier"}</Bouton></div>
            </div>
          </Repliable>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {copie && <p className="legende">Texte copié. {MENTION_RELIRE}</p>}
        {echec && <Banniere statut="attention"><p>La copie n&apos;a pas fonctionné. Sélectionne le texte dans la zone, puis copie-le avec Ctrl+C (Cmd+C sur Mac).</p></Banniere>}
      </div>
    </section>
  );
}
