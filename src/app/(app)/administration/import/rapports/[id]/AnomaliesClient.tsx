"use client";
/**
 * Bloc 3 du rapport : détail des anomalies (§4.2). Filtres de niveau et de raison combinables
 * (D-027 Q-UX-05), recherche sur le début de l'identifiant (D-052), 25 anomalies par page (Q-UX-07),
 * « Afficher 25 de plus » sur téléphone. Pas de nom ni de prénom (D-026). Valeurs déjà masquées par le serveur.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeNiveau } from "@/components/ui/base";
import BoutonExport, { versExport } from "@/components/ui/BoutonExport";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { Puces } from "@/components/ui/interactifs";
import { LIBELLES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { correspondRecherche } from "@/lib/recherche";
import { COR, EXPORT, NIVEAUX, RAISONS_COURTES, RAPPORT } from "@/lib/libelles";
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
  /** Avertissement ajouté par une correction (RG-GTA-90 point 6). */
  issu: boolean;
  /** Suite à donner (RG-GTA-88, 92, 110) : null hors avertissements. */
  suite: {
    etat: "a_corriger" | "corrige" | "verifie" | "information";
    trace: { type: "corrige" | "verifie"; auteurId: number; date: string } | null;
    bloque: string | null;
    lien: string | null;
    confirmable: boolean;
  } | null;
}

export function SuiteADonner({ a }: { a: AnomalieAffichee }) {
  const x = a.suite;
  if (!x) return <>—</>;
  const dateFr = (iso: string) => iso.split("-").reverse().join("/");
  return (
    <div>
      {x.etat === "information" && <><strong>{COR.etats.information}</strong><br />{COR.rienACorriger}</>}
      {x.etat === "a_corriger" && <strong>{COR.etats.a_corriger}</strong>}
      {x.etat === "corrige" && x.trace && <strong>{COR.corrigeLe(dateFr(x.trace.date), String(x.trace.auteurId))}</strong>}
      {x.etat === "verifie" && x.trace && <strong>{COR.verifieLe(dateFr(x.trace.date), String(x.trace.auteurId))}</strong>}
      {a.issu && <div className="legende">{COR.issuCorrection}</div>}
      {x.bloque && <div className="legende">{x.bloque}</div>}
      {x.lien && (
        <div>
          <Link href={x.lien} aria-label={`${COR.corriger} l'avertissement de la ligne ${a.ligne ?? ""}, collaborateur ${a.id ?? ""}`}>{COR.corriger}</Link>
          {x.confirmable && <> · <Link href={x.lien}>{COR.confirmerSansModifier}</Link></>}
        </div>
      )}
    </div>
  );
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

export default function AnomaliesClient({ anomalies, rapportId }: { anomalies: AnomalieAffichee[]; rapportId: string }) {
  const mobile = useEcranMobile();
  const [niveau, setNiveau] = useState<Filtre>("tout");
  const [raison, setRaison] = useState("toutes");
  const [recherche, setRecherche] = useState("");
  const [etat, setEtat] = useState("tous");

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
    if (etat !== "tous" && a.suite?.etat !== etat) return false;
    // D-052 : début de l'identifiant (le numéro de ligne n'est plus un critère de recherche)
    return correspondRecherche([a.id], recherche);
  });
  const reinit = () => {}; // la pagination est gérée par le tableau (revient à la page 1 quand la liste change)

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
              <label htmlFor="filtre-etat">{COR.etat}</label>
              <select id="filtre-etat" value={etat} onChange={(e) => setEtat(e.target.value)}>
                <option value="tous">{COR.tousEtats}</option>
                {Object.entries(COR.etats).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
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
            <TableauInteractif
              exporter={(et) => (
                <BoutonExport
                  e={{
                    tableau: "import-avertissements", titre: RAPPORT.anomaliesTitre.toLowerCase(), rapportId, avertissements: [EXPORT.import],
                    // filtres de la page (niveau, état, début d'identifiant) : mêmes critères dans le fichier
                    filtresExternes: {
                      ...(niveau !== "tout" ? { niveau: NIVEAUX[niveau]?.libelle ?? niveau } : {}),
                      ...(etat !== "tous" ? { etat: COR.etats[etat] ?? etat } : {}),
                      ...(recherche.trim() ? { id: recherche.trim() } : {}),
                    },
                  }}
                  {...versExport(et, { "0": "ligne", "1": "id", "2": "colonne", "3": "valeur", "4": "raison", "5": "niveau", "7": "etat" })}
                />
              )}
              parPage={PAR_PAGE}
              legende={RAPPORT.anomaliesTitre}
              colonnes={[...RAPPORT.colonnes, COR.colonneSuite].map((t, i) => ({ cle: String(i), titre: t, libelleCarte: i === 5 ? "" : t }))}
              lignes={filtrees.map((a) => ({
                cle: a.cle,
                textes: {
                  "0": a.ligne === null ? "" : String(a.ligne),
                  "1": a.id === null ? "" : String(a.id),
                  "2": a.colonne ? `${LIBELLES_COLONNES[a.colonne as NomColonne] ?? a.colonne} ${a.colonne}` : "",
                  "3": a.valeur ?? "",
                  "5": NIVEAUX[a.niveau]?.libelle ?? a.niveau,
                  "6": a.action,
                  "7": a.suite ? [COR.etats[a.suite.etat], a.suite.trace?.date, a.issu ? COR.issuCorrection : ""].join(" ") : "",
                },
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
                  "7": <SuiteADonner a={a} />,
                },
              }))}
            />
          )}

        </>
      )}
    </section>
  );
}
