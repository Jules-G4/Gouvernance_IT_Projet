"use client";
/**
 * Suivi des entretiens d'une campagne (RG-ENT-29, 30) : cartes de compteurs cliquables qui filtrent le tableau, recherche d'une personne,
 * puis le tableau. Filtres côté navigateur sur des lignes DÉJÀ autorisées par le serveur (RH_ADMIN, vue RH) : jamais de contenu d'entretien.
 */
import { useId, useState } from "react";
import { Bouton, Champ, EtatVide } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import TableauSuiviCampagne from "./TableauSuiviCampagne";
import { ICONE_STATUT_ENTRETIEN } from "./PastilleStatut";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { filtrerEntretiens, phraseResultats } from "@/lib/entretiens/filtre";
import { LIBELLE_STATUT, PASTILLE_STATUT, type StatutEntretien } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

type Carte = "brouillon" | "en_cours" | "soumis" | "signe" | "retard";
const CARTES: { cle: Carte; titre: string; statut?: StatutEntretien }[] = [
  { cle: "brouillon", titre: LIBELLE_STATUT.brouillon, statut: "brouillon" }, { cle: "en_cours", titre: LIBELLE_STATUT.en_cours, statut: "en_cours" },
  { cle: "soumis", titre: LIBELLE_STATUT.soumis, statut: "soumis" }, { cle: "signe", titre: LIBELLE_STATUT.signe, statut: "signe" }, { cle: "retard", titre: "En retard" },
];
const correspond = (l: LigneSuivi, c: Carte) => (c === "retard" ? l.enRetard : l.statut === c);

export default function SuiviLignes({ campagneId, nomCampagne, lignes, libelles, evaluateurs, services }: {
  campagneId: string; nomCampagne: string; lignes: LigneSuivi[]; libelles: string[]; evaluateurs: string[]; services: string[];
}) {
  const [carte, setCarte] = useState<Carte | null>(null);
  const [recherche, setRecherche] = useState("");
  const id = useId();
  const parCarte = carte ? lignes.filter((l) => correspond(l, carte)) : lignes;
  const visibles = filtrerEntretiens(parCarte, recherche);
  const filtre = carte !== null || recherche.trim() !== "";
  return (
    <>
      <div className={s.cartesSuivi} role="group" aria-label="Filtrer par statut">
        {CARTES.map((c) => {
          const n = lignes.filter((l) => correspond(l, c.cle)).length;
          const pastille = c.statut ? PASTILLE_STATUT[c.statut] : "erreur";
          return (
            <button key={c.cle} type="button" aria-pressed={carte === c.cle} className={`${s.carteSuivi} ${s[`carte_${pastille}`] ?? ""}`} onClick={() => setCarte(carte === c.cle ? null : c.cle)}>
              <Icone nom={c.statut ? ICONE_STATUT_ENTRETIEN[c.statut] : "attention"} taille={18} />
              <span className={s.carteSuiviNombre}>{n}</span>
              <span>{c.titre}</span>
            </button>
          );
        })}
      </div>
      {lignes.length >= 2 && (
        <>
          <Champ
            id={`${id}-recherche`} type="search" libelle="Chercher une personne" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            aide="Début d'un nom, d'un prénom, d'un matricule, d'un service ou d'un évaluateur." autoComplete="off" maxLength={50}
          />
          <p className="legende" role="status" aria-live="polite">{filtre ? phraseResultats(visibles.length, lignes.length, recherche) || (carte ? `${visibles.length} entretien${visibles.length > 1 ? "s" : ""} sur ${lignes.length}` : "") : ""}</p>
        </>
      )}
      {filtre && visibles.length === 0 ? (
        <EtatVide titre="Aucun résultat." action={<Bouton variante="secondaire" compact onClick={() => { setRecherche(""); setCarte(null); }}>Effacer les filtres</Bouton>}>
          Essaie le début d&apos;un nom, d&apos;un prénom, d&apos;un matricule ou d&apos;un service.
        </EtatVide>
      ) : (
        <>
          {filtre && <p className="legende">L&apos;export reprend toute la campagne : retire les filtres des cartes et de la recherche pour exporter.</p>}
          <TableauSuiviCampagne campagneId={campagneId} nomCampagne={nomCampagne} lignes={visibles} libelles={libelles} evaluateurs={evaluateurs} services={services} exportable={!filtre} />
        </>
      )}
    </>
  );
}
