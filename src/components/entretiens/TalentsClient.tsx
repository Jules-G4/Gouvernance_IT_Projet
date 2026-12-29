"use client";
/**
 * Grille 9-box (RG-ENT-19) : performance (dernier entretien annuel signé) × potentiel (RH_ADMIN). Jamais visible du collaborateur ; la personne
 * connectée n'y voit ni sa case ni son potentiel (C2). Le RH saisit le potentiel (1 à 3) dans le tableau sous la grille.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { actionCorrigerPotentiel, actionPotentiel } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Choix, EtatVide, Selecteur, Tableau } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { dateFr, LIBELLE_PERF, LIBELLE_POTENTIEL } from "@/lib/entretiens/regles";
import type { Grille, NonPositionne, PersonneBox } from "@/lib/entretiens/talents";
import LotPotentiel from "./LotPotentiel";
import DepartsCompetences from "./DepartsCompetences";
import type { VueDeparts } from "@/lib/entretiens/departs-service";
import { LOT_MAX } from "@/lib/entretiens/lot";
import { COMMENTAIRE_MAX, LEGENDE_FAMILLES, MOTIFS_CORRECTION, sousOngletValide, zoneDe, type FamilleZone } from "@/lib/entretiens/zones-9box";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import c from "./entretiens.module.css";

/** Libellés de la colonne « Il manque » (la règle de calcul reste côté serveur : on ne fait qu'afficher). */
const MANQUES: Record<string, string> = { "entretien manquant": "Entretien manquant", "potentiel manquant": "Potentiel manquant", "entretien et potentiel manquants": "Entretien et potentiel manquants" };

const LIBELLE_POTENTIEL_COURT = ["1 — faible", "2 — moyen", "3 — fort"];

/** D-698 : le nom est un lien souligné vers la fiche (les droits de la fiche restent contrôlés par le serveur). */
const Jeton = ({ p }: { p: PersonneBox }) => <Link href={`/collaborateurs/${p.id}`} className={c.nomLien} title={`${p.prenom} ${p.nom}`}>{p.prenom} {p.nom[0]}.</Link>;
const NB_NOMS_CASE = 3;

/** Saisie du potentiel : un état par personne (valeur choisie et message), un seul tableau commun. */
function TableauPotentiel({ saisie, lot, basculer }: { saisie: NonNullable<Grille["saisie"]>; lot: Record<number, string>; basculer: (id: number) => void }) {
  const routeur = useRouter();
  const [valeurs, setValeurs] = useState<Record<number, string>>(() => Object.fromEntries(saisie.map((p) => [p.id, p.potentiel ? String(p.potentiel) : ""])));
  const [messages, setMessages] = useState<Record<number, string>>({});
  async function enregistrer(id: number) {
    setMessages((m) => ({ ...m, [id]: "" }));
    try {
      const r = await actionPotentiel(id, Number(valeurs[id]));
      if (r.statut === "ok") { setMessages((m) => ({ ...m, [id]: "Enregistré." })); routeur.refresh(); }
      else setMessages((m) => ({ ...m, [id]: "message" in r && r.message ? r.message : "Oups, ça n'a pas marché." }));
    } catch { setMessages((m) => ({ ...m, [id]: "Oups, ça n'a pas marché." })); }
  }
  const [corrige, setCorrige] = useState<number | null>(null);
  const [saisieCorr, setSaisieCorr] = useState({ valeur: "", motif: "", commentaire: "" });
  const [messageCorr, setMessageCorr] = useState("");
  const cible = saisie.find((p) => p.id === corrige);
  async function enregistrerCorrection() {
    if (corrige === null) return;
    setMessageCorr("");
    try {
      const r = await actionCorrigerPotentiel(corrige, Number(saisieCorr.valeur), saisieCorr.motif, saisieCorr.commentaire);
      if (r.statut === "ok") { setMessageCorr("Correction enregistrée. La case est marquée « Ajusté » jusqu'au prochain entretien annuel signé. La personne concernée n'est pas prévenue."); setCorrige(null); routeur.refresh(); }
      else setMessageCorr("message" in r && r.message ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessageCorr("Oups, ça n'a pas marché."); }
  }
  return (
    <>
    <div className={c.defilant}><Tableau
      legende="Potentiel des collaborateurs"
      colonnes={[{ cle: "lot", titre: "Lot", sansTri: true }, { cle: "personne", titre: "Personne" }, { cle: "service", titre: "Service" }, { cle: "perf", titre: "Performance" }, { cle: "potentiel", titre: "Potentiel" }, { cle: "enregistrer", titre: "" }]}
      lignes={saisie.map((p) => ({
        cle: String(p.id),
        cellules: {
          lot: <Choix checked={p.id in lot} disabled={!(p.id in lot) && Object.keys(lot).length >= LOT_MAX} onChange={() => basculer(p.id)}><span className="sr-only">Ajouter {p.prenom} {p.nom} au lot</span></Choix>,
          personne: `${p.prenom} ${p.nom}`, service: p.service, perf: p.evaluation ?? "—",
          potentiel: (
            <Selecteur id={`potentiel-${p.id}`} libelle={`Potentiel de ${p.prenom} ${p.nom}`} libelleMasque largeur="auto" value={valeurs[p.id] ?? ""} onChange={(x) => setValeurs((v) => ({ ...v, [p.id]: x.target.value }))}>
              <option value="">—</option><option value="1">1 — faible</option><option value="2">2 — moyen</option><option value="3">3 — fort</option>
            </Selecteur>
          ),
          enregistrer: (
            <>
              <Bouton variante="secondaire" compact disabled={(valeurs[p.id] ?? "") === ""} onClick={() => enregistrer(p.id)}>Enregistrer</Bouton>
              {p.potentiel !== null && <Bouton variante="secondaire" compact onClick={() => { setCorrige(p.id); setSaisieCorr({ valeur: String(p.potentiel), motif: "", commentaire: "" }); setMessageCorr(""); }}>Corriger</Bouton>}
              {p.ajuste && <Badge statut="info" icone="historique">Ajusté{p.potentielAvant ? ` · avant : ${LIBELLE_POTENTIEL_COURT[p.potentielAvant - 1]}` : ""}</Badge>}
              {messages[p.id] && <span className="legende" role="status"> {messages[p.id]}</span>}
            </>
          ),
        },
      }))}
    /></div>
    {messageCorr && <p className="legende" role="status">{messageCorr}</p>}
    {cible && (
      <section className={c.panneauCorrection} aria-labelledby="titre-correction">
        <h3 id="titre-correction">{`Corriger le potentiel de ${cible.prenom} ${cible.nom}`}</h3>
        <Selecteur id="correction-valeur" libelle="Nouveau potentiel" largeur="auto" value={saisieCorr.valeur} onChange={(x) => setSaisieCorr((v) => ({ ...v, valeur: x.target.value }))}>
          <option value="1">1 — faible</option><option value="2">2 — moyen</option><option value="3">3 — fort</option>
        </Selecteur>
        <Selecteur id="correction-motif" libelle="Motif" largeur="auto" value={saisieCorr.motif} onChange={(x) => setSaisieCorr((v) => ({ ...v, motif: x.target.value }))}>
          <option value="">Choisis un motif</option>
          {MOTIFS_CORRECTION.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
        </Selecteur>
        <label htmlFor="correction-commentaire">Commentaire (obligatoire)</label>
        <textarea id="correction-commentaire" maxLength={COMMENTAIRE_MAX} rows={3} value={saisieCorr.commentaire} onChange={(x) => setSaisieCorr((v) => ({ ...v, commentaire: x.target.value }))} />
        <p className="legende">{saisieCorr.commentaire.length} / {COMMENTAIRE_MAX} caractères. N&apos;écris rien sur la santé, la famille ou les opinions de la personne. Elle n&apos;est pas prévenue.</p>
        <div className={c.actionsCorrection}>
          <Bouton disabled={!saisieCorr.valeur || !saisieCorr.motif || saisieCorr.commentaire.trim() === ""} onClick={enregistrerCorrection}>Enregistrer la correction</Bouton>
          <Bouton variante="secondaire" onClick={() => setCorrige(null)}>Annuler</Bouton>
        </div>
      </section>
    )}
    </>
  );
}

/**
 * Non positionnés (RG-ENT-25) : tableau filtrable, en lecture seule. Colonnes fixes : Nom, Donnée manquante. Colonnes masquables : Service, Évaluateur,
 * dernier entretien annuel signé, évaluation globale, Type de contrat, et Potentiel pour le RH SEULEMENT (le serveur n'envoie pas la valeur au manager).
 * Pour le RH, une case par ligne alimente le lot de potentiel ; sa propre ligne n'est pas cochable.
 */
function TableauNonPositionnes({ grille, lot, basculer, panneauInitial }: { grille: Grille; lot: Record<number, string>; basculer: (id: number) => void; panneauInitial?: "colonnes" | "filtres" }) {
  const rh = grille.saisie !== null;                       // la présence de la saisie est décidée par le serveur (RH en vue RH)
  const lignes: NonPositionne[] = [...grille.nonPositionnes, ...(grille.maLigne ? [grille.maLigne] : [])];
  if (lignes.length === 0) {
    return <EtatVide icone="coche" titre="Tout le monde est positionné.">Chaque personne a un entretien annuel signé et un potentiel : elle apparaît dans la grille.</EtatVide>;
  }
  const manque = (p: NonPositionne) => (p.propreLigne ? "Non communiqué" : MANQUES[p.manque] ?? p.manque);
  const evaluateurs = [...new Set(lignes.map((p) => p.evaluateur ?? "").filter(Boolean))].sort((x, y) => x.localeCompare(y, "fr"));
  const contrats = [...new Set(lignes.map((p) => p.contrat ?? "").filter(Boolean))].sort();
  const potentiel = (p: NonPositionne) => (p.propreLigne ? "Non communiqué" : p.potentiel ? LIBELLE_POTENTIEL_COURT[p.potentiel - 1] : "Manquant");
  return (
    <TableauInteractif
      legende="Personnes non positionnées dans la grille 9-box"
      cleStockage="talents-non-positionnes"
      masqueesParDefaut={["dernier", "potentiel", "contrat"]}
      panneauInitial={panneauInitial}
      colonnes={[
        ...(rh ? [{ cle: "lot", titre: "Lot", obligatoire: true, sansTri: true }] : []),
        { cle: "personne", titre: "Nom", obligatoire: true },
        { cle: "manque", titre: "Donnée manquante", obligatoire: true, choix: [...Object.values(MANQUES), "Non communiqué"] },
        { cle: "service", titre: "Service", choix: grille.services },
        { cle: "evaluateur", titre: "Évaluateur", choix: evaluateurs },
        { cle: "dernier", titre: "Dernier entretien annuel signé" },
        { cle: "evaluation", titre: "Évaluation globale" },
        ...(rh ? [{ cle: "potentiel", titre: "Potentiel" }] : []),
        { cle: "contrat", titre: "Type de contrat", choix: contrats },
      ]}
      lignes={lignes.map((p) => ({
        cle: String(p.id),
        cellules: {
          lot: p.propreLigne
            ? <Choix checked={false} disabled readOnly><span className="sr-only">Ta propre ligne ne peut pas être ajoutée à un lot</span></Choix>
            : <Choix checked={p.id in lot} disabled={!(p.id in lot) && Object.keys(lot).length >= LOT_MAX} onChange={() => basculer(p.id)}><span className="sr-only">Ajouter {p.prenom} {p.nom} au lot</span></Choix>,
          personne: <strong>{p.prenom} {p.nom}</strong>,
          manque: p.propreLigne ? <Badge statut="neutre">Non communiqué</Badge> : <Badge statut="attention">{manque(p)}</Badge>,
          service: p.service, evaluateur: p.evaluateur ?? "—", dernier: p.dernierSigne ? dateFr(p.dernierSigne) : "—", evaluation: p.evaluation ?? "—",
          potentiel: potentiel(p), contrat: p.contrat ?? "—",
        },
        textes: { personne: `${p.prenom} ${p.nom}`, manque: manque(p), evaluateur: p.evaluateur ?? "", potentiel: potentiel(p), contrat: p.contrat ?? "" },
        tris: { dernier: p.dernierSigne ?? "" },
      }))}
    />
  );
}

const ICONE_FAMILLE: Record<FamilleZone, NomIcone> = { talent: "coche", solide: "cercle", accompagner: "attention", traiter: "croix" };
const CLASSE_FAMILLE: Record<FamilleZone, string> = { talent: c.zoneTalent, solide: c.zoneSolide, accompagner: c.zoneAccompagner, traiter: c.zoneTraiter };

export default function TalentsClient({ grille, panneauInitial, sous, departs }: { grille: Grille; panneauInitial?: "colonnes" | "filtres"; sous?: string; departs?: VueDeparts }) {
  const vueSous = sousOngletValide(sous, grille.saisie != null);
  const peutDeparts = true;   // la page n'est servie qu'à la RH et au manager (le serveur refuse tout autre profil avant d'arriver ici)
  const routeur = useRouter();
  const [lot, setLot] = useState<Record<number, string>>({});
  const saisieRef = useRef<HTMLDetailsElement>(null);
  const nbLot = Object.keys(lot).length;
  // La saisie reste repliée par défaut ; elle s'ouvre toute seule quand on coche des personnes dans les tableaux (le lot ne se cache jamais).
  useEffect(() => { if (nbLot > 0 && saisieRef.current) saisieRef.current.open = true; }, [nbLot]);
  const [caseOuverte, setCaseOuverte] = useState<[number, number] | null>(null);  // RG-ENT-31 : clic sur une case = ses personnes sous la grille
  // Recette 3e passe (N7) : la liste s'ouvre sous la grille ; on la ramène dans le champ de vision à l'ouverture.
  useEffect(() => { if (caseOuverte !== null) document.getElementById("titre-case")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [caseOuverte]);
  const basculer = (id: number) => setLot((l) => { if (id in l) { const { [id]: _retire, ...reste } = l; void _retire; return reste; } return Object.keys(l).length >= LOT_MAX ? l : { ...l, [id]: "" }; });
  /** RG-ENT-86 : les filtres vivent dans l'adresse ; le serveur relit et valide chaque valeur. */
  const aller = (chg: Record<string, string>) => {
    const q = new URLSearchParams({ onglet: "talents" });
    const actuel: Record<string, string> = { sous: vueSous === "boite" ? "" : vueSous, service: grille.filtre ?? "", manager: grille.filtreManager == null ? "" : String(grille.filtreManager), campagne: grille.filtreCampagne ?? "", ...chg };
    for (const [k, v] of Object.entries(actuel)) if (v) q.set(k, v);
    routeur.push(`/entretiens?${q.toString()}`);
  };
  const positionnes = grille.cases.reduce((n, col) => n + col.reduce((m, cell) => m + cell.length, 0), 0);
  const total = positionnes + grille.nonPositionnes.length;
  const noms: Record<number, string> = {};
  for (const p of grille.saisie ?? []) noms[p.id] = `${p.prenom} ${p.nom}`;
  for (const p of grille.nonPositionnes) noms[p.id] = `${p.prenom} ${p.nom}`;
  return (
    <div className={c.pile}>
      <div className={c.ligneTitreSection}><h2>Talents</h2></div>
      <form onSubmit={(e) => e.preventDefault()} className={c.filtresTalents} aria-label="Filtres">
          <Selecteur id="filtre-service" libelle="Service" largeur="auto" defaultValue={grille.filtre ?? ""} onChange={(x) => aller({ service: x.target.value })}>
            <option value="">Tous les services</option>
            {grille.services.map((v) => <option key={v}>{v}</option>)}
          </Selecteur>
          {(grille.managers?.length ?? 0) > 0 && (
            <Selecteur id="filtre-manager" libelle="Manager" largeur="auto" defaultValue={grille.filtreManager == null ? "" : String(grille.filtreManager)} onChange={(x) => aller({ manager: x.target.value })}>
              <option value="">Tous les managers</option>
              {grille.managers!.map((m) => <option key={m.id} value={m.id}>{`Équipe de ${m.nom}`}</option>)}
            </Selecteur>
          )}
          {(grille.campagnes?.length ?? 0) > 0 && (
            <Selecteur id="filtre-campagne" libelle="Campagne" largeur="auto" defaultValue={grille.filtreCampagne ?? ""} onChange={(x) => aller({ campagne: x.target.value })}>
              <option value="">Dernier entretien signé</option>
              {grille.campagnes!.map((k) => <option key={k.id} value={k.id}>{k.nom}</option>)}
            </Selecteur>
          )}
          {(grille.filtre || grille.filtreManager != null || grille.filtreCampagne) && <button type="button" className={c.fermerCase} onClick={() => routeur.push("/entretiens?onglet=talents")}>Réinitialiser</button>}
          <span className={c.totalTalentsPastille}><Badge statut="neutre" icone={null}>{`${positionnes} sur ${total} positionnés`}</Badge></span>
      </form>
      <div role="tablist" aria-label="Vues de la page Talents" className={c.sousOnglets}>
        <button type="button" role="tab" id="tab-boite" aria-selected={vueSous === "boite"} className={c.sousOnglet} onClick={() => aller({ sous: "" })}>9-box</button>
        {grille.saisie != null && <button type="button" role="tab" id="tab-potentiel" aria-selected={vueSous === "potentiel"} className={c.sousOnglet} onClick={() => aller({ sous: "potentiel" })}>Potentiel</button>}
        {peutDeparts && <button type="button" role="tab" id="tab-departs" aria-selected={vueSous === "departs"} className={c.sousOnglet} onClick={() => aller({ sous: "departs" })}>Départs et compétences</button>}
      </div>
      {vueSous === "boite" && (
      <>
      <section className={c.introTalent} aria-label="Avancement de la grille">
        {/* D-099 / D-698 : le total n'est dit qu'une fois à l'écran (pastille du bandeau) ; la phrase complète reste pour les lecteurs d'écran */}
        <p className="sr-only" role="status"><strong>{positionnes} {positionnes > 1 ? "collaborateurs positionnés" : "collaborateur positionné"} sur {total}</strong> · page confidentielle</p>
        <details className={c.aideTalent}>
          <summary>Comment ça marche ?</summary>
          <p>Un entretien annuel signé donne la performance ; le service RH saisit le potentiel (1 faible, 2 moyen, 3 fort). La personne apparaît alors dans la grille 9-box. Sans l&apos;un des deux, elle reste dans « Non positionnés ».</p>
          <p>Performance : faible = Insuffisant ou À améliorer ; moyen = Atteint ; fort = Dépasse les attentes ou Exceptionnel.</p>
          <p>Tu ne vois jamais ta propre case ni ton propre potentiel.</p>
        </details>
      </section>
      <div className={c.neuf} role="table" aria-label="Grille 9-box : potentiel en lignes, performance en colonnes">
        {[2, 1, 0].map((pot) => (
          <div key={pot} className={c.rangeeNeuf} role="row">
            <div className={c.axe} role="rowheader">{LIBELLE_POTENTIEL[pot]}</div>
            {[0, 1, 2].map((perf) => {
              const gens = grille.cases[perf][pot];
              const active = caseOuverte !== null && caseOuverte[0] === perf && caseOuverte[1] === pot;
              return (
                <div key={perf} role="cell" className={`${c.case} ${CLASSE_FAMILLE[zoneDe(perf, pot).famille]} ${perf === 2 && pot === 2 ? c.caseTalent : ""} ${active ? c.caseActive : ""}`} aria-label={`${LIBELLE_PERF[perf]}, ${LIBELLE_POTENTIEL[pot]} (${zoneDe(perf, pot).nom}) : ${gens.length} ${gens.length > 1 ? "personnes" : "personne"}`}>
                  <span className={c.zoneNom} aria-hidden="true"><Icone nom={ICONE_FAMILLE[zoneDe(perf, pot).famille]} taille={14} />{zoneDe(perf, pot).nom}</span>
                  <button type="button" className={c.voirCase} aria-pressed={active} aria-label={active ? "Fermer la case" : `Voir la case (${gens.length})`} onClick={() => setCaseOuverte(active ? null : [perf, pot])}>
                    <span className={c.nombreCase} aria-hidden="true">{gens.length}</span>
                    <span className={c.libelleCase} aria-hidden="true">{gens.length > 1 ? "personnes" : "personne"}</span>
                    <span className={c.actionCase} aria-hidden="true">{active ? "Fermer ×" : "Voir la liste ›"}</span>
                  </button>
                  <div className={c.jetonsCase}>{gens.slice(0, NB_NOMS_CASE).map((p) => <Jeton key={p.id} p={p} />)}{gens.length > NB_NOMS_CASE && <button type="button" className={c.plusCase} aria-label={`Voir les ${gens.length} personnes de la case`} onClick={() => setCaseOuverte([perf, pot])}>{`+ ${gens.length - NB_NOMS_CASE}`}</button>}</div>
                </div>
              );
            })}
          </div>
        ))}
        <div className={c.axe} />
        {LIBELLE_PERF.map((l) => <div key={l} className={c.axe} role="columnheader">{l}</div>)}
      </div>
      <ul className={c.legendeZones} aria-label="Légende des zones">
        {LEGENDE_FAMILLES.map((f) => <li key={f.famille} className={CLASSE_FAMILLE[f.famille]}><Icone nom={ICONE_FAMILLE[f.famille]} taille={14} />{f.libelle}</li>)}
      </ul>
      {caseOuverte !== null && (
        <section className={c.personnesCase} aria-labelledby="titre-case" aria-live="polite">
          <div className={c.entetePersonnesCase}>
            <h3 id="titre-case">{`Personnes de la case « ${LIBELLE_PERF[caseOuverte[0]]} · ${LIBELLE_POTENTIEL[caseOuverte[1]]} » (${grille.cases[caseOuverte[0]][caseOuverte[1]].length})`}</h3>
            <button type="button" className={c.fermerCase} onClick={() => setCaseOuverte(null)}>Fermer</button>
          </div>
          {grille.cases[caseOuverte[0]][caseOuverte[1]].length === 0 ? <p className="vide">Personne dans cette case.</p> : (
            <ul className={c.cartesPersonnes}>
              {grille.cases[caseOuverte[0]][caseOuverte[1]].map((p) => (
                <li key={p.id} className={c.cartePersonne}>
                  <span className={c.avatarPersonne} aria-hidden="true">{`${p.prenom[0] ?? ""}${p.nom[0] ?? ""}`}</span>
                  <span className={c.textesPersonne}><Link href={`/collaborateurs/${p.id}`} className={c.nomLien} aria-label={`Voir la fiche de ${p.prenom} ${p.nom}`}><strong>{p.prenom} {p.nom}</strong></Link><span className={c.meta}>{p.service}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {grille.saisie != null ? (
        <p className="legende">{grille.nonPositionnes.length} sans entretien annuel signé ou sans potentiel : <button type="button" className={c.fermerCase} onClick={() => aller({ sous: "potentiel" })}>voir dans « Potentiel »</button></p>
      ) : (
        <details className={c.groupeSuivi} open={panneauInitial !== undefined}>
          <summary><span>Non positionnés</span><span className={c.compteur}>{grille.nonPositionnes.length}</span><span className={c.voirListe}>Voir la liste</span></summary>
          <p className="legende">Il manque l&apos;entretien annuel signé ou le potentiel. Filtre la colonne « Donnée manquante » pour choisir la raison.</p>
          <TableauNonPositionnes grille={grille} lot={lot} basculer={basculer} panneauInitial={panneauInitial} />
        </details>
      )}
      </>
      )}
      {vueSous === "departs" && (departs ? <DepartsCompetences vue={departs} /> : <EtatVide icone="info" titre="Les chiffres ne sont pas disponibles pour l'instant.">Réessaie dans un instant.</EtatVide>)}
      {vueSous === "potentiel" && (
      <>
      <details className={c.groupeSuivi} open={panneauInitial !== undefined}>
        <summary><span>Non positionnés</span><span className={c.compteur}>{grille.nonPositionnes.length}</span><span className={c.voirListe}>Voir la liste</span></summary>
        <p className="legende">Il manque l&apos;entretien annuel signé ou le potentiel. Filtre la colonne « Donnée manquante » pour choisir la raison.</p>
        <TableauNonPositionnes grille={grille} lot={lot} basculer={basculer} panneauInitial={panneauInitial} />
      </details>
      {grille.saisie && (
        <details ref={saisieRef} className={c.groupeSuivi} open>
          <summary><span>Saisir le potentiel</span>{nbLot > 0 && <span className={c.compteur}>{nbLot}</span>}<span className={c.voirListe}>Ouvrir</span></summary>
          <LotPotentiel lot={lot} noms={noms} onChange={setLot} onFini={() => {}} />
          <TableauPotentiel saisie={grille.saisie} lot={lot} basculer={basculer} />
        </details>
      )}
      </>
      )}
    </div>
  );
}
