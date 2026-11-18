"use client";
/**
 * Bloc 3 du rapport : détail des anomalies (§4.2). Filtres de niveau et de raison combinables
 * (D-027 Q-UX-05), recherche sur le début de l'identifiant (D-052), 25 anomalies par page (Q-UX-07),
 * « Afficher 25 de plus » sur téléphone. Pas de nom ni de prénom (D-026). Valeurs déjà masquées par le serveur.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeNiveau, Bouton, Tableau } from "@/components/ui/base";
import { Puces } from "@/components/ui/interactifs";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { correspondRecherche } from "@/lib/recherche";
import { NIVEAUX, RAISONS_COURTES, RAPPORT } from "@/lib/libelles";
import s from "@/components/pages/pages.module.css";

export interface AnomalieAffichee {
  cle: string;
  ligne: number | null;
  id: number | null;
  colonne: string | null;
  valeur: string | null;
  niveau: string;
  code: string;
  raison: string;
  action: string;
  traiter: string | null;
}

const ORDRE: Record<string, number> = { rejet: 0, incoherence: 1, avertissement: 2, information: 3 };
const PAR_PAGE = 25;
type Filtre = "tout" | "rejet" | "incoherence" | "avertissement";

function libelleColonne(c: string | null) {
  if (!c) return "—";
  const l = LIBELLES_COLONNES[c as NomColonne];
  return (
    <>
      {l ?? c}
      {l && <> <span className={s.technique}>({c})</span></>}
    </>
  );
}

export default function AnomaliesClient({ anomalies }: { anomalies: AnomalieAffichee[] }) {
  const mobile = useEcranMobile();
  const [niveau, setNiveau] = useState<Filtre>("tout");
  const [raison, setRaison] = useState("toutes");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(1);
  const [nbMobile, setNbMobile] = useState(PAR_PAGE);

  const triees = useMemo(
    () => [...anomalies].sort((a, b) => (ORDRE[a.niveau] ?? 9) - (ORDRE[b.niveau] ?? 9) || (a.ligne ?? 0) - (b.ligne ?? 0)),
    [anomalies],
  );
  const compte = (n: string) => anomalies.filter((a) => a.niveau === n).length;
  const raisons = useMemo(() => {
    const m = new Map<string, number>();
    for (const a of anomalies) m.set(a.code, (m.get(a.code) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [anomalies]);

  const filtrees = triees.filter((a) => {
    if (niveau !== "tout" && a.niveau !== niveau) return false;
    if (raison !== "toutes" && a.code !== raison) return false;
    // D-052 : début de l'identifiant (le numéro de ligne n'est plus un critère de recherche)
    return correspondRecherche([a.id], recherche);
  });
  const pages = Math.max(1, Math.ceil(filtrees.length / PAR_PAGE));
  const pageCourante = Math.min(page, pages);
  const visibles = mobile ? filtrees.slice(0, nbMobile) : filtrees.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);
  const reinit = () => {
    setPage(1);
    setNbMobile(PAR_PAGE);
  };

  const optionsNiveau: { valeur: Filtre; libelle: string }[] = [
    { valeur: "tout", libelle: `${RAPPORT.tout} (${anomalies.length})` },
    { valeur: "rejet", libelle: `${NIVEAUX.rejet.pluriel} (${compte("rejet")})` },
    { valeur: "incoherence", libelle: `${NIVEAUX.incoherence.pluriel} (${compte("incoherence")})` },
    { valeur: "avertissement", libelle: `${NIVEAUX.avertissement.pluriel} (${compte("avertissement")})` },
  ];

  return (
    <section className={s.pile} id="anomalies" aria-labelledby="titre-anomalies">
      <h2 id="titre-anomalies">{RAPPORT.anomaliesTitre}</h2>
      {anomalies.length === 0 ? (
        <p>{RAPPORT.aucuneAnomalie}</p>
      ) : (
        <>
          <div className={s.filtres}>
            {mobile ? (
              <div className={s.filtreChamp}>
                <label htmlFor="filtre-niveau">{RAPPORT.afficher}</label>
                <select id="filtre-niveau" value={niveau} onChange={(e) => { setNiveau(e.target.value as Filtre); reinit(); }}>
                  {optionsNiveau.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
                </select>
              </div>
            ) : (
              <div className={s.pileSerree}>
                <span className={s.libelleFiltre}>{RAPPORT.afficher}</span>
                <Puces etiquette={RAPPORT.afficher} options={optionsNiveau} valeur={niveau} onChange={(v) => { setNiveau(v); reinit(); }} />
              </div>
            )}
            <div className={s.filtreChamp}>
              <label htmlFor="filtre-raison">{RAPPORT.raison}</label>
              <select id="filtre-raison" value={raison} onChange={(e) => { setRaison(e.target.value); reinit(); }}>
                <option value="toutes">{RAPPORT.toutesRaisons} ({anomalies.length})</option>
                {raisons.map(([code, n]) => (
                  <option key={code} value={code}>{RAISONS_COURTES[code] ?? code} ({n})</option>
                ))}
              </select>
            </div>
            <div className={s.filtreChamp}>
              <label htmlFor="filtre-recherche">{RAPPORT.rechercher}</label>
              <input id="filtre-recherche" type="search" inputMode="numeric" aria-describedby="aide-recherche" value={recherche} onChange={(e) => { setRecherche(e.target.value); reinit(); }} />
              <span id="aide-recherche" className="legende">{RAPPORT.rechercherAide}</span>
            </div>
          </div>

          {filtrees.length === 0 ? (
            <p>
              {RAPPORT.aucunResultat}{" "}
              <button type="button" className={s.lienBouton} onClick={() => { setNiveau("tout"); setRaison("toutes"); setRecherche(""); reinit(); }}>
                {RAPPORT.afficherTout}
              </button>
            </p>
          ) : (
            <Tableau
              legende={RAPPORT.anomaliesTitre}
              colonnes={RAPPORT.colonnes.map((t, i) => ({ cle: String(i), titre: t, libelleCarte: i === 5 ? "" : t }))}
              lignes={visibles.map((a) => ({
                cle: a.cle,
                cellules: {
                  "0": a.ligne === null ? "—" : a.ligne === 1 ? RAPPORT.enTete : a.ligne,
                  "1": a.id ?? (a.ligne && a.ligne > 1 ? RAPPORT.illisible : "—"),
                  "2": libelleColonne(a.colonne),
                  "3": a.valeur === null || a.valeur === "" ? <span className="vide">{RAPPORT.vide}</span> : <span className={s.valeurCode}>{a.valeur}</span>,
                  "4": a.raison,
                  "5": <BadgeNiveau niveau={a.niveau} majuscules={mobile} />,
                  "6": (
                    <>
                      {a.action}
                      {a.traiter && <> <Link href={`/administration/incoherences/${a.traiter}`}>{RAPPORT.traiter}</Link></>}
                    </>
                  ),
                },
              }))}
            />
          )}

          {filtrees.length > 0 && (mobile ? (
            nbMobile < filtrees.length && (
              <Bouton variante="secondaire" pleineLargeur onClick={() => setNbMobile((n) => n + PAR_PAGE)}>{RAPPORT.afficherPlus}</Bouton>
            )
          ) : (
            <div className={s.pagination}>
              <span role="status">{RAPPORT.pagination((pageCourante - 1) * PAR_PAGE + 1, Math.min(pageCourante * PAR_PAGE, filtrees.length), filtrees.length)}</span>
              {pages > 1 && (
                <span className={s.ligneActions}>
                  <Bouton variante="secondaire" compact disabled={pageCourante <= 1} onClick={() => setPage(pageCourante - 1)}>{RAPPORT.precedent}</Bouton>
                  <span>{RAPPORT.page(pageCourante, pages)}</span>
                  <Bouton variante="secondaire" compact disabled={pageCourante >= pages} onClick={() => setPage(pageCourante + 1)}>{RAPPORT.suivant}</Bouton>
                </span>
              )}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
