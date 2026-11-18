"use client";
/**
 * RB-05 à RB-09 : Kanban d'une offre. Glisser-déposer ET boutons « Déplacer » équivalents (clavier, tactile) passent par la même
 * action serveur. Un choix réservé au RH s'affiche avec sa raison écrite et ne déclenche aucun appel ; le serveur décide de toute façon.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { actionDeplacer, actionSaisirCandidat } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, LienBouton } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import type { CarteVue, KanbanVue } from "@/lib/recrutement/candidats";
import { avertissementJour, COLONNES, dateFr, mouvementsPossibles, MOTIFS_REFUS, SOURCES, type Colonne } from "@/lib/recrutement/regles";
import PanneauCandidat from "./PanneauCandidat";
import s from "./recrutement.module.css";

const ERREUR_RESEAU = "Je n'ai pas pu déplacer la candidature : elle est restée à sa place. Vérifie ta connexion, puis réessaie.";

export default function KanbanClient({ kanban }: { kanban: KanbanVue }) {
  const routeur = useRouter();
  const { offre, estRh, ouverte } = kanban;
  const [menu, setMenu] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string; lien?: { href: string; texte: string }; planifier?: CarteVue } | null>(null);
  const [annonce, setAnnonce] = useState("");
  const [survol, setSurvol] = useState<Colonne | null>(null);
  const [refus, setRefus] = useState<CarteVue | null>(null);
  const [integre, setIntegre] = useState<CarteVue | null>(null);
  const [saisie, setSaisie] = useState(false);
  const [fiche, setFiche] = useState<{ carte: CarteVue; onglet?: "candidature" | "notes" | "historique" } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const fermerToast = useCallback(() => setToast(null), []);

  const parColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c);

  async function envoyer(carte: CarteVue, vers: Colonne, extra: { motif?: string; commentaire?: string; dateArrivee?: string } = {}) {
    setOccupe(true);
    setMenu(null);
    try {
      const r = await actionDeplacer(carte.id, { depuis: carte.colonne, vers, ...extra });
      if (r.statut === "session") { window.location.assign("/connexion"); return false; }
      if (r.statut === "ok") {
        const nom = `${carte.prenom} ${carte.nom}`;
        if (vers === "Refusé") setToast({ type: "succes", texte: `La candidature de ${nom} est refusée. Le motif est enregistré dans l'historique.` });
        else if (vers === "Intégré") setToast({ type: "succes", texte: `C'est fait ! ${nom} est intégré(e). L'offre est pourvue et sa fiche d'onboarding est prête.`, lien: r.onboarding ? { href: `/recrutement/onboarding/${r.onboarding}`, texte: "Ouvrir la fiche d'onboarding" } : undefined });
        else {
          const recul = COLONNES.indexOf(vers) < COLONNES.indexOf(carte.colonne);
          setToast({ type: "succes", texte: recul ? `La candidature de ${nom} est revenue en « ${vers} ».` : `La candidature de ${nom} est passée en « ${vers} ».` });
        }
        setAnnonce(`${nom} déplacé(e) vers ${vers}.`);
        routeur.refresh();
        return true;
      }
      if (r.statut === "echec") {
        setToast({ type: "erreur", texte: r.message, planifier: r.code === "REC_ENTRETIEN_REQUIS" || r.code === "REC_ENTRETIEN_A_VENIR" ? carte : undefined });
        if (r.code === "REC_DEPLACEE") routeur.refresh();
        return false;
      }
      setToast({ type: "erreur", texte: r.statut === "refuse" ? "Oups, cette action n'est pas pour toi." : ERREUR_RESEAU });
      return false;
    } catch {
      setToast({ type: "erreur", texte: ERREUR_RESEAU });
      return false;
    } finally {
      setOccupe(false);
    }
  }

  function demander(carte: CarteVue, vers: Colonne) {
    if (vers === carte.colonne) return;
    if (vers === "Refusé") setRefus(carte);
    else if (vers === "Intégré") setIntegre(carte);
    else envoyer(carte, vers);
  }

  return (
    <div className={s.pile}>
      <p><Link href="/recrutement">‹ Retour aux offres</Link></p>
      <div className={s.entete}>
        <h1>{offre.intitule}</h1>
        <div className={s.actions}>
          {offre.clotureDepassee && <Badge statut="attention">Clôture dépassée</Badge>}
          {estRh && (offre.statut === "publiee" || offre.statut === "brouillon") && <LienBouton href={`/recrutement/offres/${offre.id}/modifier`} variante="secondaire" compact>Modifier l'offre</LienBouton>}
          {ouverte && <Bouton onClick={() => setSaisie(true)}>Ajouter un candidat</Bouton>}
        </div>
      </div>
      {!ouverte && <Banniere statut="info"><p>Cette offre est {offre.statut === "pourvue" ? "pourvue" : "annulée"} : le tableau est en lecture seule.</p></Banniere>}
      {offre.clotureDepassee && <Banniere statut="attention"><p>La date de clôture est dépassée ({offre.dateCloture ? dateFr(offre.dateCloture) : ""}). Tu peux saisir une candidature, mais pense à prolonger l'offre ou à l'annuler.</p></Banniere>}
      {kanban.cartes.length === 0 && <p>Aucune candidature pour le moment.{ouverte ? " Ajoute la première avec « Ajouter un candidat »." : ""}</p>}
      {toast && (
        <Toast type={toast.type} onFermer={fermerToast}>
          {toast.texte} {toast.lien && <Link href={toast.lien.href}>{toast.lien.texte}</Link>}
          {toast.planifier && <Bouton variante="secondaire" compact onClick={() => { const c = toast.planifier!; setToast(null); setFiche({ carte: c }); }}>Ouvrir la fiche (entretiens)</Bouton>}
        </Toast>
      )}
      <p className={s.annonce} role="status" aria-live="polite">{annonce}</p>
      <div className={s.kanban} role="group" aria-label="Colonnes du tableau de candidatures">
        {COLONNES.map((col) => {
          const cartes = parColonne(col);
          return (
            <section
              key={col} aria-label={`${col} : ${cartes.length} candidature${cartes.length > 1 ? "s" : ""}`}
              className={`${s.colonne} ${survol === col ? s.colonneSurvol : ""}`}
              onDragOver={(e) => { if (ouverte) { e.preventDefault(); setSurvol(col); } }}
              onDragLeave={() => setSurvol(null)}
              onDrop={(e) => {
                e.preventDefault(); setSurvol(null);
                const c = kanban.cartes.find((x) => x.id === e.dataTransfer.getData("text/plain"));
                if (c && ouverte) demander(c, col);
              }}
            >
              <h3><span>{col}</span><span className={s.compte} aria-hidden="true">{cartes.length}</span></h3>
              {col === "Intégré" || col === "Refusé" ? null : null}
              {cartes.length === 0 ? <p className={s.vide}>Aucune candidature.</p> : (
                <ul className={s.cartes}>
                  {cartes.map((c) => {
                    const mouvements = mouvementsPossibles(c.colonne, estRh, ouverte);
                    return (
                      <li key={c.id} className={s.carte} draggable={ouverte && mouvements.length > 0} onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}>
                        <button type="button" className={s.carteNom} onClick={() => setFiche({ carte: c })}>{c.prenom} {c.nom}</button>
                        <span className={s.meta}>Candidature du {dateFr(c.dateCandidature)}</span>
                        <span className={s.meta}>Source : {c.source}</span>
                        {mouvements.length > 0 && (
                          <>
                            <Bouton variante="secondaire" compact aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? null : c.id)} disabled={occupe}>Déplacer</Bouton>
                            {menu === c.id && (
                              <ul className={s.menuDeplacer} aria-label={`Déplacer ${c.prenom} ${c.nom}`}>
                                {mouvements.map((m) => (
                                  <li key={m.vers}>
                                    <Bouton variante="discret" compact aria-disabled={!m.autorise} onClick={() => m.autorise && demander(c, m.vers)}>{m.libelle}</Bouton>
                                    {!m.autorise && m.raison && <span className={s.aide}> {m.raison}</span>}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {refus && <DialogueRefus carte={refus} occupe={occupe} onAnnuler={() => setRefus(null)} onConfirmer={async (motif, commentaire) => { if (await envoyer(refus, "Refusé", { motif, commentaire })) setRefus(null); }} />}
      {integre && <DialogueIntegre carte={integre} occupe={occupe} onAnnuler={() => setIntegre(null)} onConfirmer={async (date) => { if (await envoyer(integre, "Intégré", { dateArrivee: date })) setIntegre(null); }} />}
      {saisie && <DialogueSaisie offreId={offre.id} onFermer={() => setSaisie(false)} onAjoute={(nom, avert) => { setSaisie(false); setToast({ type: "succes", texte: `C'est ajouté ! La candidature de ${nom} est dans « Nouveau ».${avert.length ? " " + avert.join(" ") : ""}` }); routeur.refresh(); }} />}
      {fiche && <PanneauCandidat carte={fiche.carte} estRh={estRh} ouverte={ouverte} onFermer={() => { setFiche(null); routeur.refresh(); }} />}
    </div>
  );
}

function DialogueRefus({ carte, occupe, onAnnuler, onConfirmer }: { carte: CarteVue; occupe: boolean; onAnnuler: () => void; onConfirmer: (motif: string, commentaire: string) => void }) {
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <FenetreConfirmation
      titre={`Refuser la candidature de ${carte.prenom} ${carte.nom} ?`} libelleConfirmer="Refuser" libelleAnnuler="Ne pas refuser" enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => {
        if (!motif) { setErreur("Choisis un motif de refus."); return; }
        if (commentaire.length > 255) { setErreur(`Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte ${commentaire.length}).`); return; }
        onConfirmer(motif, commentaire);
      }}
    >
      <div className={s.formulaire}>
        <p className={s.aide}>Indique uniquement des éléments objectifs en lien avec le poste. Seuls le service RH et le manager de l'offre liront le motif et le commentaire.</p>
        {erreur && <p className={s.erreurChamp} role="alert">{erreur}</p>}
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="motif">Motif de refus <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></label>
          <select id="motif" className={s.choix} value={motif} onChange={(e) => { setMotif(e.target.value); setErreur(null); }}>
            <option value="">À choisir</option>{MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="comm-refus">Commentaire (facultatif)</label>
          <textarea id="comm-refus" className={s.zone} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
          <p className={s.aide}>{commentaire.length} / 255 caractères</p>
        </div>
      </div>
    </FenetreConfirmation>
  );
}

function DialogueIntegre({ carte, occupe, onAnnuler, onConfirmer }: { carte: CarteVue; occupe: boolean; onAnnuler: () => void; onConfirmer: (date: string) => void }) {
  const [date, setDate] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const avert = date ? avertissementJour(date) : null;
  return (
    <FenetreConfirmation
      titre={`Passer ${carte.prenom} ${carte.nom} en « Intégré » ?`} libelleConfirmer="Passer en « Intégré »" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => { if (!date) { setErreur("Indique la date d'arrivée."); return; } onConfirmer(date); }}
    >
      <div className={s.formulaire}>
        <p><strong>C'est définitif. Tu ne pourras pas revenir en arrière.</strong></p>
        <ul className={s.liste}>
          <li>L'offre passera en « Pourvue ».</li>
          <li>Les autres candidatures en cours passeront en « Refusé » (motif : poste pourvu ou offre annulée).</li>
          <li>La fiche d'onboarding sera créée.</li>
        </ul>
        {erreur && <p className={s.erreurChamp} role="alert">{erreur}</p>}
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="arrivee">Date d'arrivée <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></label>
          <input id="arrivee" type="date" className={s.choix} value={date} onChange={(e) => { setDate(e.target.value); setErreur(null); }} />
        </div>
        {avert && <p className={s.avertissement}>{avert}</p>}
      </div>
    </FenetreConfirmation>
  );
}

function DialogueSaisie({ offreId, onFermer, onAjoute }: { offreId: string; onFermer: () => void; onAjoute: (nom: string, avertissements: string[]) => void }) {
  const [v, setV] = useState({ nom: "", prenom: "", email: "", telephone: "", source: "", dateCandidature: "", competences: "" });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));
  const champ = (k: keyof typeof v, libelle: string, type = "text", obligatoire = false) => (
    <div className={s.champ}>
      <label className={s.libelle} htmlFor={`c-${k}`}>{libelle}{obligatoire && <> <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></>}</label>
      <input id={`c-${k}`} type={type} className={s.choix} value={v[k]} onChange={(e) => maj(k, e.target.value)} aria-invalid={!!erreurs[k]} />
      {erreurs[k] && <p className={s.erreurChamp}>{erreurs[k]}</p>}
    </div>
  );
  return (
    <FenetreConfirmation
      titre="Ajouter un candidat" libelleConfirmer="Ajouter" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer}
      onConfirmer={async () => {
        setOccupe(true); setGlobal(null); setErreurs({});
        try {
          const r = await actionSaisirCandidat(offreId, v);
          if (r.statut === "ok") { onAjoute(`${v.prenom} ${v.nom}`, r.avertissements); return; }
          if (r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
          else setGlobal("Oups, ça n'a pas marché : rien n'a été ajouté. Vérifie ta connexion, puis réessaie.");
        } catch { setGlobal("Oups, ça n'a pas marché : rien n'a été ajouté. Vérifie ta connexion, puis réessaie."); }
        finally { setOccupe(false); }
      }}
    >
      <div className={s.formulaire}>
        <p className={s.bandeauFictif}>Personnes fictives uniquement. Utilise une adresse en @example.org.</p>
        {global && <p className={s.erreurChamp} role="alert">{global}</p>}
        {champ("nom", "Nom", "text", true)}
        {champ("prenom", "Prénom", "text", true)}
        {champ("email", "Adresse e-mail", "email", true)}
        {champ("telephone", "Téléphone (facultatif)", "tel")}
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="c-source">Source <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></label>
          <select id="c-source" className={s.choix} value={v.source} onChange={(e) => maj("source", e.target.value)}>
            <option value="">À choisir</option>{SOURCES.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          {erreurs.source && <p className={s.erreurChamp}>{erreurs.source}</p>}
        </div>
        {champ("dateCandidature", "Date de candidature (par défaut : aujourd'hui)", "date")}
        {champ("competences", "Compétences déclarées (séparées par des virgules)")}
      </div>
    </FenetreConfirmation>
  );
}
