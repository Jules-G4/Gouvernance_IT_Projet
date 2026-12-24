"use client";
/** D-402 : documents de sortie pré-remplis à télécharger et signer, préavis calculé, bouton « Ouvrir une offre » ; la checklist ne garde que le suivi (envoi des documents, matériel, accès). D-333 (RG-OFF-02 à 04) : checklist d'un départ, clôture (toutes les étapes obligatoires faites) ou annulation. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionCloreDepart, actionCocherDepart, actionDesignerRepreneur, actionEnvoyerDocumentsSortie } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Definitions, LienBouton, Repliable } from "@/components/ui/base";
import { texteDuree } from "@/lib/recrutement/preavis-regles";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleMotifDepart } from "@/lib/recrutement/cycle-regles";
import type { DepartDossier as Dossier } from "@/lib/recrutement/cycle";
import ListeTachesCycle from "./ListeTachesCycle";
import s from "./recrutement.module.css";

const CODE_DOC: Record<string, string> = { certificat_travail: "certificat", recapitulatif_france_travail: "attestation", solde_tout_compte: "solde_tout_compte" };

export default function DepartDossier({ depart }: { depart: Dossier }) {
  const routeur = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const restantes = depart.taches.filter((t) => t.obligatoire && !t.faite).length;
  async function clore(statut: "termine" | "annule") {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionCloreDepart(depart.id, statut);
      if (r.statut === "ok") routeur.refresh(); else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché. Réessaie.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  const enAttente = depart.documents.filter((d) => !depart.taches.find((t) => t.code === CODE_DOC[d.type])?.faite).length;
  async function envoyer() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionEnvoyerDocumentsSortie(depart.id);
      if (r.statut === "ok") routeur.refresh(); else setMessage("message" in r && typeof r.message === "string" ? r.message : "Je n'ai pas pu envoyer les documents. Réessaie.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  return (
    <Carte as="section" aria-label="Dossier de départ" className={s.pile}>
      {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
      {depart.auto && <p className="legende">Dossier ouvert automatiquement à l&apos;approche de la fin du contrat.</p>}
      {/* D-410 : résumé en tête (qui, motif, date de sortie, préavis, statut), puis documents, puis suivi : chaque partie se replie */}
      <Definitions elements={[
        { cle: "motif", terme: "Motif", valeur: libelleMotifDepart(depart.motif) },
        { cle: "preavis", terme: "Préavis", valeur: <>{depart.preavis.libelle}{depart.preavis.aConfirmer && <> <Badge statut="attention" icone={null}>À confirmer</Badge></>}{depart.preavis.debutAuPlusTard && depart.preavis.duree && <span className={s.meta} style={{ display: "block" }}>{texteDuree(depart.preavis.duree)} · à notifier au plus tard le {dateFr(depart.preavis.debutAuPlusTard)}{depart.preavis.reference ? ` · ${depart.preavis.reference}` : ""}</span>}</> },
        { cle: "statut", terme: "Statut", valeur: <Badge statut={depart.statut === "en_cours" ? "attention" : depart.statut === "termine" ? "succes" : "neutre"} icone={null}>{depart.statut === "en_cours" ? "En cours" : depart.statut === "termine" ? "Terminé" : "Annulé"}</Badge> },
      ]} />
      {/* D-682 : passation bloquante et coupure des accès */}
      <Repliable ouvert id="t-passation" resume={<h3 style={{ display: "inline", margin: 0 }}>Passation et accès</h3>}>
        <div className={s.pile}>
          {depart.repreneur ? <p><Badge statut="succes" icone="coche">Repreneur désigné</Badge> <strong>{depart.repreneur.nom}</strong></p> : <Banniere statut="attention"><p>Aucun repreneur désigné : la tâche « Dossiers et missions transmis » est bloquée tant que la passation n&apos;a pas de repreneur.</p></Banniere>}
          {depart.statut === "en_cours" && (
            <div className={s.actions}>
              <label htmlFor="repreneur">Repreneur du portefeuille</label>
              <select id="repreneur" defaultValue={depart.repreneur?.id ?? ""} disabled={occupe} onChange={async (e) => {
                if (!e.target.value) return; setOccupe(true); setMessage(null);
                try { const r = await actionDesignerRepreneur(depart.id, Number(e.target.value)); if (r.statut === "ok") routeur.refresh(); else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché. Réessaie."); } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); } finally { setOccupe(false); }
              }}>
                <option value="">Choisir un collègue du service</option>
                {depart.repreneursPossibles.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
              </select>
            </div>
          )}
          <p><strong>Coupure des accès programmée le {dateFr(depart.coupureAcces.le)} à {depart.coupureAcces.heure}</strong> : {depart.coupureAcces.applications.join(", ")}.</p>
          <p className="legende">Le RH désigne le repreneur ; le manager garde la décision sur le choix de la personne.</p>
        </div>
      </Repliable>
      <Repliable ouvert id="t-docs" resume={<h3 style={{ display: "inline", margin: 0 }}>Documents de sortie</h3>}>
        <div className={s.pile}>
        {depart.documents.length === 0 ? <p className="legende">Aucun document de salarié pour ce type de contrat ({depart.contrat ?? "non renseigné"}).</p> : (
          <>
            <p className="legende">Pré-remplis depuis la fiche et le préavis : télécharge, complète les montants de la paie, signe, ou envoie-les directement : l\u2019étape « envoyé » se coche toute seule.</p>
            <ul className={s.listePropositions}>
              {depart.documents.map((d) => (
                <li key={d.type} className={s.ligneProposition}>
                  <span className={s.cellulePrincipale}><strong>{d.libelle}</strong><span className={s.meta}>{d.aide} ({d.reference})</span></span>
                  <LienBouton href={`/onboarding/departs/${depart.id}/document/${d.type}`} variante="secondaire" compact>Télécharger le PDF</LienBouton>
                </li>
              ))}
            </ul>
            {depart.statut === "en_cours" && <div className={s.actions}><Bouton type="button" enCours={occupe} disabled={enAttente === 0} onClick={envoyer}>{enAttente === 0 ? "Documents déjà envoyés" : `Envoyer les documents (${enAttente})`}</Bouton></div>}
            <ListeTachesCycle etiquette="Documents envoyés" lecture={depart.statut !== "en_cours"} taches={depart.taches.filter((t) => Object.values(CODE_DOC).includes(t.code))} cocher={(code, fait) => actionCocherDepart(depart.id, code, fait)} />
          </>
        )}
        </div>
      </Repliable>
      <Repliable ouvert id="t-suivi" resume={<h3 style={{ display: "inline", margin: 0 }}>Suivi matériel et accès</h3>}>
        <ListeTachesCycle etiquette="Étapes du départ" lecture={depart.statut !== "en_cours"} taches={depart.taches.filter((t) => !Object.values(CODE_DOC).includes(t.code))} cocher={(code, fait) => actionCocherDepart(depart.id, code, fait)} />
      </Repliable>
      {depart.statut === "en_cours" && (
        <div className={s.actions}>
          <Bouton type="button" enCours={occupe} disabled={restantes > 0} onClick={() => clore("termine")}>{restantes > 0 ? `Terminer le départ (${restantes} étape${restantes > 1 ? "s" : ""} à faire)` : "Terminer le départ"}</Bouton>
          <Bouton type="button" variante="secondaire" enCours={occupe} onClick={() => clore("annule")}>Annuler le départ</Bouton>
        </div>
      )}
    </Carte>
  );
}
