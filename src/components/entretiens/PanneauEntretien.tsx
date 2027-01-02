"use client";
/**
 * Entretien en panneau latéral (RG-ENT-05 à 10) : formulaire à 5 sections, rempli par l'évaluateur (sections 1, 2, 3, 5) et complété par la
 * personne évaluée (sections 1 et 4, commentaires). Les droits affichés viennent du SERVEUR (droits) ; masquer un bouton ne protège rien :
 * chaque action est recontrôlée côté serveur. Textes affichés comme du texte (aucun HTML interprété).
 */
import ReprendreLaMain from "./ReprendreLaMain";
import AvisInterne from "./AvisInterne";
import { Icone } from "@/components/ui/Icone";
import { AVIS_INFO_EVALUE } from "@/lib/entretiens/avis-libelles";
import PlateauEntretien from "./PlateauEntretien";
import { plateauEntretien } from "@/lib/entretiens/plateau";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import PistesSouhaits from "./PistesSouhaits";
import KitPreparation from "./KitPreparation";
import CreneauxEntretien from "./CreneauxEntretien";
import { actionAjouterCompetence, actionEnregistrer, actionEnregistrerAuto, actionEntretien, actionFinaliser, actionSoumettre, actionVu } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Champ, Choix, GroupeChoix, Selecteur, Tableau, ZoneTexte } from "@/components/ui/base";
import { PanneauLateral } from "@/components/ui/interactifs";
import ui from "@/components/ui/ui.module.css";
import type { EntretienVue } from "@/lib/entretiens/entretien";
import { elementsManquants, type SaisieEvaluateur } from "@/lib/entretiens/completude";
import { champsSouhaitVisibles, dateFr, leviersPourSouhait, FICTIF_BANDEAU, HORIZONS_SOUHAIT, LIBELLE_MODE, LIBELLE_SENS, MODES_MESURE, NIVEAUX, SENS_MESURE, TYPES_SOUHAIT, UNITES_MESURE, type ModeMesure, type SensMesure, type SouhaitsStructures } from "@/lib/entretiens/regles";
import { dateHeure } from "@/lib/format";
import PastilleStatut from "./PastilleStatut";
import s from "./entretiens.module.css";

interface Ligne { intitule: string; indicateur: string; echeance: string; poids: string; mode: ModeMesure; cible: string; unite: string; etapes: string[]; sens: SensMesure; depart: string }
const LIGNE_VIDE: Ligne = { intitule: "", indicateur: "", echeance: "", poids: "", mode: "qualitatif", cible: "", unite: "€", etapes: [], sens: "augmenter", depart: "" };
/** Texte en lecture seule : même libellé que le champ qu'il remplace, valeur dans un cadre. */
function Lecture({ libelle, children }: { libelle: string; children: ReactNode }) {
  return <div className={s.champLecture}><span className={s.libelleLecture}>{libelle}</span><p className={s.note}>{children}</p></div>;
}

/** Souhaits structurés en lecture (évaluateur, RH, ou personne évaluée sans droit d'écriture). */
function SouhaitsLecture({ s: x }: { s: SouhaitsStructures | null }) {
  if (!x || (!x.type && !x.horizon && !x.poste && !x.competences && !x.commentaire)) return <Lecture libelle="Souhaits d'évolution">—</Lecture>;
  return (
    <>
      <Lecture libelle="Ce que je souhaite">{x.type ? TYPES_SOUHAIT[x.type] : "—"}</Lecture>
      <Lecture libelle="Horizon">{x.horizon ? HORIZONS_SOUHAIT[x.horizon] : "—"}</Lecture>
      <Lecture libelle="Poste visé">{x.poste || "—"}</Lecture>
      <Lecture libelle="Compétences à développer">{x.competences || "—"}</Lecture>
      <Lecture libelle="Commentaire libre">{x.commentaire || "—"}</Lecture>
    </>
  );
}

export const MENTION_SOUHAITS = "Ce souhait n'est pas une promesse : il sert à préparer la discussion. N'écris rien sur ta santé, ta famille ou tes opinions.";

const libelleMesure = (m: { mode: ModeMesure; cible: number | null; unite: string | null; etapes: string[]; sens: SensMesure; depart: number | null }) =>
  m.mode === "chiffre" ? (m.sens === "reduire" ? `Réduire de ${m.depart ?? "—"} à ${m.cible ?? "—"} ${m.unite ?? ""}` : `Chiffré : ${m.cible ?? "—"} ${m.unite ?? ""}`).trim() : m.mode === "etapes" ? `${m.etapes.length} étapes` : LIBELLE_MODE[m.mode];

const MSG_ERREUR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function PanneauEntretien({ id, onFermer, nomPrevu }: { id: string; onFermer: () => void; nomPrevu?: string }) {
  const routeur = useRouter();
  const [e, setE] = useState<EntretienVue | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [vuFait, setVuFait] = useState(false); // 8e passe : le bouton « Vu » disparaît dès l'action réussie, sans attendre le rechargement du panneau
  // 7e passe : un message de confirmation (« Enregistré. ») ne reste pas affiché après l'action suivante
  useEffect(() => { if (!info) return; const t = setTimeout(() => setInfo(null), 6000); return () => clearTimeout(t); }, [info]);
  const [occupe, setOccupe] = useState(false);
  const [bilanEvaluateur, setBilanEvaluateur] = useState("");
  const [bilanEvalue, setBilanEvalue] = useState("");
  const [souhaits, setSouhaits] = useState({ mobilite: "", formation: "", evolution: "" });
  const [actions, setActions] = useState("");
  const [globale, setGlobale] = useState("");
  const [notes, setNotes] = useState<Record<number, { note: string; commentaire: string }>>({});
  const [objectifs, setObjectifs] = useState<Ligne[]>([]);
  const [choixTypes, setChoixTypes] = useState(false);
  const [choixReprise, setChoixReprise] = useState(false);
  const [grand, setGrand] = useState(false);
  const [sh, setSh] = useState({ type: "", horizon: "", poste: "", competences: "", commentaire: "" });
  const [commentaire, setCommentaire] = useState("");
  const [accord, setAccord] = useState("");
  const [nouvelleCompetence, setNouvelleCompetence] = useState("");
  const [prepa, setPrepa] = useState<Record<number, { ressenti: string; commentaire: string }>>({});     // E-07 (RG-ENT-67)

  const charger = useCallback(async () => {
    try {
      const r = await actionEntretien(id);
      if (r.statut !== "ok") { setErreur(("message" in r && r.message) || (r.statut === "refuse" ? "Oups, cette page n'est pas pour toi." : MSG_ERREUR)); return; }
      const x = r.entretien;
      setE(x); setErreur(null);
      setBilanEvaluateur(x.bilanEvaluateur ?? ""); setBilanEvalue(x.bilanEvalue ?? "");
      setSouhaits({ mobilite: x.souhaitMobilite ?? "", formation: x.souhaitFormation ?? "", evolution: x.souhaitEvolution ?? "" });
      setActions(x.actionsFormation ?? ""); setGlobale(x.evaluationGlobale ? String(x.evaluationGlobale) : "");
      setNotes(Object.fromEntries(x.competences.map((k) => [k.rang, { note: k.note ? String(k.note) : "", commentaire: k.commentaire ?? "" }])));
      setObjectifs(x.objectifs.map((o) => ({ intitule: o.intitule, indicateur: o.indicateur ?? "", echeance: o.echeance ?? "", poids: String(o.poids), mode: o.mesure.mode, cible: o.mesure.cible === null ? "" : String(o.mesure.cible), unite: o.mesure.unite ?? "€", etapes: o.mesure.etapes, sens: o.mesure.sens, depart: o.mesure.depart === null ? "" : String(o.mesure.depart) })));
      setSh({ type: x.souhaits?.type ?? "", horizon: x.souhaits?.horizon ?? "", poste: x.souhaits?.poste ?? "", competences: x.souhaits?.competences ?? "", commentaire: x.souhaits?.commentaire ?? "" });
      setPrepa(Object.fromEntries((x.autoEval ?? []).map((k) => [k.rang, { ressenti: k.ressenti ?? "", commentaire: k.commentaire }])));
      setCommentaire(x.commentaireEvalue ?? ""); setAccord(x.accordEvalue ?? "");
    } catch { setErreur(MSG_ERREUR); }
  }, [id]);
  useEffect(() => { charger(); }, [charger]);

  const complet = e && e.campagne.type === "annuel";          // formulaire complet (5 sections du CDC §8.2)
  const pointEtape = e?.campagne.type === "mi_annee";         // E-01c (RG-ENT-58) : bilan, avancement des objectifs, souhaits
  const parcoursType = e?.campagne.type === "parcours";
  const total = objectifs.reduce((n, o) => n + (Number(o.poids) || 0), 0);

  function saisie(): Record<string, unknown> {
    if (!e) return {};
    if (e.role === "evaluateur") {
      return {
        bilan_evaluateur: bilanEvaluateur,
        ...(complet
          ? {
              evaluation_globale: globale === "" ? null : Number(globale),
              competences: e.competences.map((k) => ({ rang: k.rang, note: notes[k.rang]?.note === "" ? null : Number(notes[k.rang]?.note), commentaire: notes[k.rang]?.commentaire ?? "" })),
              objectifs: objectifs.filter((o) => o.intitule.trim() !== "").map((o) => ({ intitule: o.intitule, indicateur: o.indicateur, echeance: o.echeance, poids: o.poids === "" ? 0 : Number(o.poids), mode: o.mode, cible: o.mode === "chiffre" ? o.cible : null, unite: o.mode === "chiffre" ? o.unite : null, sens: o.mode === "chiffre" ? o.sens : "augmenter", depart: o.mode === "chiffre" && o.sens === "reduire" ? o.depart : null, etapes: o.mode === "etapes" ? o.etapes : [] })),
            }
          : parcoursType ? { actions_formation: actions } : {}),
      };
    }
    return {
      ...(e.droits.editerEvalue && e.autoEval ? { autoEval: e.autoEval.map((k) => ({ rang: k.rang, ressenti: prepa[k.rang]?.ressenti ?? "", commentaire: prepa[k.rang]?.commentaire ?? "" })) } : {}),
      ...(e.droits.editerEvalue ? (e.postesProposes ? { bilan_evalue: bilanEvalue, souhaits: { ...sh, horizon: champsSouhaitVisibles(sh.type).horizon ? sh.horizon : "", poste: champsSouhaitVisibles(sh.type).poste ? sh.poste : "", competences: champsSouhaitVisibles(sh.type).competences ? sh.competences : "" } } : { bilan_evalue: bilanEvalue, souhait_mobilite: souhaits.mobilite, souhait_formation: souhaits.formation, souhait_evolution: souhaits.evolution }) : {}),
      ...(e.droits.commenter ? { commentaire_evalue: commentaire, accord_evalue: accord === "" ? null : accord } : {}),
    };
  }

  async function agir(f: () => Promise<{ statut: string; message?: string } | { statut: string }>, ok: string, avecEnregistrement = false) {
    setOccupe(true); setErreur(null); setInfo(null);
    try {
      if (avecEnregistrement) {
        const r0 = await actionEnregistrer(id, saisie());
        if (r0.statut !== "ok") { setErreur(("message" in r0 && r0.message) || MSG_ERREUR); return; }
      }
      const r = await f();
      if (r.statut === "ok") { setInfo(ok); await charger(); routeur.refresh(); }
      else setErreur(("message" in r && r.message) || (r.statut === "refuse" ? "Oups, cette page n'est pas pour toi." : MSG_ERREUR));
    } catch { setErreur(MSG_ERREUR); } finally { setOccupe(false); }
  }
  // RG-ENT-93 : enregistrement automatique toutes les 2 minutes, seulement pendant la saisie (En cours) et si quelque chose a changé ; le serveur refuse si l'entretien a été modifié ailleurs
  const [auto, setAuto] = useState<{ etat: "" | "ok" | "hors" | "ailleurs"; heure: string }>({ etat: "", heure: "" });
  const saisieRef = useRef(saisie);
  saisieRef.current = saisie;
  const modifieRef = useRef<string | null>(null);
  const dernierRef = useRef("");
  const autoEnCours = useRef(false);
  useEffect(() => { if (e) { modifieRef.current = e.modifieLe ?? null; dernierRef.current = JSON.stringify(saisieRef.current()); setAuto({ etat: "", heure: "" }); } }, [e]);
  const peutAuto = !!e && e.statut === "en_cours" && (e.droits.editerEvaluateur || e.droits.editerEvalue);
  // 7e passe (anomalie 6) : recharger ou fermer la page avec une saisie pas encore enregistrée (l'enregistrement automatique passe toutes les 2 minutes) demande confirmation
  useEffect(() => {
    if (!peutAuto) return;
    const avant = (ev: BeforeUnloadEvent) => { if (JSON.stringify(saisieRef.current()) !== dernierRef.current) { ev.preventDefault(); ev.returnValue = ""; } };
    window.addEventListener("beforeunload", avant);
    return () => window.removeEventListener("beforeunload", avant);
  }, [peutAuto]);
  useEffect(() => {
    if (!peutAuto) return;
    const t = setInterval(async () => {
      if (autoEnCours.current) return;
      const brut = saisieRef.current(); const cle = JSON.stringify(brut);
      if (cle === dernierRef.current) return;
      autoEnCours.current = true;
      try {
        const r = await actionEnregistrerAuto(id, brut, modifieRef.current ?? "");
        if (r.statut === "ok") { modifieRef.current = ("modifieLe" in r && r.modifieLe) || modifieRef.current; dernierRef.current = cle; setAuto({ etat: "ok", heure: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).replace(":", " h ") }); }
        else if (r.statut === "echec" && "code" in r && r.code === "ENT_MODIFIE_AILLEURS") setAuto({ etat: "ailleurs", heure: "" });
        else setAuto({ etat: "hors", heure: "" });
      } catch { setAuto({ etat: "hors", heure: "" }); } finally { autoEnCours.current = false; }
    }, 120_000);
    return () => clearInterval(t);
  }, [peutAuto, id]);
  const enregistrer = () => agir(() => actionEnregistrer(id, saisie()), "Enregistré.");
  const majObjectif = (i: number, k: keyof Ligne, v: string) => setObjectifs((l) => l.map((o, j) => (j === i ? { ...o, [k]: v } : o)));
  const lectureEvaluateur = e && !e.masque;
  // C-12 : aide à la saisie de l'évaluateur (le serveur refait les contrôles à la soumission)
  const aide: SaisieEvaluateur | null = e && e.role === "evaluateur" && e.droits.editerEvaluateur && !e.masque ? {
    type: e.campagne.type,
    objectifs: objectifs.map((o) => ({ intitule: o.intitule, indicateur: o.indicateur.trim() || null, echeance: o.echeance || null, poids: Number(o.poids) || 0 })),
    notes: e.competences.map((k) => (notes[k.rang]?.note ? Number(notes[k.rang].note) : null)),
    evaluation: globale === "" ? null : Number(globale),
  } : null;
  const manques = aide ? elementsManquants(aide) : [];

  const enTete = e ? (
    <div className={`${s.enteteEntretien} ${grand ? s.enteteGrand : ""}`}>
      <p className={s.ruban}>{`${e.campagne.typeLibelle} · ${e.campagne.nom}`}</p>
      <dl className={s.tuiles}>
        <div className={s.tuile}><dt>Statut</dt><dd><PastilleStatut statut={e.statut} libelle={e.statutLibelle} />{e.enRetard ? <span className={s.retard}> En retard</span> : null}</dd></div>
        <div className={s.tuile}><dt>Évaluateur</dt><dd>{e.evaluateur.nom}{e.managerInactif ? <span className={s.meta}>{` · Manager : ${e.managerInactif} — inactif`}</span> : null}</dd></div>
        <div className={s.tuile}><dt>Clôture</dt><dd>{dateFr(e.campagne.dateCloture)}</dd></div>
      </dl>
    </div>
  ) : undefined;

  return (
    <PanneauLateral titre={e ? <>Entretien de <span className={s.nomPastille}>{e.evalue.nom}</span></> : nomPrevu ? <>Entretien de <span className={s.nomPastille}>{nomPrevu}</span></> : "Entretien"} sousTitre={enTete} libelleFermer="Fermer" onFermer={onFermer} large={!grand} centre={grand} tresLarge={grand} enteteCentree fermerSurVoile actionsEntete={<Bouton variante="secondaire" compact aria-pressed={grand} onClick={() => setGrand((v) => !v)}>{grand ? "Réduire" : "Agrandir"}</Bouton>}>
      <div className={grand ? s.pileGrand : s.pile}>
        <div aria-live="polite">
          {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
          {info && <Banniere statut="succes"><p>{info}</p></Banniere>}
        </div>
        {!e && !erreur && <p>Je prépare l&apos;entretien…</p>}
        {e && (
          <>
            {e.statut === "annule" && <Banniere statut="info"><p>Cet entretien est annulé : la campagne a été annulée. Il reste en lecture seule.</p></Banniere>}
            {e.droits.vu && <Banniere statut="attention"><p>Ton entretien est prêt à lire. Lis-le, ajoute si tu veux un commentaire, puis coche « Vu et pris connaissance » (cela ne vaut pas accord).</p></Banniere>}
            {e.masque && <p className="legende">Les évaluations de ton manager seront visibles dès qu&apos;il aura soumis l&apos;entretien. Tu peux déjà remplir ton bilan et tes souhaits.</p>}

            {(e.role === "evaluateur" || e.role === "evalue") && e.statut !== "annule" && e.statut !== "non_realise_depart" && (() => {
              const choisi = e.creneaux?.find((x) => x.statut === "choisi");
              return <PlateauEntretien titre="Parcours de l'entretien" cases={plateauEntretien({ role: e.role as "evalue" | "evaluateur", annuel: e.campagne.type === "annuel", statut: e.statut, dateEntretien: choisi ? `${choisi.jour} ${choisi.heure}` : null, preparationFaite: !!e.autoEval?.some((k) => k.ressenti), vu: !!e.vuLe, repris: e.repris === true, autre: e.role === "evaluateur" ? e.evalue.nom : e.evaluateur.nom, aujourdhui: new Date().toISOString().slice(0, 10) })} />;
            })()}
            {e.kit && <KitPreparation kit={e.kit} role={e.role} />}
            {e.creneaux && <CreneauxEntretien entretienId={e.id} evalueNom={e.evalue.nom} creneaux={e.creneaux} motifRefus={e.motifRefus} role={e.role} ouvert={e.statut === "brouillon" || e.statut === "en_cours"} apres={charger} />}

            <section aria-labelledby="s1" className={s.pile}><h3 id="s1">{complet ? "1 — Bilan de l'année" : pointEtape ? "1 — Point d'étape de l'année" : "1 — Bilan du parcours"}</h3>
              {lectureEvaluateur && (
                e.droits.editerEvaluateur
                  ? <ZoneTexte id="bilan-evaluateur" libelle="Bilan de l'évaluateur" value={bilanEvaluateur} maxLength={3000} onChange={(x) => setBilanEvaluateur(x.target.value)} />
                  : <Lecture libelle="Bilan de l'évaluateur">{e.bilanEvaluateur || "—"}</Lecture>
              )}
              {e.droits.editerEvalue
                ? <ZoneTexte id="bilan-evalue" libelle="Bilan de la personne évaluée" value={bilanEvalue} maxLength={3000} onChange={(x) => setBilanEvalue(x.target.value)} />
                : <Lecture libelle="Bilan de la personne évaluée">{e.bilanEvalue || "—"}</Lecture>}
            </section>

            {e.autoEval && e.autoEval.length > 0 && (e.droits.editerEvalue || e.autoEval.some((k) => k.ressenti)) && (
              <section aria-labelledby="s-prepa" className={s.prepaCompetences}>
                <h3 id="s-prepa">{e.droits.editerEvalue ? "Ma préparation par compétence (facultatif)" : "Préparation de la personne évaluée"}</h3>
                <p className="legende">{e.droits.editerEvalue ? "Pas de note : dis simplement où tu te sens à l'aise et ce que tu veux développer. Ton manager le lira pour préparer l'échange ; ça ne modifie ni son évaluation ni ta position dans la grille." : "Ressenti exprimé par la personne avant l'entretien. Il ne remplace pas ton évaluation et n'entre ni dans la note ni dans la grille 9-box."}</p>
                <ul className={s.listePrepa}>
                  {e.autoEval.map((k) => (
                    <li key={k.rang}>
                      <strong>{k.competence}</strong>
                      {e.droits.editerEvalue ? (
                        <>
                          <Selecteur id={`prepa-${k.rang}`} libelle={`Mon ressenti : ${k.competence}`} libelleMasque largeur="auto" value={prepa[k.rang]?.ressenti ?? ""} onChange={(x) => setPrepa((p) => ({ ...p, [k.rang]: { ressenti: x.target.value, commentaire: p[k.rang]?.commentaire ?? "" } }))}>
                            <option value="">Pas de réponse</option>
                            <option value="a_laise">À l&apos;aise</option>
                            <option value="a_developper">À développer</option>
                          </Selecteur>
                          <ZoneTexte id={`prepa-com-${k.rang}`} libelle={`Commentaire : ${k.competence}`} libelleMasque maxLength={500} placeholder="Un mot d'explication (facultatif)" value={prepa[k.rang]?.commentaire ?? ""} onChange={(x) => setPrepa((p) => ({ ...p, [k.rang]: { ressenti: p[k.rang]?.ressenti ?? "", commentaire: x.target.value } }))} rows={2} />
                        </>
                      ) : k.ressenti ? (
                        <span className={s.ressentiPrepa} data-ressenti={k.ressenti}>{k.ressenti === "a_laise" ? "À l'aise" : "À développer"}{k.commentaire ? ` · ${k.commentaire}` : ""}</span>
                      ) : <span className="legende">Pas de réponse</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {pointEtape && !e.masque && e.objectifsAnnuel && (
              <section aria-labelledby="s2e" className={s.pile}><h3 id="s2e">2 — Avancement de tes objectifs de l&apos;année</h3>
                {e.objectifsAnnuel.length === 0 ? <p className="legende">Aucun objectif signé pour cette personne : ce point d&apos;étape porte sur le bilan et les souhaits.</p> : (
                  <ul className={s.listeAvancement}>
                    {e.objectifsAnnuel.map((o, i) => (
                      <li key={i}>
                        <strong>{o.intitule}</strong>
                        <span className="legende">{o.mode === "chiffre" && o.cible !== null ? `${o.realise ?? 0} sur ${o.cible} ${o.unite ?? ""}` : LIBELLE_MODE[o.mode]}{o.echeance ? ` · échéance ${dateFr(o.echeance)}` : ""}</span>
                        <span className={s.barreAvancement} role="progressbar" aria-valuenow={Math.min(o.pct, 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`Avancement de ${o.intitule}`}><span style={{ width: `${Math.min(o.pct, 100)}%` }} /></span>
                        <span>{o.pct} %</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="legende">Pour ajuster un objectif ou mettre à jour ton avancement, passe par « Mes objectifs ». Cet entretien n&apos;a pas de note et n&apos;a aucun effet sur la 9-box.</p>
              </section>
            )}

            {complet && !e.masque && (
              <section aria-labelledby="s2" className={s.pile}><h3 id="s2">2 — Compétences</h3>
                {e.competences.length === 0 && <p className="legende">Aucune compétence renseignée.</p>}
                {(() => {
                  const rendre = (k: EntretienVue["competences"][number]) => (
                  e.droits.editerEvaluateur ? (
                    <div key={k.rang} className={s.carteCompetence}>
                      <Selecteur id={`note-${k.rang}`} libelle={k.competence} largeur="auto" value={notes[k.rang]?.note ?? ""} onChange={(x) => setNotes((n) => ({ ...n, [k.rang]: { ...n[k.rang], note: x.target.value } }))}>
                        <option value="">Note (1 à 5)</option>
                        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{`${n} — ${NIVEAUX[n - 1]}`}</option>)}
                      </Selecteur>
                      <ZoneTexte id={`commentaire-${k.rang}`} libelle={`Commentaire sur ${k.competence}`} libelleMasque placeholder="Exemple concret qui justifie la note (facultatif)" largeur="plein" maxLength={1000} value={notes[k.rang]?.commentaire ?? ""} onChange={(x) => setNotes((n) => ({ ...n, [k.rang]: { ...n[k.rang], commentaire: x.target.value } }))} rows={2} />
                    </div>
                  ) : (
                    <Lecture key={k.rang} libelle={k.competence}>{k.note ? `${k.note} / 5` : "Non noté"}{k.commentaire ? ` — ${k.commentaire}` : ""}</Lecture>
                  )
                  );
                  if (!e.competences.some((k) => k.origine)) return e.competences.map(rendre);
                  return (["poste", "personne"] as const).map((o) => {
                    const l = e.competences.filter((k) => k.origine === o);
                    return l.length ? <div key={o} className={s.pile}><h4 className={s.sousTitreCompetences}>{o === "poste" ? "Compétences du poste" : "Compétences de la personne"}</h4>{l.map(rendre)}</div> : null;
                  });
                })()}
                {e.droits.editerEvaluateur && e.competences.length < 20 && (
                  <div className={s.ajoutCompetence}>
                    <Champ id="nouvelle-competence" libelle="Ajouter une compétence" aide="" maxLength={100} value={nouvelleCompetence} onChange={(x) => setNouvelleCompetence(x.target.value)} />
                    <Bouton variante="secondaire" compact disabled={occupe || !nouvelleCompetence.trim()} onClick={() => agir(() => actionAjouterCompetence(id, nouvelleCompetence), "Compétence ajoutée.", true).then(() => setNouvelleCompetence(""))}>Ajouter</Bouton>
                  </div>
                )}
              </section>
            )}

            {complet && !e.masque && (
              <section aria-labelledby="s3" className={s.pile}><h3 id="s3">3 — Objectifs pour l&apos;année suivante</h3>
                {e.droits.editerEvaluateur ? (
                  <>
                    <p className="legende">3 à 5 objectifs ; la somme des poids doit faire exactement 100 % au moment de soumettre. Total actuel : <strong>{total} %</strong></p>
                    {objectifs.map((o, i) => (
                      <div key={i} className={s.carteObjectif}>
                        <div className={s.enteteObjectif}>
                          <strong className={s.numeroObjectif}>{`Objectif ${i + 1}`}</strong>
                          <Bouton variante="discret" compact onClick={() => setObjectifs((l) => l.filter((_, j) => j !== i))}>{`Retirer l'objectif ${i + 1}`}</Bouton>
                        </div>
                        <Champ id={`obj-${i}-intitule`} libelle="Que faut-il réaliser ?" maxLength={200} value={o.intitule} onChange={(x) => majObjectif(i, "intitule", x.target.value)} />
                        <div className={s.grilleObjectif}>
                          <Champ id={`obj-${i}-indicateur`} libelle="Indicateur de réussite" maxLength={200} value={o.indicateur} onChange={(x) => majObjectif(i, "indicateur", x.target.value)} />
                          <Champ id={`obj-${i}-echeance`} libelle="Échéance" aide="" type="date" value={o.echeance} onChange={(x) => majObjectif(i, "echeance", x.target.value)} />
                          <Champ id={`obj-${i}-poids`} libelle="Poids (%)" type="number" min={0} max={100} step={1} value={o.poids} onChange={(x) => majObjectif(i, "poids", x.target.value)} />
                        </div>
                        <div className={s.mesureObjectif}>
                          <p className={s.questionMesure} id={`obj-${i}-mode-titre`}>Comment suivre l&apos;avancement ?</p>
                          <div role="group" aria-labelledby={`obj-${i}-mode-titre`} className={s.choixMesure}>
                            {MODES_MESURE.map((m) => (
                              <button key={m} type="button" aria-pressed={o.mode === m} className={s.choixMesureBouton} onClick={() => majObjectif(i, "mode", m)}>{LIBELLE_MODE[m]}</button>
                            ))}
                          </div>
                          {o.mode === "chiffre" && (
                            <div className={s.mesureChiffre}>
                              <div role="group" aria-label={`Objectif ${i + 1} : sens`} className={s.choixMesure}>
                                {SENS_MESURE.map((sn) => (
                                  <button key={sn} type="button" aria-pressed={o.sens === sn} className={s.choixMesureBouton} onClick={() => majObjectif(i, "sens", sn)}>{LIBELLE_SENS[sn]}</button>
                                ))}
                              </div>
                              <div className={s.grilleChiffre}>
                                {o.sens === "reduire" && <Champ id={`obj-${i}-depart`} libelle="Point de départ" aide="" type="number" min={0} step="any" value={o.depart} onChange={(x) => majObjectif(i, "depart", x.target.value)} />}
                                <Champ id={`obj-${i}-cible`} libelle={o.sens === "reduire" ? "Cible à atteindre" : "Cible"} aide="" type="number" min={0} step="any" value={o.cible} onChange={(x) => majObjectif(i, "cible", x.target.value)} />
                                <Selecteur id={`obj-${i}-unite`} libelle="Unité" largeur="auto" value={o.unite} onChange={(x) => majObjectif(i, "unite", x.target.value)}>
                                  {UNITES_MESURE.map((u) => <option key={u} value={u}>{u}</option>)}
                                </Selecteur>
                              </div>
                            </div>
                          )}
                          {o.mode === "etapes" && (
                            <div className={s.etapesObjectif}>
                              {Array.from({ length: Math.max(o.etapes.length, 3) }, (_, k) => (
                                <Champ key={k} id={`obj-${i}-etape-${k}`} libelle={`Étape ${k + 1}`} maxLength={100} value={o.etapes[k] ?? ""} onChange={(x) => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, etapes: Array.from({ length: Math.max(y.etapes.length, 3) }, (_, n) => (n === k ? x.target.value : y.etapes[n] ?? "")) } : y)))} />
                              ))}
                              {o.etapes.length < 5 && <Bouton variante="discret" compact onClick={() => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, etapes: [...Array.from({ length: Math.max(y.etapes.length, 3) }, (_, n) => y.etapes[n] ?? ""), ""] } : y)))}>Ajouter une étape</Bouton>}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className={s.actions}>
                      {e.objectifsAReprendre && <Bouton variante="secondaire" compact aria-expanded={choixReprise} data-testid="bouton-reprendre-objectif" onClick={() => setChoixReprise((v) => !v)}>{`Reprendre un objectif de ${e.objectifsAReprendre.campagne}`}</Bouton>}
                      {(e.objectifsTypes?.length ?? 0) > 0 && <Bouton variante="secondaire" compact aria-expanded={choixTypes} onClick={() => setChoixTypes((v) => !v)}>Choisir dans les objectifs types</Bouton>}
                      {objectifs.length < 5 && <Bouton variante="secondaire" compact onClick={() => setObjectifs((l) => [...l, { ...LIGNE_VIDE }])}>Ajouter un objectif libre</Bouton>}
                    </div>
                    {choixReprise && e.objectifsAReprendre && (
                      <fieldset className={s.pile} data-testid="objectifs-a-reprendre">
                        <legend>{`Objectifs non terminés de ${e.objectifsAReprendre.campagne}`}</legend>
                        {e.objectifsAReprendre.liste.map((t, i) => {
                          const deja = objectifs.some((o) => o.intitule.trim().toLowerCase() === t.intitule.toLowerCase());
                          return (
                            <div key={i} className={s.actions}>
                              <span>{`${t.intitule}${t.indicateur ? ` — ${t.indicateur}` : ""} (${t.statutLibelle})`}</span>
                              <Bouton variante="discret" compact disabled={deja || objectifs.length >= 5} onClick={() => setObjectifs((l) => [...l, { ...LIGNE_VIDE, intitule: t.intitule, indicateur: t.indicateur }])}>{deja ? "Déjà repris" : "Reprendre"}</Bouton>
                            </div>
                          );
                        })}
                        <p className={s.meta}>Cible, échéance et poids sont à saisir pour la nouvelle année.</p>
                      </fieldset>
                    )}
                    {choixTypes && e.objectifsTypes && (
                      <fieldset className={s.pile}>
                        <legend>Objectifs types de ton modèle</legend>
                        {e.objectifsTypes.map((t, i) => {
                          const deja = objectifs.some((o) => o.intitule.trim().toLowerCase() === t.intitule.toLowerCase());
                          return (
                            <div key={i} className={s.actions}>
                              <span>{`${t.intitule}${t.indicateur ? ` — ${t.indicateur}` : ""}`}</span>
                              <Bouton variante="discret" compact disabled={deja || objectifs.length >= 5} onClick={() => setObjectifs((l) => [...l, { ...LIGNE_VIDE, intitule: t.intitule, indicateur: t.indicateur, ...(t.mode === "chiffre" ? { mode: "chiffre" as const, unite: t.unite ?? "€", sens: t.sens ?? "augmenter" } : {}) }])}>{deja ? `Déjà ajouté : ${t.intitule}` : `Ajouter : ${t.intitule}`}</Bouton>
                            </div>
                          );
                        })}
                      </fieldset>
                    )}
                  </>
                ) : (
                  <div className={s.defilant}><Tableau
                    legende="Objectifs"
                    vide={{ titre: "Aucun objectif." }}
                    colonnes={[{ cle: "objectif", titre: "Objectif" }, { cle: "indicateur", titre: "Indicateur" }, { cle: "mesure", titre: "Mesure" }, { cle: "echeance", titre: "Échéance" }, { cle: "poids", titre: "Poids" }]}
                    lignes={e.objectifs.map((o) => ({ cle: String(o.id), cellules: { objectif: o.intitule, indicateur: o.indicateur, mesure: libelleMesure(o.mesure), echeance: dateFr(o.echeance), poids: `${o.poids} %` } }))}
                  /></div>
                )}
              </section>
            )}

            <section aria-labelledby="s4" className={s.pile}><h3 id="s4">{complet ? "4 — Souhaits d'évolution" : pointEtape ? "3 — Souhaits d'évolution" : "2 — Souhaits d'évolution et de formation"}</h3>
              {e.postesProposes ? (
                <>
                  <Selecteur id="souhait-type" libelle="Ce que je souhaite" value={sh.type} onChange={(x) => setSh((p) => ({ ...p, type: x.target.value }))}>
                    <option value="">Je ne m&apos;exprime pas</option>
                    {Object.entries(TYPES_SOUHAIT).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </Selecteur>
                  {champsSouhaitVisibles(sh.type).horizon && (
                    <Selecteur id="souhait-horizon" libelle="Horizon" value={sh.horizon} onChange={(x) => setSh((p) => ({ ...p, horizon: x.target.value }))}>
                      <option value="">Non précisé</option>
                      {Object.entries(HORIZONS_SOUHAIT).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </Selecteur>
                  )}
                  {champsSouhaitVisibles(sh.type).poste && (
                    <Selecteur id="souhait-poste" libelle="Poste visé" value={sh.poste} onChange={(x) => setSh((p) => ({ ...p, poste: x.target.value }))}>
                      <option value="">Aucun poste en particulier</option>
                      {e.postesProposes.map((p) => <option key={p} value={p}>{p}</option>)}
                    </Selecteur>
                  )}
                  {champsSouhaitVisibles(sh.type).competences && <Champ id="souhait-competences" libelle="Compétences à développer" maxLength={300} value={sh.competences} onChange={(x) => setSh((p) => ({ ...p, competences: x.target.value }))} />}
                  {leviersPourSouhait(sh.type).length > 0 && (
                    <div className="legende" aria-label="Pistes pour y arriver">
                      <strong>Pistes pour y arriver, à discuter avec ton manager :</strong>
                      <ul>{leviersPourSouhait(sh.type).map((l) => <li key={l}>{l}</li>)}</ul>
                    </div>
                  )}
                  <ZoneTexte id="souhait-commentaire" libelle="Commentaire libre" maxLength={1000} value={sh.commentaire} onChange={(x) => setSh((p) => ({ ...p, commentaire: x.target.value }))} />
                  <p className="legende">{MENTION_SOUHAITS}</p>
                </>
              ) : e.souhaits !== undefined ? <SouhaitsLecture s={e.souhaits} /> : null}
              {e.souhaits !== undefined && e.pistes !== undefined && (
                <PistesSouhaits
                  entretienId={e.id} souhait={{ ...(e.droits.editerEvalue ? sh : (e.souhaits ?? { type: "", horizon: "", poste: "", competences: "", commentaire: "" })), ...(e.ecartPoste && (e.droits.editerEvalue ? sh.poste : e.souhaits?.poste) === e.souhaits?.poste ? { manquantes: e.ecartPoste } : {}) }} retenues={e.pistes}
                  peutRetenir={(e.droits.editerEvalue || e.droits.editerEvaluateur) && e.vuLe === null} peutSuivre={e.role === "evalue"} apres={charger}
                />
              )}
              {e.souhaits === undefined && ([["mobilite", "Mobilité", e.souhaitMobilite], ["formation", "Formation souhaitée", e.souhaitFormation], ["evolution", "Évolution de poste", e.souhaitEvolution]] as const).map(([k, l, v]) => (
                e.droits.editerEvalue
                  ? <Champ key={k} id={`souhait-${k}`} libelle={l} maxLength={1000} value={souhaits[k]} onChange={(x) => setSouhaits((p) => ({ ...p, [k]: x.target.value }))} />
                  : <Lecture key={k} libelle={l}>{v || "—"}</Lecture>
              ))}
              {e.souhaits !== undefined && (e.souhaitMobilite || e.souhaitFormation || e.souhaitEvolution) && (
                <>
                  <p className="legende">Souhaits saisis avant la mise en place des choix structurés (lecture seule) :</p>
                  {([["Mobilité", e.souhaitMobilite], ["Formation souhaitée", e.souhaitFormation], ["Évolution de poste", e.souhaitEvolution]] as const).filter(([, v]) => v).map(([l, v]) => <Lecture key={l} libelle={l}>{v}</Lecture>)}
                </>
              )}
            </section>

            {e.role === "evaluateur" && (e.avis || e.droits.demanderAvis) && (
              <AvisInterne id={id} avis={e.avis} peutDemander={e.droits.demanderAvis === true} peutAnnuler={e.vuLe === null && e.statut !== "signe"} apres={async () => { await charger(); routeur.refresh(); }} />
            )}
            {e.role === "evalue" && (e.statut === "brouillon" || e.statut === "en_cours" || e.statut === "soumis") && e.vuLe === null && (
              <p className="legende" data-testid="info-avis"><Icone nom="info" taille={16} /> {AVIS_INFO_EVALUE}</p>
            )}

            {parcoursType && !e.masque && (
              <section aria-labelledby="s5p" className={s.pile}><h3 id="s5p">3 — Actions de formation envisagées</h3>
                {e.droits.editerEvaluateur
                  ? <ZoneTexte id="actions-formation" libelle="3 — Actions de formation envisagées" libelleMasque maxLength={2000} value={actions} onChange={(x) => setActions(x.target.value)} />
                  : <p className={s.note}>{e.actionsFormation || "—"}</p>}
              </section>
            )}
            {complet && !e.masque && (
              <section aria-labelledby="s5" className={s.pile}><h3 id="s5">5 — Évaluation globale</h3>
                {e.droits.editerEvaluateur ? (
                  <Selecteur id="evaluation-globale" libelle="5 — Évaluation globale" libelleMasque value={globale} onChange={(x) => setGlobale(x.target.value)}>
                    <option value="">Choisis une évaluation</option>
                    {NIVEAUX.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
                  </Selecteur>
                ) : <p className={s.note}><strong>{e.evaluationLibelle ?? "—"}</strong></p>}
              </section>
            )}

            {(e.statut === "soumis" || e.statut === "signe") && (
              <section aria-labelledby="sc" className={s.pile}><h3 id="sc">Commentaire de la personne évaluée</h3>
                {e.droits.commenter ? (
                  <>
                    <ZoneTexte id="commentaire-evalue" libelle="Commentaire de la personne évaluée" libelleMasque maxLength={2000} value={commentaire} onChange={(x) => setCommentaire(x.target.value)} />
                    <GroupeChoix legende="Position (facultatif)">
                      {([["accord", "D'accord"], ["desaccord", "Pas d'accord"], ["", "Je ne m'exprime pas"]] as const).map(([v, l]) => (
                        <Choix key={v} type="radio" name="accord" checked={accord === v} onChange={() => setAccord(v)}>{l}</Choix>
                      ))}
                    </GroupeChoix>
                  </>
                ) : <p className={s.note}>{e.commentaireEvalue || "—"}{e.accordEvalue ? ` (${e.accordEvalue === "accord" ? "d'accord" : "pas d'accord"})` : ""}</p>}
              </section>
            )}

            {(e.vuLe || e.finaliseLe) && (
              <p className={s.meta}>
                {e.vuLe ? `Vu et pris connaissance le ${dateHeure(e.vuLe)}. ` : ""}{e.finaliseLe ? `Finalisé le ${dateHeure(e.finaliseLe)}.` : ""}
              </p>
            )}

            {aide && e.droits.soumettre && (
              <div aria-live="polite">
                {manques.length === 0
                  ? <p className="legende">Tout est rempli : tu peux soumettre.</p>
                  : <Banniere statut="attention"><p>Avant de soumettre :</p><ul>{manques.map((x) => <li key={x.texte}><a href={`#${x.section}`}>{x.texte}</a></li>)}</ul></Banniere>}
              </div>
            )}

            {/* D-698 : barre d'actions fixe en pied du panneau ; mêmes boutons, mêmes droits relus côté serveur */}
            <div className={`${s.actions} ${s.barreActionsPied}`}>
              {(e.droits.editerEvaluateur || e.droits.editerEvalue) && <Bouton variante="secondaire" enCours={occupe} onClick={enregistrer}>Enregistrer</Bouton>}
              {e.droits.soumettre && <Bouton enCours={occupe} onClick={() => agir(() => actionSoumettre(id), "Entretien soumis : la personne évaluée est notifiée.", true)}>Soumettre</Bouton>}
              {e.droits.vu && !vuFait && <Bouton enCours={occupe} onClick={() => agir(async () => { const r = await actionVu(id); if (r.statut === "ok") setVuFait(true); return r; }, "Prise de connaissance enregistrée.", true)}>Vu et pris connaissance</Bouton>}
              {e.droits.finaliser && <Bouton enCours={occupe} onClick={() => agir(() => actionFinaliser(id), "Entretien finalisé et signé.")}>Finalisé</Bouton>}
              {e.droits.pdf && <a className={`${ui.bouton} ${ui.secondaire}`} href={`/entretiens/${id}/pdf`} download>Télécharger le PDF</a>}
              {e.droits.reprendre && <ReprendreLaMain id={id} evalue={e.evalue.nom} apres={async () => { setInfo("Tu peux corriger l'entretien. Pense à le soumettre de nouveau."); await charger(); routeur.refresh(); }} />}
            </div>
            <div aria-live="polite">
              {auto.etat === "ok" && <p className={s.indicateurEnregistrement} role="status" data-testid="indicateur-enregistrement">Enregistré à {auto.heure}</p>}
              {auto.etat === "hors" && <p className={s.indicateurEnregistrement} role="status" data-testid="indicateur-enregistrement">Non enregistré, nouvelle tentative dans 2 minutes. Ta saisie reste à l&apos;écran.</p>}
              {auto.etat === "ailleurs" && <Banniere statut="attention" action={<Bouton compact onClick={() => { void charger(); }}>Recharger</Bouton>}><p data-testid="bandeau-modifie-ailleurs">Ce formulaire a été modifié ailleurs. Recharge la page pour ne rien perdre.</p></Banniere>}
            </div>
            {e.droits.pdf && <p className="legende">{FICTIF_BANDEAU}</p>}
          </>
        )}
      </div>
    </PanneauLateral>
  );
}
