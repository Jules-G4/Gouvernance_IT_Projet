"use client";
/** Liste d'entretiens (à réaliser, équipe, les miens) : un clic ouvre l'entretien dans un panneau latéral (pas de nouvelle page). */
import { useId, useState } from "react";
import { Bouton, Carte, Champ, EtatVide, Tableau, type ColonneTableau } from "@/components/ui/base";
import type { LigneListe } from "@/lib/entretiens/entretien";
import { dateFr } from "@/lib/entretiens/regles";
import { filtrerEntretiens, phraseResultats } from "@/lib/entretiens/filtre";
import s from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";
import PastilleStatut from "./PastilleStatut";
import { carteAction } from "@/lib/entretiens/carte-action";

export default function ListeEntretiens({ lignes, vide, montrerEvaluateur = false, montrerEvalue = true }: { lignes: LigneListe[]; vide: string; montrerEvaluateur?: boolean; montrerEvalue?: boolean }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const id = useId();
  if (!lignes.length) return <EtatVide titre={vide} />;
  const colonnes: ColonneTableau[] = [
    ...(montrerEvalue ? [{ cle: "evalue", titre: "Personne évaluée" }] : []),
    ...(montrerEvaluateur ? [{ cle: "evaluateur", titre: "Évaluateur" }] : []),
    { cle: "campagne", titre: "Campagne" }, { cle: "statut", titre: "Statut" }, { cle: "etape", titre: "Prochaine étape" }, ...(lignes.some((l) => l.pistes?.length) ? [{ cle: "pistes", titre: montrerEvalue ? "Pistes retenues" : "Mes pistes retenues" }] : []), ...(lignes.some((l) => l.dateEntretien) ? [{ cle: "date", titre: "Date de l'entretien" }] : []), { cle: "ouvrir", titre: "" },
  ];
  const avecRecherche = montrerEvalue && lignes.length >= 2;
  const visibles = avecRecherche ? filtrerEntretiens(lignes, recherche) : lignes;
  const filtre = avecRecherche && recherche.trim() !== "";
  const carte = !montrerEvalue ? carteAction(lignes) : null;
  return (
    <>
      {carte && (
        <Carte accent as="article" aria-label="À faire maintenant">
          <h3>{carte.titre}</h3>
          <p>{carte.phrase}</p>
          {carte.dateLimite && <p className="legende">À faire avant le {dateFr(carte.dateLimite)}{carte.enRetard ? " · en retard" : ""}</p>}
          <Bouton compact onClick={() => setOuvert(carte.id)}>{carte.bouton}</Bouton>
        </Carte>
      )}
      {avecRecherche && (
        <>
          <Champ
            id={`${id}-recherche`} type="search" libelle="Chercher une personne" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            aide="Début d'un nom, d'un prénom, d'un matricule, d'un service ou d'un évaluateur. Les lignes affichées sont déjà celles que tu peux voir." autoComplete="off" maxLength={50}
          />
          <p className="legende" role="status" aria-live="polite">{phraseResultats(visibles.length, lignes.length, recherche)}</p>
        </>
      )}
      {filtre && visibles.length === 0 ? (
        <EtatVide titre="Aucun résultat." action={<Bouton variante="secondaire" compact onClick={() => setRecherche("")}>Effacer la recherche</Bouton>}>Essaie le début d&apos;un nom, d&apos;un prénom, d&apos;un matricule ou d&apos;un service.</EtatVide>
      ) : <div className={s.defilant}><Tableau
        legende="Entretiens"
        colonnes={colonnes}
        lignes={visibles.map((l) => ({
          cle: l.id,
          cellules: {
            evalue: l.service ? <>{l.evalue} <span className={s.meta}>({l.service})</span></> : l.evalue,
            evaluateur: l.evaluateur,
            campagne: <>{l.campagne} <span className={s.meta}>({l.type})</span></>,
            statut: (
              <>
                <PastilleStatut statut={l.statut} libelle={l.statutLibelle} />
                {l.enRetard && <span className={s.retard}> En retard</span>}
                {l.notification && <p className="legende">{l.notification}</p>}
              </>
            ),
            etape: l.prochaineEtape ? (
              <>
                {l.prochaineEtape}
                {l.joursSansAction !== null && <p className="legende">{`Sans action depuis ${l.joursSansAction} jours`}</p>}
              </>
            ) : "—",
            pistes: l.pistes?.length ? l.pistes.join(", ") : "—",
            date: l.dateEntretien ? `${dateFr(l.dateEntretien.slice(0, 10))} à ${l.dateEntretien.slice(11).replace(":", " h ")}` : "—",
            ouvrir: <Bouton variante="secondaire" compact onClick={() => setOuvert(l.id)} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton>,
          },
        }))}
      /></div>}
      {ouvert && <PanneauEntretien id={ouvert} onFermer={() => setOuvert(null)} />}
    </>
  );
}
