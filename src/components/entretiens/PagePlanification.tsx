"use client";
/**
 * Page « Programmer l'entretien » (E-05, RG-ENT-62, 71, 72 ; maquette validée le 28/12/2026, D-672). Couche plein écran ouverte par le bouton « Programmer » (liste ou entretien).
 * Évaluateur : choisit 1 à 5 créneaux dans une grille d'une semaine (ou saisit une date à la main), puis voit l'état (en attente de validation, planifié).
 * Affichage seulement : occupations, droits, limites et conflits sont recalculés et contrôlés côté serveur (creneaux-service.ts) ; un créneau occupé est simplement absent de la grille.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { actionEntretien, actionOccupationsAgenda, actionProposerCreneaux } from "@/app/(app)/entretiens/actions";
import { Bouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { conflitsDe, DEMI_HEURES, DUREES_CRENEAU, decalerJours, joursOuvresDeLaSemaine, lundiDe, MAX_CRENEAUX, statutPlanification, type CreneauSaisie, type CreneauVue, type Occupation, type Planification } from "@/lib/entretiens/creneaux";
import { dateFr } from "@/lib/entretiens/regles";
import c from "./entretiens.module.css";

const NOMS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi"];
const JOURS_COURTS = ["Lun", "Mar", "Mer", "Jeu", "Ven"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const h = (t: string) => t.replace(":", " h ").replace(" h 00", " h").trim();
const jourLong = (j: string) => { const d = new Date(`${j}T12:00:00Z`); const i = (d.getUTCDay() + 6) % 7; return `${NOMS[i] ?? "jour"} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; };
const abrev = (j: string) => { const d = new Date(`${j}T12:00:00Z`); return { mois: MOIS[d.getUTCMonth()].slice(0, 3).toUpperCase(), jour: String(d.getUTCDate()).padStart(2, "0") }; };
const fin = (heure: string, duree: number) => { const [a, b] = heure.split(":").map(Number); const t = a * 60 + b + duree; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
const initiales = (nom: string) => nom.split(/\s+/).filter(Boolean).slice(0, 2).map((m) => m[0]).join("").toUpperCase();
const ERR = "Oups, ça n'a pas marché. Réessaie dans un instant.";
const LIB: Record<Planification, string> = { a_proposer: "À planifier", propose: "En attente de validation", reprogramme: "En attente de validation", planifie: "Planifié", refuse: "À replanifier" };

function Tuile({ jour, petit }: { jour: string; petit?: boolean }) {
  const a = abrev(jour);
  return <span className={`${c.tuileDate} ${petit ? c.tuilePetite : ""}`} aria-hidden="true"><i>{a.mois}</i><b>{a.jour}</b></span>;
}

export default function PagePlanification({ entretienId, evalueNom, onFermer, apres }: { entretienId: string; evalueNom: string; onFermer: () => void; apres: () => Promise<void> | void }) {
  const aujourdhui = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [lundi, setLundi] = useState(() => lundiDe(new Date().toISOString().slice(0, 10)));
  const [creneaux, setCreneaux] = useState<CreneauVue[] | null>(null);
  const [campagne, setCampagne] = useState("");
  const [motifRefus, setMotifRefus] = useState<string | undefined>();
  const [occupations, setOccupations] = useState<Occupation[] | null>(null);
  const [mode, setMode] = useState<"voir" | "saisir" | null>(null);
  const [duree, setDuree] = useState<number>(60);
  const [choix, setChoix] = useState<CreneauSaisie[]>([]);
  const [manuel, setManuel] = useState(false);
  const [dm, setDm] = useState<CreneauSaisie>({ jour: "", heure: "09:00", duree: 60 });
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);

  const charger = useCallback(async (initial: boolean) => {
    try {
      const r = await actionEntretien(entretienId);
      if (r.statut !== "ok") { setMessage("message" in r && r.message ? r.message : ERR); return; }
      const cr = r.entretien.creneaux ?? [];
      setCreneaux(cr); setCampagne(r.entretien.campagne.nom); setMotifRefus(r.entretien.motifRefus);
      if (initial) setMode(statutPlanification(cr) === "a_proposer" || statutPlanification(cr) === "refuse" ? "saisir" : "voir");
    } catch { setMessage(ERR); }
  }, [entretienId]);
  useEffect(() => { void charger(true); }, [charger]);
  useEffect(() => {
    let actif = true;
    actionOccupationsAgenda(entretienId).then((r) => { if (actif && r.statut === "ok" && "occupations" in r) setOccupations(r.occupations); else if (actif) setOccupations([]); }).catch(() => { if (actif) setOccupations([]); });
    return () => { actif = false; };
  }, [entretienId]);
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    document.addEventListener("keydown", t); titre.current?.focus();
    return () => document.removeEventListener("keydown", t);
  }, [onFermer]);

  const planif: Planification = creneaux ? statutPlanification(creneaux) : "a_proposer";
  const choisi = creneaux?.find((x) => x.statut === "choisi");
  const proposes = (creneaux ?? []).filter((x) => x.statut === "propose");
  const jours = joursOuvresDeLaSemaine(lundi);
  const occ = occupations ?? [];
  const libre = (jour: string, heure: string) => jour >= aujourdhui && conflitsDe({ jour, heure, duree: 30 }, occ).length === 0;
  const estChoisi = (jour: string, heure: string) => choix.some((x) => x.jour === jour && x.heure === heure);
  function basculer(jour: string, heure: string) {
    setMessage("");
    if (estChoisi(jour, heure)) { setChoix((l) => l.filter((x) => !(x.jour === jour && x.heure === heure))); return; }
    if (choix.length >= MAX_CRENEAUX) { setMessage(`Tu peux proposer ${MAX_CRENEAUX} créneaux au plus. Retire-en un pour en ajouter un autre.`); return; }
    setChoix((l) => [...l, { jour, heure, duree }].sort((a, b) => `${a.jour}${a.heure}`.localeCompare(`${b.jour}${b.heure}`)));
  }
  function ajouterManuel() {
    setMessage("");
    if (!dm.jour || dm.jour < aujourdhui) { setMessage("Choisis une date à venir pour ce créneau."); return; }
    if (estChoisi(dm.jour, dm.heure)) return;
    if (choix.length >= MAX_CRENEAUX) { setMessage(`Tu peux proposer ${MAX_CRENEAUX} créneaux au plus. Retire-en un pour en ajouter un autre.`); return; }
    setChoix((l) => [...l, { ...dm }].sort((a, b) => `${a.jour}${a.heure}`.localeCompare(`${b.jour}${b.heure}`)));
    setDm({ jour: "", heure: "09:00", duree: dm.duree });
  }
  const problemes = choix.map((x) => ({ x, cf: conflitsDe(x, occ) })).filter((y) => y.cf.length > 0);
  async function envoyer() {
    setEnvoi(true); setMessage("");
    try {
      const r = await actionProposerCreneaux(entretienId, choix);
      if (r.statut === "ok") { setChoix([]); await apres(); await charger(false); setMode("voir"); }
      else setMessage("message" in r && r.message ? r.message : ERR);
    } catch { setMessage(ERR); }
    setEnvoi(false);
  }

  const entete = (
    <div className={c.tetePage}>
      <span className={c.avatarPage} aria-hidden="true">{initiales(evalueNom)}</span>
      <div><h2 ref={titre} tabIndex={-1} id="titre-planification" className={c.titrePage}>Programmer l&apos;entretien de {evalueNom}</h2><p className="legende">{campagne ? `${campagne} · ` : ""}Évaluateur : toi</p></div>
      <span className={`${c.etatPage} ${planif === "planifie" ? c.etatOk : planif === "a_proposer" || planif === "refuse" ? c.etatNeutre : c.etatAtt}`} data-testid="etat-planification"><Icone nom={planif === "planifie" ? "coche" : planif === "a_proposer" || planif === "refuse" ? "calendrier" : "historique"} taille={18} />{LIB[planif]}</span>
    </div>
  );

  let corps;
  if (!creneaux || mode === null) corps = <p className="legende" role="status">Chargement…</p>;
  else if (mode === "voir" && planif === "planifie" && choisi) {
    const a = abrev(choisi.jour);
    corps = (
      <div className={`${c.carteCentre}`} data-testid="planification-planifie">
        <span className={`${c.rondEtat} ${c.rondOk}`}><Icone nom="coche" taille={40} /></span>
        <div className={c.grandeDate}><span className={`${c.tuileDate} ${c.tuileGrande}`} aria-hidden="true"><i>{a.mois}</i><b>{a.jour}</b></span><div><strong>{h(choisi.heure)}</strong><span className="legende">{jourLong(choisi.jour)} · {choisi.dureeMin} min</span></div></div>
        <div className={c.actionsCentre}><a className={`${c.boutonLien}`} href={`/entretiens/${entretienId}/ics`} download><Icone nom="calendrier" taille={18} />Ajouter à mon agenda</a><button type="button" className={c.lienDiscret} onClick={() => { setMode("saisir"); setMessage(""); }}>Changer la date</button></div>
      </div>
    );
  } else if (mode === "voir") {
    corps = (
      <div className={c.carteCentre} data-testid="planification-attente">
        <span className={`${c.rondEtat} ${c.rondAtt}`}><Icone nom="historique" taille={40} /></span>
        <h3 className={c.titreCentre}>En attente de validation de {evalueNom}</h3>
        <p className="legende">Il ou elle a reçu {proposes.length > 1 ? `tes ${proposes.length} propositions` : "ta proposition"}.</p>
        <ul className={c.puceListe}>{proposes.map((x) => <li key={`${x.jour}${x.heure}`} className={c.puceCreneau}><Tuile jour={x.jour} petit /><span>{h(x.heure)} – {h(fin(x.heure, x.dureeMin))}</span></li>)}</ul>
        <div className={c.actionsCentre}><Bouton variante="secondaire" onClick={() => { setMode("saisir"); setMessage(""); }}>Modifier mes créneaux</Bouton></div>
      </div>
    );
  } else {
    corps = (
      <>
        {planif === "refuse" && <div className={c.bandeauRefus} role="status"><Icone nom="attention" taille={20} /><span><strong>Aucun créneau ne convenait à {evalueNom}.</strong>{motifRefus ? <> Motif : « {motifRefus} ».</> : " Pas de motif donné."} Propose d&apos;autres dates.</span></div>}
        <div className={c.planCols}>
          <section className={c.carteBlanche} aria-labelledby="t-grille">
            <h3 id="t-grille" className={c.consigne}>Choisis jusqu&apos;à {MAX_CRENEAUX} créneaux possibles.</h3>
            <div className={c.dureesPilules} role="group" aria-label="Durée du créneau">{DUREES_CRENEAU.map((d) => <button key={d} type="button" className={c.pilule} aria-pressed={duree === d} onClick={() => setDuree(d)}>{d} min</button>)}</div>
            <div className={c.barreSemaine}>
              <button type="button" className={c.flecheSemaine} aria-label="Semaine précédente" onClick={() => setLundi((l) => decalerJours(l, -7))}><Icone nom="flecheRetour" taille={18} /></button>
              <strong>Semaine du {dateFr(jours[0])}</strong>
              <button type="button" className={c.flecheSemaine} aria-label="Semaine suivante" onClick={() => setLundi((l) => decalerJours(l, 7))}><Icone nom="suivant" taille={18} /></button>
            </div>
            {occupations === null ? <p className="legende" role="status">Chargement de l&apos;agenda…</p> : (
              <div className={c.grilleSemaine} role="group" aria-label="Créneaux de la semaine">
                {jours.map((j, i) => (
                  <div key={j} className={c.colJour}>
                    <b>{JOURS_COURTS[i]} {dateFr(j).slice(0, 2)}</b>
                    {DEMI_HEURES.map((hh) => {
                      const nom = `${NOMS[i]} ${dateFr(j)} à ${h(hh)}`;
                      if (estChoisi(j, hh)) return <button key={hh} type="button" className={`${c.cr} ${c.crOn}`} aria-pressed="true" aria-label={`Retirer le créneau du ${nom}`} onClick={() => basculer(j, hh)}>{h(hh)}</button>;
                      if (libre(j, hh)) return <button key={hh} type="button" className={c.cr} aria-pressed="false" aria-label={`Proposer le ${nom}`} onClick={() => basculer(j, hh)}>{h(hh)}</button>;
                      return <span key={hh} className={`${c.cr} ${c.crVide}`} aria-label={`${nom} : indisponible`}>—</span>;
                    })}
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className={c.carteBlanche} aria-labelledby="t-props" data-testid="propositions">
            <h3 id="t-props" className={c.titrePropositions}>Tes propositions <span className={c.compteurProp}>{choix.length} sur {MAX_CRENEAUX}</span></h3>
            {choix.length === 0 && <p className={c.creneauLibre}>Clique sur un horaire de la grille.</p>}
            <ul className={c.listePropositions}>{choix.map((x) => (
              <li key={`${x.jour}${x.heure}`} className={c.lignePropo}>
                <Tuile jour={x.jour} /><div className={c.txtPropo}><strong>{jourLong(x.jour)}</strong><span className="legende">{h(x.heure)} – {h(fin(x.heure, x.duree))}</span></div>
                <button type="button" className={c.retirerRond} aria-label={`Retirer le créneau du ${dateFr(x.jour)} à ${h(x.heure)}`} onClick={() => basculer(x.jour, x.heure)}><Icone nom="croix" taille={16} /></button>
              </li>))}</ul>
            {problemes.map(({ x, cf }) => <p key={`${x.jour}${x.heure}`} role="alert" className="erreur">Le créneau du {dateFr(x.jour)} à {h(x.heure)} déborde sur {cf.some((o) => o.de === "autre") ? `une plage où ${evalueNom} est indisponible` : "un de tes événements"}. Retire-le ou choisis une durée plus courte.</p>)}
            {message && <p role="alert" className="erreur">{message}</p>}
            <div className={c.actionsPropo}>
              <Bouton enCours={envoi} disabled={choix.length === 0 || problemes.length > 0} onClick={envoyer}><Icone nom="avion" taille={18} />Envoyer à {evalueNom}</Bouton>
              {!manuel ? <button type="button" className={c.lienDiscret} onClick={() => setManuel(true)}>Saisir une date à la main</button> : (
                <div className={c.saisieManuelle}>
                  <label>Date<input type="date" min={aujourdhui} value={dm.jour} onChange={(e) => setDm({ ...dm, jour: e.target.value })} /></label>
                  <label>Heure<input type="time" value={dm.heure} onChange={(e) => setDm({ ...dm, heure: e.target.value })} /></label>
                  <label>Durée<select value={dm.duree} onChange={(e) => setDm({ ...dm, duree: Number(e.target.value) })}>{DUREES_CRENEAU.map((d) => <option key={d} value={d}>{d} min</option>)}</select></label>
                  <Bouton variante="secondaire" compact onClick={ajouterManuel}>Ajouter ce créneau</Bouton>
                </div>
              )}
            </div>
          </section>
        </div>
      </>
    );
  }
  return (
    <div className={c.pagePlanification} role="dialog" aria-modal="true" aria-labelledby="titre-planification" data-testid="page-planification">
      <div className={c.pageInterne}>
        <button type="button" className={c.retourPage} onClick={onFermer}><Icone nom="flecheRetour" taille={18} />Retour à l&apos;entretien</button>
        {entete}
        {corps}
      </div>
    </div>
  );
}
