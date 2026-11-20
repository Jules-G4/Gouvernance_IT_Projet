"use client";
/**
 * Fenêtres du vivier (maquette VIV-03 à VIV-05) : consentement avec texte d'information FIXE, choix des 12 étiquettes (liste fermée, aucun champ libre),
 * réactivation vers une offre Publiée avec la case « intérêt confirmé ». Les contrôles décisifs sont refaits par le serveur et la base.
 * Même coque que les autres fenêtres (focus piégé, Échap, focus initial sur « Annuler »).
 */
import { useEffect, useState } from "react";
import { actionOffresVivier } from "@/app/(app)/recrutement/actions";
import { Banniere, Choix, GroupeChoix, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { controlerEtiquettes, DOMAINES, MODES_ACCORD, NIVEAUX_VIVIER, TEXTE_INFORMATION } from "@/lib/recrutement/vivier-regles";
import s from "./vivier.module.css";

export interface ReponseEchec { statut: "echec"; code: string; message: string }
export type Sortie = { statut: "ok" } | { statut: "ko"; code: string; message: string };
/** Ramène la réponse d'une action serveur à « ok » ou à un message affichable (jamais de détail technique). */
export function lireReponse(r: unknown): Sortie {
  const x = r as { statut?: string; code?: string; message?: string } | null;
  if (x?.statut === "ok") return { statut: "ok" };
  if (x?.statut === "echec" && typeof x.message === "string") return { statut: "ko", code: String(x.code), message: x.message };
  if (x?.statut === "refuse") return { statut: "ko", code: "REFUS", message: "Oups, cette page n'est pas pour toi." };
  return { statut: "ko", code: "ERREUR", message: "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." };
}

const CHAMP_DE_CODE: Record<string, "accord" | "mode" | "etiquettes"> = {
  VIV_ACCORD: "accord", VIV_MODE: "mode", VIV_DOMAINE: "etiquettes", VIV_ETIQUETTES_TROP: "etiquettes", VIV_ETIQUETTE_INCONNUE: "etiquettes",
};

/** Les 12 étiquettes en cases à cocher : 1 à 3, au moins un domaine, au plus un niveau (à la 3e coche, les autres sont désactivées). */
export function ChoixEtiquettes({ valeur, onChange, erreur }: { valeur: string[]; onChange: (v: string[]) => void; erreur?: string | null }) {
  const complet = valeur.length >= 3;
  const bascule = (code: string) => onChange(valeur.includes(code) ? valeur.filter((x) => x !== code) : [...valeur, code]);
  const case_ = (e: { code: string; libelle: string }) => (
    <Choix key={e.code} checked={valeur.includes(e.code)} onChange={() => bascule(e.code)} disabled={complet && !valeur.includes(e.code)}>{e.libelle}</Choix>
  );
  return (
    <GroupeChoix legende="Étiquettes (1 à 3, au moins un domaine, au plus un niveau)" erreur={erreur} id="viv-etiquettes">
      <div className={s.groupeEtiquettes}>{DOMAINES.map(case_)}</div>
      <div className={s.groupeEtiquettes} role="group" aria-label="Niveau du poste visé">{NIVEAUX_VIVIER.map(case_)}</div>
      <p className={s.compteur} aria-live="polite">{valeur.length} étiquette{valeur.length > 1 ? "s" : ""} sur 3{complet ? " : 3 étiquettes au plus." : ""}</p>
    </GroupeChoix>
  );
}

function TexteInformation() {
  return (
    <div className={s.info} role="group" aria-label="Texte d'information à lire ou à transmettre au candidat">
      <h3>{TEXTE_INFORMATION.titre}</h3>
      {TEXTE_INFORMATION.paragraphes.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
    </div>
  );
}

/** Ajout (avec étiquettes) ou renouvellement (sans étiquettes) : même texte d'information, même case, même liste de modes. */
export function FenetreConsentement({
  genre, nomComplet, onFermer, onValider,
}: {
  genre: "ajout" | "renouvellement"; nomComplet: string; onFermer: () => void;
  onValider: (saisie: { accord: boolean; mode: string; etiquettes: string[] }) => Promise<Sortie>;
}) {
  const [mode, setMode] = useState("");
  const [accord, setAccord] = useState(false);
  const [etiquettes, setEtiquettes] = useState<string[]>([]);
  const [erreur, setErreur] = useState<{ code: string; message: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const champ = erreur ? CHAMP_DE_CODE[erreur.code] : undefined;

  async function valider() {
    setErreur(null);
    // Mêmes contrôles que le serveur, pour répondre sans attendre ; le serveur les refait.
    const ctl = genre === "ajout" ? controlerEtiquettes(etiquettes) : null;
    if (!accord) return setErreur({ code: "VIV_ACCORD", message: "Coche la case : sans l'accord du candidat, on ne peut pas le garder dans le vivier. Rien n'a été enregistré." });
    if (!mode) return setErreur({ code: "VIV_MODE", message: "Choisis comment l'accord a été donné (e-mail, courrier ou entretien)." });
    if (ctl) return setErreur({ code: ctl, message: ctl === "VIV_DOMAINE" ? "Choisis au moins un domaine pour pouvoir retrouver cette personne." : "3 étiquettes au plus, dont un seul niveau." });
    setEnCours(true);
    const r = await onValider({ accord, mode, etiquettes });
    setEnCours(false);
    if (r.statut === "ko") setErreur({ code: r.code, message: r.message });
  }

  return (
    <FenetreConfirmation
      titre={genre === "ajout" ? `Ajouter ${nomComplet} au vivier` : `Renouveler le consentement de ${nomComplet}`}
      libelleConfirmer={genre === "ajout" ? "Ajouter au vivier" : "Renouveler le consentement"} libelleAnnuler="Annuler"
      onConfirmer={valider} onAnnuler={onFermer} enCours={enCours}
    >
      <div className={s.pile}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur.message}</p></Banniere>}
        <TexteInformation />
        <Selecteur id="viv-mode" libelle="Comment l'accord a-t-il été donné ?" obligatoire value={mode} onChange={(e) => setMode(e.target.value)} erreur={champ === "mode" ? erreur?.message : null}>
          <option value="">Choisir</option>
          {MODES_ACCORD.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
        </Selecteur>
        {genre === "ajout" && <ChoixEtiquettes valeur={etiquettes} onChange={setEtiquettes} erreur={champ === "etiquettes" ? erreur?.message : null} />}
        <Choix checked={accord} onChange={(e) => setAccord(e.target.checked)} aria-invalid={champ === "accord" ? true : undefined}>Le candidat a donné son accord et a reçu cette information.</Choix>
        {champ === "accord" && <p className={s.compteur}>{erreur?.message}</p>}
        <p className={s.compteur}>La date d'aujourd'hui sera enregistrée, avec ton nom.</p>
        {erreur && !champ && <p className={s.compteur} role="alert">{erreur.message}</p>}
      </div>
    </FenetreConfirmation>
  );
}

export function FenetreEtiquettes({ nomComplet, actuelles, onFermer, onValider }: { nomComplet: string; actuelles: string[]; onFermer: () => void; onValider: (e: string[]) => Promise<Sortie> }) {
  const [etiquettes, setEtiquettes] = useState(actuelles);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  async function valider() {
    setErreur(null);
    const ctl = controlerEtiquettes(etiquettes);
    if (ctl) return setErreur(ctl === "VIV_DOMAINE" ? "Choisis au moins un domaine pour pouvoir retrouver cette personne." : "3 étiquettes au plus, dont un seul niveau.");
    setEnCours(true);
    const r = await onValider(etiquettes);
    setEnCours(false);
    if (r.statut === "ko") setErreur(r.message);
  }
  return (
    <FenetreConfirmation titre={`Étiquettes de ${nomComplet}`} libelleConfirmer="Enregistrer" libelleAnnuler="Annuler" onConfirmer={valider} onAnnuler={onFermer} enCours={enCours}>
      <div className={s.pile}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
        <ChoixEtiquettes valeur={etiquettes} onChange={setEtiquettes} />
      </div>
    </FenetreConfirmation>
  );
}

export function FenetreReactivation({
  nomComplet, expireLe, onFermer, onValider,
}: { nomComplet: string; expireLe: string; onFermer: () => void; onValider: (s: { offreId: string; interetConfirme: boolean }) => Promise<Sortie> }) {
  const [offres, setOffres] = useState<{ id: string; intitule: string }[] | null>(null);
  const [offreId, setOffreId] = useState("");
  const [interet, setInteret] = useState(false);
  const [erreur, setErreur] = useState<{ code: string; message: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  useEffect(() => {
    let vivant = true;
    actionOffresVivier().then((r) => { if (vivant) setOffres("offres" in r ? r.offres : []); }).catch(() => { if (vivant) setOffres([]); });
    return () => { vivant = false; };
  }, []);
  async function valider() {
    setErreur(null);
    if (!offreId) return setErreur({ code: "VIV_OFFRE", message: "Choisis une offre publiée." });
    if (!interet) return setErreur({ code: "VIV_INTERET", message: "Coche la case : la personne doit avoir confirmé son intérêt pour cette offre." });
    setEnCours(true);
    const r = await onValider({ offreId, interetConfirme: interet });
    setEnCours(false);
    if (r.statut === "ko") setErreur({ code: r.code, message: r.message });
  }
  const [a, m, j] = expireLe.split("-");
  const dateExpiration = `${j}/${m}/${a}`;
  return (
    <FenetreConfirmation titre={`Proposer une offre à ${nomComplet}`} libelleConfirmer="Créer la candidature" libelleAnnuler="Annuler" onConfirmer={valider} onAnnuler={onFermer} enCours={enCours || offres === null || offres.length === 0}>
      <div className={s.pile}>
        {erreur && <Banniere statut="erreur" role="alert"><p>{erreur.message}</p></Banniere>}
        {offres === null && <p role="status">Je cherche les offres publiées…</p>}
        {offres && offres.length === 0 && <Banniere statut="info"><p>Aucune offre n'est publiée en ce moment. Publie d'abord une offre.</p></Banniere>}
        {offres && offres.length > 0 && (
          <Selecteur id="viv-offre" libelle="Offre" obligatoire value={offreId} onChange={(e) => setOffreId(e.target.value)}>
            <option value="">Choisir une offre publiée</option>
            {offres.map((o) => <option key={o.id} value={o.id}>{o.intitule}</option>)}
          </Selecteur>
        )}
        <p className={s.sous}>Une nouvelle candidature sera créée dans la colonne « Nouveau », avec la source « Vivier ». Sa candidature d'origine et sa date d'expiration ({dateExpiration}) ne changent pas.</p>
        <Choix checked={interet} onChange={(e) => setInteret(e.target.checked)}>La personne a confirmé son intérêt pour cette offre.</Choix>
      </div>
    </FenetreConfirmation>
  );
}
