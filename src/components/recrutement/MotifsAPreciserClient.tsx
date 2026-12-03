"use client";
/**
 * D-210 : écran « Motifs à préciser » : les refus enregistrés avec « Je donnerai un motif plus tard », sur les offres que la personne gère. On filtre (offre, recherche sans accents
 * ni majuscules), on coche une ou plusieurs personnes, on choisit UN motif et on l'applique d'un coup, après confirmation. Le serveur revérifie droits et motif pour chaque candidature.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionPreciserEnMasse } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, EtatVide, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { normaliser } from "@/lib/recherche";
import type { LigneMotifAPreciser } from "@/lib/recrutement/motifs-en-masse";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function MotifsAPreciserClient({ lignes, motifs }: { lignes: LigneMotifAPreciser[]; motifs: string[] }) {
  const routeur = useRouter();
  const [recherche, setRecherche] = useState("");
  const [offre, setOffre] = useState("");
  const [coches, setCoches] = useState<Set<string>>(new Set());
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [confirmer, setConfirmer] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const mot = normaliser(recherche.trim());
  const visibles = lignes.filter((l) => (!offre || l.offreId === offre) && (!mot || [l.prenom, l.nom, l.offre, l.etapeAtteinte].some((t) => normaliser(t).includes(mot))));
  const offres = [...new Map(lignes.map((l) => [l.offreId, l.offre])).entries()].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  const selection = visibles.filter((l) => coches.has(l.id));
  const toutCoche = visibles.length > 0 && selection.length === visibles.length;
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
      <div className={s.entete}><h1>Motifs à préciser</h1></div>
      <p className="legende">Refus enregistrés avec « Je donnerai un motif plus tard », sur les offres que tu gères. Coche les personnes, choisis un motif, applique-le d&apos;un coup.</p>
      {message && <Toast type={message.type} onFermer={() => setMessage(null)}>{message.texte}</Toast>}
      {lignes.length === 0 ? (
        <EtatVide titre="Aucun motif à préciser." >Tous tes refus ont un motif. Les refus enregistrés avec « Je donnerai un motif plus tard » apparaîtront ici.</EtatVide>
      ) : (
        <>
          <div className={s.actions}>
            <Champ id="motifs-recherche" libelle="Rechercher" libelleMasque type="search" placeholder="Rechercher : nom, offre, étape…" value={recherche} onChange={(e) => setRecherche(e.target.value)} maxLength={60} autoComplete="off" />
            <Selecteur id="motifs-offre" libelle="Offre" largeur="auto" value={offre} onChange={(e) => setOffre(e.target.value)}>
              <option value="">Toutes mes offres ({lignes.length})</option>
              {offres.map(([id, intitule]) => <option key={id} value={id}>{`${intitule} (${lignes.filter((l) => l.offreId === id).length})`}</option>)}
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
            <ZoneTexte id="motifs-commentaire" libelle="Commentaire (facultatif, le même pour tous)" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 caractères`} />
          </Carte>
          {visibles.length === 0 ? <EtatVide discret titre="Aucune candidature avec ces filtres." /> : (
            <div className={s.tableMasse} role="group" aria-label="Refus à motif à préciser">
              <label className={s.ligneMasse}>
                <input type="checkbox" checked={toutCoche} onChange={() => setCoches(toutCoche ? new Set() : new Set(visibles.map((l) => l.id)))} />
                <strong>{toutCoche ? "Tout désélectionner" : `Tout sélectionner (${visibles.length})`}</strong>
              </label>
              <ul>
                {visibles.map((l) => (
                  <li key={l.id}>
                    <label className={s.ligneMasse}>
                      <input type="checkbox" checked={coches.has(l.id)} onChange={() => basculer(l.id)} aria-label={`Choisir ${l.prenom} ${l.nom}`} />
                      <span className={s.cellulePrincipale}><strong>{l.prenom} {l.nom}</strong><span className={s.meta}>{l.offre}</span></span>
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
