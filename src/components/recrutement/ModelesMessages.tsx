"use client";
/**
 * RG-REC-120 (D-282) : messages au candidat selon l'étape. Réservé au RH gestionnaire (fiche modifiable, vue RH) ; aucune note
 * ni appréciation reprise. Le refus garde ModelesRefus (D-090).
 * RG-REC-126 (D-293) : le texte est modifiable et s'envoie depuis la fiche ; la confirmation d'entretien joint l'invitation .ics.
 */
import { useState, useTransition } from "react";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { MENTION_RELIRE } from "@/lib/recrutement/modeles-refus";
import { actionEnvoyerMessageCandidat } from "@/app/(app)/recrutement/actions";
import { lienMessagerie, modelesEtape, prochainEntretien } from "@/lib/recrutement/modeles-messages";
import type { FicheVue } from "@/lib/recrutement/fiche";
import s from "./recrutement.module.css";

export default function ModelesMessages({ fiche, poste, onEnvoye }: { fiche: FicheVue; poste: string; onEnvoye?: () => Promise<void> }) {
  const [copie, setCopie] = useState<string | null>(null);
  const [echec, setEchec] = useState(false);
  const [textes, setTextes] = useState<Record<string, string>>({});
  const [retour, setRetour] = useState<{ statut: "succes" | "erreur"; texte: string } | null>(null);
  const [envoi, demarrer] = useTransition();
  const e = prochainEntretien(fiche.entretiens, new Date());
  const modeles = modelesEtape(fiche.colonne, {
    prenom: fiche.prenom, nom: fiche.nom, poste,
    entretien: e ? { debut: e.debut, type: e.type, lienVisio: e.lienVisio } : null,
    delaiReponse: fiche.suiviOffre?.delai ?? null,
  });
  if (!modeles.length) return null;
  function envoyer(id: string, texte: string) {
    setRetour(null); setCopie(null);
    demarrer(async () => {
      const r = await actionEnvoyerMessageCandidat(fiche.id, id, texte);
      if ("statut" in r && r.statut === "ok" && "mode" in r) {
        const pj = r.invitation ? " avec l'invitation au calendrier (.ics)" : "pdf" in r && r.pdf ? " avec l'offre de contrat (PDF)" : "";
        setRetour({ statut: "succes", texte: r.mode === "demo" ? `Mode démonstration : le courriel${pj} est enregistré, aucun envoi réel (service d'envoi non configuré).` : `Courriel envoyé à ${fiche.email}${pj}.` });
        await onEnvoye?.();
      } else setRetour({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Envoi impossible." });
    });
  }
  async function copier(id: string, texte: string) {
    setEchec(false);
    try { await navigator.clipboard.writeText(texte); setCopie(id); } catch { setCopie(null); setEchec(true); }
  }
  return (
    <section aria-labelledby="h-modeles-messages" className={s.blocFiche}>
      <h3 id="h-modeles-messages">Message au candidat</h3>
      <p><strong>{MENTION_RELIRE}</strong> <span className="legende">Complète les éléments entre crochets [ ] ; ta signature est ajoutée à l&apos;envoi.</span></p>
      <div className={s.pile}>
        {modeles.map((m) => (
          <Repliable key={m.id} resume={m.libelle} id={`message-candidat-${m.id}`}>
            <div className={s.pile}>
              <p className="legende">Objet : {m.objet}</p>
              <ZoneTexte id={`message-${m.id}`} libelle={`Texte du message « ${m.libelle} »`} libelleMasque rows={10} value={textes[m.id] ?? m.texte} onChange={(ev) => setTextes((t) => ({ ...t, [m.id]: ev.target.value }))} />
              {m.id === "confirmation" && e && <p className="legende">L&apos;invitation au calendrier (.ics) de l&apos;entretien est jointe au courriel.</p>}
              {m.id === "offre" && <p className="legende">L&apos;offre de contrat (PDF) est jointe automatiquement quand le contrat le permet (CDI, CDD…).</p>}
              <div className={s.actions}>
                {fiche.email && <Bouton compact disabled={envoi} onClick={() => envoyer(m.id, textes[m.id] ?? m.texte)} aria-label={`Envoyer le message « ${m.libelle} » au candidat`}>{envoi ? "Envoi…" : "Envoyer au candidat"}</Bouton>}
                <Bouton variante="secondaire" compact onClick={() => copier(m.id, textes[m.id] ?? m.texte)} aria-label={`Copier le message « ${m.libelle} »`}>{copie === m.id ? "Copié" : "Copier"}</Bouton>
                {fiche.email && <a className={classeBouton({ variante: "secondaire", compact: true, children: null })} href={lienMessagerie(fiche.email, { ...m, texte: textes[m.id] ?? m.texte })}>Ouvrir dans ma messagerie</a>}
              </div>
            </div>
          </Repliable>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {retour && <Banniere statut={retour.statut === "succes" ? "succes" : "erreur"}><p>{retour.texte}</p></Banniere>}
        {copie && <p className="legende">Texte copié. {MENTION_RELIRE}</p>}
        {echec && <Banniere statut="attention"><p>La copie n&apos;a pas fonctionné. Sélectionne le texte dans la zone, puis copie-le avec Ctrl+C (Cmd+C sur Mac).</p></Banniere>}
      </div>
    </section>
  );
}
