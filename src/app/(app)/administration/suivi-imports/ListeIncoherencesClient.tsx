"use client";
import { useState } from "react";
import { JulesState } from "@/components/jules/Jules";
import { Badge, BadgeNiveau, LienBouton } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { urlSuivi } from "@/lib/liens";
import { correspondRecherche } from "@/lib/recherche";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { ALT_JULES, INCOHERENCES } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export interface IncoherenceAffichee {
  id: string;
  importCle: string;
  importLibelle: string;
  importDate: string;
  ligne: number;
  idCollaborateur: number;
  nom: string;
  prenom: string;
  poste: string;
  email: string;
  existant: boolean;
  nbAnomalies: number;
  colonnes: string[];
  colonnesLibelle: string;
  raisons: string;
  valeurs: string;
  proposition: string | null;
  propre: boolean;
}

const COLONNES_FILTRE: NomColonne[] = ["code_service", "type_contrat", "profil_acces", "id_manager", "taux_temps_travail", "salaire_brut_mensuel"];

export default function ListeIncoherencesClient({ lignes, resume }: { lignes: IncoherenceAffichee[]; resume: string | null }) {
  const [colonne, setColonne] = useState("toutes");
  const [imp, setImp] = useState("tous");
  const [recherche, setRecherche] = useState("");
  if (lignes.length === 0) {
    return (
      <JulesState
        etat="vide"
        titre={INCOHERENCES.videTitre}
        texte={<p>{INCOHERENCES.videTexte}</p>}
        alt={ALT_JULES.ordiVide}
        action={<LienBouton href={urlSuivi("rejets")} variante="secondaire">{INCOHERENCES.voirHistorique}</LienBouton>}
      />
    );
  }
  const imports = [...new Map(lignes.map((l) => [l.importCle, l.importLibelle])).entries()];
  const visibles = lignes.filter((l) => (colonne === "toutes" || l.colonnes.includes(colonne)) && (imp === "tous" || l.importCle === imp) && correspondRecherche([l.nom, l.prenom, l.poste, l.email, l.idCollaborateur], recherche));
  const t = INCOHERENCES.colonnes;
  return (
    <>
      {resume && <p>{resume}</p>}
      <div className={s.filtres}>
        <div className={s.filtreChamp}>
          <label htmlFor="filtre-colonne">{INCOHERENCES.filtreColonne}</label>
          <select id="filtre-colonne" value={colonne} onChange={(e) => setColonne(e.target.value)}>
            <option value="toutes">{INCOHERENCES.toutes} ({lignes.length})</option>
            {COLONNES_FILTRE.map((c) => (
              <option key={c} value={c}>{LIBELLES_COLONNES[c]} ({lignes.filter((l) => l.colonnes.includes(c)).length})</option>
            ))}
          </select>
        </div>
        <div className={s.filtreChamp}>
          <label htmlFor="filtre-import">{INCOHERENCES.filtreImport}</label>
          <select id="filtre-import" value={imp} onChange={(e) => setImp(e.target.value)}>
            <option value="tous">{INCOHERENCES.tous}</option>
            {imports.map(([cle, libelle]) => <option key={cle} value={cle}>{libelle}</option>)}
          </select>
        </div>
        <div className={s.filtreChamp}>
          <label htmlFor="recherche-incoherences">{INCOHERENCES.rechercher}</label>
          <input id="recherche-incoherences" type="search" aria-describedby="aide-recherche-incoherences" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          <span id="aide-recherche-incoherences" className="legende">{INCOHERENCES.rechercherAide}</span>
        </div>
      </div>
      {visibles.length === 0 && <p>{INCOHERENCES.aucunResultat}</p>}
      <TableauInteractif
        legende={INCOHERENCES.titre}
        colonnes={t.map((titre, i) => ({ cle: String(i), titre, libelleCarte: i === 8 ? "" : titre }))}
        lignes={visibles.map((l) => ({
          cle: l.id,
          textes: { "0": l.importDate, "2": String(l.idCollaborateur), "3": `${l.nom} ${l.prenom} ${l.poste} ${l.email}`, "6": l.valeurs },
          cellules: {
            "0": <><BadgeNiveau niveau="incoherence" /><br />{l.importDate}</>,
            "1": l.ligne,
            "2": (
              <>
                {l.idCollaborateur} <span className="legende">{l.existant ? INCOHERENCES.enBase : INCOHERENCES.nouvelle}</span>
                {l.nbAnomalies > 1 && <p className="legende">{INCOHERENCES.anomalies(l.nbAnomalies)}</p>}
              </>
            ),
            "3": (
              <>
                {l.nom} {l.prenom}
                {l.poste && <p className="legende">{l.poste}</p>}
                {l.email && <p className="legende">{l.email}</p>}
                {l.propre && <p><Badge statut="poudre">{INCOHERENCES.proprefiche}</Badge></p>}
              </>
            ),
            "4": l.colonnesLibelle,
            "5": l.raisons,
            "6": <span className={s.valeurCode}>{l.valeurs}</span>,
            "7": l.proposition ?? "—",
            "8": l.propre ? (
              <LienBouton href={`/administration/incoherences/${l.id}`} variante="secondaire" compact pleineLargeurMobile>{INCOHERENCES.consulter}</LienBouton>
            ) : (
              <LienBouton href={`/administration/incoherences/${l.id}`} compact pleineLargeurMobile>{INCOHERENCES.ouvrir}</LienBouton>
            ),
          },
        }))}
      />
    </>
  );
}
