"use client";
/**
 * D-245 (M7) : suivi de l'offre envoyée (délai de réponse, réponse du candidat). N'avance pas la carte :
 * le passage en « Intégré » ou « Refusé » reste un geste du Kanban.
 * RG-REC-119 (D-281) : l'offre de contrat en PDF se télécharge ici (le serveur relit le droit et le type de contrat).
 */
import { useState } from "react";
import { actionDemanderSignature, actionSuivreOffre } from "@/app/(app)/recrutement/actions";
import { Bouton, Champ, Choix, LienBouton, Selecteur } from "@/components/ui/base";
import { LIBELLE_REPONSE_OFFRE } from "@/lib/recrutement/libelles-echanges";
import type { FicheVue } from "@/lib/recrutement/fiche";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function SuiviOffre({ fiche, modifiable, apres }: { fiche: FicheVue; modifiable: boolean; apres: () => Promise<void> }) {
  const suivi = fiche.suiviOffre;
  const [delai, setDelai] = useState(suivi?.delai ?? "");
  const [reponse, setReponse] = useState(suivi?.reponse ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [cond, setCond] = useState({ remuneration: "", dateEntree: "", lieu: "" });
  const [erreursSig, setErreursSig] = useState<Record<string, string>>({});
  const [lienSig, setLienSig] = useState<string | null>(null);
  const [avecCode, setAvecCode] = useState(false);
  if (!suivi) return null;
  async function demanderSignature() {
    setOccupe(true); setMessage(null); setErreursSig({}); setLienSig(null);
    try {
      const r = await actionDemanderSignature(fiche.id, cond, avecCode);
      if (r.statut === "ok") { setLienSig(r.lien); if (!avecCode && r.codeRequis) setMessage("L'option n'a pas pu être enregistrée : le code de confirmation reste exigé."); await apres(); }
      else if (r.statut === "echec") { setErreursSig(r.champs ?? {}); setMessage(r.message ?? "La demande n'a pas pu être créée."); }
      else setMessage("Oups, cette action n'est pas pour toi.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été envoyé."); }
    setOccupe(false);
  }
  async function enregistrer() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionSuivreOffre(fiche.id, delai || null, reponse || null);
      if ("statut" in r && r.statut === "ok") { setMessage("Suivi enregistré."); await apres(); }
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été enregistré."); }
    setOccupe(false);
  }
  return (
    <section className={s.pile} aria-labelledby="titre-suivi-offre">
      <h3 id="titre-suivi-offre">Suivi de l&apos;offre</h3>
      {!modifiable ? (
        <p>{suivi.reponse ? LIBELLE_REPONSE_OFFRE[suivi.reponse] : "Pas encore de réponse"}{suivi.delai ? ` · réponse attendue avant le ${dateFr(suivi.delai)}` : ""}</p>
      ) : (
        <div className={s.pile}>
          <Champ id="offre-delai" libelle="Réponse attendue avant le" type="date" value={delai} onChange={(e) => setDelai(e.target.value)} />
          <Selecteur ordreFixe id="offre-reponse" libelle="Réponse du candidat" value={reponse} onChange={(e) => setReponse(e.target.value)}>
            <option value="">Pas encore de réponse</option>
            {Object.entries(LIBELLE_REPONSE_OFFRE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Selecteur>
          <p className={s.legende}>Pour intégrer ou refuser la personne, déplace sa carte dans le tableau.</p>
          <div className={s.actions}>
            <Bouton compact disabled={occupe} onClick={enregistrer}>Enregistrer le suivi</Bouton>
            {suivi.offreContrat && <LienBouton href={`/recrutement/offre-contrat/${fiche.id}`} variante="secondaire">Offre de contrat (PDF)</LienBouton>}
          </div>
          {suivi.offreContrat && <p className={s.legende}>Le PDF reprend l&apos;emploi, le contrat et la période d&apos;essai ; complète la rémunération, la date d&apos;entrée et le lieu avant de l&apos;envoyer.</p>}
        </div>
      )}
      {modifiable && suivi.offreContrat && (
        <div className={s.pile}>
          <h4>Signature de l&apos;offre</h4>
          {suivi.signature && <p role="status">{suivi.signature.statut === "signee" ? `Signée par ${suivi.signature.nom ?? "le candidat"} le ${dateFr((suivi.signature.decideLe ?? "").slice(0, 10))}.` : suivi.signature.statut === "refusee" ? `Refusée par le candidat le ${dateFr((suivi.signature.decideLe ?? "").slice(0, 10))}.` : suivi.signature.statut === "en_attente" ? `En attente de réponse (lien valable jusqu'au ${dateFr(suivi.signature.expireLe.slice(0, 10))}).` : "Dernier lien expiré ou annulé."}</p>}
          {suivi.signature && (suivi.signature.statut === "signee" || suivi.signature.statut === "refusee") && <div className={s.actions}><LienBouton href={`/recrutement/offre-contrat/${fiche.id}/signe`} variante="secondaire">Offre signée avec preuve (PDF)</LienBouton></div>}
          {(!suivi.signature || suivi.signature.statut !== "signee") && (
            <>
              <p className={s.legende}>Le candidat reçoit un lien pour lire l&apos;offre puis l&apos;accepter ou la refuser en saisissant son nom (signature électronique simple). Ces conditions figurent dans le document.</p>
              <Champ id="sig-remu" libelle="Rémunération brute" obligatoire value={cond.remuneration} onChange={(e) => setCond((x) => ({ ...x, remuneration: e.target.value }))} erreur={erreursSig.remuneration} />
              <Champ id="sig-date" type="date" libelle="Date d'entrée en fonction" obligatoire value={cond.dateEntree} onChange={(e) => setCond((x) => ({ ...x, dateEntree: e.target.value }))} erreur={erreursSig.dateEntree} />
              <Champ id="sig-lieu" libelle="Lieu de travail" obligatoire value={cond.lieu} onChange={(e) => setCond((x) => ({ ...x, lieu: e.target.value }))} erreur={erreursSig.lieu} />
              <Choix id="sig-code-option" checked={avecCode} onChange={(e) => setAvecCode(e.target.checked)}>Demander aussi un code de confirmation par courriel au candidat</Choix>
              <div className={s.actions}><Bouton compact variante="secondaire" disabled={occupe} onClick={demanderSignature}>{suivi.signature?.statut === "en_attente" ? "Créer un nouveau lien" : "Envoyer pour signature"}</Bouton></div>
            </>
          )}
          {lienSig && <Champ id="sig-lien" libelle="Lien à envoyer au candidat (affiché une seule fois)" value={lienSig} readOnly onFocus={(e) => e.currentTarget.select()} />}
        </div>
      )}
      {message && <p role="status" className={s.legende}>{message}</p>}
    </section>
  );
}
