"use client";
/**
 * D-210/D-219 : « Gérer les refus » d'une offre. On filtre (recherche sans accents ni majuscules ; refus avec ou sans motif), on coche une ou plusieurs personnes SANS motif,
 * on choisit UN motif et on l'applique d'un coup, après confirmation. Le serveur revérifie droits et motif pour chaque candidature.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionPreciserEnMasse } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, EnTetePage, EtatVide, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { normaliser } from "@/lib/recherche";
import type { LigneRefus } from "@/lib/recrutement/motifs-en-masse";
import { dateFr } from "@/lib/recrutement/regles";
import MotifParDefaut, { useMotifDefautInitial } from "./MotifParDefaut";
import s from "./recrutement.module.css";

export default function GererRefusClient({ offre: offreEnCours, lignes, motifs }: { offre: { id: string; intitule: string }; lignes: LigneRefus[]; motifs: string[] }) {
  const routeur = useRouter();
  const [recherche, setRecherche] = useState("");
  const [avec, setAvec] = useState("sans");
  const [coches, setCoches] = useState<Set<string>>(new Set());
  const [motif, setMotif] = useState("");
  useMotifDefautInitial(motif, setMotif);
  const [commentaire, setCommentaire] = useState("");
  const [confirmer, setConfirmer] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const mot = normaliser(recherche.trim());
  const visibles = lignes.filter((l) => (!avec || (avec === "sans" ? l.motif === null : l.motif !== null)) && (!mot || [l.prenom, l.nom, l.motif ?? "", l.etapeAtteinte].some((t) => normaliser(t).includes(mot))));
  const sansMotif = visibles.filter((l) => l.motif === null);
  const selection = sansMotif.filter((l) => coches.has(l.id));
  const toutCoche = sansMotif.length > 0 && selection.length === sansMotif.length;
  const basculer = (id: string) => setCoches((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  async function appliquer() {
    setOccupe(true); setErreur(null);
    try {
      const r = await actionPreciserEnMasse(selection.map((l) => l.id), motif, commentaire);
      if ("statut" in r && r.statut === "ok") {
        setMessage({ type: "succes", texte: `C'est fait ! Le motif « ${motif} » est enregistré pour ${r.faites} personne${r.faites > 1 ? "s" : ""}.${r.ignorees ? ` ${r.ignorees} candidature${r.ignorees > 1 ? "s ont" : " a"} été ignorée${r.ignorees > 1 ? "s" : ""} (déjà précisée${r.ignorees > 1 ? "s" : ""} ou hors de tes offres).` : ""}` });
        setCoches(new Set()); setMotif(""); setCommentaire(""); setConfirmer(false);
        routeur.refresh();
      } else if ("statut" in r && r.statut === "session") window.location.assign("/connexion");
      else setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie.");
    } catch { setErreur("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }

  return (
    <div className={s.pile}>
      <EnTetePage retour={{ href: `/recrutement/offres/${offreEnCours.id}`, className: "lien-autonome", libelle: "Retour à l'offre" }} ariane={[{ href: "/recrutement", libelle: "Recrutement" }, { href: `/recrutement/offres/${offreEnCours.id}`, libelle: offreEnCours.intitule }, { libelle: "Refus à préciser" }]} titre={`Refus à préciser : ${offreEnCours.intitule}`} />
      {message && <Toast type={message.type} onFermer={() => setMessage(null)}>{message.texte}</Toast>}
      {lignes.length === 0 ? (
        <EtatVide titre="Aucun refus sur cette offre.">Les candidatures refusées de cette offre apparaîtront ici, pour préciser un motif ou retirer un refus.</EtatVide>
      ) : (
        <>
          <div className={s.actions}>
            <Champ id="motifs-recherche" libelle="Rechercher" libelleMasque type="search" placeholder="Rechercher : nom, motif, étape…" value={recherche} onChange={(e) => setRecherche(e.target.value)} maxLength={60} autoComplete="off" />
            <Selecteur id="motifs-avec" libelle="Motif" largeur="auto" value={avec} onChange={(e) => setAvec(e.target.value)}>
              <option value="">Tous les refus ({lignes.length})</option>
              <option value="sans">{`À préciser (${lignes.filter((l) => l.motif === null).length})`}</option>
              <option value="avec">{`Avec motif (${lignes.filter((l) => l.motif !== null).length})`}</option>
            </Selecteur>
          </div>
          <Carte as="section" aria-labelledby="motifs-appliquer" className={s.panneauMasse}>
            <h2 id="motifs-appliquer">{selection.length === 0 ? "Choisis des personnes" : `${selection.length} personne${selection.length > 1 ? "s" : ""} choisie${selection.length > 1 ? "s" : ""}`}</h2>
            <div className={s.actions}>
              <Selecteur id="motifs-motif" libelle="Motif à appliquer" largeur="auto" value={motif} onChange={(e) => setMotif(e.target.value)}>
                <option value="">À choisir</option>
                {motifs.map((m) => <option key={m} value={m}>{m}</option>)}
              </Selecteur>
              <Bouton disabled={selection.length === 0 || !motif} onClick={() => { setErreur(null); setConfirmer(true); }}>Appliquer à la sélection</Bouton>
            </div>
            <MotifParDefaut motif={motif} />
            <ZoneTexte id="motifs-commentaire" libelle="Commentaire (facultatif, le même pour tous)" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 caractères`} />
          </Carte>
          {visibles.length === 0 ? <EtatVide discret titre="Aucune candidature avec ces filtres." /> : (
            <div className={s.tableMasse} role="group" aria-label="Refus de l'offre">
              <label className={s.ligneMasse}>
                <input type="checkbox" disabled={sansMotif.length === 0} checked={toutCoche} onChange={() => setCoches(toutCoche ? new Set() : new Set(sansMotif.map((l) => l.id)))} />
                <strong>{toutCoche ? "Tout désélectionner" : `Tout sélectionner (${sansMotif.length})`}</strong>
              </label>
              <ul>
                {visibles.map((l) => (
                  <li key={l.id}>
                    <label className={s.ligneMasse}>
                      <input type="checkbox" disabled={l.motif !== null} checked={coches.has(l.id)} onChange={() => basculer(l.id)} aria-label={`Choisir ${l.prenom} ${l.nom}`} />
                      <span className={s.cellulePrincipale}><strong>{l.prenom} {l.nom}</strong><span className={s.meta}>{l.motif ?? "Motif à préciser"}</span></span>
                      <Badge statut="neutre">Étape atteinte : {l.etapeAtteinte}</Badge>
                      <span className={s.meta}>{l.refuseLe ? `Refusé le ${dateFr(l.refuseLe.slice(0, 10))}` : "Refusé"}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {confirmer && (
        <FenetreConfirmation titre={`Appliquer « ${motif} » à ${selection.length} personne${selection.length > 1 ? "s" : ""} ?`} libelleConfirmer="Appliquer le motif" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setConfirmer(false)} onConfirmer={appliquer}>
          {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
          <p>Le motif sera enregistré dans l&apos;historique de chaque candidature. Tu pourras toujours le modifier une personne à la fois depuis sa fiche.</p>
        </FenetreConfirmation>
      )}
    </div>
  );
}
