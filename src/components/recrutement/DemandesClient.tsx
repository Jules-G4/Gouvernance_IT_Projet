"use client";
/**
 * D-244 (M5) : demandes de recrutement. Manager : formulaire de dépôt + suivi, annulation tant que la demande est en attente. RH : acceptation ou refus
 * (motif obligatoire). Le navigateur n'envoie que ses choix ; le serveur contrôle rôle, périmètre et statut.
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { actionAnnulerDemande, actionCreerDemande, actionDeciderDemande, actionRelierDemande } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, EnTetePage, EtatVide, LienBouton, Selecteur, ZoneTexte, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Puces } from "@/components/ui/interactifs";
import ChampsCdd, { CDD_VIDE } from "./ChampsCdd";
import ChoixCompetences from "./ChoixCompetences";
import EditeurQuestions, { type QuestionBrouillon } from "./EditeurQuestions";
import { estChoix } from "@/lib/recrutement/questions-offre";
import { motifCdd } from "@/lib/recrutement/cdd-regles";
import { LIBELLE_STATUT_DEMANDE } from "@/lib/recrutement/libelles-demandes";
import type { DemandeVue, OffreReliable } from "@/lib/recrutement/demandes";
import { dateFr, CODES_SERVICE, TYPES_CONTRAT } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const TON: Record<DemandeVue["statut"], Statut> = { en_attente: "attention", acceptee: "succes", refusee: "erreur", annulee: "neutre" };
const VIDE = { intitule: "", codeService: "", nbPostes: "1", typeContrat: "", justification: "", ...CDD_VIDE };
const PROP_VIDE = { description: "", profil: "", competences: "" };
const ERREUR_RESEAU = "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie.";

export default function DemandesClient({ rh, demandes, offresReliables = [] }: { rh: boolean; demandes: DemandeVue[]; /** D-252 : offres que le RH peut relier à une demande. */ offresReliables?: OffreReliable[] }) {
  const routeur = useRouter();
  const [v, setV] = useState(VIDE);
  // D-424 : offre rédigée par le manager (facultative) : description, profil, compétences, questions
  const [prop, setProp] = useState(PROP_VIDE);
  const [qs, setQs] = useState<QuestionBrouillon[]>([]);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [refus, setRefus] = useState<DemandeVue | null>(null);
  const [motif, setMotif] = useState("");
  // D-253 : filtre par statut ; le RH arrive sur « À traiter », le manager voit tout
  const [filtre, setFiltre] = useState<"en_attente" | "acceptee" | "refusee" | "annulee" | "toutes">(rh && demandes.some((d) => d.statut === "en_attente") ? "en_attente" : "toutes");
  // Arrivée par « Voir la demande » (adresse avec #demande-…) : on montre toutes les demandes et on se place sur la bonne
  useEffect(() => {
    const m = window.location.hash.match(/^#(demande-[0-9a-f-]+)$/);
    if (!m) return;
    setFiltre("toutes");
    setTimeout(() => document.getElementById(m[1])?.scrollIntoView({ block: "center" }), 0);
  }, []);
  const [relier, setRelier] = useState<DemandeVue | null>(null);
  const [offreChoisie, setOffreChoisie] = useState("");
  const maj = (k: keyof typeof VIDE, val: string) => setV((x) => ({ ...x, [k]: val }));

  async function lancer(f: () => Promise<{ statut: string; message?: string; champs?: Record<string, string>; offreId?: string | null }>, ok: string, apres?: (r: { offreId?: string | null }) => void) {
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = await f();
      if (r.statut === "session") { window.location.assign("/connexion"); return false; }
      if (r.statut === "ok") { setMessage({ type: "succes", texte: ok }); if (apres) apres(r); else routeur.refresh(); return true; }
      if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage({ type: "erreur", texte: r.message ?? ERREUR_RESEAU }); return false; }
      setMessage({ type: "erreur", texte: r.statut === "refuse" ? "Oups, cette action n'est pas pour toi." : ERREUR_RESEAU });
    } catch { setMessage({ type: "erreur", texte: ERREUR_RESEAU }); }
    finally { setOccupe(false); }
    return false;
  }

  // D-384 : le message de confirmation s'affiche en haut de page : on y ramène la vue (audit 10/12, C3 : envoi sans confirmation visible, risque de doublon)
  const refMessage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) refMessage.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [message]);
  const annulee = (d: { statut: string; offreStatut: string | null }) => d.statut === "acceptee" && d.offreStatut === "annulee";
  const visibles = filtre === "toutes" ? demandes : filtre === "annulee" ? demandes.filter(annulee) : filtre === "acceptee" ? demandes.filter((d) => d.statut === "acceptee" && !annulee(d)) : demandes.filter((d) => d.statut === filtre);
  return (
    <div className={s.pile}>
      <EnTetePage titre="Demandes de recrutement" sousTitre={rh ? "Les besoins des managers à étudier : accepte pour créer l'offre, ou refuse avec un motif." : "Décris un besoin de recrutement ; le service RH l'étudie et crée l'offre."} />
      {message && <div ref={refMessage} tabIndex={-1}><Banniere statut={message.type === "succes" ? "succes" : "erreur"} role={message.type === "succes" ? "status" : "alert"}><p>{message.texte}</p></Banniere></div>}
      {!rh && (
        <Carte as="section" aria-labelledby="h-nouvelle-demande" className={s.pile}>
          <h2 id="h-nouvelle-demande">Déposer une demande</h2>
          <p className="legende">Décris ton besoin : le service RH l&apos;étudie ; s&apos;il l&apos;accepte, l&apos;offre est créée avec tes informations et le RH la complète.</p>
          <form className={s.formulaire} onSubmit={async (e) => { e.preventDefault(); if (await lancer(() => actionCreerDemande({ ...v, proposition: { ...prop, questions: qs.map((q) => ({ libelle: q.libelle, genre: q.genre, options: q.options, obligatoire: q.obligatoire })) } }), "Ta demande est envoyée au service RH.")) { setV(VIDE); setProp(PROP_VIDE); setQs([]); } }}>
            <Champ id="d-intitule" libelle="Poste recherché" obligatoire value={v.intitule} onChange={(e) => maj("intitule", e.target.value)} erreur={erreurs.intitule} />
            <Selecteur id="d-service" libelle="Service (facultatif)" value={v.codeService} onChange={(e) => maj("codeService", e.target.value)} erreur={erreurs.codeService}>
              <option value="">À choisir</option>{CODES_SERVICE.map((c) => <option key={c} value={c}>{c}</option>)}
            </Selecteur>
            <Champ id="d-nb" type="number" libelle="Nombre de postes" obligatoire value={v.nbPostes} onChange={(e) => maj("nbPostes", e.target.value)} erreur={erreurs.nbPostes} />
            <Selecteur id="d-contrat" libelle="Type de contrat (facultatif)" value={v.typeContrat} onChange={(e) => maj("typeContrat", e.target.value)} erreur={erreurs.typeContrat}>
              <option value="">À choisir</option>{TYPES_CONTRAT.map((c) => <option key={c} value={c}>{c}</option>)}
            </Selecteur>
            {v.typeContrat === "CDD" && <ChampsCdd v={v} onChange={(k, val) => maj(k, val)} erreurs={erreurs} prefixe="d-cdd" />}
            {/* D-421 : pour un CDD, « Précision du motif » tient lieu de « Pourquoi ce besoin ? » (un seul champ) */}
            {v.typeContrat !== "CDD" && <ZoneTexte id="d-justification" libelle="Pourquoi ce besoin ?" obligatoire value={v.justification} onChange={(e) => maj("justification", e.target.value)} erreur={erreurs.justification} aide={`${v.justification.length} / 1 000 caractères`} />}
            {/* D-424 (RG-REC-DEM-05) : le manager rédige l'offre comme le RH ; le RH relit, garde, modifie ou retire chaque élément avant de publier */}
            <section className={s.blocFiche} aria-labelledby="h-offre-manager">
              <h2 id="h-offre-manager">Rédiger l&apos;offre (facultatif)</h2>
              <p className="legende">Gagne du temps : décris le poste et le profil, ajoute des questions pour les candidats. Le service RH relit et peut tout modifier ou retirer avant de publier.</p>
              <ZoneTexte id="d-description" libelle="Description du poste" value={prop.description} onChange={(e) => setProp((x) => ({ ...x, description: e.target.value }))} aide={`${prop.description.length} / 2 000 caractères`} erreur={erreurs.description} />
              <ZoneTexte id="d-profil" libelle="Profil recherché" value={prop.profil} onChange={(e) => setProp((x) => ({ ...x, profil: e.target.value }))} aide={`${prop.profil.length} / 2 000 caractères`} erreur={erreurs.profil} />
              <ChoixCompetences id="d-competences" valeur={prop.competences} onChange={(c) => setProp((x) => ({ ...x, competences: c }))} erreur={erreurs.competences} />
              <EditeurQuestions questions={qs} onChange={setQs} erreur={erreurs.questions} sansReponseAttendue />
            </section>
            <div className={s.actions}><Bouton type="submit" enCours={occupe}>Envoyer la demande</Bouton></div>
          </form>
        </Carte>
      )}
      <Carte as="section" aria-labelledby="h-demandes" className={s.pile}>
        <h2 id="h-demandes">{rh ? "Demandes des managers" : "Mes demandes"} ({demandes.length})</h2>
        <Puces
          etiquette="Filtrer les demandes par statut" valeur={filtre} onChange={setFiltre}
          options={[
            { valeur: "en_attente", libelle: `À faire (${demandes.filter((d) => d.statut === "en_attente").length})` },
            { valeur: "acceptee", libelle: `Acceptées (${demandes.filter((d) => d.statut === "acceptee" && !annulee(d)).length})` },
            { valeur: "annulee", libelle: `Offre annulée (${demandes.filter(annulee).length})` },
            { valeur: "refusee", libelle: `Refusées (${demandes.filter((d) => d.statut === "refusee").length})` },
            { valeur: "toutes", libelle: `Toutes (${demandes.length})` },
          ]}
        />
        {visibles.length === 0 ? <EtatVide titre={demandes.length > 0 ? "Aucune demande avec ce statut." : rh ? "Aucune demande pour le moment." : "Tu n'as encore déposé aucune demande."} /> : (
          <ul className={`${s.listePropositions} ${s.listeDemandes}`}>
            {visibles.map((d) => (
              <li key={d.id} id={`demande-${d.id}`} className={`${s.ligneProposition} ${s.carteDemande}`} data-statut={annulee(d) ? "annulee" : d.statut}>
                <span className={s.cellulePrincipale}>
                  <strong>{d.intitule}{d.nbPostes > 1 ? ` (${d.nbPostes} postes)` : ""}</strong>
                  <span className={s.meta}>Déposée le {dateFr(d.creeLe.slice(0, 10))}</span>
                  <dl className={s.detailDemande}>
                                        <div><dt>Service</dt><dd>{d.codeService ?? "Non précisé"}</dd></div>
                    <div><dt>Contrat</dt><dd>{d.typeContrat ?? "Non précisé"}</dd></div>
                    <div><dt>Nombre de postes</dt><dd>{d.nbPostes}</dd></div>
                    {d.cdd && <div className={s.largeur}><dt>Motif du CDD</dt><dd>{motifCdd(d.cdd.motif)?.libelle ?? d.cdd.motif} · du {dateFr(d.cdd.dateDebut)}{d.cdd.dateFin ? ` au ${dateFr(d.cdd.dateFin)}` : " (fin non précisée)"}{d.cdd.precision ? ` · ${d.cdd.precision}` : ""}</dd></div>}
                    {rh && d.managerNom && <div><dt>Manager</dt><dd>{d.managerNom}</dd></div>}
                    <div className={s.largeur}><dt>Besoin exprimé</dt><dd>{d.justification}</dd></div>
                    {d.proposition?.description && <div className={s.largeur}><dt>Description du poste proposée</dt><dd>{d.proposition.description}</dd></div>}
                    {d.proposition?.profil && <div className={s.largeur}><dt>Profil recherché proposé</dt><dd>{d.proposition.profil}</dd></div>}
                    {d.proposition && d.proposition.competences.length > 0 && <div className={s.largeur}><dt>Compétences proposées</dt><dd>{d.proposition.competences.join(", ")}</dd></div>}
                    {d.proposition && d.proposition.questions.length > 0 && (
                      <div className={s.largeur}><dt>Questions proposées aux candidats</dt><dd><ol>{d.proposition.questions.map((q, i) => <li key={i}>{q.libelle}{estChoix(q.genre) ? ` (${q.options.join(" / ")})` : ""}{q.obligatoire ? " · obligatoire" : ""}</li>)}</ol>{rh && d.statut === "en_attente" && <span className={s.meta}>À l&apos;acceptation, elles sont reprises dans l&apos;offre : tu peux en retirer ou en modifier chacune.</span>}</dd></div>
                    )}
                    {d.motifDecision && <div className={s.largeur}><dt>Motif de la décision</dt><dd>{d.motifDecision}</dd></div>}
                  </dl>
                  <div className={s.actionsDemande}>
                    {rh && d.statut === "acceptee" && d.offreId && d.offreStatut === "brouillon" && <LienBouton compact variante="principal" href={`/recrutement/offres/${d.offreId}/modifier`}>Compléter l&apos;offre</LienBouton>}
                    {d.statut === "acceptee" && d.offreId && (rh || d.offreStatut !== "brouillon") && <LienBouton compact variante="secondaire" href={`/recrutement/offres/${d.offreId}`}>Voir l&apos;offre</LienBouton>}
                    {d.statut === "acceptee" && !d.offreId && <Badge statut="attention" icone={null}>Offre non créée ou non reliée</Badge>}
                    {rh && d.statut === "acceptee" && !d.offreId && <Bouton compact variante="secondaire" onClick={() => { setOffreChoisie(""); setRelier(d); }}>Relier à une offre</Bouton>}
                    {!rh && d.statut === "acceptee" && !d.offreId && <span className={s.meta}>Le service RH n&apos;a pas encore relié cette demande à une offre.</span>}
                    {annulee(d) && <Badge statut="erreur" icone="croix">Offre : annulée par le service RH</Badge>}
                    {d.statut === "acceptee" && d.offreId && !rh && d.offreStatut === "brouillon" && <span className={s.meta}>Offre : en préparation par le service RH, tu la verras quand elle sera publiée.</span>}
                    {d.statut === "acceptee" && d.offreId && !annulee(d) && d.offreStatut === "publiee" && <span className={s.meta}>Offre : publiée.</span>}
                    {d.statut === "acceptee" && d.offreId && !annulee(d) && d.offreStatut === "pourvue" && <span className={s.meta}>Offre : pourvue.</span>}
                  </div>
                </span>
                <Badge statut={TON[d.statut]} icone={null}>Demande : {LIBELLE_STATUT_DEMANDE[d.statut].toLowerCase()}</Badge>
                {rh && d.statut === "en_attente" && (
                  <>
                    <Bouton compact enCours={occupe} onClick={() => lancer(() => actionDeciderDemande(d.id, "acceptee", ""), "Demande acceptée : l'offre est créée en brouillon avec les infos du manager. Complète-la.", (r) => { if (r.offreId) routeur.push(`/recrutement/offres/${r.offreId}/modifier`); else routeur.refresh(); })}>Accepter</Bouton>
                    <Bouton compact variante="refus" onClick={() => { setMotif(""); setRefus(d); }}>Refuser</Bouton>
                  </>
                )}
                {!rh && d.statut === "en_attente" && <Bouton compact variante="secondaire" enCours={occupe} onClick={() => lancer(() => actionAnnulerDemande(d.id), "Ta demande est annulée.")}>Annuler la demande</Bouton>}
              </li>
            ))}
          </ul>
        )}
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
