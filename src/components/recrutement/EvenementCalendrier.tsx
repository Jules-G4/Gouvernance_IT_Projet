"use client";
/**
 * D-203 : événements personnels du calendrier (création, modification, suppression) : bouton « Nouvel événement » et rendez-vous cliquables.
 * Visibles et modifiables par leur seul auteur ; le serveur relit tout (le navigateur n'envoie que ses choix).
 */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { actionCandidatsPlanifiables, actionEnregistrerEvenement, actionSupprimerEvenement } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import type { EvenementVue } from "@/lib/recrutement/evenements-calendrier-regles";
import { FormulaireEntretien } from "./PlanificationEntretien";
import c from "./calendrier.module.css";

interface Brouillon { id: string | null; titre: string; date: string; heure: string; fin: string; note: string }
const ERREUR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const enHeure = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** D-226 : choisir le candidat d'un entretien directement depuis le calendrier ; la planification (interlocuteurs, grille, fiche) est celle de la fiche candidat. */
function EntretienDepuisCalendrier({ initial, onFermer }: { initial: Brouillon; onFermer: () => void }) {
  const routeur = useRouter();
  const [texte, setTexte] = useState("");
  const [liste, setListe] = useState<{ id: string; nom: string; prenom: string; poste: string }[] | null>(null);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
    let actif = true;
    const t = setTimeout(() => {
      actionCandidatsPlanifiables(texte).then((r) => { if (!actif) return; if (r.statut === "ok") setListe(r.candidats); else setErreur(true); }).catch(() => { if (actif) setErreur(true); });
    }, 250);
    return () => { actif = false; clearTimeout(t); };
  }, [texte]);
  if (choisi) return <FormulaireEntretien carteId={choisi} initial={{ date: initial.date, heure: initial.heure }} onFermer={onFermer} onFait={async () => { routeur.refresh(); onFermer(); }} />;
  return (
    <FenetreConfirmation titre="Planifier un entretien" libelleConfirmer="Fermer" libelleAnnuler="Annuler" onAnnuler={onFermer} onConfirmer={onFermer}>
      <div style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
        {erreur && <Banniere statut="erreur" role="alert"><p>La liste des candidats n&apos;a pas pu être chargée.</p></Banniere>}
        <Champ id="evt-candidat" libelle="Candidat" placeholder="Tape un prénom ou un nom" value={texte} maxLength={50} autoComplete="off" onChange={(e) => setTexte(e.target.value)} />
        {liste && liste.length === 0 && <p className="legende">Aucun candidat trouvé.</p>}
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--jules-esp-2)" }}>
          {(liste ?? []).map((x) => <li key={x.id}><Bouton variante="secondaire" compact onClick={() => setChoisi(x.id)}>{x.prenom} {x.nom} · {x.poste}</Bouton></li>)}
        </ul>
      </div>
    </FenetreConfirmation>
  );
}

function FormulaireEvenement({ initial, onFermer }: { initial: Brouillon; onFermer: () => void }) {
  const routeur = useRouter();
  const [genre, setGenre] = useState<"perso" | "entretien">("perso");
  const [b, setB] = useState(initial);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function enregistrer() {
    setOccupe(true); setErreur(null);
    try {
      const duree = /^\d{2}:\d{2}$/.test(b.heure) && /^\d{2}:\d{2}$/.test(b.fin) ? minutes(b.fin) - minutes(b.heure) : 0;
      if (duree < 5) { setErreur("L'heure de fin doit être au moins 5 minutes après l'heure de début."); setOccupe(false); return; }
      const r = await actionEnregistrerEvenement(b.id, { titre: b.titre, date: b.date, heure: b.heure, duree, note: b.note });
      if ("statut" in r && r.statut === "ok") { routeur.refresh(); onFermer(); return; }
      if ("statut" in r && r.statut === "session") { window.location.assign("/connexion"); return; }
      setErreur("message" in r && typeof r.message === "string" ? r.message : ERREUR);
    } catch { setErreur(ERREUR); }
    setOccupe(false);
  }
  async function supprimer() {
    if (!b.id) return;
    setOccupe(true); setErreur(null);
    try {
      const r = await actionSupprimerEvenement(b.id);
      if ("statut" in r && r.statut === "ok") { routeur.refresh(); onFermer(); return; }
      setErreur("message" in r && typeof r.message === "string" ? r.message : ERREUR);
    } catch { setErreur(ERREUR); }
    setOccupe(false);
  }
  if (genre === "entretien") return <EntretienDepuisCalendrier initial={b} onFermer={onFermer} />;
  return (
    <FenetreConfirmation titre={b.id ? "Modifier l'événement" : "Nouvel événement"} libelleConfirmer="Enregistrer" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer} onConfirmer={enregistrer}>
      <div style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
        {!b.id && (
          <Selecteur id="evt-genre" libelle="Type" value={genre} onChange={(e) => setGenre(e.target.value as "perso" | "entretien")}>
            <option value="perso">Événement personnel</option>
            <option value="entretien">Entretien avec un candidat</option>
          </Selecteur>
        )}
        <Champ id="evt-titre" libelle="Titre" obligatoire value={b.titre} maxLength={100} onChange={(e) => setB({ ...b, titre: e.target.value })} placeholder="Ex. : Point recrutement" />
        <Champ id="evt-date" libelle="Date" type="date" obligatoire value={b.date} onChange={(e) => setB({ ...b, date: e.target.value })} />
        <Champ id="evt-heure" libelle="De (heure de début)" type="time" obligatoire value={b.heure} onChange={(e) => setB({ ...b, heure: e.target.value })} />
        <Champ id="evt-fin" libelle="À (heure de fin)" type="time" obligatoire value={b.fin} onChange={(e) => setB({ ...b, fin: e.target.value })} />
        <ZoneTexte id="evt-note" libelle="Note (facultatif)" value={b.note} onChange={(e) => setB({ ...b, note: e.target.value })} aide={`${b.note.length} / 255 caractères`} />
        <p className="legende">Seul toi vois cet événement. N&apos;y écris aucune information sur une personne.</p>
        {b.id && <div><Bouton variante="danger" compact enCours={occupe} onClick={supprimer}>Supprimer l&apos;événement</Bouton></div>}
      </div>
    </FenetreConfirmation>
  );
}

export function BoutonNouvelEvenement({ dateDefaut }: { dateDefaut: string }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <Bouton icone="ajouter" onClick={() => setOuvert(true)}>Nouvel événement perso</Bouton>
      {ouvert && <FormulaireEvenement initial={{ id: null, titre: "", date: dateDefaut, heure: "09:00", fin: "10:00", note: "" }} onFermer={() => setOuvert(false)} />}
    </>
  );
}

/** Un événement du calendrier : clic = modifier ou supprimer. */
export function EvenementBloc({ e, forme, style, children }: { e: EvenementVue; forme: "bloc" | "puce"; style?: CSSProperties; children: React.ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <span className={forme === "bloc" ? c.creneauEnveloppe : c.puceEnveloppe} style={style}>
        <button type="button" className={forme === "bloc" ? c.creneau : c.puce} data-statut="evenement" onClick={() => setOuvert(true)}
          aria-label={`${e.heure}, événement : ${e.titre}, ${e.dureeMinutes} minutes. Modifier ou supprimer.`}>
          {children}
        </button>
      </span>
      {ouvert && <FormulaireEvenement initial={{ id: e.id, titre: e.titre, date: e.date, heure: e.heure, fin: enHeure(Math.min(1439, minutes(e.heure) + e.dureeMinutes)), note: e.note }} onFermer={() => setOuvert(false)} />}
    </>
  );
}

/**
 * D-209 : colonne d'un jour de la grille (vues Jour et Semaine) : on SÉLECTIONNE LA PÉRIODE directement dans le calendrier, en glissant du début à la fin
 * (par pas de 15 minutes) ; un simple clic propose une heure d'une heure. Le formulaire s'ouvre avec la date, l'heure de début et l'heure de fin déjà remplies.
 * Le bouton « Nouvel événement » reste disponible. Un glissement qui démarre sur un rendez-vous existant n'ouvre rien.
 */
export function ZoneJour({ date, debutHeure, finHeure, className, libelle, children }: { date: string; debutHeure: number; finHeure: number; className: string; libelle: string; children: React.ReactNode }) {
  const [sel, setSel] = useState<{ a: number; b: number } | null>(null);
  const [ouvert, setOuvert] = useState<Brouillon | null>(null);
  const actif = useRef(false);
  const total = (finHeure - debutHeure) * 60;
  const minutesA = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const m = debutHeure * 60 + ((e.clientY - r.top) / r.height) * total;
    return Math.max(debutHeure * 60, Math.min(finHeure * 60, Math.round(m / 15) * 15));
  };
  return (
    <section
      className={className} aria-label={libelle} style={{ position: "relative", cursor: "cell" }}
      onPointerDown={(e) => {
        // D-262 : la fiche candidat et les formulaires sont des enfants React de la colonne : leurs clics remontent jusqu'ici (même hors du DOM de la colonne) et ouvraient « Nouvel événement »
        if (e.button !== 0 || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest("button, a, [role='dialog'], [role='tooltip'], input, select, textarea, label")) return;
        actif.current = true;
        const m = minutesA(e);
        setSel({ a: m, b: m });
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => { if (actif.current) { const m = minutesA(e); setSel((x) => (x ? { ...x, b: m } : x)); } }}
      onPointerUp={() => {
        if (!actif.current || !sel) { actif.current = false; return; }
        actif.current = false;
        let debut = Math.min(sel.a, sel.b);
        let fin = Math.max(sel.a, sel.b);
        if (fin - debut < 15) fin = debut + 60; // simple clic : une heure
        fin = Math.min(fin, 24 * 60 - 1);
        if (fin - debut < 5) debut = Math.max(0, fin - 60);
        setSel(null);
        setOuvert({ id: null, titre: "", date, heure: enHeure(debut), fin: enHeure(fin), note: "" });
      }}
      onPointerCancel={() => { actif.current = false; setSel(null); }}
    >
      {children}
      {sel && Math.abs(sel.b - sel.a) >= 15 && (
        <div aria-hidden="true" className={c.selection} style={{ top: `${((Math.min(sel.a, sel.b) - debutHeure * 60) / total) * 100}%`, height: `${(Math.abs(sel.b - sel.a) / total) * 100}%` }}>
          {enHeure(Math.min(sel.a, sel.b))} – {enHeure(Math.max(sel.a, sel.b))}
        </div>
      )}
      {ouvert && <FormulaireEvenement initial={ouvert} onFermer={() => setOuvert(null)} />}
    </section>
  );
}
