"use client";
/**
 * RG-REC-127 (D-437) : mails automatiques en masse. On filtre (offre, mail, « pas encore envoyés »), on coche, on confirme : un mail personnalisé part à chaque personne.
 * Les mails déjà envoyés ne sont pas cochables ; ceux à compléter (créneaux, adresse) ou sans adresse e-mail sont signalés. Le serveur revérifie tout.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnvoyerMailsEnMasse } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, EnTetePage, EtatVide, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { MAX_MAILS_MASSE } from "@/lib/recrutement/mails-masse-limite";
import type { LigneMail } from "@/lib/recrutement/mails-masse";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const cle = (l: LigneMail) => `${l.carteId}|${l.modeleId}`;
const ERREUR = "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie. Rien n'a été envoyé.";

export default function MailsMasseClient({ lignes, mode, embarque = false }: { lignes: LigneMail[]; mode: "reel" | "demo"; /** D-564 : affiché dans la page d'une offre (lignes déjà limitées à cette offre : ni titre, ni choix d'offre). */ embarque?: boolean }) {
  const routeur = useRouter();
  const [offre, setOffre] = useState("");
  const [modele, setModele] = useState("");
  const [seulementAFaire, setSeulementAFaire] = useState(true);
  const [coches, setCoches] = useState<Set<string>>(new Set());
  const [confirmer, setConfirmer] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);

  const offres = [...new Map(lignes.map((l) => [l.offreId, l.offre])).entries()].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  const modeles = [...new Map(lignes.map((l) => [l.modeleId, l.libelle])).entries()].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  const visibles = lignes.filter((l) => (!offre || l.offreId === offre) && (!modele || l.modeleId === modele) && (!seulementAFaire || !l.envoyeLe));
  const envoyables = visibles.filter((l) => !l.envoyeLe && !l.blocage);
  const selection = envoyables.filter((l) => coches.has(cle(l)));
  const toutCoche = envoyables.length > 0 && selection.length === envoyables.length;
  const trop = selection.length > MAX_MAILS_MASSE;
  const basculer = (k: string) => setCoches((c) => { const n = new Set(c); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  async function envoyer() {
    setOccupe(true); setErreur(null);
    try {
      const r = await actionEnvoyerMailsEnMasse(selection.map((l) => ({ carteId: l.carteId, modeleId: l.modeleId })));
      if ("statut" in r && r.statut === "ok" && "envoyes" in r) {
        const reste = r.dejaEnvoyes + r.bloques + r.echecs;
        setMessage({ type: reste ? "erreur" : "succes", texte: `${mode === "demo" ? "Mode démonstration : " : ""}${r.envoyes} mail${r.envoyes > 1 ? "s" : ""} ${mode === "demo" ? "enregistré" : "envoyé"}${r.envoyes > 1 ? "s" : ""}.${r.dejaEnvoyes ? ` ${r.dejaEnvoyes} déjà envoyé${r.dejaEnvoyes > 1 ? "s" : ""} (ignoré${r.dejaEnvoyes > 1 ? "s" : ""}).` : ""}${r.bloques ? ` ${r.bloques} à compléter ou sans adresse.` : ""}${r.echecs ? ` ${r.echecs} en échec : réessaie pour ceux-là.` : ""}` });
        setCoches(new Set()); setConfirmer(false);
        routeur.refresh();
      } else if ("statut" in r && r.statut === "session") window.location.assign("/connexion");
      else setErreur("message" in r && typeof r.message === "string" ? r.message : ERREUR);
    } catch { setErreur(ERREUR); }
    setOccupe(false);
  }

  return (
    <div className={s.pile}>
      {!embarque && <EnTetePage titre="Mails aux candidats" ariane={[{ href: "/recrutement", libelle: "Recrutement" }, { libelle: "Mails" }]} />}
      {message && <Toast type={message.type} onFermer={() => setMessage(null)}>{message.texte}</Toast>}
      {mode === "demo" && <Banniere statut="attention"><p>Mode démonstration : le service d&apos;envoi n&apos;est pas encore configuré. Les mails sont enregistrés, aucun mail réel ne part.</p></Banniere>}
      {lignes.length === 0 ? (
        <EtatVide titre="Aucun mail à envoyer pour le moment.">Les mails des candidatures en cours de tes offres publiées apparaîtront ici (accusé de réception, entretien, offre…).</EtatVide>
      ) : (
        <>
          <div className={s.actions}>
            {!embarque && <Selecteur id="mails-offre" libelle="Offre" largeur="auto" value={offre} onChange={(e) => setOffre(e.target.value)}>
              <option value="">Toutes mes offres</option>
              {offres.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
            </Selecteur>}
            <Selecteur id="mails-modele" libelle="Mail" largeur="auto" value={modele} onChange={(e) => setModele(e.target.value)}>
              <option value="">Tous les mails</option>
              {modeles.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
            </Selecteur>
            <label className={s.ligneMasse}><input type="checkbox" checked={seulementAFaire} onChange={(e) => setSeulementAFaire(e.target.checked)} /> Pas encore envoyés</label>
          </div>
          <Carte as="section" aria-labelledby="mails-envoyer" className={s.panneauMasse}>
            <h2 id="mails-envoyer">{selection.length === 0 ? "Choisis des mails" : `${selection.length} mail${selection.length > 1 ? "s" : ""} choisi${selection.length > 1 ? "s" : ""}`}</h2>
            <div className={s.actions}>
              <Bouton disabled={selection.length === 0 || trop} onClick={() => { setErreur(null); setConfirmer(true); }}>Envoyer les mails</Bouton>
              {trop && <span className="legende">{MAX_MAILS_MASSE} mails au plus à la fois.</span>}
            </div>
          </Carte>
          {visibles.length === 0 ? <EtatVide discret titre="Aucun mail avec ces filtres." /> : (
            <div className={s.tableMasse} role="group" aria-label="Mails à envoyer">
              <label className={s.ligneMasse}>
                <input type="checkbox" disabled={envoyables.length === 0} checked={toutCoche} onChange={() => setCoches(toutCoche ? new Set() : new Set(envoyables.map(cle)))} />
                <strong>{toutCoche ? "Tout désélectionner" : `Tout sélectionner (${envoyables.length})`}</strong>
              </label>
              <ul>
                {visibles.map((l) => (
                  <li key={cle(l)}>
                    <label className={s.ligneMasse}>
                      <input type="checkbox" disabled={!!l.envoyeLe || !!l.blocage} checked={coches.has(cle(l))} onChange={() => basculer(cle(l))} aria-label={`Choisir le mail « ${l.libelle} » pour ${l.prenom} ${l.nom}`} />
                      <span className={s.cellulePrincipale}><strong>{l.prenom} {l.nom}</strong><span className={s.meta}>{l.offre} · {l.colonne}</span></span>
                      <Badge statut="neutre">{l.libelle}</Badge>
                      {l.envoyeLe ? <span className={s.meta}>Mail déjà envoyé le {dateFr(l.envoyeLe.slice(0, 10))}</span>
                        : l.blocage === "sans_adresse" ? <span className={s.meta}>Pas d&apos;adresse e-mail</span>
                        : l.blocage === "a_completer" ? <span className={s.meta}>À compléter depuis la fiche (créneaux, adresse)</span> : null}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {confirmer && (
        <FenetreConfirmation titre={`Envoyer ${selection.length} mail${selection.length > 1 ? "s" : ""} ?`} libelleConfirmer="Envoyer les mails" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setConfirmer(false)} onConfirmer={envoyer}>
          {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
          <p>Chaque personne reçoit un mail personnalisé (prénom, nom, poste) signé à ton nom. Un mail déjà envoyé n&apos;est jamais renvoyé. L&apos;envoi ne peut pas être annulé.</p>
        </FenetreConfirmation>
      )}
    </div>
  );
}
