"use client";
/**
 * Suivi des entretiens d'une campagne (RG-ENT-29, 30) : cartes de compteurs cliquables qui filtrent le tableau, recherche d'une personne,
 * puis le tableau. Filtres côté navigateur sur des lignes DÉJÀ autorisées par le serveur (RH_ADMIN, vue RH) : jamais de contenu d'entretien.
 */
import { useId, useState } from "react";
import { Bouton, Carte, CarteCompteur, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import TableauSuiviCampagne from "./TableauSuiviCampagne";
import { ICONE_STATUT_ENTRETIEN } from "./PastilleStatut";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { filtrerEntretiens, phraseResultats } from "@/lib/entretiens/filtre";
import { filtrerPerimetre, parEvaluateur, statsSuivi, type PerimetreSuivi } from "@/lib/entretiens/stats-suivi";
import { LIBELLE_STATUT, PASTILLE_STATUT, type StatutEntretien } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

type Carte = "brouillon" | "en_cours" | "soumis" | "signe" | "retard";
const CARTES: { cle: Carte; titre: string; statut?: StatutEntretien }[] = [
  { cle: "brouillon", titre: LIBELLE_STATUT.brouillon, statut: "brouillon" }, { cle: "en_cours", titre: LIBELLE_STATUT.en_cours, statut: "en_cours" },
  { cle: "soumis", titre: LIBELLE_STATUT.soumis, statut: "soumis" }, { cle: "signe", titre: LIBELLE_STATUT.signe, statut: "signe" }, { cle: "retard", titre: "En retard" },
];
const correspond = (l: LigneSuivi, c: Carte) => (c === "retard" ? l.enRetard : l.statut === c);

export default function SuiviLignes({ campagneId, nomCampagne, lignes, libelles, evaluateurs, services, barre }: {
  campagneId: string; nomCampagne: string; lignes: LigneSuivi[]; libelles: string[]; evaluateurs: string[]; services: string[]; barre?: React.ReactNode;
}) {
  const [carte, setCarte] = useState<Carte | null>(null);
  const [recherche, setRecherche] = useState("");
  const [perimetre, setPerimetre] = useState<PerimetreSuivi>({});
  const [panneau, setPanneau] = useState(false);
  const id = useId();
  const nbFiltres = Number(!!perimetre.service) + Number(!!perimetre.evaluateur);
  const dansPerimetre = filtrerPerimetre(lignes, perimetre);
  const st = statsSuivi(dansPerimetre);
  const evals = parEvaluateur(dansPerimetre);
  const parCarte = carte ? dansPerimetre.filter((l) => correspond(l, carte)) : dansPerimetre;
  const visibles = filtrerEntretiens(parCarte, recherche);
  const filtre = carte !== null || recherche.trim() !== "" || nbFiltres > 0;
  return (
    <>
      {lignes.length >= 2 && (
        <div className={s.statsSuivi} data-testid="stats-suivi">
          <div className={s.compteursSuivi}>
            <CarteCompteur titre="Entretiens" chiffre={st.total} />
            <CarteCompteur titre="Signés" chiffre={`${st.pourcentSignes} %`} statut={st.pourcentSignes >= 80 ? "succes" : undefined} />
            <CarteCompteur titre="En retard" chiffre={st.enRetard} statut={st.enRetard > 0 ? "erreur" : "succes"} />
            <CarteCompteur titre="Délai moyen" chiffre={st.delaiMoyenJours === null ? "—" : `${st.delaiMoyenJours} j`} note={st.delaiMoyenJours === null ? "Aucun entretien signé" : "De la création à la signature"} />
          </div>
          {barre}
          <Carte>
            <h3>Par évaluateur</h3>
            {evals.length === 0 ? <p className="legende">Aucun entretien dans ce périmètre.</p> : (
              <table className={s.tableEvaluateurs}>
                <caption className="sr-only">Avancement des entretiens par évaluateur</caption>
                <thead><tr><th scope="col">Évaluateur</th><th scope="col">Service</th><th scope="col">Avancement</th><th scope="col">Signés</th></tr></thead>
                <tbody>
                  {evals.map((e) => (
                    <tr key={e.evaluateur}>
                      <th scope="row">{e.evaluateur}</th>
                      <td>{e.services.join(", ")}</td>
                      <td><div className={s.barreEmpilee} role="img" aria-label={`Non commencé ${e.repartition.nonCommence}, en cours ${e.repartition.enCours}, soumis ${e.repartition.soumis}, signé ${e.repartition.signe}`}>
                        {(["nonCommence", "enCours", "soumis", "signe"] as const).map((k) => e.repartition[k] > 0 && <span key={k} className={`${s.segment} ${s[({ nonCommence: "segNonCommence", enCours: "segEnCours", soumis: "segSoumis", signe: "segSigne" } as const)[k]]}`} style={{ flexGrow: e.repartition[k] }} />)}
                      </div></td>
                      <td>{e.signes} / {e.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Carte>
        </div>
      )}
      <div className={s.cartesSuivi} role="group" aria-label="Filtrer par statut">
        {CARTES.map((c) => {
          const n = dansPerimetre.filter((l) => correspond(l, c.cle)).length;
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
          <div className={s.barreOutilsSuivi}>
            <Champ
              id={`${id}-recherche`} type="search" libelle="Chercher une personne" value={recherche} onChange={(e) => setRecherche(e.target.value)}
              placeholder="Début d'un nom, d'un matricule, d'un service…" autoComplete="off" maxLength={50}
            />
            <div className={s.barreFiltres}>
            <button type="button" className={s.boutonFiltres} aria-expanded={panneau} aria-controls={`${id}-filtres`} onClick={() => setPanneau(!panneau)} data-testid="bouton-filtres">
              <Icone nom="groupe" taille={18} />Périmètre{nbFiltres > 0 && <span className={s.nombreFiltres}>{nbFiltres}</span>}
            </button>
            {perimetre.service && <button type="button" className={s.etiquetteFiltre} onClick={() => setPerimetre({ ...perimetre, service: undefined })} aria-label={`Retirer le filtre service ${perimetre.service}`}>Service : {perimetre.service}<Icone nom="croix" taille={14} /></button>}
            {perimetre.evaluateur && <button type="button" className={s.etiquetteFiltre} onClick={() => setPerimetre({ ...perimetre, evaluateur: undefined })} aria-label={`Retirer le filtre évaluateur ${perimetre.evaluateur}`}>Évaluateur : {perimetre.evaluateur}<Icone nom="croix" taille={14} /></button>}
            {nbFiltres > 0 && <Bouton variante="discret" compact onClick={() => setPerimetre({})}>Réinitialiser</Bouton>}
          </div>
          </div>
          {panneau && (
            <div id={`${id}-filtres`} className={s.panneauFiltres}>
              <p className={s.groupeFiltres}>Périmètre</p>
              <div className={s.champsFiltres}>
                <Selecteur id={`${id}-service`} libelle="Service" value={perimetre.service ?? ""} onChange={(e) => setPerimetre({ ...perimetre, service: e.target.value || undefined })}>
                  <option value="">Tous les services</option>
                  {services.map((v) => <option key={v} value={v}>{v}</option>)}
                </Selecteur>
                <Selecteur id={`${id}-evaluateur`} libelle="Évaluateur" value={perimetre.evaluateur ?? ""} onChange={(e) => setPerimetre({ ...perimetre, evaluateur: e.target.value || undefined })}>
                  <option value="">Tous les évaluateurs</option>
                  {evaluateurs.map((v) => <option key={v} value={v}>{v}</option>)}
                </Selecteur>
              </div>
              <p className="legende">Le statut se filtre avec les cartes ci-dessus.</p>
            </div>
          )}
          <p className="legende" role="status" aria-live="polite">{filtre ? phraseResultats(visibles.length, lignes.length, recherche) || (carte ? `${visibles.length} entretien${visibles.length > 1 ? "s" : ""} sur ${lignes.length}` : "") : ""}</p>
        </>
      )}
      {filtre && visibles.length === 0 ? (
        <EtatVide titre="Aucun résultat." action={<Bouton variante="secondaire" compact onClick={() => { setRecherche(""); setCarte(null); setPerimetre({}); }}>Effacer les filtres</Bouton>}>
          Essaie le début d&apos;un nom, d&apos;un prénom, d&apos;un matricule ou d&apos;un service.
        </EtatVide>
      ) : (
        <>
          {filtre && <p className="legende">L&apos;export reprend toute la campagne : retire les filtres des cartes et de la recherche pour exporter.</p>}
          <TableauSuiviCampagne campagneId={campagneId} nomCampagne={nomCampagne} lignes={visibles} libelles={libelles} evaluateurs={evaluateurs} services={services} exportable={!filtre} surRetablir={() => setRecherche("")} />
        </>
      )}
    </>
  );
}
