/**
 * Agenda commun (lot 1, D-492) : rendu LECTURE SEULE, sans état client. Mois (grille ≥ 48 em, liste par jour sur téléphone) ou semaine (liste par jour).
 * Un événement porte toujours un mot (module) : jamais la couleur seule. Les événements arrivent déjà filtrés par les droits de chaque module.
 */
import Link from "next/link";
import { Badge, Banniere, Carte, EtatVide, LienBouton } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { Icone } from "@/components/ui/Icone";
import { evenementsDuJour, jourLong, LIBELLE_MODULE, libellePeriode, lienAgenda, MODULES, navigation, periode, type EvenementAgenda, type ModuleAgenda, type VueAgenda } from "@/lib/agenda/regles";
import s from "./agenda.module.css";

const ENTETES = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const ICONE_MODULE = { absences: "personne", entretiens: "historique", recrutement: "personneAjout", feries: "calendrier" } as const;
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const jourCourt = (d: string) => `${Number(d.slice(8, 10))} ${MOIS_COURT[Number(d.slice(5, 7)) - 1]}`;

/** Une ligne par événement : icône + texte explicite (« Moi : Congés payés »), période si plusieurs jours ; tout est cliquable quand l'événement a un lien (pas de lien répété dans chaque case). */
function Evenement({ e, avecModule }: { e: EvenementAgenda; avecModule?: boolean }) {
  const contenu = (
    <>
      <span className={s.icone} aria-hidden="true"><Icone nom={e.attention ? "attention" : ICONE_MODULE[e.module]} taille={14} /></span>
      <span className={s.texte}>
        <span className="sr-only">{LIBELLE_MODULE[e.module]} : </span>
        {avecModule && <span className={s.module}>{LIBELLE_MODULE[e.module]}</span>}
        <span className={s.titre}>{e.heure && <strong>{e.heure} </strong>}{e.titre}</span>
        {e.debut !== e.fin && <span className={s.periodeEvt}>du {jourCourt(e.debut)} au {jourCourt(e.fin)}</span>}
      </span>
    </>
  );
  return (
    <li className={s.evenement} data-module={e.module} data-attention={e.attention ? "1" : undefined}>
      {e.lien ? <Link href={e.lien.href} className={s.evenementLien} title={e.lien.libelle}>{contenu}</Link> : <div className={s.evenementLien}>{contenu}</div>}
    </li>
  );
}

/** Case du mois : une puce colorée sur une ligne (comme le calendrier du recrutement), le détail en infobulle. */
function Puce({ e }: { e: EvenementAgenda }) {
  const texte = `${e.heure ? `${e.heure} ` : ""}${e.titre}`;
  const titre = `${LIBELLE_MODULE[e.module]} : ${e.titre}${e.debut !== e.fin ? ` (du ${jourCourt(e.debut)} au ${jourCourt(e.fin)})` : ""}`;
  return (
    <li className={s.puce} data-module={e.module} data-attention={e.attention ? "1" : undefined}>
      {e.lien ? <Link href={e.lien.href} title={titre} className={s.puceLien}><span className="sr-only">{LIBELLE_MODULE[e.module]} : </span>{texte}</Link> : <span title={titre} className={s.puceLien}><span className="sr-only">{LIBELLE_MODULE[e.module]} : </span>{texte}</span>}
    </li>
  );
}

export default function CalendrierCommun({ vue, date, modules, equipe, peutVoirEquipe, evenements, indisponibles, aujourdhui }: {
  vue: VueAgenda; date: string; modules: readonly ModuleAgenda[]; equipe: boolean; peutVoirEquipe: boolean; evenements: readonly EvenementAgenda[]; indisponibles: readonly ModuleAgenda[]; aujourdhui: string;
}) {
  const { jours } = periode(vue, date);
  const nav = navigation(vue, date);
    const mois = date.slice(0, 7);
  const avecEvenements = jours.filter((j) => evenementsDuJour(evenements, j).length > 0 && (vue === "semaine" || j.startsWith(mois)));
  return (
    <div className={s.page}>
      <div className={s.barreCal}>
        <nav className={s.navCal} aria-label="Période affichée">
          <LienBouton href={lienAgenda(vue, aujourdhui, modules, equipe)} variante="secondaire" compact>Aujourd&apos;hui</LienBouton>
          {nav.precedent
            ? <LienBouton href={lienAgenda(vue, nav.precedent, modules, equipe)} variante="secondaire" compact rel="prev" aria-label="Période précédente"><Icone nom="retour" /></LienBouton>
            : <span className={`${classeBouton({ variante: "secondaire", compact: true })} ${s.inactif}`} aria-disabled="true" aria-label="Période précédente"><Icone nom="retour" /></span>}
          {nav.suivant
            ? <LienBouton href={lienAgenda(vue, nav.suivant, modules, equipe)} variante="secondaire" compact rel="next" aria-label="Période suivante"><Icone nom="suivant" /></LienBouton>
            : <span className={`${classeBouton({ variante: "secondaire", compact: true })} ${s.inactif}`} aria-disabled="true" aria-label="Période suivante"><Icone nom="suivant" /></span>}
          <h2 className={s.periode} aria-live="polite">{libellePeriode(vue, date)}</h2>
        </nav>
        <div className={s.vues} role="group" aria-label="Choisir la vue">
          {(["semaine", "mois"] as const).map((v) => (
            <Link key={v} href={lienAgenda(v, date, modules, equipe)} prefetch={false} className={s.vue} aria-current={vue === v ? "page" : undefined}>{v === "semaine" ? "Semaine" : "Mois"}</Link>
          ))}
        </div>
      </div>
      <ul className={s.filtres} aria-label="Modules affichés">
        <li className={s.etiquetteFiltres}>Afficher :</li>
        {MODULES.map((m) => {
          const actif = modules.includes(m);
          const suite = actif ? modules.filter((x) => x !== m) : [...modules, m];
          return (
            <li key={m}>
              <Link href={lienAgenda(vue, date, suite.length ? suite : [m], equipe)} aria-pressed={actif} className={actif ? s.filtreActif : s.filtre}><span className={s.caseFiltre} aria-hidden="true">{actif ? "✓" : ""}</span>{LIBELLE_MODULE[m]}</Link>
            </li>
          );
        })}
        {peutVoirEquipe && (
          <li>
            <Link href={lienAgenda(vue, date, modules, !equipe)} aria-pressed={equipe} className={equipe ? s.filtreActif : s.filtre}><span className={s.caseFiltre} aria-hidden="true">{equipe ? "✓" : ""}</span>Mon équipe</Link>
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
                <ul className={s.liste}>{evs.slice(0, 3).map((e) => <Puce key={e.id + j} e={e} />)}</ul>
                {evs.length > 3 && <Link href={lienAgenda("semaine", j, modules, equipe)} prefetch={false} className={s.plus}>+ {evs.length - 3} autre{evs.length - 3 > 1 ? "s" : ""}</Link>}
              </div>
            );
          })}
        </div>
      )}
      <Carte className={vue === "mois" ? s.listeMobile : undefined} aria-label="Événements par jour">
        {avecEvenements.length === 0 ? <EtatVide icone="info" titre="Rien de prévu sur cette période.">Change de période ou ajoute un module.</EtatVide> : avecEvenements.map((j) => (
          <section key={j} className={s.groupe} aria-label={jourLong(j)}>
            <h3>{jourLong(j)}{j === aujourdhui && <Badge statut="neutre">Aujourd&apos;hui</Badge>}</h3>
            <ul className={s.liste}>{evenementsDuJour(evenements, j).map((e) => <Evenement key={e.id + j} e={e} avecModule />)}</ul>
          </section>
        ))}
      </Carte>
    </div>
  );
}
