"use client";
/**
 * D-200 : gestion des modèles de grille d'entretien (RH). Un modèle = un nom, des questions préenregistrées (une réponse par question),
 * éventuellement un type de contrat (le modèle est alors proposé d'office aux entretiens des offres de ce contrat) ; un seul favori.
 * Aucun score (RG-REC-27). Les droits sont contrôlés côté serveur ; cet écran ne transmet que des choix.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerModele, actionSupprimerModele } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, EnTetePage, EtatVide, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation, PanneauLateral, Toast } from "@/components/ui/interactifs";
import { MAX_QUESTIONS_MODELE, type ModeleGrille } from "@/lib/recrutement/modeles-grille-regles";
import { TYPES_CONTRAT } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

interface Brouillon { id: string | null; nom: string; typeContrat: string; questions: string[]; favori: boolean }
const vide = (): Brouillon => ({ id: null, nom: "", typeContrat: "", questions: [""], favori: false });
const ERREUR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function ModelesGrilleClient({ modeles }: { modeles: ModeleGrille[] }) {
  const routeur = useRouter();
  const [edition, setEdition] = useState<Brouillon | null>(null);
  const [suppression, setSuppression] = useState<ModeleGrille | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);

  function modifierQuestions(questions: string[], index: number) {
    if (!edition) return;
    setEdition({ ...edition, questions });
    requestAnimationFrame(() => document.getElementById("modele-q-" + index)?.focus());
  }

  function deplacer(i: number, destination: number) {
    if (!edition || destination < 0 || destination >= edition.questions.length) return;
    const questions = [...edition.questions];
    [questions[i], questions[destination]] = [questions[destination], questions[i]];
    modifierQuestions(questions, destination);
  }

  async function envoyer(b: Brouillon): Promise<{ reaffecte: string | null } | null> {
    setOccupe(true); setErreur(null);
    try {
      const r = await actionEnregistrerModele(b.id, { nom: b.nom, typeContrat: b.typeContrat, questions: b.questions, favori: b.favori });
      if ("statut" in r && r.statut === "ok") { routeur.refresh(); return { reaffecte: "reaffecte" in r ? r.reaffecte : null }; }
      if ("statut" in r && r.statut === "session") { window.location.assign("/connexion"); return null; }
      setErreur("message" in r && typeof r.message === "string" ? r.message : ERREUR);
    } catch { setErreur(ERREUR); }
    finally { setOccupe(false); }
    return null;
  }
  const versBrouillon = (m: ModeleGrille): Brouillon => ({ id: m.id, nom: m.nom, typeContrat: m.typeContrat ?? "", questions: [...m.questions], favori: m.favori });

  return (
    <div className={s.pile}>
      <EnTetePage retour={{ href: "/recrutement", libelle: "Retour aux offres" }} titre="Modèles de grille d'entretien" actions={<Bouton icone="ajouter" onClick={() => { setErreur(null); setEdition(vide()); }}>Nouveau modèle</Bouton>} />
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      {modeles.length === 0 ? <EtatVide titre="Aucun modèle pour le moment." /> : (
        <ul className={s.cartesOffres} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24rem), 1fr))", alignItems: "start" }}>
          {modeles.map((m) => (
            <li key={m.id} className={s.caseEtoile}>
              {/* D-246 : le favori se choisit avec l'étoile en haut à droite de la case (plus de gros bouton) ; un seul favori : l'étoile pleine est celle du modèle actuel */}
              <button type="button" className={s.etoileFavori} aria-pressed={m.favori} disabled={occupe || m.favori}
                aria-label={m.favori ? `« ${m.nom} » est le modèle favori` : `Choisir « ${m.nom} » comme modèle favori`} title={m.favori ? "Modèle favori" : "Choisir comme favori"}
                onClick={async () => { if (await envoyer({ ...versBrouillon(m), favori: true })) setToast({ type: "succes", texte: `« ${m.nom} » est maintenant le modèle favori.` }); else setToast({ type: "erreur", texte: ERREUR }); }}>
                <span aria-hidden="true">{m.favori ? "★" : "☆"}</span>
              </button>
              <Carte as="article" className={s.offre}>
                <h2 style={{ overflowWrap: "anywhere" }}>{m.nom}</h2>
                <div className={s.badges}>
                                    {m.favori && <Badge statut="succes">Favori</Badge>}
                  {m.typeContrat ? <Badge statut="information" icone="info">{`Par défaut pour : ${m.typeContrat}`}</Badge> : <Badge statut="neutre">Modèle libre</Badge>}
                </div>
                <details style={{ background: "var(--jules-surface-2)", borderRadius: "var(--jules-radius-champ)", paddingInline: "var(--jules-esp-3)" }}>
                  <summary style={{ cursor: "pointer", paddingBlock: "var(--jules-esp-3)", fontWeight: 600, color: "var(--jules-action-doux-texte)" }}>
                    {m.questions.length} question{m.questions.length > 1 ? "s" : ""}<span className="sr-only"> pour {m.nom}</span>
                  </summary>
                  <ol style={{ margin: 0, paddingInlineStart: "1.5rem", paddingBottom: "var(--jules-esp-3)", overflowWrap: "anywhere" }}>{m.questions.map((q, i) => <li key={i} style={{ marginBottom: "var(--jules-esp-2)" }}>{q}</li>)}</ol>
                </details>
                <div className={s.actions}>
                  <Bouton variante="secondaire" compact onClick={() => { setErreur(null); setEdition(versBrouillon(m)); }}>Modifier</Bouton>
                  <Bouton variante="secondaire" compact aria-label={"Dupliquer « " + m.nom + " »"} onClick={() => { setErreur(null); setEdition({ ...versBrouillon(m), id: null, nom: `${m.nom} (copie)`.slice(0, 80), typeContrat: "", favori: false }); }}>Dupliquer</Bouton>
                  {!m.favori && <Bouton variante="danger" compact onClick={() => { setErreur(null); setSuppression(m); }}>Supprimer</Bouton>}
                </div>
              </Carte>
            </li>
          ))}
        </ul>
      )}
      {edition && (
        <PanneauLateral titre={edition.id ? "Modifier le modèle" : "Nouveau modèle"} sousTitre={<p className={s.meta}>Questions de la grille et condition d&apos;utilisation</p>} libelleFermer="Fermer" onFermer={() => setEdition(null)} centre tresLarge>
          <div className={s.pile}>
            {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
            <div className={s.editeurModele}>
              <section className={s.blocFiche} aria-labelledby="mod-infos">
                <h3 id="mod-infos">Quand utiliser cette grille ?</h3>
                <Champ id="modele-nom" libelle="Nom du modèle" value={edition.nom} maxLength={80} onChange={(e) => setEdition({ ...edition, nom: e.target.value })} />
                <Selecteur id="modele-contrat" libelle="Condition : proposée d'office pour les offres en" value={edition.typeContrat} onChange={(e) => setEdition({ ...edition, typeContrat: e.target.value })}>
                  <option value="">Aucune condition (choix manuel)</option>
                  {TYPES_CONTRAT.map((t) => <option key={t} value={t}>{t}</option>)}
                </Selecteur>
                <Choix checked={edition.favori} onChange={(e) => setEdition({ ...edition, favori: e.target.checked })}>Modèle favori : proposé quand aucun modèle ne correspond au contrat</Choix>
              </section>
              <section className={s.blocFiche} aria-labelledby="mod-questions">
                <h3 id="mod-questions">Questions ({edition.questions.length} sur {MAX_QUESTIONS_MODELE})</h3>
                {edition.questions.map((q, i) => (
                  <div key={i} style={{ display: "grid", gap: "var(--jules-esp-2)", borderTop: "1px solid var(--jules-bordure-douce)", paddingTop: "var(--jules-esp-3)" }}>
                    <Champ id={`modele-q-${i}`} libelle={`Question ${i + 1}`} aide={`${q.length} / 100 caractères`} value={q} maxLength={100} onChange={(e) => setEdition({ ...edition, questions: edition.questions.map((x, k) => (k === i ? e.target.value : x)) })} />
                    {edition.questions.length > 1 && <div className={s.actions}>
                      {i > 0 && <Bouton compact variante="secondaire" aria-label={`Monter la question ${i + 1}`} onClick={() => deplacer(i, i - 1)}>Monter</Bouton>}
                      {i < edition.questions.length - 1 && <Bouton compact variante="secondaire" aria-label={`Descendre la question ${i + 1}`} onClick={() => deplacer(i, i + 1)}>Descendre</Bouton>}
                      <Bouton variante="danger" compact aria-label={`Retirer la question ${i + 1}`} onClick={() => modifierQuestions(edition.questions.filter((_, k) => k !== i), Math.min(i, edition.questions.length - 2))}>Retirer</Bouton>
                    </div>}
                  </div>
                ))}
                {edition.questions.length < MAX_QUESTIONS_MODELE && <div><Bouton variante="secondaire" compact icone="ajouter" onClick={() => modifierQuestions([...edition.questions, ""], edition.questions.length)}>Ajouter une question</Bouton></div>}
              </section>
            </div>
            <div className={s.actions}>
              <Bouton enCours={occupe} onClick={async () => { const r = await envoyer(edition); if (r) { setToast({ type: "succes", texte: r.reaffecte ? `C'est enregistré ! « ${r.reaffecte} » n'est plus proposé d'office pour ${edition.typeContrat} (il reste en choix manuel).` : "C'est enregistré !" }); setEdition(null); } }}>Enregistrer</Bouton>
              <Bouton variante="secondaire" onClick={() => setEdition(null)}>Annuler</Bouton>
            </div>
          </div>
        </PanneauLateral>
      )}
      {suppression && (
        <FenetreConfirmation titre={`Supprimer « ${suppression.nom} » ?`} libelleConfirmer="Supprimer" libelleAnnuler="Garder" danger enCours={occupe} onAnnuler={() => setSuppression(null)}
          onConfirmer={async () => {
            const m = suppression; setOccupe(true);
            try {
              const r = await actionSupprimerModele(m.id);
              if ("statut" in r && r.statut === "ok") { setToast({ type: "succes", texte: "Le modèle est supprimé. Les grilles déjà remplies ne changent pas." }); routeur.refresh(); }
              else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : ERREUR });
            } catch { setToast({ type: "erreur", texte: ERREUR }); }
            setOccupe(false); setSuppression(null);
          }}>
          <p>Les grilles d&apos;entretien déjà enregistrées gardent leurs questions et leurs réponses.</p>
        </FenetreConfirmation>
      )}
    </div>
  );
}
