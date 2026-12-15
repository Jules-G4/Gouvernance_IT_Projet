/**
 * Agenda commun (lot 1, D-479) : rendu LECTURE SEULE, sans état client. Mois (grille ≥ 48 em, liste par jour sur téléphone) ou semaine (liste par jour).
 * Un événement porte toujours un mot (module) : jamais la couleur seule. Les événements arrivent déjà filtrés par les droits de chaque module.
 */
import Link from "next/link";
import { Badge, Banniere, Carte, EtatVide, LienBouton } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { Icone } from "@/components/ui/Icone";
import { evenementsDuJour, jourLong, LIBELLE_MODULE, libellePeriode, lienAgenda, MODULES, navigation, periode, type EvenementAgenda, type ModuleAgenda, type VueAgenda } from "@/lib/agenda/regles";
import s from "./agenda.module.css";

const ENTETES = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const STATUT_MODULE = { absences: "information", entretiens: "info", feries: "neutre" } as const;

function Evenement({ e }: { e: EvenementAgenda }) {
  return (
    <li className={s.evenement} data-module={e.module}>
      <Badge statut={e.attention ? "attention" : STATUT_MODULE[e.module]}>{LIBELLE_MODULE[e.module]}</Badge>
      <span className={s.titre}>{e.heure && <strong>{e.heure} </strong>}{e.titre}</span>
      {e.lien && <Link href={e.lien.href}>{e.lien.libelle}</Link>}
    </li>
  );
}

export default function CalendrierCommun({ vue, date, modules, equipe, peutVoirEquipe, evenements, indisponibles, aujourdhui }: {
  vue: VueAgenda; date: string; modules: readonly ModuleAgenda[]; equipe: boolean; peutVoirEquipe: boolean; evenements: readonly EvenementAgenda[]; indisponibles: readonly ModuleAgenda[]; aujourdhui: string;
}) {
  const { jours } = periode(vue, date);
  const nav = navigation(vue, date);
  const autre: VueAgenda = vue === "mois" ? "semaine" : "mois";
  const mois = date.slice(0, 7);
  const avecEvenements = jours.filter((j) => evenementsDuJour(evenements, j).length > 0 && (vue === "semaine" || j.startsWith(mois)));
  return (
    <div className={s.page}>
      <div className={s.entetePeriode}>
        <h2 className={s.periode} aria-live="polite">{libellePeriode(vue, date)}</h2>
        <LienBouton href={lienAgenda(autre, date, modules, equipe)} variante="discret" compact>{autre === "mois" ? "Vue mois" : "Vue semaine"}</LienBouton>
      </div>
      <nav className={s.barre} aria-label="Période affichée">
        <div className={s.fleches}>
          {nav.precedent
            ? <LienBouton href={lienAgenda(vue, nav.precedent, modules, equipe)} variante="secondaire" icone="retour" rel="prev">Précédent</LienBouton>
            : <span className={`${classeBouton({ variante: "secondaire" })} ${s.inactif}`} aria-disabled="true">Précédent</span>}
          {nav.suivant
            ? <LienBouton href={lienAgenda(vue, nav.suivant, modules, equipe)} variante="secondaire" rel="next">Suivant <Icone nom="suivant" /></LienBouton>
            : <span className={`${classeBouton({ variante: "secondaire" })} ${s.inactif}`} aria-disabled="true">Suivant</span>}
        </div>
        <LienBouton href={lienAgenda(vue, aujourdhui, modules, equipe)} variante="principal" icone="calendrier">Aujourd&apos;hui</LienBouton>
      </nav>
      <ul className={s.filtres} aria-label="Modules affichés">
        {MODULES.map((m) => {
          const actif = modules.includes(m);
          const suite = actif ? modules.filter((x) => x !== m) : [...modules, m];
          return (
            <li key={m}>
              <Link href={lienAgenda(vue, date, suite.length ? suite : [m], equipe)} aria-pressed={actif} className={actif ? s.filtreActif : s.filtre}>{actif ? "✓ " : ""}{LIBELLE_MODULE[m]}</Link>
            </li>
          );
        })}
        {peutVoirEquipe && (
          <li>
            <Link href={lienAgenda(vue, date, modules, !equipe)} aria-pressed={equipe} className={equipe ? s.filtreActif : s.filtre}>{equipe ? "✓ " : ""}Mon équipe</Link>
          </li>
        )}
      </ul>
      {indisponibles.length > 0 && <Banniere statut="attention">{`${indisponibles.map((m) => LIBELLE_MODULE[m]).join(", ")} : indisponible pour le moment. Les autres modules restent affichés ; recharge la page dans un instant.`}</Banniere>}
      {vue === "mois" && (
        <div className={s.grille} role="grid" aria-label={libellePeriode(vue, date)}>
          {ENTETES.map((n) => <div key={n} className={s.entete} role="columnheader">{n}</div>)}
          {jours.map((j) => {
            const evs = evenementsDuJour(evenements, j);
            return (
              <div key={j} role="gridcell" className={`${s.case} ${j.startsWith(mois) ? "" : s.horsMois} ${j === aujourdhui ? s.aujourdhui : ""}`} aria-current={j === aujourdhui ? "date" : undefined}>
                <span className={s.numero}>{Number(j.slice(8, 10))}</span>
                <ul className={s.liste}>{evs.map((e) => <Evenement key={e.id + j} e={e} />)}</ul>
              </div>
            );
          })}
        </div>
      )}
      <Carte className={vue === "mois" ? s.listeMobile : undefined} aria-label="Événements par jour">
        {avecEvenements.length === 0 ? <EtatVide icone="info" titre="Rien de prévu sur cette période.">Change de période ou ajoute un module.</EtatVide> : avecEvenements.map((j) => (
          <section key={j} className={s.groupe} aria-label={jourLong(j)}>
            <h3>{jourLong(j)}{j === aujourdhui && <Badge statut="neutre">Aujourd&apos;hui</Badge>}</h3>
            <ul className={s.liste}>{evenementsDuJour(evenements, j).map((e) => <Evenement key={e.id + j} e={e} />)}</ul>
          </section>
        ))}
      </Carte>
    </div>
  );
}
