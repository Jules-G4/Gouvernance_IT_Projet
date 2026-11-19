"use client";
import { useState } from "react";
import { JulesState } from "@/components/jules/Jules";
import { Badge, Champ, EtatVide, Selecteur, type Statut } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { correspondRecherche } from "@/lib/recherche";
import { ALT_JULES, EXPORT, HISTORIQUE_REJETS, RAPPORT } from "@/lib/libelles";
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

const STATUT_TYPE: Record<string, Statut> = { rejet_automatique: "erreur", rejet_manuel: "erreur", validee_apres_correction: "succes", remplacee: "neutre", avertissement_corrige: "succes", avertissement_verifie: "info" };
const PAR_PAGE = 25;

export default function HistoriqueRejetsClient({ lignes }: { lignes: RejetAffiche[] }) {
  const [type, setType] = useState("tous");
  const [recherche, setRecherche] = useState("");
  if (lignes.length === 0) {
    return <JulesState etat="vide" titre={HISTORIQUE_REJETS.videTitre} texte={<p>{HISTORIQUE_REJETS.videTexte}</p>} alt={ALT_JULES.ordiVide} />;
  }
  const filtrees = lignes.filter((l) => (type === "tous" || l.type === type) && correspondRecherche([l.id], recherche));
  const t = HISTORIQUE_REJETS.colonnes;
  return (
    <>
      <div className={s.filtres}>
        <Selecteur id="filtre-type" libelle={HISTORIQUE_REJETS.type} value={type} onChange={(e) => { setType(e.target.value); }}>
            <option value="tous">{HISTORIQUE_REJETS.tous}</option>
            {Object.entries(HISTORIQUE_REJETS.types).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Selecteur>
        <Champ id="filtre-id" libelle={HISTORIQUE_REJETS.rechercher} type="search" inputMode="numeric" value={recherche} onChange={(e) => { setRecherche(e.target.value); }} aide={HISTORIQUE_REJETS.rechercherAide} />
      </div>
      {filtrees.length === 0 ? (
        <EtatVide titre={RAPPORT.aucunResultat} />
      ) : (
        <TableauInteractif
          parPage={PAR_PAGE}
          legende={HISTORIQUE_REJETS.titre}
          exporter={(et) => (
            <BoutonExport
              e={{ tableau: "import-historique-rejets", titre: HISTORIQUE_REJETS.titre.toLowerCase(), avertissements: [EXPORT.import], filtresExternes: type === "tous" ? {} : { type: HISTORIQUE_REJETS.types[type] ?? type } }}
              {...versExport(et, { "0": "decision", "1": "import", "2": "ligne", "3": "id", "4": "colonne", "5": "valeur", "6": "raison", "7": "type", "8": "auteur" })}
            />
          )}
          colonnes={t.map((titre, i) => ({ cle: String(i), titre }))}
          lignes={filtrees.map((l) => ({
            cle: l.cle,
            textes: { "5": l.valeurs, "7": HISTORIQUE_REJETS.types[l.type] ?? l.type, "8": [l.auteur, l.motif, l.commentaire].filter(Boolean).join(" ") },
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
    </>
  );
}
