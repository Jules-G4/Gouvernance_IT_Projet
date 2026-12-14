"use client";
/**
 * D-322 (RG-REC-COO-01 à 04) : « Recommander quelqu'un » sur une offre publiée (vue Collaborateur). Présentation seule : le serveur relit tout.
 * D-419 : le CV (PDF) de la personne est obligatoire. Aucune information sensible : prénom, nom, e-mail, court message ; case « cette personne est d'accord » obligatoire.
 */
import { useState } from "react";
import { actionRecommander } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Choix, ZoneTexte } from "@/components/ui/base";
import ZoneDepot from "@/components/ui/ZoneDepot";
import CompetencesDetectees from "@/components/carriere/CompetencesDetectees";
import { MAX_MESSAGE_COOPTATION } from "@/lib/recrutement/cooptation-regles";
import { texteCode } from "@/lib/recrutement/messages";
import s from "./recrutement.module.css";

type Retour = { statut: string; code?: string; message?: string; champs?: Record<string, string> };

export default function CooptationClient({ offreId, intitule }: { offreId: string; intitule: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [v, setV] = useState({ prenom: "", nom: "", email: "", message: "", accord: false });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [info, setInfo] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [cv, setCv] = useState<File | null>(null);
  const [competences, setCompetences] = useState<string[] | null>(null);

  async function envoyer() {
    setOccupe(true); setInfo(null); setErreurs({});
    const fd = new FormData();
    for (const k of ["prenom", "nom", "email", "message"] as const) fd.set(k, v[k]);
    if (v.accord) fd.set("accord", "on");
    if (cv) { fd.set("cv", cv); if (competences) fd.set("competences", JSON.stringify(competences)); }
    const r = (await actionRecommander(offreId, fd)) as Retour;
    setOccupe(false);
    if (r.statut === "ok") { setInfo({ type: "succes", texte: "Merci ! Sa candidature est créée : le service RH la verra dans « Nouveau » avec la provenance « Recommandation »." }); setV({ prenom: "", nom: "", email: "", message: "", accord: false }); setCv(null); setCompetences(null); setOuvert(false); return; }
    if (r.statut === "session") { window.location.assign("/connexion"); return; }
    if (r.champs) setErreurs(r.champs);
    setInfo({ type: "erreur", texte: r.code ? texteCode(r.code) : texteCode("REC_ERREUR") });
  }

  return (
    <div className={s.pile}>
      {!ouvert && <Bouton variante="secondaire" compact onClick={() => setOuvert(true)} aria-label={`Recommander quelqu'un pour ${intitule}`}>Recommander quelqu&apos;un</Bouton>}
      {info && <Banniere statut={info.type === "succes" ? "succes" : "erreur"} role={info.type === "erreur" ? "alert" : "status"}><p>{info.texte}</p></Banniere>}
      {ouvert && (
        <form className={s.pile} onSubmit={(e) => { e.preventDefault(); void envoyer(); }} aria-label={`Recommander quelqu'un pour ${intitule}`}>
          <Champ id={`coop-prenom-${offreId}`} libelle="Prénom" value={v.prenom} maxLength={100} erreur={erreurs.prenom} onChange={(e) => setV({ ...v, prenom: e.target.value })} />
          <Champ id={`coop-nom-${offreId}`} libelle="Nom" value={v.nom} maxLength={100} erreur={erreurs.nom} onChange={(e) => setV({ ...v, nom: e.target.value })} />
          <Champ id={`coop-email-${offreId}`} libelle="Adresse e-mail" type="email" value={v.email} maxLength={255} erreur={erreurs.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
          <ZoneTexte id={`coop-message-${offreId}`} libelle="Pourquoi cette personne ? (facultatif)" value={v.message} rows={3} onChange={(e) => setV({ ...v, message: e.target.value })}
            aide={`Parle de ses compétences pour le poste, rien d'autre. ${v.message.length} / ${MAX_MESSAGE_COOPTATION}`} erreur={erreurs.message} />
          <ZoneDepot id={`coop-cv-${offreId}`} libelle="CV de la personne" obligatoire fichier={cv} onChoisir={setCv} erreur={erreurs.cv}
            aide="PDF, 2 Mo au plus. Seulement le CV : ni photo ni pièce d'identité." />
          <CompetencesDetectees fichier={cv} onChange={setCompetences} />
          <Choix checked={v.accord} onChange={(e) => setV({ ...v, accord: e.target.checked })}>Cette personne est d&apos;accord pour que le service RH la contacte et traite sa candidature.</Choix>
          {erreurs.accord && <p role="alert" className="legende">{erreurs.accord}</p>}
          <p className="legende">Une candidature est créée tout de suite pour cette offre. Le service RH informe la personne du traitement de ses données.</p>
          <div style={{ display: "flex", gap: "var(--jules-esp-2)" }}>
            <Bouton type="submit" enCours={occupe}>Envoyer la recommandation</Bouton>
            <Bouton variante="discret" onClick={() => setOuvert(false)}>Annuler</Bouton>
          </div>
        </form>
      )}
    </div>
  );
}
