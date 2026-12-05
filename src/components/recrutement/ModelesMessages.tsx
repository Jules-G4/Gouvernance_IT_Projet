"use client";
/**
 * RG-REC-120 (D-282) : messages au candidat à copier ou à ouvrir dans sa messagerie, selon l'étape. Réservé au RH gestionnaire
 * (fiche modifiable, vue RH) ; aucun envoi par l'application, aucune note ni appréciation reprise. Le refus garde ModelesRefus (D-090).
 */
import { useState } from "react";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { MENTION_NON_ENVOYE, MENTION_RELIRE } from "@/lib/recrutement/modeles-refus";
import { lienMessagerie, modelesEtape, prochainEntretien } from "@/lib/recrutement/modeles-messages";
import type { FicheVue } from "@/lib/recrutement/fiche";
import s from "./recrutement.module.css";

export default function ModelesMessages({ fiche, poste }: { fiche: FicheVue; poste: string }) {
  const [copie, setCopie] = useState<string | null>(null);
  const [echec, setEchec] = useState(false);
  const e = prochainEntretien(fiche.entretiens, new Date());
  const modeles = modelesEtape(fiche.colonne, {
    prenom: fiche.prenom, nom: fiche.nom, poste,
    entretien: e ? { debut: e.debut, type: e.type, lienVisio: e.lienVisio } : null,
    delaiReponse: fiche.suiviOffre?.delai ?? null,
  });
  if (!modeles.length) return null;
  async function copier(id: string, texte: string) {
    setEchec(false);
    try { await navigator.clipboard.writeText(texte); setCopie(id); } catch { setCopie(null); setEchec(true); }
  }
  return (
    <section aria-labelledby="h-modeles-messages">
      <h3 id="h-modeles-messages">Message au candidat</h3>
      <p><strong>{MENTION_RELIRE}</strong> <span className="legende">{MENTION_NON_ENVOYE}</span></p>
      <div className={s.pile}>
        {modeles.map((m) => (
          <Repliable key={m.id} resume={m.libelle}>
            <div className={s.pile}>
              <p className="legende">Objet : {m.objet}</p>
              <ZoneTexte id={`message-${m.id}`} libelle={`Texte du message « ${m.libelle} »`} libelleMasque readOnly rows={10} value={m.texte} />
              <div className={s.actions}>
                <Bouton variante="secondaire" compact onClick={() => copier(m.id, m.texte)} aria-label={`Copier le message « ${m.libelle} »`}>{copie === m.id ? "Copié" : "Copier"}</Bouton>
                {fiche.email && <a className={classeBouton({ variante: "secondaire", compact: true, children: null })} href={lienMessagerie(fiche.email, m)}>Ouvrir dans ma messagerie</a>}
              </div>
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
