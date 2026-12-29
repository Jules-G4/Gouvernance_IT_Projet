/**
 * Agenda commun (lot 1, D-492 ; D-693, D-708) : rendu serveur. ≥ 48 em : mois en grille, jour et semaine en grille horaire avec la ligne « Toute la journée » (présentation du
 * calendrier recrutement, D-159, dont les classes et les calculs sont réutilisés sans modification). Sur téléphone : liste par jour. Pointillés = réponse attendue (RG-CAL-19).
 * Une réunion ouvre son panneau (paramètre `reunion` de l'adresse) ; les autres événements ouvrent leur module.
 * Un événement porte toujours un mot (module) : jamais la couleur seule. Les événements arrivent déjà filtrés par les droits de chaque module.
 */
import Link from "next/link";
import { Badge, Banniere, Carte, EtatVide, LienBouton } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { Icone } from "@/components/ui/Icone";
import { evenementsDuJour, jourLong, LIBELLE_MODULE, libellePeriode, lienAgenda, MODULES, navigation, periode, type EvenementAgenda, type ModuleAgenda, type VueAgenda } from "@/lib/agenda/regles";
import { plageHeures, positionVerticale, voies } from "@/lib/recrutement/calendrier-vue";
import c from "@/components/recrutement/calendrier.module.css";
import ColonneJour from "./ColonneJour";
import s from "./agenda.module.css";

const HAUTEUR_HEURE = 64;
const lienDe = (e: EvenementAgenda, base: string) => (e.invitation ? `${base}&invitation=${e.invitation}` : e.reunion ? `${base}&reunion=${e.reunion}` : e.lien?.href);
const minutesDe = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

const ENTETES = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const ICONE_MODULE = { absences: "personne", entretiens: "historique", recrutement: "personneAjout", reunions: "mallette", arrivees: "maison", feries: "calendrier" } as const;
const MOIS_COURT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const jourCourt = (d: string) => `${Number(d.slice(8, 10))} ${MOIS_COURT[Number(d.slice(5, 7)) - 1]}`;

/** Une ligne par événement : icône + texte explicite (« Moi : Congés payés »), période si plusieurs jours ; tout est cliquable quand l'événement a un lien (pas de lien répété dans chaque case). */
function Evenement({ e, avecModule, base }: { e: EvenementAgenda; avecModule?: boolean; base: string }) {
  const contenu = (
    <>
      <span className={s.icone} aria-hidden="true"><Icone nom={e.attention ? "attention" : ICONE_MODULE[e.module]} taille={14} /></span>
      <span className={s.texte}>
        <span className="sr-only">{LIBELLE_MODULE[e.module]} : </span>
        {avecModule && <span className={s.module}>{LIBELLE_MODULE[e.module]}</span>}
        <span className={e.annule ? `${s.titre} ${s.annule}` : s.titre}>{e.heure && <strong>{e.heure} </strong>}{e.titre}</span>
        {e.etat && <span className={s.etat}>{e.etat}</span>}
        {e.debut !== e.fin && <span className={s.periodeEvt}>du {jourCourt(e.debut)} au {jourCourt(e.fin)}</span>}
      </span>
    </>
  );
  const href = lienDe(e, base);
  return (
    <li className={s.evenement} data-module={e.module} data-attention={e.attention ? "1" : undefined} data-attente={e.attente ? "1" : undefined}>
      {href ? <Link href={href} prefetch={false} scroll={false} className={s.evenementLien} title={e.lien?.libelle}>{contenu}</Link> : <div className={s.evenementLien}>{contenu}</div>}
    </li>
  );
}

/** D-710 (ANO-CAL-08) : une absence « Nom : statut » passe sur deux lignes dans les cases étroites, pour que le statut reste lisible. */
function Libelle({ module, texte }: { module: ModuleAgenda; texte: string }) {
  const i = module === "absences" ? texte.indexOf(" : ") : -1;
  if (i < 0) return <>{texte}</>;
  return <span className={s.deuxLignes}><span>{texte.slice(0, i)}</span><span className="sr-only"> : </span><span>{texte.slice(i + 3)}</span></span>;
}

/** Case du mois : une puce d'une ligne avec l'icône du module (jamais la couleur seule), le détail en infobulle. */
function Puce({ e, base }: { e: EvenementAgenda; base: string }) {
  const texte = `${e.heure ? `${e.heure} ` : ""}${e.titre}`;
  const titre = `${LIBELLE_MODULE[e.module]} : ${e.titre}${e.etat ? ` (${e.etat})` : ""}${e.debut !== e.fin ? ` (du ${jourCourt(e.debut)} au ${jourCourt(e.fin)})` : ""}`;
  const href = lienDe(e, base);
  const contenu = <><Icone nom={ICONE_MODULE[e.module]} taille={12} /> <span className="sr-only">{LIBELLE_MODULE[e.module]} : </span><span className={e.annule ? s.annule : undefined}><Libelle module={e.module} texte={texte} /></span></>;
  return (
    <li className={s.puce} data-module={e.module} data-attention={e.attention ? "1" : undefined} data-attente={e.attente ? "1" : undefined}>
      {href ? <Link href={href} title={titre} prefetch={false} scroll={false} className={s.puceLien}>{contenu}</Link> : <span title={titre} className={s.puceLien}>{contenu}</span>}
    </li>
  );
}

/** Jour et semaine (≥ 48 em) : ligne « Toute la journée » puis grille horaire. Un événement sans durée connue occupe une heure. */
function Grille({ jours, evenements, aujourdhui, base, lienJour }: { jours: readonly string[]; evenements: readonly EvenementAgenda[]; aujourdhui: string; base: string; lienJour: (j: string) => string }) {
  const horaires = evenements.filter((e) => e.heure && jours.includes(e.debut)).map((e) => ({ id: e.id, heure: e.heure as string, dureeMinutes: Math.max(15, e.heureFin ? minutesDe(e.heureFin) - minutesDe(e.heure as string) : 60), e }));
  const plage = plageHeures(horaires);
  const heures = Array.from({ length: plage.fin - plage.debut }, (_, i) => plage.debut + i);
  const hauteur = (plage.fin - plage.debut) * HAUTEUR_HEURE;
  const colonnes = `56px repeat(${jours.length}, minmax(0, 1fr))`;
  return (
    <div className={`${c.cadre} ${s.grilleHoraire}`}>
      <div className={c.grille} data-jours={jours.length}>
        <div className={c.entetes} style={{ gridTemplateColumns: colonnes }}>
          <div />
          {jours.map((j) => (
            <Link key={j} href={lienJour(j)} prefetch={false} className={`${c.enteteJour} ${j === aujourdhui ? c.aujourdhui : ""}`} aria-label={jourLong(j)}>
              <span className={c.nomJour}>{jourLong(j).slice(0, 3)}.</span>
              <span className={c.numJour}>{Number(j.slice(8, 10))}</span>
            </Link>
          ))}
        </div>
        <div className={s.journee} style={{ gridTemplateColumns: colonnes }}>
          <div className={s.etiquetteJournee}>Toute la journée</div>
          {jours.map((j) => (
            <ul key={j} aria-label={`${jourLong(j)} : toute la journée`}>
              <li className={s.videJour}><Link href={`${base}&reunion=nouvelle&jour=${j}`} prefetch={false} scroll={false} className={s.creerJour} aria-label={`Planifier une réunion le ${jourLong(j)}`} /></li>
              {evenementsDuJour(evenements, j).filter((e) => !e.heure).map((e) => {
                const href = lienDe(e, base);
                const contenu = <><span className="sr-only">{LIBELLE_MODULE[e.module]} : </span>{jours.length > 1 ? <Libelle module={e.module} texte={e.titre} /> : e.titre}</>;
                return <li key={e.id} data-module={e.module}>{href ? <Link href={href} prefetch={false} scroll={false} title={e.titre}>{contenu}</Link> : <span title={e.titre}>{contenu}</span>}</li>;
              })}
            </ul>
          ))}
        </div>
        <div className={c.corps} style={{ gridTemplateColumns: colonnes, height: hauteur }}>
          <div className={c.axe} aria-hidden="true">
            {heures.map((h) => <span key={h} className={c.heureAxe} style={{ top: (h - plage.debut) * HAUTEUR_HEURE + (h === plage.debut ? 8 : 0) }}>{String(h).padStart(2, "0")}:00</span>)}
          </div>
          {jours.map((j) => (
            <ColonneJour key={j} jour={j} debutHeure={plage.debut} finHeure={plage.fin} base={base} actif className={c.colonneJour} libelle={`${jourLong(j)} (glisser pour créer une réunion)`}>
              {heures.map((h) => <div key={h} className={c.ligneHeure} style={{ top: (h - plage.debut) * HAUTEUR_HEURE }} />)}
              {voies(horaires.filter((x) => x.e.debut === j)).map(({ creneau: x, voie, nbVoies }) => {
                const p = positionVerticale(x, plage);
                const href = lienDe(x.e, base);
                const style = { top: `${p.haut}%`, height: `${p.hauteur}%`, left: `calc(${(voie / nbVoies) * 100}% + 2px)`, width: `calc(${100 / nbVoies}% - 4px)` };
                const titre = `${LIBELLE_MODULE[x.e.module]} : ${x.heure} ${x.e.titre}${x.e.etat ? ` (${x.e.etat})` : ""}`;
                const contenu = (
                  <>
                    <span className="sr-only">{LIBELLE_MODULE[x.e.module]}{x.e.etat ? `, ${x.e.etat}` : ""} : </span>
                    {x.dureeMinutes >= 45 && <span className={`${s.module} ${s.moduleBloc}`} aria-hidden="true"><Icone nom={ICONE_MODULE[x.e.module]} taille={12} /> {LIBELLE_MODULE[x.e.module]}{x.e.etat ? ` · ${x.e.etat}` : ""}</span>}
                    <span className={x.e.annule ? `${s.texteBloc} ${s.annule}` : s.texteBloc}><span className={s.iconeBloc} aria-hidden="true"><Icone nom={ICONE_MODULE[x.e.module]} taille={12} /> </span><strong>{x.heure}</strong> {x.e.titre}</span>
                  </>
                );
                const props = { className: s.bloc, style, title: titre, "data-module": x.e.module, "data-attente": x.e.attente ? "1" : undefined };
                return href ? <Link key={x.id} href={href} prefetch={false} scroll={false} {...props}>{contenu}</Link> : <div key={x.id} {...props}>{contenu}</div>;
              })}
            </ColonneJour>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CalendrierCommun({ vue, date, modules, equipe, peutVoirEquipe, evenements, indisponibles, aujourdhui }: {
  vue: VueAgenda; date: string; modules: readonly ModuleAgenda[]; equipe: boolean; peutVoirEquipe: boolean; evenements: readonly EvenementAgenda[]; indisponibles: readonly ModuleAgenda[]; aujourdhui: string;
}) {
  const { jours } = periode(vue, date);
  const nav = navigation(vue, date);
    const mois = date.slice(0, 7);
  const base = lienAgenda(vue, date, modules, equipe);
  const masques = MODULES.length - modules.length;
  const avecEvenements = jours.filter((j) => evenementsDuJour(evenements, j).length > 0 && (vue !== "mois" || j.startsWith(mois)));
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
        <div className={s.outils}>
          <details className={s.planifier}>
            <summary className={classeBouton({ variante: "secondaire", compact: true })}>Filtres{masques > 0 ? ` · ${masques} masqué${masques > 1 ? "s" : ""}` : ""}</summary>
      <ul className={`${s.menu} ${s.filtres}`} aria-label="Modules affichés">
                {MODULES.map((m) => {
          const actif = modules.includes(m);
          const suite = actif ? modules.filter((x) => x !== m) : [...modules, m];
          return (
            <li key={m}>
              <Link href={lienAgenda(vue, date, suite.length ? suite : [m], equipe)} aria-pressed={actif} className={actif ? s.filtreActif : s.filtre}><span className={s.caseFiltre} aria-hidden="true">{actif ? "✓" : ""}</span><span className={s.pastille} data-module={m} aria-hidden="true"><Icone nom={ICONE_MODULE[m]} taille={14} /></span>{LIBELLE_MODULE[m]}</Link>
            </li>
          );
        })}
        {peutVoirEquipe && (
          <li>
            <Link href={lienAgenda(vue, date, modules, !equipe)} aria-pressed={equipe} className={equipe ? s.filtreActif : s.filtre}><span className={s.caseFiltre} aria-hidden="true">{equipe ? "✓" : ""}</span>Mon équipe</Link>
          </li>
        )}
      </ul>
          </details>
        <div className={s.vues} role="group" aria-label="Choisir la vue">
          {(["jour", "semaine", "mois"] as const).map((v) => (
            <Link key={v} href={lienAgenda(v, date, modules, equipe)} prefetch={false} className={s.vue} aria-current={vue === v ? "page" : undefined}>{v === "jour" ? "Jour" : v === "semaine" ? "Semaine" : "Mois"}</Link>
          ))}
        </div>
        </div>
      </div>
      {indisponibles.length > 0 && <Banniere statut="attention">{`${indisponibles.map((m) => LIBELLE_MODULE[m]).join(", ")} : indisponible pour le moment. Les autres modules restent affichés ; recharge la page dans un instant.`}</Banniere>}
      {vue === "mois" && (
        <div className={s.grille} role="grid" aria-label={libellePeriode(vue, date)}>
          {ENTETES.map((n) => <div key={n} className={s.entete} role="columnheader">{n}</div>)}
          {jours.map((j) => {
            const evs = evenementsDuJour(evenements, j);
            return (
              <div key={j} role="gridcell" className={`${s.case} ${j.startsWith(mois) ? "" : s.horsMois} ${j === aujourdhui ? s.aujourdhui : ""}`} aria-current={j === aujourdhui ? "date" : undefined}>
                <Link href={`${base}&reunion=nouvelle&jour=${j}`} prefetch={false} scroll={false} className={s.creerJour} aria-label={`Planifier une réunion le ${jourLong(j)}`} />
                <span className={s.numero}>{Number(j.slice(8, 10))}</span>
                <ul className={s.liste}>{evs.slice(0, 3).map((e) => <Puce key={e.id + j} e={e} base={base} />)}</ul>
                {evs.length > 3 && <Link href={lienAgenda("semaine", j, modules, equipe)} prefetch={false} className={s.plus}>+ {evs.length - 3} autre{evs.length - 3 > 1 ? "s" : ""}</Link>}
              </div>
            );
          })}
        </div>
      )}
      {vue !== "mois" && avecEvenements.length === 0 && <p className={s.videGrille} role="status">Rien de prévu sur cette période.</p>}
      {vue !== "mois" && <Grille jours={jours} evenements={evenements} aujourdhui={aujourdhui} base={base} lienJour={(j) => lienAgenda("jour", j, modules, equipe)} />}
      <Carte className={s.listeMobile} aria-label="Événements par jour">
        {avecEvenements.length === 0 ? <EtatVide icone="info" titre="Rien de prévu sur cette période.">Change de période ou ajoute un module.</EtatVide> : avecEvenements.map((j) => (
          <section key={j} className={s.groupe} aria-label={jourLong(j)}>
            <h3>{jourLong(j)}{j === aujourdhui && <Badge statut="neutre">Aujourd&apos;hui</Badge>}</h3>
            <ul className={s.liste}>{evenementsDuJour(evenements, j).map((e) => <Evenement key={e.id + j} e={e} avecModule base={base} />)}</ul>
          </section>
        ))}
      </Carte>
    </div>
  );
}
