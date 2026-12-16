"use client";
/**
 * RG-REC-120 (D-282) + RG-REC-126/127 (D-293, D-437) : mails au candidat selon l'étape. Un bouton « Envoyer le mail » envoie le texte du modèle,
 * personnalisé (prénom, nom, poste, entretien), puis l'écran affiche « Mail déjà envoyé le … » (un renvoi reste possible, explicite). Réservé au RH gestionnaire.
 * Le texte reste consultable et modifiable avant l'envoi (créneaux ou adresse à compléter). Aucune note ni appréciation reprise.
 */
import { useEffect, useState, useTransition } from "react";
import { Banniere, Bouton, Repliable, ZoneTexte } from "@/components/ui/base";
import { actionEnvoyerMailAuto, actionEnvoyerMessageCandidat, actionMailsEnvoyes } from "@/app/(app)/recrutement/actions";
import { modelesEtape, prochainEntretien, signer } from "@/lib/recrutement/modeles-messages";
import { dateFr } from "@/lib/recrutement/regles";
import type { FicheVue } from "@/lib/recrutement/fiche";
import s from "./recrutement.module.css";

export default function ModelesMessages({ fiche, poste, onEnvoye }: { fiche: FicheVue; poste: string; onEnvoye?: () => Promise<void> }) {
  const [textes, setTextes] = useState<Record<string, string>>({});
  const [envoyes, setEnvoyes] = useState<Record<string, { le: string; nb: number }>>({});
  const [retour, setRetour] = useState<{ statut: "succes" | "erreur"; texte: string } | null>(null);
  const [envoi, demarrer] = useTransition();
  const e = prochainEntretien(fiche.entretiens, new Date());
  const modeles = modelesEtape(fiche.colonne, {
    prenom: fiche.prenom, nom: fiche.nom, poste,
    entretien: e ? { debut: e.debut, type: e.type, lienVisio: e.lienVisio } : null,
    delaiReponse: fiche.suiviOffre?.delai ?? null,
  }).map((m) => ({ ...m, texte: fiche.signataire ? signer(m.texte, fiche.signataire) : m.texte })); // D-554 : la signature affichée est déjà celle du RH connecté
  useEffect(() => {
    if (!modeles.length) return;
    let actif = true;
    actionMailsEnvoyes(fiche.id).then((r) => { if (actif && "statut" in r && r.statut === "ok" && "envoyes" in r) setEnvoyes(r.envoyes); }).catch(() => undefined);
    return () => { actif = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiche.id, modeles.length]);
  if (!modeles.length) return null;
  function envoyer(id: string, defaut: string, renvoyer: boolean) {
    setRetour(null);
    demarrer(async () => {
      const modifie = textes[id] !== undefined && textes[id] !== defaut;
      const r = modifie ? await actionEnvoyerMessageCandidat(fiche.id, id, textes[id]) : await actionEnvoyerMailAuto(fiche.id, id, renvoyer);
      if ("statut" in r && r.statut === "ok" && "mode" in r) {
        const pj = r.invitation ? " avec l'invitation au calendrier (.ics)" : "pdf" in r && r.pdf ? " avec l'offre de contrat (PDF)" : "";
        setEnvoyes((x) => ({ ...x, [id]: { le: new Date().toISOString(), nb: (x[id]?.nb ?? 0) + 1 } }));
        setRetour({ statut: "succes", texte: r.mode === "demo" ? `Mode démonstration : le mail${pj} est enregistré, aucun envoi réel (service d'envoi non configuré).` : `Mail envoyé à ${fiche.email}${pj}.` });
        await onEnvoye?.();
      } else if ("code" in r && r.code === "REC_MAIL_DEJA") {
        setRetour({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Ce mail a déjà été envoyé." });
        actionMailsEnvoyes(fiche.id).then((x) => { if ("statut" in x && x.statut === "ok" && "envoyes" in x) setEnvoyes(x.envoyes); }).catch(() => undefined);
      } else setRetour({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Envoi impossible." });
    });
  }
  return (
    <section aria-labelledby="h-modeles-messages" className={s.blocFiche}>
      <h3 id="h-modeles-messages">Mails au candidat</h3>
      <p className="legende">Le mail est personnalisé (prénom, nom, poste, entretien) et signé à votre nom. {fiche.email ? `Il part à ${fiche.email}.` : "Ajoutez l'adresse e-mail du candidat pour l'envoyer."}</p>
      <div className={s.pile}>
        {modeles.map((m) => {
          const deja = envoyes[m.id];
          return (
            <div key={m.id} className={s.pile}>
              <div className={s.actions}>
                <strong>{m.libelle}</strong>
                {deja
                  ? <><span className="legende" role="status">Mail déjà envoyé le {dateFr(deja.le.slice(0, 10))}{deja.nb > 1 ? ` (${deja.nb} fois)` : ""}</span>
                    <Bouton variante="secondaire" compact disabled={envoi || !fiche.email} onClick={() => envoyer(m.id, m.texte, true)} aria-label={`Renvoyer le mail « ${m.libelle} »`}>Renvoyer</Bouton></>
                  : <Bouton compact disabled={envoi || !fiche.email} onClick={() => envoyer(m.id, m.texte, false)} aria-label={`Envoyer le mail « ${m.libelle} » au candidat`}>{envoi ? "Envoi…" : "Envoyer le mail"}</Bouton>}
              </div>
              <Repliable resume="Voir le mail (relire ou modifier avant l'envoi)" id={`message-candidat-${m.id}`}>
                <div className={s.pile}>
                  <p className="legende">Objet : {m.objet}</p>
                  <ZoneTexte id={`message-${m.id}`} libelle={`Texte du mail « ${m.libelle} »`} libelleMasque rows={10} value={textes[m.id] ?? m.texte} onChange={(ev) => setTextes((t) => ({ ...t, [m.id]: ev.target.value }))} aide={m.texte.includes("[") ? "Complétez les éléments entre crochets [ ] avant l'envoi." : undefined} />
                  {m.id === "confirmation" && e && <p className="legende">L&apos;invitation au calendrier (.ics) de l&apos;entretien est jointe au mail.</p>}
                  {m.id === "offre" && <p className="legende">L&apos;offre de contrat (PDF) est jointe automatiquement quand le contrat le permet (CDI, CDD…).</p>}
                </div>
              </Repliable>
            </div>
          );
        })}
      </div>
      <div role="status" aria-live="polite">
        {retour && <Banniere statut={retour.statut === "succes" ? "succes" : "erreur"}><p>{retour.texte}</p></Banniere>}
      </div>
    </section>
  );
}
