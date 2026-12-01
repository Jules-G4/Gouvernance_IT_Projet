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
import c from "./calendrier.module.css";

const HAUTEUR_HEURE = 56; // px
const format = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
const statutDe = (x: CreneauVue) => (x.statut === "realise" ? "realise" : x.aRenseigner ? "a_renseigner" : "planifie");
const libelleStatut = { planifie: "Planifié", realise: "Réalisé", a_renseigner: "À renseigner" } as const;
const lienOffre = (x: CreneauVue) => `/recrutement/offres/${x.offreId}`;
const description = (x: CreneauVue) => `${x.heure}, ${x.type} avec ${x.candidat}, ${x.poste}, ${x.dureeMinutes} minutes, ${libelleStatut[statutDe(x)]}`;

export default function CalendrierEntretiens({ vue, du, au, reference, aujourdhui, creneaux }: {
  vue: VueCalendrier; du: string; au: string; reference: string; aujourdhui: string; creneaux: CreneauVue[];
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
        <div className={c.vues} role="group" aria-label="Choisir la vue">
          {(["jour", "semaine", "mois"] as const).map((v) => (
            <Link key={v} href={lien(v, reference)} className={c.vue} aria-current={vue === v ? "page" : undefined}>{v === "jour" ? "Jour" : v === "semaine" ? "Semaine" : "Mois"}</Link>
          ))}
        </div>
      </div>

      {vue === "mois" ? <Mois jours={jours} du={du} creneaux={creneaux} aujourdhui={aujourdhui} lien={lien} /> : <Grille jours={jours} creneaux={creneaux} aujourdhui={aujourdhui} lien={lien} />}

      <p className={c.legende} aria-label="Légende">
        <span data-statut="planifie">Planifié</span><span data-statut="a_renseigner">À renseigner</span><span data-statut="realise">Réalisé</span>
      </p>
    </div>
  );
}

function Grille({ jours, creneaux, aujourdhui, lien }: { jours: string[]; creneaux: CreneauVue[]; aujourdhui: string; lien: (v: string, d: string) => string }) {
  const plage = plageHeures(creneaux);
  const heures = Array.from({ length: plage.fin - plage.debut + 1 }, (_, i) => plage.debut + i);
  const hauteur = (plage.fin - plage.debut) * HAUTEUR_HEURE;
  const colonnes = `56px repeat(${jours.length}, minmax(0, 1fr))`;
  return (
    <div className={c.cadre}>
      <div className={c.grille} data-jours={jours.length}>
        <div className={c.entetes} style={{ gridTemplateColumns: colonnes }}>
          <div />
          {jours.map((j) => (
            <Link key={j} href={lien("jour", j)} className={`${c.enteteJour} ${j === aujourdhui ? c.aujourdhui : ""}`} aria-label={`${nomDuJour(j)} ${dateFr(j)}`}>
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
            const ici = voies(creneaux.filter((x) => x.date === j));
            return (
              <section key={j} className={c.colonneJour} aria-label={`${nomDuJour(j)} ${dateFr(j)} : ${ici.length} entretien${ici.length > 1 ? "s" : ""}`}>
                {j === aujourdhui && <div className={c.maintenant} />}
                {heures.slice(0, -1).map((h) => <div key={h} className={c.ligneHeure} style={{ top: (h - plage.debut) * HAUTEUR_HEURE }} />)}
                {ici.map(({ creneau: x, voie, nbVoies }) => {
                  const p = positionVerticale(x, plage);
                  return (
                    <Link
                      key={x.id} href={lienOffre(x)} className={c.creneau} data-statut={statutDe(x)} aria-label={description(x)} title={description(x)}
                      style={{ top: `${p.haut}%`, height: `${p.hauteur}%`, left: `calc(${(voie / nbVoies) * 100}% + 2px)`, width: `calc(${100 / nbVoies}% - 4px)` }}
                    >
                      <span className={c.creneauNom}>{x.candidat}</span>
                      <span className={c.creneauMeta}><span className={c.creneauHeure}>{x.heure}</span> · {x.type}</span>
                      {p.hauteur * (hauteur / 100) >= 64 && <span className={c.creneauMeta}>{x.poste} · {x.dureeMinutes} min</span>}
                    </Link>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Mois({ jours, du, creneaux, aujourdhui, lien }: { jours: string[]; du: string; creneaux: CreneauVue[]; aujourdhui: string; lien: (v: string, d: string) => string }) {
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
              <Link href={lien("jour", j)} className={c.numMois} aria-label={`Ouvrir ${nomDuJour(j)} ${dateFr(j)}`}>{Number(j.slice(8))}</Link>
              {ici.slice(0, 3).map((x) => <Link key={x.id} href={lienOffre(x)} className={c.puce} data-statut={statutDe(x)} title={description(x)}>{x.heure} {x.candidat}</Link>)}
              {ici.length > 3 && <Link href={lien("jour", j)} className={c.plus}>+ {ici.length - 3} autre{ici.length - 3 > 1 ? "s" : ""}</Link>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
