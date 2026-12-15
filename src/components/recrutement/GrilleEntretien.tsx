"use client";
/**
 * D-289 (RG-REC-123) : kit d'entretien : questions suggérées par compétence, notes d'observation, avis Oui / Non obligatoire pour terminer.
 * D-177, RG-REC-63 à 66 : grille d'entretien en panneau (préparer, noter, apprécier). Aucun score, aucun total, aucun classement (RG-REC-27) :
 * trois appréciations qualitatives par critère. « Terminer la grille » marque l'entretien « réalisé » (serveur). Texte brut uniquement.
 */
import { useEffect, useState } from "react";
import { actionEnregistrerGrille, actionGrille, actionLienVisio } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import type { CritereGrille, GrilleVue } from "@/lib/recrutement/entretiens";
import { lienVisioAffichage } from "@/lib/recrutement/visio";
import { critereDepuisModele } from "@/lib/recrutement/modeles-grille-regles";
import { AVIS_LIBELLE, questionsKit } from "@/lib/recrutement/kit-entretien";
import { manquantsGrille } from "@/lib/recrutement/grille-manquants";
import s from "./recrutement.module.css";

export const APPRECIATION_LIBELLE: Record<string, string> = { "": "À choisir", a_approfondir: "À approfondir", satisfaisant: "Satisfaisant", tres_satisfaisant: "Très satisfaisant" };

/** `integre` : la grille s'affiche dans la colonne de droite de la fiche (fiche et grille côte à côte, pour mener l'entretien) au lieu d'une fenêtre à part. */
export default function GrilleEntretien({ entretienId, candidat, onFermer, onChange, integre = false }: { entretienId: string; candidat: string; onFermer: () => void; onChange: () => Promise<void>; integre?: boolean }) {
  const [g, setG] = useState<GrilleVue | null>(null);
  const [criteres, setCriteres] = useState<CritereGrille[]>([]);
  const [questions, setQuestions] = useState("");
  const [synthese, setSynthese] = useState("");
  const [avis, setAvis] = useState<GrilleVue["recommandation"]>("");
  const [message, setMessage] = useState<{ statut: "info" | "erreur" | "succes"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [lien, setLien] = useState("");
  const [modeleId, setModeleId] = useState<string>("");
  const [apercuId, setApercuId] = useState("");
  const [choixGrille, setChoixGrille] = useState(false);

  useEffect(() => {
    actionGrille(entretienId).then((r) => {
      if ("statut" in r && r.statut === "ok") { setChoixGrille(false); setApercuId(""); setG(r.grille); setLien(r.grille.lienVisio ?? ""); setCriteres(r.grille.criteres); setModeleId(r.grille.modeleId ?? ""); setQuestions(r.grille.questions); setSynthese(r.grille.synthese); setAvis(r.grille.recommandation); }
      else setMessage({ statut: "erreur", texte: "Oups, la grille n'a pas pu être ouverte." });
    }).catch(() => setMessage({ statut: "erreur", texte: "Oups, la grille n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie." }));
  }, [entretienId]);

  const modifiable = g?.modifiable === true;
  const maj = (i: number, p: Partial<CritereGrille>) => setCriteres((l) => l.map((c, k) => (k === i ? { ...c, ...p } : c)));

  /** D-200 : changer de modèle recompose la grille ; les réponses déjà saisies à une question identique sont gardées. */
  const modele = choixGrille ? g?.modeles.find((m) => m.id === apercuId) : undefined;
  const apercu = modele && g ? critereDepuisModele(modele.questions, g.competencesOffre, criteres).map((c) => {
    if (c.type !== "competence") return c;
    const ancien = criteres.find((x) => x.type === c.type && x.libelle === c.libelle);
    return ancien ? { ...c, note: ancien.note } : c;
  }) : [];
  const pertes = criteres.filter((c) => (c.note.trim() || c.appreciation) && !apercu.some((x) =>
    x.libelle === c.libelle && x.note === c.note && x.appreciation === c.appreciation));
  function appliquerModele() {
    if (!modele || !modifiable || occupe) return;
    if (pertes.length && !window.confirm("Ces réponses seront retirées de la grille en cours :\n" + pertes.map((c) => c.libelle).join("\n") + "\nAppliquer ce modèle ?")) return;
    setCriteres(apercu);
    setModeleId(modele.id);
    setChoixGrille(false);
  }

  async function enregistrerLien() {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionLienVisio(entretienId, lien);
      if ("statut" in r && r.statut === "ok") { setG((x) => (x ? { ...x, lienVisio: lien.trim() || null } : x)); await onChange(); setMessage({ statut: "succes", texte: "Lien de visio enregistré." }); }
      else setMessage({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, le lien n'a pas été enregistré." });
    } catch { setMessage({ statut: "erreur", texte: "Oups, le lien n'a pas été enregistré. Vérifie ta connexion, puis réessaie." }); }
    setOccupe(false);
  }

  async function enregistrer(terminer: boolean) {
    setOccupe(true); setMessage(null);
    try {
      const r = await actionEnregistrerGrille(entretienId, { criteres, questions, synthese, recommandation: avis }, terminer);
      if ("statut" in r && r.statut === "ok") {
        await onChange();
        if (terminer) { setG((x) => (x ? { ...x, terminee: true, modifiable: false } : x)); setMessage({ statut: "succes", texte: "La grille est terminée : l'entretien est marqué comme réalisé." }); }
        else setMessage({ statut: "succes", texte: "Grille enregistrée. Tu peux la reprendre plus tard." });
      } else setMessage({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été enregistré." });
    } catch { setMessage({ statut: "erreur", texte: "Oups, ça n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie." }); }
    setOccupe(false);
  }

  /** Fonction de rendu (et non composant) : un composant défini ici serait remonté à chaque frappe et ferait perdre le focus. */
  const enveloppe = (children: React.ReactNode) => integre ? (
    <section className={s.grilleCote} aria-label={`Grille d'entretien : ${candidat}`}>
      <header className={s.grilleCoteEntete}>
        <div><h2>Grille d&apos;entretien</h2><p className={s.meta}>{g?.terminee ? "Grille terminée" : "Préparer, noter, apprécier"}</p></div>
        <Bouton variante="secondaire" compact onClick={onFermer}>Fermer la grille</Bouton>
      </header>
      {children}
    </section>
  ) : (
    <PanneauLateral titre={`Grille d'entretien : ${candidat}`} sousTitre={<p className={s.meta}>{g?.terminee ? "Grille terminée" : "Préparer, noter, apprécier"}</p>} libelleFermer="Fermer" onFermer={onFermer} centre>
      {children}
    </PanneauLateral>
  );
  return enveloppe(
      <div className={s.pile}>
        {message && <Banniere statut={message.statut} role={message.statut === "erreur" ? "alert" : "status"}><p>{message.texte}</p></Banniere>}
        {!g && !message && <p>Je prépare la grille…</p>}
        {g && (
          <>
            <section className={s.blocFiche} aria-label="Visio">
              {g.lienVisio && lienVisioAffichage(g.lienVisio) && <p><a className="lien-autonome" href={g.lienVisio} target="_blank" rel="noopener noreferrer">Rejoindre la visio ({lienVisioAffichage(g.lienVisio)})</a></p>}
              {g.modifiable && (
                <div className={s.actions}>
                  <Champ id="grille-visio" libelle="Lien de visio (https://)" value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://" />
                  <Bouton variante="secondaire" compact enCours={occupe} onClick={enregistrerLien}>Enregistrer le lien</Bouton>
                </div>
              )}
            </section>
            {modifiable && g.modeles.length > 0 && !g.terminee && (
              choixGrille ? (
                <section className={s.blocFiche} aria-label="Aperçu de la grille">
                <Selecteur id="grille-modele" libelle="Choisir un modèle" value={apercuId} onChange={(e) => setApercuId(e.target.value)}>
                  <option value="">À choisir</option>
                  {g.modeles.map((m) => <option key={m.id} value={m.id}>{m.nom}{m.typeContrat ? ` (${m.typeContrat})` : ""}{m.favori ? " ★" : ""}</option>)}
                </Selecteur>
                {modele && <>
                  <p role="status">{apercu.length} critères dans la grille proposée</p>
                  <ol>{apercu.map((c, i) => <li key={i}>{c.libelle}</li>)}</ol>
                  {pertes.length > 0 && <p role="alert">Réponses qui seront retirées si tu appliques ce modèle · {pertes.map((c) => c.libelle).join(" · ")}</p>}
                </>}
                <div className={s.actions}>
                  {modele && <Bouton compact enCours={occupe} onClick={appliquerModele}>Appliquer à la grille</Bouton>}
                  <Bouton variante="secondaire" compact onClick={() => setChoixGrille(false)}>Annuler</Bouton>
                </div>
                </section>
              ) : <div className={s.actions}><Bouton variante="secondaire" compact onClick={() => { setApercuId(modeleId); setChoixGrille(true); }}>Changer de grille</Bouton></div>
            )}
            {questions && <ZoneTexte id="grille-questions" libelle="Questions à poser (préparation)" value={questions} disabled={!modifiable} onChange={(e) => setQuestions(e.target.value)} aide={`${questions.length} / 2 000 caractères`} />}
            {criteres.map((c, i) => (
              c.type === "question" ? (
                <ZoneTexte key={i} id={`grille-note-${i}`} libelle={c.libelle} value={c.note} disabled={!modifiable} onChange={(e) => maj(i, { note: e.target.value })} aide={`${c.note.length} / 1 000 caractères`} />
              ) : (
                <section key={i} className={s.blocFiche} aria-label={c.libelle}>
                  <h3>{c.libelle}</h3>
                  <Selecteur id={`grille-app-${i}`} libelle="Appréciation" value={c.appreciation} disabled={!modifiable} onChange={(e) => maj(i, { appreciation: e.target.value as CritereGrille["appreciation"] })}>
                    {Object.entries(APPRECIATION_LIBELLE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </Selecteur>
                  {c.type === "competence" && modifiable && (
                    <details className={s.kitQuestions}>
                      <summary>Questions suggérées</summary>
                      <ul>{questionsKit(c.libelle).map((q) => <li key={q}>{q}</li>)}</ul>
                    </details>
                  )}
                  {c.type === undefined && <ZoneTexte id={`grille-note-${i}`} libelle="Notes" value={c.note} disabled={!modifiable} onChange={(e) => maj(i, { note: e.target.value })} aide={`${c.note.length} / 1 000 caractères`} />}
                  {c.type === "competence" && (modifiable || c.note) && <ZoneTexte id={`grille-note-${i}`} libelle="Ce que j'ai observé (facultatif)" value={c.note} disabled={!modifiable} onChange={(e) => maj(i, { note: e.target.value })} aide={`${c.note.length} / 1 000 caractères`} />}
                </section>
              )
            ))}
            <Selecteur id="grille-avis" libelle="Mon avis sur ce candidat" value={avis} disabled={!modifiable} onChange={(e) => setAvis(e.target.value as GrilleVue["recommandation"])} aide="Ton avis compte pour un : la décision se prend ensemble, après les entretiens.">
              {Object.entries(AVIS_LIBELLE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Selecteur>
            <ZoneTexte id="grille-synthese" libelle="Synthèse" value={synthese} disabled={!modifiable} onChange={(e) => setSynthese(e.target.value)} aide={`${synthese.length} / 2 000 caractères`} />
            {modifiable ? (
              <div className={s.actions}>
                <Bouton variante="secondaire" enCours={occupe} onClick={() => enregistrer(false)}>Enregistrer</Bouton>
                <Bouton enCours={occupe} onClick={() => enregistrer(true)}>Terminer la grille</Bouton>
              </div>
            ) : <p className="legende">{g.terminee ? "Cette grille est terminée : elle ne se modifie plus." : "Cette candidature est fermée ou l'entretien annulé : la grille est en lecture seule."}</p>}
            {/* D-354 : tout ce qui manque avant de terminer, en une seule liste mise à jour à chaque saisie */}
            {modifiable && (() => {
              const m = manquantsGrille(criteres, avis ?? "");
              return m.length === 0
                ? <p className="legende" role="status">La grille est complète : tu peux la terminer.</p>
                : <div className="legende" role="status"><p>Pour terminer, il manque :</p><ul>{m.map((x) => <li key={x}>{x}</li>)}</ul></div>;
            })()}
          </>
        )}
      </div>
  );
}
