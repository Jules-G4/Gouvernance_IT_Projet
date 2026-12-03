"use client";
/**
 * D-200 : gestion des modèles de grille d'entretien (RH). Un modèle = un nom, des questions préenregistrées (une réponse par question),
 * éventuellement un type de contrat (le modèle est alors proposé d'office aux entretiens des offres de ce contrat) ; un seul favori.
 * Aucun score (RG-REC-27). Les droits sont contrôlés côté serveur ; cet écran ne transmet que des choix.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerModele, actionSupprimerModele } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, EtatVide, Selecteur } from "@/components/ui/base";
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
      <div className={s.entete}>
        <h1>Modèles de grille d&apos;entretien</h1>
        <div className={s.actions}>
          <Bouton variante="secondaire" onClick={() => routeur.push("/recrutement")}>Retour aux offres</Bouton>
          <Bouton icone="ajouter" onClick={() => { setErreur(null); setEdition(vide()); }}>Nouveau modèle</Bouton>
        </div>
      </div>
      <p className="legende">Chaque modèle liste des questions : une question, un champ de réponse. Le modèle lié à un type de contrat est proposé d&apos;office aux entretiens de ce contrat ; sinon, le favori ★. On peut toujours en changer au moment de l&apos;entretien.</p>
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      {modeles.length === 0 ? <EtatVide titre="Aucun modèle pour le moment." /> : (
        <ul className={s.cartesOffres}>
          {modeles.map((m) => (
            <li key={m.id}>
              <Carte as="article" className={s.offre}>
                <h2>{m.nom}</h2>
                <div className={s.badges}>
                  {m.favori && <Badge statut="succes">Favori ★</Badge>}
                  {m.typeContrat ? <Badge statut="information" icone="info">{`Par défaut pour : ${m.typeContrat}`}</Badge> : <Badge statut="neutre">Modèle libre</Badge>}
                </div>
                <ol className={s.meta}>{m.questions.map((q, i) => <li key={i}>{q}</li>)}</ol>
                <div className={s.actions}>
                  <Bouton variante="secondaire" compact onClick={() => { setErreur(null); setEdition(versBrouillon(m)); }}>Modifier</Bouton>
                  <Bouton variante="secondaire" compact onClick={() => { setErreur(null); setEdition({ ...versBrouillon(m), id: null, nom: `${m.nom} (copie)`.slice(0, 80), typeContrat: "", favori: false }); }}>Dupliquer</Bouton>
                  {!m.favori && <Bouton variante="secondaire" compact enCours={occupe} onClick={async () => { if (await envoyer({ ...versBrouillon(m), favori: true })) setToast({ type: "succes", texte: `« ${m.nom} » est maintenant le modèle favori.` }); else setToast({ type: "erreur", texte: ERREUR }); }}>Choisir comme favori</Bouton>}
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
                <Selecteur id="modele-contrat" libelle="Condition : proposée d'office pour les offres en" value={edition.typeContrat} onChange={(e) => setEdition({ ...edition, typeContrat: e.target.value })}
                  aide="À l'ouverture de la grille d'un entretien, le modèle du contrat de l'offre est proposé en premier. Si un autre modèle avait ce contrat, il le perd (il reste disponible en choix manuel).">
                  <option value="">Aucune condition (choix manuel)</option>
                  {TYPES_CONTRAT.map((t) => <option key={t} value={t}>{t}</option>)}
                </Selecteur>
                <Choix checked={edition.favori} onChange={(e) => setEdition({ ...edition, favori: e.target.checked })}>Modèle favori : proposé quand aucun modèle ne correspond au contrat</Choix>
              </section>
              <section className={s.blocFiche} aria-labelledby="mod-questions">
                <h3 id="mod-questions">Questions ({edition.questions.length} sur {MAX_QUESTIONS_MODELE})</h3>
                {edition.questions.map((q, i) => (
                  <div key={i} className={s.ligneQuestionModele}>
                    <Champ id={`modele-q-${i}`} libelle={`Question ${i + 1}`} value={q} maxLength={100} onChange={(e) => setEdition({ ...edition, questions: edition.questions.map((x, k) => (k === i ? e.target.value : x)) })} />
                    {edition.questions.length > 1 && <Bouton variante="danger" compact onClick={() => setEdition({ ...edition, questions: edition.questions.filter((_, k) => k !== i) })}>Retirer</Bouton>}
                  </div>
                ))}
                {edition.questions.length < MAX_QUESTIONS_MODELE && <div><Bouton variante="secondaire" compact icone="ajouter" onClick={() => setEdition({ ...edition, questions: [...edition.questions, ""] })}>Ajouter une question</Bouton></div>}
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
