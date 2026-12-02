"use client";
/**
 * D-203 : événements personnels du calendrier (création, modification, suppression) : bouton « Nouvel événement » et rendez-vous cliquables.
 * Visibles et modifiables par leur seul auteur ; le serveur relit tout (le navigateur n'envoie que ses choix).
 */
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { actionEnregistrerEvenement, actionSupprimerEvenement } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { DUREES_EVENEMENT, type EvenementVue } from "@/lib/recrutement/evenements-calendrier-regles";
import c from "./calendrier.module.css";

interface Brouillon { id: string | null; titre: string; date: string; heure: string; duree: string; note: string }
const ERREUR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
const libelleDuree = (m: number) => (m < 60 ? `${m} min` : m % 60 === 0 ? `${m / 60} h` : `${Math.floor(m / 60)} h ${m % 60}`);

function FormulaireEvenement({ initial, onFermer }: { initial: Brouillon; onFermer: () => void }) {
  const routeur = useRouter();
  const [b, setB] = useState(initial);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function enregistrer() {
    setOccupe(true); setErreur(null);
    try {
      const r = await actionEnregistrerEvenement(b.id, { titre: b.titre, date: b.date, heure: b.heure, duree: Number(b.duree), note: b.note });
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
  return (
    <FenetreConfirmation titre={b.id ? "Modifier l'événement" : "Nouvel événement"} libelleConfirmer="Enregistrer" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer} onConfirmer={enregistrer}>
      <div style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
        <Champ id="evt-titre" libelle="Titre" obligatoire value={b.titre} maxLength={100} onChange={(e) => setB({ ...b, titre: e.target.value })} placeholder="Ex. : Point recrutement" />
        <Champ id="evt-date" libelle="Date" type="date" obligatoire value={b.date} onChange={(e) => setB({ ...b, date: e.target.value })} />
        <Champ id="evt-heure" libelle="Heure" type="time" obligatoire value={b.heure} onChange={(e) => setB({ ...b, heure: e.target.value })} />
        <Selecteur id="evt-duree" libelle="Durée" value={b.duree} onChange={(e) => setB({ ...b, duree: e.target.value })}>
          {DUREES_EVENEMENT.map((d) => <option key={d} value={d}>{libelleDuree(d)}</option>)}
        </Selecteur>
        <ZoneTexte id="evt-note" libelle="Note (facultatif)" value={b.note} onChange={(e) => setB({ ...b, note: e.target.value })} aide={`${b.note.length} / 255 caractères`} />
        <p className="legende">Seul toi vois cet événement. N&apos;y écris aucune information sur une personne.</p>
        {b.id && <div><Bouton variante="danger" compact disabled={occupe} onClick={supprimer}>Supprimer l&apos;événement</Bouton></div>}
      </div>
    </FenetreConfirmation>
  );
}

export function BoutonNouvelEvenement({ dateDefaut }: { dateDefaut: string }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <Bouton icone="ajouter" onClick={() => setOuvert(true)}>Nouvel événement</Bouton>
      {ouvert && <FormulaireEvenement initial={{ id: null, titre: "", date: dateDefaut, heure: "09:00", duree: "60", note: "" }} onFermer={() => setOuvert(false)} />}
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
      {ouvert && <FormulaireEvenement initial={{ id: e.id, titre: e.titre, date: e.date, heure: e.heure, duree: String(e.dureeMinutes), note: e.note }} onFermer={() => setOuvert(false)} />}
    </>
  );
}
