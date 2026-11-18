"use client";
import { useState } from "react";
import { JulesState } from "@/components/jules/Jules";
import { Badge, Bouton, Tableau, type Statut } from "@/components/ui/base";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { correspondRecherche } from "@/lib/recherche";
import { ALT_JULES, HISTORIQUE_REJETS, RAPPORT } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export interface RejetAffiche {
  cle: string;
  decision: string;
  import: string;
  ligne: number | null;
  id: number | null;
  colonnes: string;
  valeurs: string;
  raisons: string;
  type: string;
  auteur: string;
  motif: string | null;
  commentaire: string | null;
}

const STATUT_TYPE: Record<string, Statut> = { rejet_automatique: "erreur", rejet_manuel: "erreur", validee_apres_correction: "succes", remplacee: "neutre" };
const PAR_PAGE = 25;

export default function HistoriqueRejetsClient({ lignes }: { lignes: RejetAffiche[] }) {
  const mobile = useEcranMobile();
  const [type, setType] = useState("tous");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(1);
  const [nbMobile, setNbMobile] = useState(PAR_PAGE);
  if (lignes.length === 0) {
    return <JulesState etat="vide" titre={HISTORIQUE_REJETS.videTitre} texte={<p>{HISTORIQUE_REJETS.videTexte}</p>} alt={ALT_JULES.ordiVide} />;
  }
  const filtrees = lignes.filter((l) => (type === "tous" || l.type === type) && correspondRecherche([l.id], recherche));
  const pages = Math.max(1, Math.ceil(filtrees.length / PAR_PAGE));
  const p = Math.min(page, pages);
  const visibles = mobile ? filtrees.slice(0, nbMobile) : filtrees.slice((p - 1) * PAR_PAGE, p * PAR_PAGE);
  const t = HISTORIQUE_REJETS.colonnes;
  return (
    <>
      <div className={s.filtres}>
        <div className={s.filtreChamp}>
          <label htmlFor="filtre-type">{HISTORIQUE_REJETS.type}</label>
          <select id="filtre-type" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="tous">{HISTORIQUE_REJETS.tous}</option>
            {Object.entries(HISTORIQUE_REJETS.types).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className={s.filtreChamp}>
          <label htmlFor="filtre-id">{HISTORIQUE_REJETS.rechercher}</label>
          <input id="filtre-id" type="search" inputMode="numeric" aria-describedby="aide-recherche-rejets" value={recherche} onChange={(e) => { setRecherche(e.target.value); setPage(1); }} />
          <span id="aide-recherche-rejets" className="legende">{HISTORIQUE_REJETS.rechercherAide}</span>
        </div>
      </div>
      {filtrees.length === 0 ? (
        <p>{RAPPORT.aucunResultat}</p>
      ) : (
        <Tableau
          legende={HISTORIQUE_REJETS.titre}
          colonnes={t.map((titre, i) => ({ cle: String(i), titre }))}
          lignes={visibles.map((l) => ({
            cle: l.cle,
            cellules: {
              "0": l.decision,
              "1": l.import,
              "2": l.ligne ?? "—",
              "3": l.id ?? RAPPORT.illisible,
              "4": l.colonnes,
              "5": <span className={s.valeurCode}>{l.valeurs}</span>,
              "6": l.raisons,
              "7": <Badge statut={STATUT_TYPE[l.type] ?? "neutre"}>{HISTORIQUE_REJETS.types[l.type] ?? l.type}</Badge>,
              "8": (
                <>
                  {l.auteur}
                  {l.motif && <p className="legende">{HISTORIQUE_REJETS.motif(l.motif)}</p>}
                  {l.commentaire !== null && <p className="legende">{HISTORIQUE_REJETS.commentaire(l.commentaire)}</p>}
                </>
              ),
            },
          }))}
        />
      )}
      {filtrees.length > 0 && (mobile ? (
        nbMobile < filtrees.length && <Bouton variante="secondaire" pleineLargeur onClick={() => setNbMobile((n) => n + PAR_PAGE)}>{RAPPORT.afficherPlus}</Bouton>
      ) : pages > 1 && (
        <div className={s.pagination}>
          <span />
          <span className={s.ligneActions}>
            <Bouton variante="secondaire" compact disabled={p <= 1} onClick={() => setPage(p - 1)}>{RAPPORT.precedent}</Bouton>
            <span>{RAPPORT.page(p, pages)}</span>
            <Bouton variante="secondaire" compact disabled={p >= pages} onClick={() => setPage(p + 1)}>{RAPPORT.suivant}</Bouton>
          </span>
        </div>
      ))}
    </>
  );
}
