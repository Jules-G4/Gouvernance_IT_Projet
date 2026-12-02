"use client";
/**
 * Bloc 3 du rapport : détail des anomalies (§4.2). Filtres de niveau et de raison combinables
 * (D-027 Q-UX-05), recherche sur le début de l'identifiant (D-052), 25 anomalies par page (Q-UX-07),
 * « Afficher 25 de plus » sur téléphone. Pas de nom ni de prénom (D-026). Valeurs déjà masquées par le serveur.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeNiveau, Bouton, Champ, EtatVide, Repliable, Selecteur } from "@/components/ui/base";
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

const LIGNES_PAR_GROUPE = 8;

/** D-192 : un groupe = une raison. L'intitulé et la suite à donner s'écrivent une fois ; chaque ligne ne garde que ce qui change (ligne, identifiant, valeur, précision). */
function GroupeAnomalies({ code, items }: { code: string; items: AnomalieAffichee[] }) {
  const [toutes, setToutes] = useState(false);
  const premiere = items[0];
  const actionCommune = items.every((x) => x.action === premiere.action) ? premiere.action : null;
  const vues = toutes ? items : items.slice(0, LIGNES_PAR_GROUPE);
  const bloquant = premiere.niveau === "rejet" || premiere.niveau === "incoherence";
  return (
    <Repliable
      ouvert={bloquant}
      resume={<span className={s.resumeGroupe}><BadgeNiveau niveau={premiere.niveau} /> <strong>{RAISONS_COURTES[code] ?? premiere.raison}</strong> <span className={s.nbGroupe}>{items.length}</span></span>}
    >
      {actionCommune && <p className="legende">{actionCommune}</p>}
      <ul className={s.lignesGroupe}>
        {vues.map((a) => (
          <li key={a.cle}>
            <span className={s.reperesLigne}>{a.ligne === null ? "—" : a.ligne === 1 ? RAPPORT.enTete : `Ligne ${a.ligne}`}{a.id !== null ? ` · n° ${a.id}` : ""}</span>
            <span className={s.detailLigne}>
              {a.colonne ? `${LIBELLES_COLONNES[a.colonne as NomColonne] ?? a.colonne}` : ""}
              {a.valeur ? <> : <span className={s.valeurCode}>{a.valeur}</span></> : null}
              {" "}<span className={s.precisionLigne}>{a.raison}</span>
              {!actionCommune && <span className="legende"> {a.action}</span>}
              {a.traiter && <> <Link href={`/administration/incoherences/${a.traiter}`} className="lien-autonome">{RAPPORT.traiter}</Link></>}
            </span>
            {a.suite && <span className={s.suiteLigne}><SuiteADonner a={a} /></span>}
          </li>
        ))}
      </ul>
      {items.length > LIGNES_PAR_GROUPE && (
        <Bouton variante="secondaire" compact onClick={() => setToutes(!toutes)}>{toutes ? "Réduire" : `Afficher les ${items.length} lignes`}</Bouton>
      )}
    </Repliable>
  );
}

const ORDRE: Record<string, number> = { rejet: 0, incoherence: 1, avertissement: 2, information: 3 };
const PAR_PAGE = 25;
type Filtre = "tout" | "rejet" | "incoherence" | "avertissement";

function libelleColonne(c: string | null) {
  if (!c) return "—";
  const l = LIBELLES_COLONNES[c as NomColonne];
  return <>{l ?? c}</>;
}

export default function AnomaliesClient({ anomalies, rapportId }: { anomalies: AnomalieAffichee[]; rapportId: string }) {
  const mobile = useEcranMobile();
  const [niveau, setNiveau] = useState<Filtre>("tout");
  const [raison, setRaison] = useState("toutes");
  const [recherche, setRecherche] = useState("");
  const [etat, setEtat] = useState("tous");
  // D-192 : par défaut, les anomalies sont regroupées par raison (beaucoup plus lisible) ; la liste complète reste disponible
  const [presentation, setPresentation] = useState<"groupes" | "liste">("groupes");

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
        <EtatVide titre={RAPPORT.aucuneAnomalie} />
      ) : (
        <>
          <div className={s.filtres}>
            {mobile ? (
              <Selecteur id="filtre-niveau" libelle={RAPPORT.afficher} value={niveau} onChange={(e) => { setNiveau(e.target.value as Filtre); reinit(); }}>
                  {optionsNiveau.map((o) => <option key={o.valeur} value={o.valeur}>{o.libelle}</option>)}
                </Selecteur>
            ) : (
              <div className={s.pileSerree}>
                <span className={s.libelleFiltre}>{RAPPORT.afficher}</span>
                <Puces etiquette={RAPPORT.afficher} options={optionsNiveau} valeur={niveau} onChange={(v) => { setNiveau(v); reinit(); }} />
              </div>
            )}
            <Selecteur id="filtre-raison" libelle={RAPPORT.raison} value={raison} onChange={(e) => { setRaison(e.target.value); reinit(); }}>
                <option value="toutes">{RAPPORT.toutesRaisons} ({anomalies.length})</option>
                {raisons.map(([code, n]) => (
                  <option key={code} value={code}>{RAISONS_COURTES[code] ?? code} ({n})</option>
                ))}
              </Selecteur>
            <Selecteur id="filtre-etat" libelle={COR.etat} value={etat} onChange={(e) => setEtat(e.target.value)}>
                <option value="tous">{COR.tousEtats}</option>
                {Object.entries(COR.etats).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Selecteur>
            <Champ id="filtre-recherche" libelle={RAPPORT.rechercher} type="search" inputMode="numeric" value={recherche} onChange={(e) => { setRecherche(e.target.value); reinit(); }} aide={RAPPORT.rechercherAide} />
          </div>

          <div className={s.pileSerree}>
            <span className={s.libelleFiltre}>Présentation</span>
            <Puces etiquette="Présentation" options={[{ valeur: "groupes" as const, libelle: "Regroupé par raison" }, { valeur: "liste" as const, libelle: "Liste complète" }]} valeur={presentation} onChange={setPresentation} />
          </div>

          {filtrees.length > 0 && presentation === "groupes" && (() => {
            const groupes = new Map<string, AnomalieAffichee[]>();
            for (const a of filtrees) groupes.set(a.code, [...(groupes.get(a.code) ?? []), a]);
            const ordonnes = [...groupes.entries()].sort((x, y) => (ORDRE[x[1][0].niveau] ?? 9) - (ORDRE[y[1][0].niveau] ?? 9) || y[1].length - x[1].length);
            return <div className={s.groupesAnomalies}>{ordonnes.map(([code, items]) => <GroupeAnomalies key={code} code={code} items={items} />)}</div>;
          })()}

          {filtrees.length === 0 ? (
            <EtatVide
              titre={RAPPORT.aucunResultat}
              action={<Bouton variante="secondaire" compact onClick={() => { setNiveau("tout"); setRaison("toutes"); setRecherche(""); reinit(); }}>{RAPPORT.afficherTout}</Bouton>}
            />
          ) : presentation === "groupes" ? null : (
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
                      {a.traiter && <> <Link href={`/administration/incoherences/${a.traiter}`} className="lien-autonome">{RAPPORT.traiter}</Link></>}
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
