"use client";
/**
 * RB-05 à RB-09 : Kanban d'une offre. Glisser-déposer ET boutons « Déplacer » équivalents (clavier, tactile) passent par la même
 * action serveur. Un choix réservé au RH s'affiche avec sa raison écrite et ne déclenche aucun appel ; le serveur décide de toute façon.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { actionDeplacer, actionSaisirCandidat } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, BoutonIcone, Champ, EnTetePage, EtatVide, LienBouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { EXPORT } from "@/lib/libelles";
import ListeAClore from "./ListeAClore";
import { candidaturesAClore, type CandidatureAClore } from "@/lib/recrutement/cloture";
import type { CarteVue, KanbanVue } from "@/lib/recrutement/candidats";
import { avertissementJour, COLONNES, dateFr, mouvementsPossibles, MOTIFS_REFUS, SOURCES_SAISIE, type Colonne } from "@/lib/recrutement/regles";
import PanneauCandidat from "./PanneauCandidat";
import s from "./recrutement.module.css";

const ERREUR_RESEAU = "Je n'ai pas pu déplacer la candidature : elle est restée à sa place. Vérifie ta connexion, puis réessaie.";

export default function KanbanClient({ kanban }: { kanban: KanbanVue }) {
  const routeur = useRouter();
  const { offre, estRh, ouverte } = kanban;
  const [menu, setMenu] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string; lien?: { href: string; texte: string }; planifier?: CarteVue; modeles?: CarteVue } | null>(null);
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
        if (vers === "Refusé") setToast({ type: "succes", texte: `La candidature de ${nom} est refusée. Le motif est enregistré dans l'historique.`, modeles: { ...carte, colonne: "Refusé" } });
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
      <EnTetePage
        retour={{ href: "/recrutement", className: "lien-autonome", libelle: "Retour aux offres" }}
        titre={offre.intitule}
        compteur={offre.clotureDepassee ? <Badge statut="attention">Clôture dépassée</Badge> : undefined}
        actions={(
          <>
            <BoutonExport
              e={{
                tableau: "candidats", titre: "candidats de l'offre", offreId: offre.id, messagePret: "nombre", libelleAccessible: EXPORT.accessibleCandidats, texteVide: EXPORT.videCandidats,
                // ANO-EX-06 : la liste des candidats ne contient ni salaire ni date de naissance : la phrase M-EXP-11 n'y a pas de sens
                avertissements: [EXPORT.candidats],
              }}
              colonnes={["offre", "nom", "prenom", "etape", "candidature", "source"]} filtres={{}} tri={null} nbLignes={kanban.cartes.length}
            />
            {estRh && (offre.statut === "publiee" || offre.statut === "brouillon") && <LienBouton href={`/recrutement/offres/${offre.id}/modifier`} variante="secondaire">Modifier l'offre</LienBouton>}
            {ouverte && <Bouton icone="ajouter" onClick={() => setSaisie(true)}>Ajouter un candidat</Bouton>}
          </>
        )}
      />
      {!ouverte && <Banniere statut="info"><p>Cette offre est {offre.statut === "pourvue" ? "pourvue" : "annulée"} : le tableau est en lecture seule.</p></Banniere>}
      {offre.clotureDepassee && <Banniere statut="attention"><p>La date de clôture est dépassée ({offre.dateCloture ? dateFr(offre.dateCloture) : ""}). Tu peux saisir une candidature, mais pense à prolonger l'offre ou à l'annuler.</p></Banniere>}
      {/* État vide plein : une seule fois, en haut ; les colonnes gardent une ligne discrète */}
      {kanban.cartes.length === 0 && <EtatVide titre={`Aucune candidature pour le moment.${ouverte ? " Ajoute la première avec « Ajouter un candidat »." : ""}`} />}
      {toast && (
        <Toast type={toast.type} onFermer={fermerToast}>
          {toast.texte} {toast.lien && <Link href={toast.lien.href}>{toast.lien.texte}</Link>}
          {toast.modeles && <Bouton variante="secondaire" compact onClick={() => { const c = toast.modeles!; setToast(null); setFiche({ carte: c }); }}>Voir les messages de refus</Bouton>}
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
              <h3><span>{col}</span><span aria-hidden="true"><Badge statut="neutre" icone={null}>{cartes.length}</Badge></span></h3>
              {cartes.length === 0 ? <EtatVide discret icone="personne" titre="Aucune candidature" /> : (
                <ul className={s.cartes}>
                  {cartes.map((c) => {
                    const mouvements = mouvementsPossibles(c.colonne, estRh, ouverte);
                    return (
                      <li
                        key={c.id} className={s.carte} draggable={ouverte && mouvements.length > 0} onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
                        onKeyDown={(e) => { if (e.key === "Escape" && menu === c.id) { setMenu(null); e.currentTarget.querySelector<HTMLElement>("[data-deplacer]")?.focus(); } }}
                      >
                        <div className={s.carteHaut}>
                          <Bouton variante="discret" compact className={s.carteNom} onClick={() => setFiche({ carte: c })}>{c.prenom} {c.nom}</Bouton>
                          {mouvements.length > 0 && (
                            <BoutonIcone
                              icone="deplacer" libelle={`Déplacer ${c.prenom} ${c.nom}`} data-deplacer="" className={s.carteDeplacer}
                              aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? null : c.id)} disabled={occupe}
                            />
                          )}
                        </div>
                        <span className={s.meta}>Candidature du {dateFr(c.dateCandidature)}</span>
                        <span className={s.meta}>Source : {c.source}</span>
                        {mouvements.length > 0 && (
                          <>
                            {menu === c.id && (
                              <ul className={s.menuDeplacer} aria-label={`Déplacer ${c.prenom} ${c.nom}`}>
                                {mouvements.map((m) => (
                                  <li key={m.vers}>
                                    <Bouton variante="discret" compact aria-disabled={!m.autorise} onClick={() => m.autorise && demander(c, m.vers)}>{m.libelle}</Bouton>
                                    {!m.autorise && m.raison && <span className="legende"> {m.raison}</span>}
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
      {integre && <DialogueIntegre carte={integre} aClore={candidaturesAClore(kanban.cartes, integre.id)} occupe={occupe} onAnnuler={() => setIntegre(null)} onConfirmer={async (date) => { if (await envoyer(integre, "Intégré", { dateArrivee: date })) setIntegre(null); }} />}
      {saisie && <DialogueSaisie offreId={offre.id} onFermer={() => setSaisie(false)} onAjoute={(nom, avert) => { setSaisie(false); setToast({ type: "succes", texte: `C'est ajouté ! La candidature de ${nom} est dans « Nouveau ».${avert.length ? " " + avert.join(" ") : ""}` }); routeur.refresh(); }} />}
      {fiche && <PanneauCandidat carte={fiche.carte} estRh={estRh} ouverte={ouverte} poste={offre.intitule} onFermer={() => { setFiche(null); routeur.refresh(); }} />}
    </div>
  );
}

function DialogueRefus({ carte, occupe, onAnnuler, onConfirmer }: { carte: CarteVue; occupe: boolean; onAnnuler: () => void; onConfirmer: (motif: string, commentaire: string) => void }) {
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <FenetreConfirmation
      titre={`Refuser la candidature de ${carte.prenom} ${carte.nom} ?`} libelleConfirmer="Refuser" libelleAnnuler="Ne pas refuser" danger enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => {
        if (!motif) { setErreur("Choisis un motif de refus."); return; }
        if (commentaire.length > 255) { setErreur(`Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte ${commentaire.length}).`); return; }
        onConfirmer(motif, commentaire);
      }}
    >
      <div className={s.formulaire}>
        <p className="legende">Indique uniquement des éléments objectifs en lien avec le poste. Seuls le service RH et le manager de l'offre liront le motif et le commentaire.</p>
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        <Selecteur id="motif" libelle="Motif de refus" obligatoire value={motif} onChange={(e) => { setMotif(e.target.value); setErreur(null); }}>
          <option value="">À choisir</option>{MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
        </Selecteur>
        <ZoneTexte id="comm-refus" libelle="Commentaire (facultatif)" value={commentaire} onChange={(e) => setCommentaire(e.target.value)} aide={`${commentaire.length} / 255 caractères`} />
      </div>
    </FenetreConfirmation>
  );
}

function DialogueIntegre({ carte, aClore, occupe, onAnnuler, onConfirmer }: { carte: CarteVue; aClore: CandidatureAClore[]; occupe: boolean; onAnnuler: () => void; onConfirmer: (date: string) => void }) {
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
          <li>{aClore.length ? "Les autres candidatures en cours passeront en « Refusé » (liste ci-dessous)." : "Aucune autre candidature en cours."}</li>
          <li>La fiche d'onboarding sera créée.</li>
        </ul>
        <ListeAClore lignes={aClore} />
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        <Champ id="arrivee" type="date" libelle="Date d'arrivée" obligatoire value={date} onChange={(e) => { setDate(e.target.value); setErreur(null); }} />
        {avert && <Banniere statut="attention"><p>{avert}</p></Banniere>}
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
    <Champ id={`c-${k}`} type={type} libelle={libelle} obligatoire={obligatoire} value={v[k]} onChange={(e) => maj(k, e.target.value)} erreur={erreurs[k]} />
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
        <Banniere statut="attention"><p>Personnes fictives uniquement. Utilise une adresse en @example.org.</p></Banniere>
        {global && <Banniere statut="erreur"><p>{global}</p></Banniere>}
        {champ("nom", "Nom", "text", true)}
        {champ("prenom", "Prénom", "text", true)}
        {champ("email", "Adresse e-mail", "email", true)}
        {champ("telephone", "Téléphone (facultatif)", "tel")}
        <Selecteur id="c-source" libelle="Source" obligatoire value={v.source} onChange={(e) => maj("source", e.target.value)} erreur={erreurs.source}>
          <option value="">À choisir</option>{SOURCES_SAISIE.map((x) => <option key={x} value={x}>{x}</option>)}
        </Selecteur>
        {champ("dateCandidature", "Date de candidature (par défaut : aujourd'hui)", "date")}
        {champ("competences", "Compétences déclarées (séparées par des virgules)")}
      </div>
    </FenetreConfirmation>
  );
}
