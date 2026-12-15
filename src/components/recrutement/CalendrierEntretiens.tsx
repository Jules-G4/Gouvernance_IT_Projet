/**
 * Calendrier des entretiens de recrutement façon agenda (D-159, RG-REC-26) : COMPOSANT SERVEUR, présentation seule.
 * Vues Jour, Semaine (grille horaire) et Mois ; la navigation et le choix de vue sont des liens (adresse : vue + date).
 * Il reçoit les créneaux déjà filtrés par les droits (RH : tous ; manager : ses offres) : aucune règle ici.
 */
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { LienBouton } from "@/components/ui/base";
import { ajouterJours, DATE_MAX, DATE_MIN, jourSemaineIso } from "@/lib/absences/calendrier";
import { plageHeures, positionVerticale, voies } from "@/lib/recrutement/calendrier-vue";
import type { CreneauVue, VueCalendrier } from "@/lib/recrutement/entretiens";
import { dateFr, nomDuJour } from "@/lib/recrutement/regles";
import type { EvenementVue } from "@/lib/recrutement/evenements-calendrier-regles";
import CreneauCalendrier from "./CreneauCalendrier";
import DefilerVersMaintenant from "./DefilerVersMaintenant";
import { BoutonNouvelEvenement, EvenementBloc, ZoneJour } from "./EvenementCalendrier";
import c from "./calendrier.module.css";

const HAUTEUR_HEURE = 64; // px
const format = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
const statutDe = (x: CreneauVue) => (x.statut === "realise" ? "realise" : x.aRenseigner ? "a_renseigner" : "planifie");

export default function CalendrierEntretiens({ vue, du, au, reference, aujourdhui, creneaux, evenements = [] }: {
  vue: VueCalendrier; du: string; au: string; reference: string; aujourdhui: string; creneaux: CreneauVue[]; /** D-203 : événements personnels de la personne. */ evenements?: EvenementVue[];
}) {
  const lien = (v: string, d: string) => `/recrutement/calendrier?vue=${v}&date=${d}`;
  const prec = vue === "semaine" ? ajouterJours(du, -7) : ajouterJours(du, -1);
  const suiv = ajouterJours(au, 1);
  const titre = vue === "jour"
    ? format(du, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : vue === "semaine"
      ? `${format(du, { day: "numeric", month: "short" })} – ${format(au, { day: "numeric", month: "short", year: "numeric" })}`
      : format(du, { month: "long", year: "numeric" });
  const jours: string[] = [];
  for (let d = du; d <= au; d = ajouterJours(d, 1)) jours.push(d);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)" }}>
      <div className={c.barre}>
        <nav className={c.navigation} aria-label="Navigation du calendrier">
          <LienBouton href={lien(vue, aujourdhui)} variante="secondaire" compact>Aujourd&apos;hui</LienBouton>
          {prec >= DATE_MIN ? <LienBouton href={lien(vue, prec)} variante="secondaire" compact aria-label="Période précédente"><Icone nom="retour" /></LienBouton> : null}
          {suiv <= DATE_MAX ? <LienBouton href={lien(vue, suiv)} variante="secondaire" compact aria-label="Période suivante"><Icone nom="suivant" /></LienBouton> : null}
          <h2 className={c.titrePeriode} aria-live="polite">{titre}</h2>
        </nav>
        <form action="/recrutement/calendrier" method="get" aria-label="Aller à une date" style={{ display: "flex", flexWrap: "wrap", gap: "var(--jules-esp-2)", alignItems: "center" }}>
          <input type="hidden" name="vue" value={vue} />
          <label htmlFor="date-calendrier">Aller au</label>
          <input key={reference} id="date-calendrier" type="date" name="date" defaultValue={reference} min={DATE_MIN} max={DATE_MAX} required style={{ minHeight: 44, maxWidth: "100%", font: "inherit", color: "inherit", background: "var(--jules-blanc)", border: "1px solid var(--jules-texte-2)", borderRadius: "var(--jules-radius-champ)", paddingInline: "var(--jules-esp-2)" }} />
          <button type="submit" className={c.vue}>Afficher</button>
        </form>
        <LienBouton href={`/recrutement/calendrier/ics?vue=${vue}&date=${reference}`} variante="secondaire" compact download>Exporter vers mon agenda (.ics)</LienBouton>
        <BoutonNouvelEvenement dateDefaut={reference} />
        <div className={c.vues} role="group" aria-label="Choisir la vue">
          {(["jour", "semaine", "mois"] as const).map((v) => (
            <Link key={v} href={lien(v, reference)} prefetch={false} className={c.vue} aria-current={vue === v ? "page" : undefined}>{v === "jour" ? "Jour" : v === "semaine" ? "Semaine" : "Mois"}</Link>
          ))}
        </div>
      </div>

      {vue === "mois" ? <Mois jours={jours} du={du} creneaux={creneaux} evenements={evenements} aujourdhui={aujourdhui} lien={lien} /> : <Grille jours={jours} creneaux={creneaux} evenements={evenements} aujourdhui={aujourdhui} lien={lien} />}

      <p className={c.legende} aria-label="Légende">
        <span data-statut="planifie">Planifié</span><span data-statut="a_renseigner">À renseigner</span><span data-statut="realise">Réalisé</span><span data-statut="evenement">Événement</span>
      </p>
    </div>
  );
}

function Grille({ jours, creneaux, evenements, aujourdhui, lien }: { jours: string[]; creneaux: CreneauVue[]; evenements: EvenementVue[]; aujourdhui: string; lien: (v: string, d: string) => string }) {
  const plage = plageHeures([...creneaux, ...evenements]);
  const heures = Array.from({ length: plage.fin - plage.debut + 1 }, (_, i) => plage.debut + i);
  const hauteur = (plage.fin - plage.debut) * HAUTEUR_HEURE;
  const colonnes = `56px repeat(${jours.length}, minmax(0, 1fr))`;
  return (
    <div className={c.cadre}>
      <DefilerVersMaintenant />
      <div className={c.grille} data-jours={jours.length}>
        <div className={c.entetes} style={{ gridTemplateColumns: colonnes }}>
          <div />
          {jours.map((j) => (
            <Link key={j} href={lien("jour", j)} prefetch={false} className={`${c.enteteJour} ${j === aujourdhui ? c.aujourdhui : ""}`} aria-label={`${nomDuJour(j)} ${dateFr(j)}`}>
              <span className={c.nomJour}>{nomDuJour(j).slice(0, 3)}.</span>
              <span className={c.numJour}>{Number(j.slice(8))}</span>
            </Link>
          ))}
        </div>
        <div className={c.corps} style={{ gridTemplateColumns: colonnes, height: hauteur }}>
          <div className={c.axe} aria-hidden="true">
            {heures.slice(0, -1).map((h) => <span key={h} className={c.heureAxe} style={{ top: (h - plage.debut) * HAUTEUR_HEURE + (h === plage.debut ? 8 : 0) }}>{String(h).padStart(2, "0")}:00</span>)}
          </div>
          {jours.map((j) => {
            type Element = { id: string; heure: string; dureeMinutes: number; entretien?: CreneauVue; evenement?: EvenementVue };
            const elements: Element[] = [
              ...creneaux.filter((x) => x.date === j).map((x): Element => ({ id: x.id, heure: x.heure, dureeMinutes: x.dureeMinutes, entretien: x })),
              ...evenements.filter((x) => x.date === j).map((x): Element => ({ id: x.id, heure: x.heure, dureeMinutes: x.dureeMinutes, evenement: x })),
            ];
            const ici = voies(elements);
            return (
              <ZoneJour key={j} date={j} debutHeure={plage.debut} finHeure={plage.fin} className={c.colonneJour} libelle={`${nomDuJour(j)} ${dateFr(j)} : ${ici.length} rendez-vous (glisser pour créer un événement)`}>
                {j === aujourdhui && <div className={c.maintenant} data-maintenant="" />}
                {heures.slice(0, -1).map((h) => <div key={h} className={c.ligneHeure} style={{ top: (h - plage.debut) * HAUTEUR_HEURE }} />)}
                {ici.map(({ creneau: el, voie, nbVoies }) => {
                  const p = positionVerticale(el, plage);
                  if (el.evenement) {
                    const e = el.evenement;
                    return (
                      <EvenementBloc key={e.id} e={e} forme="bloc" style={{ top: `${p.haut}%`, height: `${p.hauteur}%`, left: `calc(${(voie / nbVoies) * 100}% + 2px)`, width: `calc(${100 / nbVoies}% - 4px)` }}>
                        <span className={c.creneauNom}>{e.titre}</span>
                        <span className={c.creneauMeta}><span className={c.creneauHeure}>{e.heure}</span> · {e.dureeMinutes} min</span>
                      </EvenementBloc>
                    );
                  }
                  const x = el.entretien!;
                  return (
                    <CreneauCalendrier
                      key={x.id} x={x} statut={statutDe(x)} forme="bloc" cote={jours.indexOf(j) >= jours.length - 3 && jours.length > 3 ? "gauche" : "droite"}
                      style={{ top: `${p.haut}%`, height: `${p.hauteur}%`, left: `calc(${(voie / nbVoies) * 100}% + 2px)`, width: `calc(${100 / nbVoies}% - 4px)` }}
                    >
                      <span className={c.creneauNom}>{x.candidat}</span>
                      <span className={c.creneauMeta}><span className={c.creneauHeure}>{x.heure}</span> · {x.type}</span>
                      {p.hauteur * (hauteur / 100) >= 64 && <span className={c.creneauMeta}>{x.poste} · {x.dureeMinutes} min</span>}
                    </CreneauCalendrier>
                  );
                })}
              </ZoneJour>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Mois({ jours, du, creneaux, evenements, aujourdhui, lien }: { jours: string[]; du: string; creneaux: CreneauVue[]; evenements: EvenementVue[]; aujourdhui: string; lien: (v: string, d: string) => string }) {
  const vides = jourSemaineIso(du) - 1;
  return (
    <div className={c.cadre}>
      <div className={c.mois}>
        {["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."].map((n) => <div key={n} className={c.moisEntete}>{n}</div>)}
        {Array.from({ length: vides }, (_, i) => <div key={`v${i}`} className={c.celluleMois} data-hors="oui" aria-hidden="true" />)}
        {jours.map((j) => {
          const ici = creneaux.filter((x) => x.date === j).sort((a, b) => a.heure.localeCompare(b.heure));
          return (
            <section key={j} className={`${c.celluleMois} ${j === aujourdhui ? c.aujourdhui : ""}`} aria-label={`${nomDuJour(j)} ${dateFr(j)} : ${ici.length} entretien${ici.length > 1 ? "s" : ""}`}>
              <Link href={lien("jour", j)} prefetch={false} className={c.numMois} aria-label={`Ouvrir ${nomDuJour(j)} ${dateFr(j)}`}>{Number(j.slice(8))}</Link>
              {evenements.filter((e) => e.date === j).slice(0, 2).map((e) => <EvenementBloc key={e.id} e={e} forme="puce">{e.heure} {e.titre}</EvenementBloc>)}
              {ici.slice(0, 3).map((x) => <CreneauCalendrier key={x.id} x={x} statut={statutDe(x)} forme="puce" cote={jours.indexOf(j) % 7 >= 4 ? "gauche" : "droite"}>{x.heure} {x.candidat}</CreneauCalendrier>)}
              {ici.length > 3 && <Link href={lien("jour", j)} prefetch={false} className={c.plus}>+ {ici.length - 3} autre{ici.length - 3 > 1 ? "s" : ""}</Link>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
