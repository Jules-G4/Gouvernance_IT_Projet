"use client";
/**
 * Grille 9-box (RG-ENT-19) : performance (dernier entretien annuel signé) × potentiel (RH_ADMIN). Jamais visible du collaborateur ; la personne
 * connectée n'y voit ni sa case ni son potentiel (C2). Le RH saisit le potentiel (1 à 3) dans le tableau sous la grille.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionPotentiel } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Choix, EtatVide, Selecteur, Tableau } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { LIBELLE_PERF, LIBELLE_POTENTIEL } from "@/lib/entretiens/regles";
import type { Grille, PersonneBox } from "@/lib/entretiens/talents";
import LotPotentiel from "./LotPotentiel";
import { LOT_MAX } from "@/lib/entretiens/lot";
import c from "./entretiens.module.css";

/** Libellés de la colonne « Il manque » (la règle de calcul reste côté serveur : on ne fait qu'afficher). */
const MANQUES: Record<string, string> = { "entretien manquant": "Entretien manquant", "potentiel manquant": "Potentiel manquant", "entretien et potentiel manquants": "Entretien et potentiel manquants" };

const Jeton = ({ p }: { p: PersonneBox }) => <span title={`${p.prenom} ${p.nom}`}><Badge statut="neutre">{p.prenom} {p.nom[0]}.</Badge></span>;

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
  return (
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
              {messages[p.id] && <span className="legende" role="status"> {messages[p.id]}</span>}
            </>
          ),
        },
      }))}
    /></div>
  );
}

export default function TalentsClient({ grille }: { grille: Grille }) {
  const routeur = useRouter();
  const [lot, setLot] = useState<Record<number, string>>({});
  const basculer = (id: number) => setLot((l) => { if (id in l) { const { [id]: _retire, ...reste } = l; void _retire; return reste; } return Object.keys(l).length >= LOT_MAX ? l : { ...l, [id]: "" }; });
  const noms: Record<number, string> = {};
  for (const p of grille.saisie ?? []) noms[p.id] = `${p.prenom} ${p.nom}`;
  for (const p of grille.nonPositionnes) noms[p.id] = `${p.prenom} ${p.nom}`;
  return (
    <div className={c.pile}>
      <div className={c.entete}>
        <h2>Grille 9-box</h2>
        <form onSubmit={(e) => e.preventDefault()}>
          <Selecteur id="filtre-service" libelle="Service" largeur="auto" defaultValue={grille.filtre ?? ""} onChange={(x) => routeur.push(x.target.value ? `/entretiens?onglet=talents&service=${x.target.value}` : "/entretiens?onglet=talents")}>
            <option value="">Tous les services</option>
            {grille.services.map((v) => <option key={v}>{v}</option>)}
          </Selecteur>
        </form>
      </div>
      <p className="legende">Confidentiel RH et management. Performance : dernier entretien annuel signé (faible : Insuffisant, À améliorer ; moyen : Atteint ; fort : Dépasse les attentes, Exceptionnel). Potentiel : défini par le service RH.</p>
      <div className={c.neuf} role="table" aria-label="Grille 9-box : potentiel en lignes, performance en colonnes">
        {[2, 1, 0].map((pot) => (
          <div key={pot} className={c.rangeeNeuf} role="row">
            <div className={c.axe} role="rowheader">{LIBELLE_POTENTIEL[pot]}</div>
            {[0, 1, 2].map((perf) => (
              <div key={perf} role="cell" className={`${c.case} ${perf === 2 && pot === 2 ? c.caseTalent : ""}`} aria-label={`${LIBELLE_PERF[perf]}, ${LIBELLE_POTENTIEL[pot]} : ${grille.cases[perf][pot].length} ${grille.cases[perf][pot].length > 1 ? "personnes" : "personne"}`}>
                {grille.cases[perf][pot].map((p) => <Jeton key={p.id} p={p} />)}
              </div>
            ))}
          </div>
        ))}
        <div className={c.axe} />
        {LIBELLE_PERF.map((l) => <div key={l} className={c.axe} role="columnheader">{l}</div>)}
      </div>
      <h3>Talents à fort potentiel</h3>
      {grille.talents.length ? <p className={c.jetons}>{grille.talents.map((p) => <Jeton key={p.id} p={p} />)}</p> : <p className="vide">Personne pour l&apos;instant.</p>}
      <h3>Non positionnés</h3>
      {grille.nonPositionnes.length === 0 ? (
        <EtatVide icone="coche" titre="Tout le monde est positionné.">Chaque personne a un entretien annuel signé et un potentiel : elle apparaît dans la grille.</EtatVide>
      ) : (
        <TableauInteractif
          legende="Personnes non positionnées dans la grille 9-box"
          cleStockage="talents-non-positionnes"
          colonnes={[
            { cle: "personne", titre: "Personne", obligatoire: true },
            { cle: "service", titre: "Service", choix: grille.services },
            { cle: "manque", titre: "Il manque", choix: Object.values(MANQUES) },
          ]}
          lignes={grille.nonPositionnes.map((p) => ({
            cle: String(p.id),
            cellules: { personne: <strong>{p.prenom} {p.nom}</strong>, service: p.service, manque: <Badge statut="attention">{MANQUES[p.manque] ?? p.manque}</Badge> },
            textes: { personne: `${p.prenom} ${p.nom}`, manque: MANQUES[p.manque] ?? p.manque },
          }))}
        />
      )}
      {grille.saisie && (
        <>
          <LotPotentiel lot={lot} noms={noms} onChange={setLot} onFini={() => {}} />
          <h3>Saisir le potentiel</h3>
          <TableauPotentiel saisie={grille.saisie} lot={lot} basculer={basculer} />
        </>
      )}
    </div>
  );
}
