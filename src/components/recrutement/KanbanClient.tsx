"use client";
/**
 * RB-05 à RB-09 : Kanban d'une offre. Glisser-déposer ET boutons « Déplacer » équivalents (clavier, tactile) passent par la même
 * action serveur. Un choix réservé au RH s'affiche avec sa raison écrite et ne déclenche aucun appel ; le serveur décide de toute façon.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { actionAnalyserOffre, actionDeplacer, actionRechercheKanban, actionSaisirCandidat } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, BoutonIcone, Champ, EnTetePage, EtatVide, LienBouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import BulleInterne from "./BulleInterne";
import { FormulaireEntretien } from "./PlanificationEntretien";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { EXPORT } from "@/lib/libelles";
import ListeAClore from "./ListeAClore";
import FiltresRecherche, { type OptionFiltre } from "./FiltresRecherche";
import { annonceColonne, LIBELLES_FILTRES, titreColonne, UNITE_CANDIDATURE } from "@/lib/recrutement/filtre-libelles";
import { depuisParametres, etatDepuisDemande, type DemandeFiltre } from "@/lib/recrutement/filtre-codes";
import { candidaturesAClore, type CandidatureAClore } from "@/lib/recrutement/cloture";
import type { CarteVue, KanbanVue } from "@/lib/recrutement/candidats";
import { avertissementJour, COLONNES, dateFr, mouvementsPossibles, MOTIFS_REFUS, MOTIF_A_PRECISER, SOURCES, SOURCES_SAISIE, type Colonne } from "@/lib/recrutement/regles";
import { LIBELLE_NIVEAU, niveauCorrespondance } from "@/lib/recrutement/correspondance";
import TriNouveaux from "./TriNouveaux";
import PanneauCandidat from "./PanneauCandidat";
import s from "./recrutement.module.css";

/** RG-FIL-16 point 9 : consigne sous le champ des compétences (candidature et vivier). */
export const CONSIGNE_COMPETENCES = "Indique des compétences professionnelles. Pas d'information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée.";
const ERREUR_RESEAU = "Je n'ai pas pu déplacer la candidature : elle est restée à sa place. Vérifie ta connexion, puis réessaie.";

export type VueKanban = "tri" | "suivi";
export const COLONNES_PAR_VUE: Record<VueKanban, readonly Colonne[]> = {
  tri: ["Nouveau", "Présélectionné", "Refusé"],
  suivi: ["Présélectionné", "Entretien planifié", "Offre envoyée", "Refusé"],
};
const LIBELLE_VUE: Record<VueKanban, string> = { tri: "Tri", suivi: "Suivi" };
/** Défilement automatique pendant le glisser : près d'un bord du tableau (horizontal) ou de la fenêtre (vertical). */
function defilerPendantGlisser(e: React.DragEvent<HTMLElement>) {
  const zone = e.currentTarget.getBoundingClientRect();
  const BORD = 90, PAS = 24;
  if (e.clientX > zone.right - BORD) e.currentTarget.scrollLeft += PAS;
  else if (e.clientX < zone.left + BORD) e.currentTarget.scrollLeft -= PAS;
  if (e.clientY > window.innerHeight - BORD) window.scrollBy(0, PAS);
  else if (e.clientY < BORD) window.scrollBy(0, -PAS);
}

const SOURCES_FILTRE: OptionFiltre[] = SOURCES.map((x) => ({ valeur: x, libelle: x }));
const TRIS_KANBAN: OptionFiltre[] = [{ valeur: "nom", libelle: "Ordre du tableau (date, puis nom)" }];

export default function KanbanClient({ kanban, moi = 0, vue = "rh", adresse = {} }: { kanban: KanbanVue; moi?: number; vue?: string; adresse?: Record<string, string | string[] | undefined> }) {
  const routeur = useRouter();
  const { offre, estRh, ouverte } = kanban;
  const [menu, setMenu] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "succes" | "erreur" | "info"; actualiser?: boolean; texte: string; lien?: { href: string; texte: string }; planifier?: CarteVue; modeles?: CarteVue } | null>(null);
  const [annonce, setAnnonce] = useState("");
  const [survol, setSurvol] = useState<Colonne | null>(null);
  const [refus, setRefus] = useState<CarteVue | null>(null);
  const [integre, setIntegre] = useState<CarteVue | null>(null);
  const [saisie, setSaisie] = useState(false);
  // D-158 : bouton « Planifier un entretien » sur les cartes « Présélectionné » : ouvre directement le formulaire d'entretien
  const [planification, setPlanification] = useState<CarteVue | null>(null);
  // D-180 : déplacement vers « Entretien planifié » sans entretien : le formulaire s'ouvre tout de suite, puis la carte est déplacée après la planification
  const [deplacerApres, setDeplacerApres] = useState(false);
  const [fiche, setFiche] = useState<{ carte: CarteVue; onglet?: "candidature" | "notes" | "historique" } | null>(null);
  const [occupe, setOccupe] = useState(false);
  // D-179 : mode tri des nouveaux : les candidatures « Nouveau » s'ouvrent une à une (ordre du tableau, jamais classées par pourcentage)
  const [tri, setTri] = useState<{ ids: string[]; pos: number } | null>(null);
  // D-188 : « Je donnerai un motif plus tard » : coché une fois, il le reste (mémorisé sur cet appareil) ; décochable à tout moment
  const [motifPlusTard, setMotifPlusTardEtat] = useState(false);
  useEffect(() => { try { setMotifPlusTardEtat(localStorage.getItem("jules-motif-plus-tard") === "1"); } catch { /* stockage indisponible : la case reste décochée */ } }, []);
  const changerMotifPlusTard = (b: boolean) => { setMotifPlusTardEtat(b); try { localStorage.setItem("jules-motif-plus-tard", b ? "1" : "0"); } catch { /* sans effet */ } };
  // D-175 : deux vues du même tableau (« Tri » : Nouveau → Présélectionné → Refusé ; « Suivi » : Présélectionné → Entretien planifié → Offre envoyée → Refusé) ; plus de colonne « Intégré »
  const [affichage, setAffichage] = useState<VueKanban>("tri");
  const fermerToast = useCallback(() => setToast(null), []);

  // Filtres (RG-FIL-07) : le serveur ne renvoie que les identifiants des cartes retenues ; les colonnes restent toutes affichées, les cartes non retenues sont masquées.
  const [retenus, setRetenus] = useState<Set<string> | null>(null);
  const [epinglees, setEpinglees] = useState<Set<string>>(new Set());
  const [messageFiltre, setMessageFiltre] = useState<string | null>(null);
  const [erreurFiltre, setErreurFiltre] = useState(false);
  const [chargementFiltre, setChargementFiltre] = useState(false);
  const demandeFiltre = useRef<DemandeFiltre>({});
  const rangFiltre = useRef(0);
  const filtreActif = retenus !== null;

  const chercher = useCallback(async (d: DemandeFiltre): Promise<Set<string> | null> => {
    demandeFiltre.current = d;
    const mon = ++rangFiltre.current;
    if (Object.keys(d).length === 0) { setRetenus(null); setMessageFiltre(null); setErreurFiltre(false); setEpinglees(new Set()); return null; }
    setChargementFiltre(true);
    try {
      const r = await actionRechercheKanban(offre.id, d);
      if (mon !== rangFiltre.current) return null;
      if (r.statut === "session") { window.location.assign("/connexion"); return null; }
      if (r.statut === "ok") { const e = new Set(r.retenus); setRetenus(e); setMessageFiltre(null); setErreurFiltre(false); setEpinglees(new Set()); return e; }
      if (r.statut === "echec") setMessageFiltre(r.message);
      else setErreurFiltre(true); // « refuse » ou panne : la liste n'est pas filtrée sur une réponse qu'on n'a pas
    } catch { if (mon === rangFiltre.current) setErreurFiltre(true); }
    finally { if (mon === rangFiltre.current) setChargementFiltre(false); }
    return null;
  }, [offre.id]);

  const visible = (x: CarteVue) => retenus === null || retenus.has(x.id) || epinglees.has(x.id);
  const parColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c && visible(x));
  const totalColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c).length;
  const retenuesColonne = (c: Colonne) => kanban.cartes.filter((x) => x.colonne === c && retenus !== null && retenus.has(x.id)).length;

  async function envoyer(carte: CarteVue, vers: Colonne, extra: { motif?: string; commentaire?: string; dateArrivee?: string } = {}) {
    setOccupe(true);
    setMenu(null);
    try {
      const r = await actionDeplacer(carte.id, { depuis: carte.colonne, vers, ...extra });
      if (r.statut === "session") { window.location.assign("/connexion"); return false; }
      if (r.statut === "ok") {
        const nom = `${carte.prenom} ${carte.nom}`;
        if (vers === "Refusé") setToast({ type: "succes", texte: extra.motif === MOTIF_A_PRECISER ? `La candidature de ${nom} est refusée. Le motif est à préciser plus tard (voir « Motif à préciser » dans la colonne Refusé).` : `La candidature de ${nom} est refusée. Le motif est enregistré dans l'historique.`, modeles: { ...carte, colonne: "Refusé" } });
        else if (vers === "Intégré") setToast({ type: "succes", texte: `C'est fait ! ${nom} est intégré(e). L'offre est pourvue et sa fiche d'onboarding est prête.`, lien: r.onboarding ? { href: `/recrutement/onboarding/${r.onboarding}`, texte: "Ouvrir la fiche d'onboarding" } : undefined });
        else {
          const recul = COLONNES.indexOf(vers) < COLONNES.indexOf(carte.colonne);
          setToast({ type: "succes", texte: recul ? `La candidature de ${nom} est revenue en « ${vers} ».` : `La candidature de ${nom} est passée en « ${vers} ».` });
        }
        setAnnonce(`${nom} déplacé(e) vers ${vers}.`);
        routeur.refresh();
        if (retenus !== null) {
          // RG-FIL-07 point 3 : une carte déplacée qui ne correspond plus au filtre reste visible jusqu'à l'actualisation, avec une étiquette.
          const apres = await chercher(demandeFiltre.current);
          if (apres && !apres.has(carte.id)) {
            setEpinglees(new Set([...epinglees, carte.id]));
            setToast({ type: "info", texte: `${nom} est passée en « ${vers} ». Elle ne correspond plus à ton filtre ; elle reste affichée jusqu'à l'actualisation.`, actualiser: true });
          }
        }
        return true;
      }
      if (r.statut === "echec" && r.code === "REC_ENTRETIEN_REQUIS" && vers === "Entretien planifié") {
        setDeplacerApres(true);
        setPlanification(carte);
        return false;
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

  /** D-188 : les CV pas encore lus sont analysés avant d'ouvrir le tri (au mieux : un échec n'empêche pas de trier). */
  async function entrerTri(ids: string[]) {
    setOccupe(true);
    try { const r = await actionAnalyserOffre(offre.id); if ("analyses" in r && r.analyses > 0) routeur.refresh(); } catch { /* sans effet */ }
    setOccupe(false);
    setTri({ ids, pos: 0 });
  }

  function triSuivant() {
    setTri((t) => {
      if (!t) return null;
      if (t.pos + 1 < t.ids.length) return { ...t, pos: t.pos + 1 };
      setToast({ type: "succes", texte: `Tri terminé : ${t.ids.length} candidature${t.ids.length > 1 ? "s" : ""} passée${t.ids.length > 1 ? "s" : ""} en revue.` });
      routeur.refresh();
      return null;
    });
  }

  // D-181 : au clavier, pendant le tri : → présélectionner, ← refuser (motif demandé), ↓ passer ; jamais pendant la saisie d'un motif ou d'un texte
  const actionsTri = useRef<{ pre: () => void; ref: () => void; passer: () => void } | null>(null);
  useEffect(() => {
    if (!tri) return;
    const touche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null;
      if (refus || occupe || e.metaKey || e.ctrlKey || e.altKey) return;
      if (cible && (["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName) || cible.isContentEditable)) return;
      if (document.querySelector('[aria-modal="true"] [aria-modal="true"]')) return;
      if (e.key === "ArrowRight") { e.preventDefault(); actionsTri.current?.pre(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); actionsTri.current?.ref(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); actionsTri.current?.passer(); }
    };
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [tri, refus, occupe]);

  function demander(carte: CarteVue, vers: Colonne) {
    if (vers === carte.colonne) return;
    if (vers === "Refusé") setRefus(carte);
    else if (vers === "Intégré") setIntegre(carte);
    else envoyer(carte, vers);
  }

  const nbInternes = kanban.cartes.filter((c) => c.source === "Interne").length; // M-INT-26 : phrase fixe, le nombre seul change, aucune IA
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
          {toast.actualiser && <Bouton variante="secondaire" compact onClick={() => { setToast(null); setEpinglees(new Set()); chercher(demandeFiltre.current); routeur.refresh(); }}>Actualiser la liste</Bouton>}
          {toast.planifier && <Bouton variante="secondaire" compact onClick={() => { const c = toast.planifier!; setToast(null); setFiche({ carte: c }); }}>Ouvrir la fiche (entretiens)</Bouton>}
        </Toast>
      )}
      <BulleInterne internes={nbInternes} total={kanban.cartes.length} />
      <p className={s.annonce} role="status" aria-live="polite">{annonce}</p>
      {kanban.cartes.length > 0 && (
        <FiltresRecherche
          sansConsigne cleSession={`jules-fil-kanban-${offre.id}`} utilisateur={moi} vue={vue} initial={etatDepuisDemande(depuisParametres(adresse))} serveurAJour={false}
          filtres={{ source: SOURCES_FILTRE, date: true }} tris={TRIS_KANBAN} unite={UNITE_CANDIDATURE}
          n={retenus ? retenus.size : kanban.cartes.length} m={kanban.cartes.length} chargement={chargementFiltre} message={messageFiltre} erreurServeur={erreurFiltre}
          onChange={(d) => { chercher(d); }} onReessayer={() => chercher(demandeFiltre.current)} libelleVide={LIBELLES_FILTRES.videCandidatures}
        />
      )}
      {(
        <div className={s.vuesKanban} role="group" aria-label="Vue du tableau">
          {(["tri", "suivi"] as const).map((v) => (
            <Bouton key={v} variante={affichage === v ? "principal" : "secondaire"} compact aria-pressed={affichage === v} onClick={() => setAffichage(v)}>{LIBELLE_VUE[v]}</Bouton>
          ))}
          {ouverte && estRh && kanban.cartes.some((x) => x.colonne === "Nouveau") && (
            <Bouton compact icone="ajouter" disabled={occupe} onClick={() => { const ids = kanban.cartes.filter((x) => x.colonne === "Nouveau" && visible(x)).map((x) => x.id); if (ids.length) void entrerTri(ids); }}>Trier les nouveaux ({kanban.cartes.filter((x) => x.colonne === "Nouveau" && visible(x)).length})</Bouton>
          )}
        </div>
      )}
      {(() => {
        const masquees = kanban.cartes.filter((x) => x.colonne !== "Intégré" && x.colonne !== "Refusé" && !COLONNES_PAR_VUE[affichage].includes(x.colonne) && visible(x)).length;
        const autre = affichage === "tri" ? "Suivi" : "Tri";
        return masquees > 0 ? <p className={s.meta}>{masquees} candidature{masquees > 1 ? "s" : ""} à une autre étape : voir la vue « {autre} ».</p> : null;
      })()}
      {kanban.cartes.filter((x) => x.colonne === "Intégré").map((x) => (
        <Banniere key={x.id} statut="succes"><p>Recrutement conclu : {x.prenom} {x.nom}. <Link href="/recrutement/onboarding">Voir l'onboarding</Link></p></Banniere>
      ))}
      <div className={s.kanban} role="group" aria-label="Colonnes du tableau de candidatures" onDragOver={(e) => { if (ouverte) defilerPendantGlisser(e); }}>
        {COLONNES_PAR_VUE[affichage].map((col) => {
          const cartes = parColonne(col);
          return (
            <section
              key={col} aria-label={annonceColonne(col, retenuesColonne(col), totalColonne(col), filtreActif)}
              className={`${s.colonne} ${survol === col ? s.colonneSurvol : ""}`}
              onDragOver={(e) => { if (ouverte) { e.preventDefault(); setSurvol(col); } }}
              onDragLeave={() => setSurvol(null)}
              onDrop={(e) => {
                e.preventDefault(); setSurvol(null);
                const c = kanban.cartes.find((x) => x.id === e.dataTransfer.getData("text/plain"));
                if (c && ouverte) demander(c, col);
              }}
            >
              <h3><span>{col}</span><span aria-hidden="true"><Badge statut="neutre" icone={null}>{titreColonne(retenuesColonne(col), totalColonne(col), filtreActif)}</Badge></span></h3>
              {col === "Nouveau" && ouverte && estRh && cartes.length > 0 && (
                <Bouton variante="secondaire" compact disabled={occupe} onClick={() => void entrerTri(cartes.map((x) => x.id))}>Trier les nouveaux ({cartes.length})</Bouton>
              )}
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
                        {epinglees.has(c.id) && <Badge statut="information">{LIBELLES_FILTRES.noMatchFiltre}</Badge>}
                        <span className={s.meta}>Candidature du {dateFr(c.dateCandidature)}</span>
                        <span className={s.meta}>Source : {c.source}</span>
                        {c.source === "Interne" && <span className={s.pastilleInterne}><Badge statut="information" icone="info">Interne</Badge></span>}
                        {c.source === "Site carrière" && <span className={s.pastilleInterne}><Badge statut="information" icone="info">Site carrière</Badge></span>}
                        {typeof c.correspondance === "number" && ["Nouveau", "Présélectionné"].includes(c.colonne) && (
                          <span className={s.rondMatch} data-niveau={niveauCorrespondance(c.correspondance)} style={{ "--p": c.correspondance } as React.CSSProperties} role="img" aria-label={`Correspondance des compétences avec l'offre : ${c.correspondance} %, ${LIBELLE_NIVEAU[niveauCorrespondance(c.correspondance)]}. Une aide, qui ne décide de rien.`} title="Correspondance des compétences avec l'offre : une aide, qui ne décide de rien">
                            <span>{c.correspondance}%</span>
                          </span>
                        )}
                        {c.motifAPreciser && <Badge statut="attention" icone="info">Motif à préciser</Badge>}
                        {c.nonConsultee && <Badge statut="attention" icone="info">Non consultée</Badge>}
                        {c.source === "Interne" && c.message && <p className={s.messageInterne}>« {c.message} »</p>}
                        {c.colonne === "Présélectionné" && ouverte && (
                          <Bouton variante="secondaire" compact disabled={occupe} onClick={() => setPlanification(c)}>Planifier un entretien</Bouton>
                        )}
                        {c.colonne === "Offre envoyée" && ouverte && estRh && (
                          <Bouton variante="secondaire" compact disabled={occupe} onClick={() => demander(c, "Intégré")}>Créer le profil collaborateur</Bouton>
                        )}
                        {mouvements.length > 0 && (
                          <>
                            {menu === c.id && (
                              <ul className={s.menuDeplacer} aria-label={`Déplacer ${c.prenom} ${c.nom}`}>
                                {mouvements.map((m) => (
                                  <li key={m.vers}>
                                    <Bouton variante={m.vers === "Refusé" ? "refus" : "discret"} compact aria-disabled={!m.autorise} onClick={() => m.autorise && demander(c, m.vers)}>{m.libelle}</Bouton>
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

      {refus && <DialogueRefus carte={refus} occupe={occupe} onAnnuler={() => setRefus(null)} onConfirmer={async (motif, commentaire) => { if (await envoyer(refus, "Refusé", { motif, commentaire })) { setRefus(null); if (tri) triSuivant(); } }} />}
      {integre && <DialogueIntegre carte={integre} aClore={candidaturesAClore(kanban.cartes, integre.id)} occupe={occupe} onAnnuler={() => setIntegre(null)} onConfirmer={async (date) => { if (await envoyer(integre, "Intégré", { dateArrivee: date })) setIntegre(null); }} />}
      {saisie && <DialogueSaisie offreId={offre.id} onFermer={() => setSaisie(false)} onAjoute={(nom, avert) => { setSaisie(false); setToast({ type: "succes", texte: `C'est ajouté ! La candidature de ${nom} est dans « Nouveau ».${avert.length ? " " + avert.join(" ") : ""}` }); routeur.refresh(); }} />}
      {planification && (
        <FormulaireEntretien
          carteId={planification.id} onFermer={() => { setPlanification(null); setDeplacerApres(false); }}
          onFait={async () => {
            const nom = `${planification.prenom} ${planification.nom}`;
            const carte = planification;
            setPlanification(null);
            if (deplacerApres) {
              // la carte rejoint « Entretien planifié » juste après la planification (le serveur revérifie l'entretien)
              setDeplacerApres(false);
              await envoyer(carte, "Entretien planifié");
              return;
            }
            setToast({ type: "succes", texte: `L'entretien de ${nom} est planifié. Tu peux maintenant la passer en « Entretien planifié ».` });
            routeur.refresh();
          }}
        />
      )}
      {tri && !fiche && (() => {
        const cartesTri = tri.ids.map((id) => kanban.cartes.find((x) => x.id === id)).filter((x): x is CarteVue => !!x);
        const carte = cartesTri[tri.pos];
        if (!carte) return null;
        const pre = async () => { if (await envoyer(carte, "Présélectionné")) triSuivant(); };
        const refuser = async () => {
          // « motif plus tard » coché : refus immédiat avec le motif provisoire ; sinon le dialogue demande le motif (obligatoire)
          if (motifPlusTard) { if (await envoyer(carte, "Refusé", { motif: MOTIF_A_PRECISER })) triSuivant(); }
          else setRefus(carte);
        };
        actionsTri.current = { pre, ref: refuser, passer: triSuivant };
        return (
          <TriNouveaux
            cartes={cartesTri} pos={tri.pos} onPos={(n) => setTri({ ...tri, pos: n })} occupe={occupe}
            motifPlusTard={motifPlusTard} onMotifPlusTard={changerMotifPlusTard}
            onPresel={pre} onRefuser={refuser} onPlusTard={triSuivant}
            onFermer={() => { setTri(null); routeur.refresh(); }} onOuvrirFiche={() => setFiche({ carte })}
          />
        );
      })()}
      {fiche && <PanneauCandidat carte={fiche.carte} estRh={estRh} ouverte={ouverte} poste={offre.intitule} onRefuser={() => { const c = fiche.carte; setFiche(null); setRefus(c); }} onFermer={() => { setFiche(null); routeur.refresh(); }} />}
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
      titre={`Créer le profil collaborateur de ${carte.prenom} ${carte.nom} ?`} libelleConfirmer="Créer le profil collaborateur" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onAnnuler}
      onConfirmer={() => { if (!date) { setErreur("Indique la date d'arrivée."); return; } onConfirmer(date); }}
    >
      <div className={s.formulaire}>
        <p><strong>C'est définitif. Tu ne pourras pas revenir en arrière.</strong></p>
        <ul className={s.liste}>
          <li>L'offre passera en « Pourvue ».</li>
          <li>{aClore.length ? "Les autres candidatures en cours passeront en « Refusé » (liste ci-dessous)." : "Aucune autre candidature en cours."}</li>
          <li>La candidature passe en « Intégré » et la fiche d'onboarding est créée ; le profil collaborateur se crée depuis cette fiche.</li>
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
  const champ = (k: keyof typeof v, libelle: string, type = "text", obligatoire = false, aide?: string) => (
    <Champ id={`c-${k}`} type={type} libelle={libelle} obligatoire={obligatoire} value={v[k]} onChange={(e) => maj(k, e.target.value)} erreur={erreurs[k]} aide={aide} />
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
        {champ("competences", "Compétences déclarées (séparées par des virgules)", "text", false, CONSIGNE_COMPETENCES)}
      </div>
    </FenetreConfirmation>
  );
}
