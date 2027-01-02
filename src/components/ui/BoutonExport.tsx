"use client";
/**
 * C-42 à C-44 : bouton « Exporter en Excel » et fenêtre d'avertissement de confidentialité (M-EXP-10 à 14).
 * Le navigateur n'envoie au serveur que le nom du tableau, les colonnes affichées, les filtres, le tri et le texte de recherche :
 * jamais les lignes. Le fichier est fabriqué par le serveur puis téléchargé ; rien n'est conservé.
 */
import { useState } from "react";
import { actionExporter, type DemandeClient } from "@/app/(app)/export/actions";
import { Bouton } from "./base";
import s from "./ui.module.css";
import { FenetreConfirmation, Toast } from "./interactifs";
import { EXPORT } from "@/lib/libelles";

export interface ExportProps {
  tableau: string;
  titre: string;
  /** Lignes d'avertissement propres à ce tableau (M-EXP-11 à 14). */
  avertissements: string[];
  /** Rapport d'import concerné. */
  rapportId?: string;
  /** Filtres posés hors du tableau (par exemple le filtre « Type » de la page), déjà exprimés par colonne d'export. */
  filtresExternes?: Record<string, string>;
  /** Texte de recherche (accueil) : n'est ni conservé ni écrit dans le fichier. */
  recherche?: string;
  /** Tableau de bord manager : les DEUX seuls choix du navigateur (périmètre, semaine). Le serveur les valide et recalcule tout le reste. */
  parametres?: { perimetre?: string; semaine?: string; du?: string; au?: string };
  /** Candidats d'une offre / entretiens d'une campagne : identifiant INTERNE (jamais un nom) ; le serveur revérifie le droit sur cette offre ou cette campagne. */
  offreId?: string;
  campagneId?: string;
  /** D-140 : filtres des statistiques de recrutement (codes seulement), revérifiés par le serveur. */
  stats?: DemandeClient["stats"];
  /** D-142 : filtres du tableau de bord des effectifs (codes seulement). */
  effectifs?: Record<string, string>;
  /** Nouvelles listes (M-EXP-23) : « C'est prêt : N lignes exportées dans <fichier>. » ; libellé accessible complet du bouton ; texte à côté du bouton si la liste est vide (M-EXP-20). */
  messagePret?: "nombre";
  libelleAccessible?: string;
  /** Texte visible du bouton quand plusieurs exports voisins se ressemblent (« Exporter les objectifs »). */
  libelleVisible?: string;
  texteVide?: string;
  /**
   * Tableau de bord : « Tu vas exporter n lignes. » (« …, toutes pages comprises. ») au lieu de la phrase sur les filtres et les colonnes.
   * Une simple valeur (pas une fonction) : ce composant reçoit ses propriétés d'un composant serveur.
   */
  phrase?: "simple" | "toutes-pages";
}

/**
 * Avis RGPD N-01 : l'avertissement de confidentialité est lu AVANT le téléchargement, pour le CSV comme pour l'Excel (il ne dépend pas du format choisi).
 * Pour les candidats, il rappelle aussi la durée maximale de conservation (2 ans après le dernier contact).
 */
export function AvertissementConfidentialite({ tableau, avertissements }: { tableau: string; avertissements: string[] }) {
  // D-140 : un fichier de statistiques ne contient que des agrégats (pas de données personnelles) ; il reste un document interne
  // D-158 (retour d'Elsa PAYAN : « trop chargé, que ça respire ») : mêmes textes, regroupés dans un encadré aéré ; l'essentiel en gras, le reste en légende
  if (tableau.startsWith("stats-") || tableau === "tdb-effectifs") return <div className={s.noteExport}>{[EXPORT.stats, ...avertissements].map((a) => <p key={a} className={s.noteExportLegende}>{a}</p>)}</div>;
  return (
    <div className={s.noteExport} role="note">
      <p className={s.noteExportTitre}>{EXPORT.confidentiel}</p>
      <p className={s.noteExportLegende}><strong>Attention : </strong>{EXPORT.mentionFichier}{tableau === "candidats" && <> {EXPORT.mentionCandidats}</>}</p>
      {avertissements.map((a) => <p key={a} className={s.noteExportLegende}>{a}</p>)}
    </div>
  );
}

export default function BoutonExport({
  e, colonnes, filtres, tri, nbLignes,
}: {
  e: ExportProps;
  /** Colonnes d'export affichées à l'écran, dans l'ordre. */
  colonnes: string[];
  filtres: Record<string, string>;
  tri: { cle: string; sens: "asc" | "desc" } | null;
  nbLignes: number;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [encours, setEncours] = useState(false);
  const [lent, setLent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pret, setPret] = useState<{ nbLignes: number; nomFichier: string } | null>(null);
  const [format, setFormat] = useState<"xlsx" | "csv">("xlsx");
  const vide = nbLignes === 0;

  const lancer = async () => {
    setEncours(true);
    setMessage(null);
    const minuteur = setTimeout(() => setLent(true), 5000);
    const demande: DemandeClient = {
      tableau: e.tableau, colonnes, filtres: { ...filtres, ...(e.filtresExternes ?? {}) }, tri, recherche: e.recherche, format, rapportId: e.rapportId,
      perimetre: e.parametres?.perimetre, semaine: e.parametres?.semaine, du: e.parametres?.du, au: e.parametres?.au, offreId: e.offreId, campagneId: e.campagneId, stats: e.stats, effectifs: e.effectifs,
    };
    try {
      const r = await actionExporter(demande);
      if (r.statut === "ok") {
        const octets = Uint8Array.from(atob(r.base64), (c) => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([octets], { type: format === "csv" ? "text/csv;charset=utf-8" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = r.nomFichier;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        setOuvert(false);
        setPret({ nbLignes: r.nbLignes, nomFichier: r.nomFichier });
      } else if (r.statut === "refus") setMessage(r.motif === "debit" ? `${r.message} ${EXPORT.compteur}` : r.message);
      else if (r.statut === "session") setMessage(EXPORT.session);
      else setMessage(EXPORT.erreur);
    } catch {
      setMessage(EXPORT.erreur);
    }
    clearTimeout(minuteur);
    setLent(false);
    setEncours(false);
  };

  return (
    <>
      <Bouton variante="secondaire" compact icone="telecharger" disabled={vide} onClick={() => { setMessage(null); setOuvert(true); }} aria-haspopup="dialog" aria-label={e.libelleAccessible}>{e.libelleVisible ?? EXPORT.bouton}</Bouton>
      {vide && <span className="legende">{e.texteVide ?? EXPORT.vide}</span>}
      {ouvert && (
        <FenetreConfirmation
          titre={EXPORT.titreFenetre(e.titre)} libelleAnnuler={EXPORT.annuler} libelleConfirmer={encours ? EXPORT.preparation : EXPORT.exporter}
          onAnnuler={() => (encours ? undefined : setOuvert(false))} onConfirmer={() => void lancer()} enCours={encours}
        >
          <div className={s.contenuExport}>
          <p className={s.resumeExport}>{e.phrase ? `Tu vas exporter ${nbLignes} ${nbLignes > 1 ? "lignes" : "ligne"}${e.phrase === "toutes-pages" ? ", toutes pages comprises" : ""}.` : EXPORT.contenu(nbLignes, colonnes.length)}</p>
          <fieldset className={s.choixFormat}>
            <legend>{EXPORT.formatLibelle}</legend>
            <label><input type="radio" name="format-export" checked={format === "xlsx"} onChange={() => setFormat("xlsx")} /> {EXPORT.excel}</label>
            <label><input type="radio" name="format-export" checked={format === "csv"} onChange={() => setFormat("csv")} /> {EXPORT.csv}</label>
          </fieldset>
          <AvertissementConfidentialite tableau={e.tableau} avertissements={e.avertissements} />
          {lent && <p role="status">{EXPORT.longue}</p>}
          {message && <p role="alert"><strong>{message}</strong></p>}
          </div>
        </FenetreConfirmation>
      )}
      {pret && <Toast type="succes" onFermer={() => setPret(null)}>{e.messagePret === "nombre" ? EXPORT.pretAvecNombre(pret.nbLignes, pret.nomFichier) : EXPORT.pret}</Toast>}
    </>
  );
}

/** Traduit l'état d'un tableau en demande d'export : clés d'écran → clés d'export (les colonnes sans équivalent ne sont pas exportées). */
export function versExport(
  etat: { colonnes: string[]; filtres: Record<string, string>; tri: { cle: string; sens: "asc" | "desc" } | null; nbLignes: number },
  cles: Record<string, string>,
) {
  const k = (c: string) => cles[c];
  return {
    colonnes: etat.colonnes.map(k).filter((c): c is string => Boolean(c)),
    filtres: Object.fromEntries(Object.entries(etat.filtres).filter(([c]) => k(c)).map(([c, v]) => [k(c), v])),
    tri: etat.tri && k(etat.tri.cle) ? { cle: k(etat.tri.cle), sens: etat.tri.sens } : null,
    nbLignes: etat.nbLignes,
  };
}
