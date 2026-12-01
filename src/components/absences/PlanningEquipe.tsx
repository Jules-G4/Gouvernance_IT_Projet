/**
 * Planning de l'équipe (D-172, RG-GTA-170 à 173) : COMPOSANT SERVEUR, présentation seule. Une ligne par personne de l'équipe, une colonne par jour ;
 * la personne mise en avant (focus) est surlignée et ses jours d'absence portent la couleur d'action, les autres restent en gris. Navigation et choix
 * de vue par liens. Même direction artistique que le calendrier des entretiens (barre d'outils, vues, jour courant, légende).
 */
import Link from "next/link";
import { Icone } from "@/components/ui/Icone";
import { LienBouton } from "@/components/ui/base";
import { ajouterJours, DATE_MAX, DATE_MIN, estFerie, estWeekEnd } from "@/lib/absences/calendrier";
import { dateFr, nomDuJour } from "@/lib/recrutement/regles";
import { etatDuJour, joursDe } from "@/lib/tableau-de-bord/planning-vue";
import type { PlanningEquipe as Planning } from "@/lib/tableau-de-bord/services";
import cal from "@/components/recrutement/calendrier.module.css";
import p from "./planning.module.css";

const format = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));

export default function PlanningEquipe({ vue, reference, aujourdhui, planning }: { vue: "semaine" | "mois"; reference: string; aujourdhui: string; planning: Planning }) {
  const lien = (v: string, d: string, focus = planning.focus) => `/absences/planning?vue=${v}&date=${d}${focus ? `&focus=${focus}` : ""}`;
  const prec = vue === "semaine" ? ajouterJours(planning.du, -7) : ajouterJours(planning.du, -1);
  const suiv = ajouterJours(planning.au, 1);
  const titre = vue === "semaine"
    ? `${format(planning.du, { day: "numeric", month: "short" })} – ${format(planning.au, { day: "numeric", month: "short", year: "numeric" })}`
    : format(planning.du, { month: "long", year: "numeric" });
  const jours = joursDe(planning.du, planning.au);
  const focus = planning.membres.find((m) => m.id === planning.focus) ?? null;
  const absencesFocus = focus ? planning.absences.filter((a) => a.id === focus.id) : [];
  const nom = (m: { nom: string; prenom: string }) => `${m.prenom} ${m.nom}`;
  const colonnes = `minmax(150px, 220px) repeat(${jours.length}, minmax(${vue === "mois" ? 26 : 56}px, 1fr))`;
  return (
    <div className={p.page}>
      <p><Link href="/" className="lien-autonome"><Icone nom="flecheRetour" taille={16} /> Retour à l&apos;accueil</Link></p>
      <h1>Planning de l&apos;équipe</h1>

      {focus && (
        <section className={p.focus} aria-label={`Absences de ${nom(focus)}`}>
          <span className={p.focusRond} aria-hidden="true">{focus.prenom[0]}{focus.nom[0]}</span>
          <div className={p.focusTexte}>
            <strong>{nom(focus)}</strong>
            {absencesFocus.length > 0 ? (
              <ul className={p.focusDates}>
                {absencesFocus.map((a) => (
                  <li key={`${a.debut}-${a.fin}`}>
                    <Link href={lien(vue, a.debut)} className="lien-autonome">{a.debut === a.fin ? `le ${dateFr(a.debut)}` : `du ${dateFr(a.debut)} au ${dateFr(a.fin)}`}</Link>
                    {a.debutApresMidi && " (début l'après-midi)"}{a.finAMidi && " (jusqu'à midi)"}
                  </li>
                ))}
              </ul>
            ) : <span className={p.focusAucune}>Aucune absence validée sur {vue === "mois" ? "ce mois" : "cette semaine"}.</span>}
          </div>
        </section>
      )}

      <div className={cal.barre}>
        <nav className={cal.navigation} aria-label="Navigation du planning">
          <LienBouton href={lien(vue, aujourdhui)} variante="secondaire" compact>Aujourd&apos;hui</LienBouton>
          {prec >= DATE_MIN ? <LienBouton href={lien(vue, prec)} variante="secondaire" compact aria-label="Période précédente"><Icone nom="retour" /></LienBouton> : null}
          {suiv <= DATE_MAX ? <LienBouton href={lien(vue, suiv)} variante="secondaire" compact aria-label="Période suivante"><Icone nom="suivant" /></LienBouton> : null}
          <h2 className={cal.titrePeriode} aria-live="polite">{titre}</h2>
        </nav>
        <div className={cal.vues} role="group" aria-label="Choisir la vue">
          {(["semaine", "mois"] as const).map((v) => (
            <Link key={v} href={lien(v, reference)} className={cal.vue} aria-current={vue === v ? "page" : undefined}>{v === "semaine" ? "Semaine" : "Mois"}</Link>
          ))}
        </div>
      </div>

      <div className={cal.cadre}>
        <div className={p.grille} style={{ gridTemplateColumns: colonnes }} role="table" aria-label="Planning de l'équipe">
          <div className={p.coin} role="columnheader">Équipe</div>
          {jours.map((j) => (
            <div key={j} role="columnheader" className={`${p.enteteJour} ${j === aujourdhui ? p.aujourdhui : ""} ${estWeekEnd(j) || estFerie(j) ? p.nonOuvre : ""}`} aria-label={`${nomDuJour(j)} ${dateFr(j)}`}>
              <span className={p.nomJour}>{nomDuJour(j).slice(0, 1).toUpperCase()}</span>
              <span className={p.numJour}>{Number(j.slice(8))}</span>
            </div>
          ))}
          {planning.membres.map((m) => {
            const estFocus = m.id === planning.focus;
            const dimme = planning.focus !== null && !estFocus;
            return (
              <div key={m.id} role="row" className={`${p.ligne} ${estFocus ? p.ligneFocus : ""} ${dimme ? p.ligneDimmee : ""}`} style={{ gridColumn: "1 / -1", gridTemplateColumns: colonnes }}>
                <div role="rowheader" className={p.personne}>{nom(m)}</div>
                {jours.map((j) => {
                  const e = etatDuJour(planning.absences, m.id, j);
                  const descr = e ? `${nom(m)} : absent(e) le ${dateFr(j)}${e === "matin" ? " (matin)" : e === "apres_midi" ? " (après-midi)" : ""}` : undefined;
                  return (
                    <div key={j} role="cell" className={`${p.cellule} ${estWeekEnd(j) || estFerie(j) ? p.nonOuvre : ""} ${j === aujourdhui ? p.aujourdhui : ""}`} aria-label={descr} title={descr}>
                      {e && <span className={p.barre} data-etat={e} data-focus={estFocus ? "oui" : undefined} />}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p className={cal.legende} aria-label="Légende">
        <span data-statut="planifie">Absence validée{planning.focus ? " (personne mise en avant)" : ""}</span>
      </p>
    </div>
  );
}
