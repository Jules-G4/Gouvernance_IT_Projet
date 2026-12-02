"use client";
/**
 * D-177, RG-REC-63 à 66 : grille d'entretien en panneau (préparer, noter, apprécier). Aucun score, aucun total, aucun classement (RG-REC-27) :
 * trois appréciations qualitatives par critère. « Terminer la grille » marque l'entretien « réalisé » (serveur). Texte brut uniquement.
 */
import { useEffect, useState } from "react";
import { actionEnregistrerGrille, actionGrille, actionLienVisio } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import type { CritereGrille, GrilleVue } from "@/lib/recrutement/entretiens";
import { lienVisioAffichage } from "@/lib/recrutement/visio";
import s from "./recrutement.module.css";

export const APPRECIATION_LIBELLE: Record<string, string> = { "": "À choisir", a_approfondir: "À approfondir", satisfaisant: "Satisfaisant", tres_satisfaisant: "Très satisfaisant" };

export default function GrilleEntretien({ entretienId, candidat, onFermer, onChange }: { entretienId: string; candidat: string; onFermer: () => void; onChange: () => Promise<void> }) {
  const [g, setG] = useState<GrilleVue | null>(null);
  const [criteres, setCriteres] = useState<CritereGrille[]>([]);
  const [questions, setQuestions] = useState("");
  const [synthese, setSynthese] = useState("");
  const [message, setMessage] = useState<{ statut: "info" | "erreur" | "succes"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [lien, setLien] = useState("");

  useEffect(() => {
    actionGrille(entretienId).then((r) => {
      if ("statut" in r && r.statut === "ok") { setG(r.grille); setLien(r.grille.lienVisio ?? ""); setCriteres(r.grille.criteres); setQuestions(r.grille.questions); setSynthese(r.grille.synthese); }
      else setMessage({ statut: "erreur", texte: "Oups, la grille n'a pas pu être ouverte." });
    }).catch(() => setMessage({ statut: "erreur", texte: "Oups, la grille n'a pas pu être ouverte. Vérifie ta connexion, puis réessaie." }));
  }, [entretienId]);

  const modifiable = g?.modifiable === true;
  const maj = (i: number, p: Partial<CritereGrille>) => setCriteres((l) => l.map((c, k) => (k === i ? { ...c, ...p } : c)));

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
      const r = await actionEnregistrerGrille(entretienId, { criteres, questions, synthese }, terminer);
      if ("statut" in r && r.statut === "ok") {
        await onChange();
        if (terminer) { setG((x) => (x ? { ...x, terminee: true, modifiable: false } : x)); setMessage({ statut: "succes", texte: "La grille est terminée : l'entretien est marqué comme réalisé." }); }
        else setMessage({ statut: "succes", texte: "Grille enregistrée. Tu peux la reprendre plus tard." });
      } else setMessage({ statut: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été enregistré." });
    } catch { setMessage({ statut: "erreur", texte: "Oups, ça n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie." }); }
    setOccupe(false);
  }

  return (
    <PanneauLateral titre={`Grille d'entretien : ${candidat}`} sousTitre={<p className={s.meta}>{g?.terminee ? "Grille terminée" : "Préparer, noter, apprécier"}</p>} libelleFermer="Fermer" onFermer={onFermer} centre>
      <div className={s.pile}>
        <p className="legende">Visible seulement du service RH et du manager de l&apos;offre. Note uniquement des éléments objectifs en lien avec le poste. Aucun score : la grille aide à préparer et à garder une trace, elle ne classe personne.</p>
        {message && <Banniere statut={message.statut} role={message.statut === "erreur" ? "alert" : "status"}><p>{message.texte}</p></Banniere>}
        {!g && !message && <p>Je prépare la grille…</p>}
        {g && (
          <>
            <section className={s.blocFiche} aria-label="Visio">
              {g.lienVisio && lienVisioAffichage(g.lienVisio) && <p><a className="lien-autonome" href={g.lienVisio} target="_blank" rel="noopener noreferrer">Rejoindre la visio ({lienVisioAffichage(g.lienVisio)})</a></p>}
              {g.modifiable && (
                <div className={s.actions}>
                  <Champ id="grille-visio" libelle="Lien de visio (https://)" value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://" />
                  <Bouton variante="secondaire" compact disabled={occupe} onClick={enregistrerLien}>Enregistrer le lien</Bouton>
                </div>
              )}
            </section>
            <ZoneTexte id="grille-questions" libelle="Questions à poser (préparation)" value={questions} disabled={!modifiable} onChange={(e) => setQuestions(e.target.value)} aide={`${questions.length} / 2 000 caractères`} />
            {criteres.map((c, i) => (
              <section key={i} className={s.blocFiche} aria-label={c.libelle}>
                <h3>{c.libelle}</h3>
                <Selecteur id={`grille-app-${i}`} libelle="Appréciation" value={c.appreciation} disabled={!modifiable} onChange={(e) => maj(i, { appreciation: e.target.value as CritereGrille["appreciation"] })}>
                  {Object.entries(APPRECIATION_LIBELLE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Selecteur>
                <ZoneTexte id={`grille-note-${i}`} libelle="Notes" value={c.note} disabled={!modifiable} onChange={(e) => maj(i, { note: e.target.value })} aide={`${c.note.length} / 1 000 caractères`} />
              </section>
            ))}
            <ZoneTexte id="grille-synthese" libelle="Synthèse" value={synthese} disabled={!modifiable} onChange={(e) => setSynthese(e.target.value)} aide={`${synthese.length} / 2 000 caractères`} />
            {modifiable ? (
              <div className={s.actions}>
                <Bouton variante="secondaire" disabled={occupe} onClick={() => enregistrer(false)}>Enregistrer</Bouton>
                <Bouton disabled={occupe} onClick={() => enregistrer(true)}>Terminer la grille</Bouton>
              </div>
            ) : <p className="legende">{g.terminee ? "Cette grille est terminée : elle ne se modifie plus." : "Cette candidature est fermée ou l'entretien annulé : la grille est en lecture seule."}</p>}
            {modifiable && <p className="legende">« Terminer la grille » exige une appréciation pour chaque critère et marque l&apos;entretien comme réalisé.</p>}
          </>
        )}
      </div>
    </PanneauLateral>
  );
}
