"use client";
/**
 * D-244 (M5) : demandes de recrutement. Manager : formulaire de dépôt + suivi, annulation tant que la demande est en attente. RH : acceptation ou refus
 * (motif obligatoire). Le navigateur n'envoie que ses choix ; le serveur contrôle rôle, périmètre et statut.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { actionAnnulerDemande, actionDeciderDemande, actionRelierDemande } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, EnTetePage, LienBouton, Selecteur, Tableau, ZoneTexte, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Puces } from "@/components/ui/interactifs";
import { estChoix } from "@/lib/recrutement/questions-offre";
import { motifCdd } from "@/lib/recrutement/cdd-regles";
import { LIBELLE_STATUT_DEMANDE, statutAffiche, type StatutDemandeAffiche } from "@/lib/recrutement/libelles-demandes";
import type { DemandeVue, OffreReliable } from "@/lib/recrutement/demandes";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const TON: Record<StatutDemandeAffiche, Statut> = { en_attente: "attention", acceptee: "succes", refusee: "erreur", annulee: "neutre", realisee: "succes" };
const ERREUR_RESEAU = "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie.";

export default function DemandesClient({ rh, demandes, offresReliables = [], envoyee = false }: { rh: boolean; /** D-429 : arrivée après l'envoi d'une demande (message de confirmation). */ envoyee?: boolean; demandes: DemandeVue[]; /** D-252 : offres que le RH peut relier à une demande. */ offresReliables?: OffreReliable[] }) {
  const routeur = useRouter();
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(envoyee ? { type: "succes", texte: "Ta demande est envoyée au service RH." } : null);
  const [occupe, setOccupe] = useState(false);
  const [refus, setRefus] = useState<DemandeVue | null>(null);
  const [motif, setMotif] = useState("");
  // D-253 : filtre par statut ; le RH arrive sur « À traiter », le manager voit tout
  const [filtre, setFiltre] = useState<"en_attente" | "acceptee" | "realisee" | "refusee" | "annulee" | "toutes">(rh && demandes.some((d) => d.statut === "en_attente") ? "en_attente" : "toutes");
  // Arrivée par « Voir la demande » (adresse avec #demande-…) : on montre toutes les demandes et on se place sur la bonne
  useEffect(() => {
    const m = window.location.hash.match(/^#(demande-[0-9a-f-]+)$/);
    if (!m) return;
    setFiltre("toutes");
    // D-472 : détail déplié directement dans le DOM (plus d'état contrôlé : « Voir le détail » ne se referme plus tout seul)
    setTimeout(() => { const el = document.getElementById(m[1]); el?.querySelector("details")?.setAttribute("open", ""); el?.scrollIntoView({ block: "center" }); }, 50);
  }, []);
  const [relier, setRelier] = useState<DemandeVue | null>(null);
  const [offreChoisie, setOffreChoisie] = useState("");

  async function lancer(f: () => Promise<{ statut: string; message?: string; champs?: Record<string, string>; offreId?: string | null }>, ok: string, apres?: (r: { offreId?: string | null }) => void) {
    setOccupe(true); setMessage(null);
    try {
      const r = await f();
      if (r.statut === "session") { window.location.assign("/connexion"); return false; }
      if (r.statut === "ok") { setMessage({ type: "succes", texte: ok }); if (apres) apres(r); else routeur.refresh(); return true; }
      if (r.statut === "echec") { setMessage({ type: "erreur", texte: r.message ?? ERREUR_RESEAU }); return false; }
      setMessage({ type: "erreur", texte: r.statut === "refuse" ? "Oups, cette action n'est pas pour toi." : ERREUR_RESEAU });
    } catch { setMessage({ type: "erreur", texte: ERREUR_RESEAU }); }
    finally { setOccupe(false); }
    return false;
  }

  // D-384 : le message de confirmation s'affiche en haut de page : on y ramène la vue (audit 10/12, C3 : envoi sans confirmation visible, risque de doublon)
  const refMessage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) refMessage.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [message]);
  const offreAnnulee = (d: { statut: string; offreStatut: string | null }) => d.statut === "acceptee" && d.offreStatut === "annulee";
  /** J14 : l'onglet « Annulées » couvre la demande annulée et la demande acceptée dont l'offre a été annulée ; la somme des onglets égale le total. */
  const annulee = (d: { statut: string; offreStatut: string | null }) => d.statut === "annulee" || offreAnnulee(d);
  const realisee = (d: DemandeVue) => statutAffiche(d) === "realisee";
  const visibles = filtre === "toutes" ? demandes : filtre === "annulee" ? demandes.filter(annulee) : filtre === "realisee" ? demandes.filter(realisee) : filtre === "acceptee" ? demandes.filter((d) => d.statut === "acceptee" && !offreAnnulee(d) && !realisee(d)) : demandes.filter((d) => d.statut === filtre);
  return (
    <div className={s.pile}>
      <EnTetePage titre="Demandes de recrutement" actions={!rh ? <LienBouton variante="principal" href="/recrutement/demandes/nouvelle">Faire une demande</LienBouton> : undefined} sousTitre={rh ? "Les besoins des managers à étudier : accepte pour créer l'offre, ou refuse avec un motif." : "Décris un besoin de recrutement ; le service RH l'étudie et crée l'offre."} />
      {message && <div ref={refMessage} tabIndex={-1}><Banniere statut={message.type === "succes" ? "succes" : "erreur"} role={message.type === "succes" ? "status" : "alert"}><p>{message.texte}</p></Banniere></div>}
      <Carte as="section" aria-labelledby="h-demandes" className={s.pile}>
        <h2 id="h-demandes">{rh ? "Demandes des managers" : "Mes demandes"} ({demandes.length})</h2>
        <Puces
          etiquette="Filtrer les demandes par statut" valeur={filtre} onChange={setFiltre}
          options={[
            { valeur: "en_attente", libelle: `À faire (${demandes.filter((d) => d.statut === "en_attente").length})` },
            { valeur: "acceptee", libelle: `Acceptées (${demandes.filter((d) => d.statut === "acceptee" && !offreAnnulee(d) && !realisee(d)).length})` },
            { valeur: "realisee", libelle: `Réalisées (${demandes.filter(realisee).length})` },
            { valeur: "annulee", libelle: `Annulées (${demandes.filter(annulee).length})` },
            { valeur: "refusee", libelle: `Refusées (${demandes.filter((d) => d.statut === "refusee").length})` },
            { valeur: "toutes", libelle: `Toutes (${demandes.length})` },
          ]}
        />
        <Tableau
          legende={rh ? "Demandes de recrutement des managers" : "Mes demandes de recrutement"} confortable
          colonnes={[
            { cle: "statut", titre: "Statut" }, { cle: "poste", titre: "Poste" }, { cle: "service", titre: "Service" }, { cle: "contrat", titre: "Contrat" },
            ...(rh ? [{ cle: "manager", titre: "Manager" }] : []), { cle: "date", titre: "Déposée le" }, { cle: "actions", titre: "" },
          ]}
          vide={{ titre: demandes.length > 0 ? "Aucune demande avec ce statut." : rh ? "Aucune demande pour le moment." : "Tu n'as encore déposé aucune demande."}}
          lignes={visibles.map((d) => ({
            cle: d.id,
            cellules: {
              statut: <Badge statut={TON[statutAffiche(d)]} icone={null}>{LIBELLE_STATUT_DEMANDE[statutAffiche(d)]}</Badge>,
              poste: (
                <div className={s.cellulePrincipale} id={`demande-${d.id}`}>
                  <strong>{d.intitule}{d.nbPostes > 1 ? ` (${d.nbPostes} postes)` : ""}</strong>
                  <details>
                    <summary>Voir le détail</summary>
                  <dl className={s.detailDemande}>
                    <div><dt>Service</dt><dd>{d.codeService ?? "Non précisé"}</dd></div>
                    <div><dt>Contrat</dt><dd>{d.typeContrat ?? "Non précisé"}</dd></div>
                    <div><dt>Nombre de postes</dt><dd>{d.nbPostes}</dd></div>
                    {d.cdd && <div className={s.largeur}><dt>Motif du CDD</dt><dd>{motifCdd(d.cdd.motif)?.libelle ?? d.cdd.motif}{d.cdd.dateDebut ? ` · du ${dateFr(d.cdd.dateDebut)}` : ""}{d.cdd.dateFin ? ` au ${dateFr(d.cdd.dateFin)}` : " (fin non précisée)"}{d.cdd.precision ? ` · ${d.cdd.precision}` : ""}</dd></div>}
                    {d.cdd?.salarieNom && <div><dt>Salarié remplacé</dt><dd>{d.cdd.salarieNom}</dd></div>}
                    {rh && d.managerNom && <div><dt>Manager</dt><dd>{d.managerNom}</dd></div>}
                    <div className={s.largeur}><dt>Besoin exprimé</dt><dd>{d.justification}</dd></div>
                    {d.proposition?.description && <div className={s.largeur}><dt>Description du poste proposée</dt><dd>{d.proposition.description}</dd></div>}
                    {d.proposition?.profil && <div className={s.largeur}><dt>Profil recherché proposé</dt><dd>{d.proposition.profil}</dd></div>}
                    {(d.proposition?.competences?.length ?? 0) > 0 && <div className={s.largeur}><dt>Compétences proposées</dt><dd>{(d.proposition?.competences ?? []).join(", ")}</dd></div>}
                    {(d.proposition?.questions?.length ?? 0) > 0 && (
                      <div className={s.largeur}><dt>Questions proposées aux candidats</dt><dd><ol>{(d.proposition?.questions ?? []).map((q, i) => <li key={i}>{q.libelle}{estChoix(q.genre) ? ` (${(q.options ?? []).join(" / ")})` : ""}{q.obligatoire ? " · obligatoire" : ""}</li>)}</ol>{rh && d.statut === "en_attente" && <span className={s.meta}>À l&apos;acceptation, elles sont reprises dans l&apos;offre : tu peux en retirer ou en modifier chacune.</span>}</dd></div>
                    )}
                    {d.motifDecision && <div className={s.largeur}><dt>Motif de la décision</dt><dd>{d.motifDecision}</dd></div>}
                  </dl>
                  <div className={s.actionsDemande}>
                    {rh && d.statut === "acceptee" && d.offreId && d.offreStatut === "brouillon" && <LienBouton compact variante="principal" href={`/recrutement/offres/${d.offreId}/modifier`}>Compléter l&apos;offre</LienBouton>}
                    {d.statut === "acceptee" && d.offreId && (rh || d.offreStatut !== "brouillon") && <LienBouton compact variante="secondaire" href={`/recrutement/offres/${d.offreId}`}>Voir l&apos;offre</LienBouton>}
                    {d.statut === "acceptee" && !d.offreId && <Badge statut="attention" icone={null}>Offre non créée ou non reliée</Badge>}
                    {rh && d.statut === "acceptee" && !d.offreId && <Bouton compact variante="secondaire" onClick={() => { setOffreChoisie(""); setRelier(d); }}>Relier à une offre</Bouton>}
                    {!rh && d.statut === "acceptee" && !d.offreId && <span className={s.meta}>Le service RH n&apos;a pas encore relié cette demande à une offre.</span>}
                    {offreAnnulee(d) && <Badge statut="erreur" icone="croix">Offre : annulée par le service RH</Badge>}
                    {d.statut === "acceptee" && d.offreId && !rh && d.offreStatut === "brouillon" && <span className={s.meta}>Offre : en préparation par le service RH, tu la verras quand elle sera publiée.</span>}
                    {d.statut === "acceptee" && d.offreId && !offreAnnulee(d) && d.offreStatut === "publiee" && <span className={s.meta}>Offre : publiée.</span>}
                    {realisee(d) && <span className={s.meta}>Réalisée : la personne recrutée est intégrée, l&apos;offre est pourvue.</span>}
                  </div>
                  </details>
                </div>
              ),
              service: d.codeService ?? "Non précisé", contrat: d.typeContrat ?? "Non précisé", manager: d.managerNom ?? "", date: dateFr(d.creeLe.slice(0, 10)),
              actions: (
                <span className={s.actionsDemande}>
                  {rh && d.statut === "en_attente" && (
                  <>
                    <Bouton compact enCours={occupe} onClick={() => lancer(() => actionDeciderDemande(d.id, "acceptee", ""), "Demande acceptée : l'offre est créée en brouillon avec les infos du manager. Complète-la.", (r) => { if (r.offreId) routeur.push(`/recrutement/offres/${r.offreId}/modifier`); else routeur.refresh(); })}>Accepter</Bouton>
                    <Bouton compact variante="refus" onClick={() => { setMotif(""); setRefus(d); }}>Refuser</Bouton>
                  </>
                )}
                  {!rh && d.statut === "en_attente" && <Bouton compact variante="secondaire" enCours={occupe} onClick={() => lancer(() => actionAnnulerDemande(d.id), "Ta demande est annulée.")}>Annuler la demande</Bouton>}
                </span>
              ),
            },
            textes: { poste: d.intitule, statut: LIBELLE_STATUT_DEMANDE[statutAffiche(d)], manager: d.managerNom ?? "", date: d.creeLe.slice(0, 10) },
            tris: { date: d.creeLe },
          }))}
        />
      </Carte>
      {relier && (
        <FenetreConfirmation
          titre={`Relier « ${relier.intitule} » à une offre`} libelleConfirmer="Relier" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setRelier(null)}
          onConfirmer={async () => { if (!offreChoisie) { setMessage({ type: "erreur", texte: "Choisis l'offre à relier." }); return; } if (await lancer(() => actionRelierDemande(relier.id, offreChoisie), "La demande est reliée à l'offre.")) setRelier(null); }}
        >
          {offresReliables.length === 0
            ? <p>Aucune offre disponible à relier : crée d&apos;abord l&apos;offre, puis reviens ici.</p>
            : <Selecteur id="d-offre" libelle="Offre à relier" value={offreChoisie} onChange={(e) => setOffreChoisie(e.target.value)}>
                <option value="">À choisir</option>{offresReliables.map((o) => <option key={o.id} value={o.id}>{o.libelle}</option>)}
              </Selecteur>}
        </FenetreConfirmation>
      )}
      {refus && (
        <FenetreConfirmation
          titre={`Refuser la demande « ${refus.intitule} » ?`} libelleConfirmer="Refuser" libelleAnnuler="Ne pas refuser" danger enCours={occupe} onAnnuler={() => setRefus(null)}
          onConfirmer={async () => { if (await lancer(() => actionDeciderDemande(refus.id, "refusee", motif), "La demande est refusée. Le manager verra ton motif.")) setRefus(null); }}
        >
          <ZoneTexte id="d-motif" libelle="Motif du refus" obligatoire value={motif} onChange={(e) => setMotif(e.target.value)} aide="Le manager lira ce motif." />
        </FenetreConfirmation>
      )}
    </div>
  );
}
