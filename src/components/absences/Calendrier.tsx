"use client";
/**
 * Sélecteur de plage de dates (C-15) : toucher le premier jour, puis le dernier ; deux fois le même jour = un seul jour.
 * Week-ends « non compté », fériés barrés ET nommés (jamais la couleur seule), jours passés non sélectionnables
 * (sauf pour un arrêt maladie). Navigation au clavier : flèches, Début, Fin, Page précédente et suivante.
 * Le calcul de la durée n'est PAS fait ici : l'écran affiche l'aperçu du même calcul que le serveur.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Icone } from "@/components/ui/Icone";
import { ajouterJours, DATE_MAX, DATE_MIN, estFerie, estWeekEnd, jourSemaineIso, JOURS_FERIES, type DateIso } from "@/lib/absences/calendrier";
import { ECRAN, ENTETES_JOURS, jourEnToutesLettres, nomMois } from "@/lib/absences/ecrans";
import { teletravailLeJour } from "@/lib/absences/vues";
import s from "./absences.module.css";
import ui from "@/components/ui/ui.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const moisDe = (d: DateIso) => ({ a: Number(d.slice(0, 4)), m: Number(d.slice(5, 7)) });
const decaler = (a: number, m: number, n: number) => {
  const t = a * 12 + (m - 1) + n;
  return { a: Math.floor(t / 12), m: (t % 12) + 1 };
};

interface Props {
  debut: DateIso | "";
  fin: DateIso | "";
  /** Premier jour sélectionnable (aujourd'hui, sauf Maladie). */
  premierJour: DateIso;
  /** « statuts » : seules les marques des absences posées (D-439) ; « complete » : légende complète (formulaires). */
  legende?: "complete" | "statuts";
  aujourdhui: DateIso;
  onChange: (debut: DateIso | "", fin: DateIso | "") => void;
  /** « Mes absences » : mes propres absences à afficher (jamais celles d'une autre personne). Ces jours ne sont pas sélectionnables. */
  marques?: { debut: DateIso; fin: DateIso; statut: "validee" | "en_attente" | "brouillon"; teletravail?: boolean }[];
  /** Jour qui fixe le mois affiché au départ (vue Année → Mois) ; par défaut la sélection ou aujourd'hui. */
  moisDepart?: DateIso;
}

function libelleAccessible(jour: DateIso, o: { passe: boolean; borne: "debut" | "fin" | null; inclus: boolean; hors: boolean }): string {
  const parts = [jourEnToutesLettres(jour)];
  if (estFerie(jour)) parts.push(`férié, ${JOURS_FERIES[jour]}`);
  else if (estWeekEnd(jour)) parts.push("week-end, non compté");
  if (o.hors) parts.push("hors des dates possibles, non sélectionnable");
  else if (o.passe) parts.push("passé, non sélectionnable");
  if (o.borne === "debut") parts.push("premier jour");
  if (o.borne === "fin") parts.push("dernier jour");
  else if (o.inclus) parts.push("inclus");
  return parts.join(", ");
}

const MARQUE = { validee: ["marqueValidee", "legendeValidee", "jourValidee"], en_attente: ["marqueAttente", "legendeAttente", "jourAttente"], brouillon: ["marqueBrouillon", "legendeBrouillon", "jourBrouillon"] } as const;

export default function Calendrier({ debut, fin, premierJour, aujourdhui, onChange, marques, moisDepart, legende = "complete" }: Props) {
  const marqueDe = (j: DateIso) => (estWeekEnd(j) || estFerie(j) ? undefined : marques?.find((m) => j >= m.debut && j <= m.fin)?.statut);
  const depart = moisDepart || debut || (premierJour > aujourdhui ? premierJour : aujourdhui);
  const [mois, setMois] = useState(() => moisDe(depart < DATE_MIN ? DATE_MIN : depart > DATE_MAX ? DATE_MAX : depart));
  const refs = useRef(new Map<DateIso, HTMLButtonElement>());
  const aFocaliser = useRef<DateIso | null>(null);
  const [actif, setActif] = useState<DateIso>(debut || aujourdhui);

  useEffect(() => {
    if (aFocaliser.current) {
      refs.current.get(aFocaliser.current)?.focus();
      aFocaliser.current = null;
    }
  });

  const choisir = (j: DateIso) => {
    if (!debut || (debut && fin) || j < debut) onChange(j, ""); // nouveau premier jour
    else onChange(debut, j); // dernier jour (le même jour deux fois = un seul jour)
  };

  const deplacer = (e: React.KeyboardEvent, j: DateIso) => {
    const pas: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, PageUp: -28, PageDown: 28 };
    let cible: DateIso | null = null;
    if (e.key in pas) cible = ajouterJours(j, pas[e.key]);
    else if (e.key === "Home") cible = ajouterJours(j, -(jourSemaineIso(j) - 1));
    else if (e.key === "End") cible = ajouterJours(j, 7 - jourSemaineIso(j));
    if (!cible) return;
    e.preventDefault();
    if (cible < DATE_MIN || cible > DATE_MAX) return;
    const m = moisDe(cible);
    const visibles = [mois, decaler(mois.a, mois.m, 1)];
    if (!visibles.some((v) => v.a === m.a && v.m === m.m)) setMois(m);
    aFocaliser.current = cible;
    setActif(cible);
  };

  const dessiner = (a: number, m: number, second: boolean) => {
    const premier: DateIso = `${a}-${pad(m)}-01`;
    const nb = new Date(Date.UTC(a, m, 0)).getUTCDate();
    const cellules: (DateIso | null)[] = [...Array(jourSemaineIso(premier) - 1).fill(null)];
    for (let i = 1; i <= nb; i++) cellules.push(`${a}-${pad(m)}-${pad(i)}`);
    return (
      <div className={second ? s.secondMois : undefined} key={`${a}-${m}`}>
        <div className={s.entreteMois}>
          {!second ? (
            <button type="button" className={ui.boutonIcone} onClick={() => setMois(decaler(mois.a, mois.m, -1))} aria-label={ECRAN.moisPrecedent}><Icone nom="retour" /></button>
          ) : <span />}
          <h3 id={`mois-${a}-${m}`}>{nomMois(a, m)}</h3>
          <button
            type="button"
            className={`${ui.boutonIcone} ${second ? "" : s.masqueDesktop}`}
            onClick={() => setMois(decaler(mois.a, mois.m, 1))}
            aria-label={ECRAN.moisSuivant}
          >
            <span className={s.flecheSuivante}><Icone nom="retour" /></span>
          </button>
        </div>
        <div className={s.grilleMois} role="group" aria-labelledby={`mois-${a}-${m}`}>
          {ENTETES_JOURS.map((l, i) => <span key={i} className={s.enteteJour} aria-hidden="true">{l}</span>)}
          {cellules.map((j, i) => {
            if (!j) return <span key={`v${i}`} className={s.vide} />;
            const passe = j < premierJour;
            const hors = j < DATE_MIN || j > DATE_MAX;
            const borne = j === debut ? "debut" : j === fin ? "fin" : null;
            const inclus = Boolean(debut && fin && j > debut && j < fin);
            const ferie = estFerie(j);
            const we = estWeekEnd(j);
            const marque = marqueDe(j);
            const tt = Boolean(marque) && teletravailLeJour(j, marques);
            const classes = [s.jour, marque && s[MARQUE[marque][2]], tt && s.jourTeletravail, tt && marque === "en_attente" && s.jourTeletravailAttente, we && s.jourWeekEnd, ferie && s.jourFerie, inclus && s.jourInclus, (borne || (debut && !fin && j === debut)) && s.jourBorne, j === aujourdhui && s.jourAujourdhui].filter(Boolean).join(" ");
            return (
              <button
                key={j}
                type="button"
                ref={(el) => { if (el) refs.current.set(j, el); else refs.current.delete(j); }}
                className={classes}
                disabled={passe || hors || marque !== undefined}
                tabIndex={j === actif ? 0 : -1}
                aria-pressed={borne !== null || inclus}
                aria-label={libelleAccessible(j, { passe, borne, inclus, hors }) + (marque ? `, ${tt ? ECRAN.marqueTeletravail + ", " : ""}${ECRAN[MARQUE[marque][1]].toLowerCase()}` : "")}
                onClick={() => { setActif(j); choisir(j); }}
                onFocus={() => setActif(j)}
                onKeyDown={(e) => deplacer(e, j)}
              >
                <span className={s.numero}>{Number(j.slice(8, 10))}</span>
                {ferie ? <span className={s.petit}>{ECRAN.jourFerie}</span> : marque ? <span className={s.petit}>{tt ? ECRAN.marqueTeletravail : ECRAN[MARQUE[marque][0]]}</span> : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const suivant = useMemo(() => decaler(mois.a, mois.m, 1), [mois]);
  return (
    <div className={s.calendrier}>
      <div className={s.moisConteneur}>
        {dessiner(mois.a, mois.m, false)}
        {dessiner(suivant.a, suivant.m, true)}
      </div>
      {legende === "complete" ? (
        <>
          <ul className={s.legendeListe} aria-label={ECRAN.legende}>
            <li><span className={`${s.echantillon} ${s.echAujourdhui}`} aria-hidden="true">12</span>{ECRAN.legendeAujourdhui}</li>
            <li><span className={`${s.echantillon} ${s.echPeriode}`} aria-hidden="true">12</span>{ECRAN.legendePeriode}</li>
            <li><span className={`${s.echantillon} ${s.echFerie}`} aria-hidden="true">12</span>{ECRAN.legendeFerie}</li>
            <li><span className={`${s.echantillon} ${s.echIndisponible}`} aria-hidden="true">12</span>{ECRAN.legendeIndisponible}</li>
            {marques?.some((m) => m.teletravail) && <li><span className={`${s.echantillon} ${s.echTeletravail}`} aria-hidden="true">12</span>{ECRAN.legendeTeletravail}</li>}
            {marques && (["validee", "en_attente", "brouillon"] as const).map((k) => (
              <li key={k}><span className={`${s.echantillon} ${s[MARQUE[k][2]]}`} aria-hidden="true">12</span>{ECRAN[MARQUE[k][1]]}</li>
            ))}
          </ul>
          <p className={s.legende}>{ECRAN.legende}</p>
        </>
      ) : marques && marques.length > 0 ? (
        <ul className={s.legendeListe} aria-label="Absences posées">
          {marques.some((m) => m.teletravail) && <li><span className={`${s.echantillon} ${s.echTeletravail}`} aria-hidden="true">12</span>{ECRAN.legendeTeletravail}</li>}
          {(["validee", "en_attente", "brouillon"] as const).filter((k) => marques.some((m) => m.statut === k)).map((k) => (
            <li key={k}><span className={`${s.echantillon} ${s[MARQUE[k][2]]}`} aria-hidden="true">12</span>{ECRAN[MARQUE[k][1]]}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
