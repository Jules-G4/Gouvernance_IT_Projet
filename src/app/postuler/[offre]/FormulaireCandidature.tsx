"use client";
/** Formulaire de candidature publique (RG-REC-57 à 59). Les contrôles sont refaits par le serveur. */
import { useState } from "react";
import s from "./postuler.module.css";

type Champs = Partial<Record<"nom" | "prenom" | "email" | "telephone" | "info" | "cv", string>>;

export default function FormulaireCandidature({ offreId, questions }: { offreId: string; questions: { id: string; libelle: string }[] }) {
  const [champs, setChamps] = useState<Champs>({});
  const [message, setMessage] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [recue, setRecue] = useState(false);
  const [modeCv, setModeCv] = useState<"pdf" | "lien">("pdf");

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnvoi(true); setMessage(null); setChamps({});
    try {
      const r = await fetch(`/api/candidature/${offreId}`, { method: "POST", body: new FormData(e.currentTarget) });
      const corps = (await r.json().catch(() => ({}))) as { ok?: boolean; champs?: Champs; message?: string };
      if (r.ok && corps.ok) { setRecue(true); return; }
      setChamps(corps.champs ?? {});
      setMessage(corps.message ?? "Envoi impossible. Réessaie.");
    } catch {
      setMessage("Connexion interrompue. Ta candidature n'a pas été envoyée : réessaie.");
    } finally { setEnvoi(false); }
  }

  if (recue) {
    return (
      <div role="status" className={s.reussite}>
        <p><strong>Ta candidature est bien reçue.</strong></p>
        <p>Le service RH t'écrira à l'adresse indiquée pour la suite du processus.</p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate className={s.formulaire}>
      {message && <p role="alert" className={s.erreurGenerale}>{message}</p>}
      <div className={s.grille}>
        <Champ id="nom" libelle="Nom" erreur={champs.nom} requis />
        <Champ id="prenom" libelle="Prénom" erreur={champs.prenom} requis />
      </div>
      <Champ id="email" libelle="Adresse e-mail" type="email" erreur={champs.email} requis />
      <Champ id="telephone" libelle="Téléphone (facultatif)" type="tel" erreur={champs.telephone} />

      <fieldset className={s.bloc} aria-describedby="aide-cv">
        <legend>Ton CV (obligatoire)</legend>
        <p id="aide-cv" className={s.aide}>Un fichier PDF de 2 Mo au plus, ou un lien https vers ton CV.</p>
        <div className={s.choixCv} role="radiogroup" aria-label="Type de CV">
          <label><input type="radio" name="mode_cv" value="pdf" checked={modeCv === "pdf"} onChange={() => setModeCv("pdf")} /> Fichier PDF</label>
          <label><input type="radio" name="mode_cv" value="lien" checked={modeCv === "lien"} onChange={() => setModeCv("lien")} /> Lien</label>
        </div>
        {modeCv === "pdf" ? (
          <>
            <label htmlFor="cv" className={s.libelle}>Fichier PDF</label>
            <input id="cv" name="cv" type="file" accept="application/pdf,.pdf" aria-invalid={champs.cv ? true : undefined} aria-describedby={champs.cv ? "erreur-cv" : undefined} />
          </>
        ) : (
          <>
            <label htmlFor="cv_lien" className={s.libelle}>Lien https</label>
            <input id="cv_lien" name="cv_lien" type="url" placeholder="https://" aria-invalid={champs.cv ? true : undefined} aria-describedby={champs.cv ? "erreur-cv" : undefined} />
          </>
        )}
        {champs.cv && <p id="erreur-cv" role="alert" className={s.erreur}>{champs.cv}</p>}
      </fieldset>

      {/* Champ piège : invisible pour une personne, rempli seulement par un robot */}
      {questions.length > 0 && (
        <fieldset className={s.bloc}>
          <legend>Quelques questions</legend>
          {questions.map((q) => (
            <div key={q.id} className={s.question}>
              <p className={s.libelle}>{q.libelle} *</p>
              <div className={s.choixCv} role="radiogroup" aria-label={q.libelle}>
                <label><input type="radio" name={`q_${q.id}`} value="oui" required /> Oui</label>
                <label><input type="radio" name={`q_${q.id}`} value="non" required /> Non</label>
              </div>
            </div>
          ))}
        </fieldset>
      )}

      <div className={s.piege} aria-hidden="true">
        <label htmlFor="site_web">Site web</label>
        <input id="site_web" name="site_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={s.bloc}>
        <label className={s.caseLigne}>
          <input type="checkbox" name="info_lue" value="oui" aria-invalid={champs.info ? true : undefined} />
          <span>J'ai lu l'information sur l'utilisation de mes données. Elles servent uniquement à l'étude de ma candidature. Elles sont conservées 24 mois après la décision, puis anonymisées.</span>
        </label>
        {champs.info && <p role="alert" className={s.erreur}>{champs.info}</p>}
        <label className={s.caseLigne}>
          <input type="checkbox" name="accord_vivier" value="oui" />
          <span>J'accepte d'être conservé(e) dans le vivier de candidats pendant 2 ans, pour être recontacté(e) sur d'autres postes. Facultatif : refuser n'a aucune conséquence sur ma candidature.</span>
        </label>
      </div>

      <button type="submit" className={s.bouton} disabled={envoi}>{envoi ? "Envoi en cours…" : "Envoyer ma candidature"}</button>
    </form>
  );
}

function Champ({ id, libelle, type = "text", erreur, requis }: { id: string; libelle: string; type?: string; erreur?: string; requis?: boolean }) {
  return (
    <div className={s.champ}>
      <label htmlFor={id} className={s.libelle}>{libelle}{requis ? " *" : ""}</label>
      <input id={id} name={id} type={type} autoComplete={id === "email" ? "email" : id === "telephone" ? "tel" : undefined}
        required={requis} aria-invalid={erreur ? true : undefined} aria-describedby={erreur ? `erreur-${id}` : undefined} />
      {erreur && <p id={`erreur-${id}`} role="alert" className={s.erreur}>{erreur}</p>}
    </div>
  );
}
