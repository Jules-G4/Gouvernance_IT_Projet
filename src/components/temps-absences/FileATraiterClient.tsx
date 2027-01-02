"use client";
/**
 * File unique « À valider » (RG-GTA-221) : absences, feuilles de temps et signalements dans une même liste, un avatar, une ligne de texte, des chiffres utiles.
 * Action principale « Valider » (« Pris en compte » pour un signalement), lien « Refuser » (absence) ou « Renvoyer » (feuille). Aucune règle ici :
 * chaque action rappelle le serveur, qui recalcule le droit, la durée et le solde.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bouton, LienBouton } from "@/components/ui/base";
import { Banniere } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { actionDecider } from "@/app/(app)/absences/actions";
import { actionDeciderFeuille } from "@/app/(app)/absences/feuille/actions";
import { actionPrendreEnCompte } from "@/app/(app)/absences/signalements/actions";
import { ECRAN, libelleType, periodeNarrative } from "@/lib/absences/ecrans";
import { M, MOTIFS_REFUS, soldeTexte } from "@/lib/absences/messages";
import type { BanniereDelegation, CarteDemande } from "@/lib/absences/services";
import { texteEchecAction } from "@/lib/erreurs-base";
import { BASE_PAS_A_JOUR } from "@/lib/libelles";
import { SIG, TA } from "@/lib/libelles-temps-travail";
import type { FeuilleAValider } from "@/lib/temps-travail/feuille-services";
import type { SignalementLigne } from "@/lib/temps-travail/signalements";
import { dateFr, heuresTexte, joursTexte } from "@/components/temps-travail/feuille-format";
import s from "./temps-absences.module.css";

export type SignalementRecu = SignalementLigne & { prenom: string; nom: string; managerInactif?: boolean };
type Element =
  | { sorte: "absence"; cle: string; c: CarteDemande }
  | { sorte: "feuille"; cle: string; f: FeuilleAValider }
  | { sorte: "signalement"; cle: string; g: SignalementRecu }
  | { sorte: "arret"; cle: string; a: ArretAVerifier }
  | { sorte: "entretien"; cle: string; n: number; enRetard: number };

const initiales = (prenom: string, nom: string) => `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();

/** RG-GTA-254 : « il y a 2 h ». `maintenant` est null avant le montage (pas d'écart serveur/navigateur). */
export function ilYA(iso: string | null | undefined, maintenant: number | null): string {
  if (!iso || maintenant === null) return "";
  const min = Math.floor((maintenant - new Date(iso).getTime()) / 60000);
  if (!Number.isFinite(min)) return "";
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  if (min < 1440) return `il y a ${Math.floor(min / 60)} h`;
  if (min < 10080) return `il y a ${Math.floor(min / 1440)} j`;
  return `le ${new Date(iso).toLocaleDateString("fr-FR")}`;
}

export type ArretAVerifier = { id: string; personne: string; envoyeeLe: string | null; depose: boolean };

export default function FileATraiterClient({ cartes, feuilles, signalements, arrets = [], entretiens = null, remplacements, repli }: {
  /** RG-GTA-265 : entretiens à conduire (nombres seulement), dans le même fil que les absences et les feuilles. */
  entretiens?: { n: number; enRetard: number } | null;
  cartes: CarteDemande[]; feuilles: FeuilleAValider[]; signalements: SignalementRecu[]; /** RG-GTA-227 : justificatifs d'arrêt à vérifier (RH). */ arrets?: ArretAVerifier[]; remplacements: BanniereDelegation[]; repli: string[];
}) {
  const routeur = useRouter();
  const [faits, setFaits] = useState<Set<string>>(new Set());
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [refus, setRefus] = useState<{ c: CarteDemande; motif: string; commentaire: string; erreur: string | null } | null>(null);
  const [renvoi, setRenvoi] = useState<{ id: string; motif: string } | null>(null);
  // RG-GTA-255 : sélection multiple, « Tout valider » ; RG-GTA-256 : 5 secondes pour annuler avant que la décision parte au serveur
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [masques, setMasques] = useState<Set<string>>(new Set());
  const [attente, setAttente] = useState<string | null>(null);
  const enCours = useRef<{ timer: ReturnType<typeof setTimeout>; run: () => Promise<void>; cles: string[] } | null>(null);
  const [maintenant, setMaintenant] = useState<number | null>(null);
  useEffect(() => { setMaintenant(Date.now()); const i = setInterval(() => setMaintenant(Date.now()), 60000); return () => clearInterval(i); }, []);
  const lancer = async () => {
    const e = enCours.current;
    if (!e) return;
    clearTimeout(e.timer); enCours.current = null; setAttente(null);
    try { await e.run(); } finally { setMasques((m) => { const n = new Set(m); e.cles.forEach((c) => n.delete(c)); return n; }); }
  };
  const differer = (cles: string[], texte: string, run: () => Promise<void>) => {
    void lancer();
    setMasques((m) => new Set([...m, ...cles])); setSelection(new Set()); setAttente(texte);
    enCours.current = { cles, run, timer: setTimeout(() => void lancer(), 5000) };
  };
  const annulerDelai = () => {
    const e = enCours.current;
    if (!e) return;
    clearTimeout(e.timer); enCours.current = null; setAttente(null);
    setMasques((m) => { const n = new Set(m); e.cles.forEach((c) => n.delete(c)); return n; });
  };
  useEffect(() => () => { void lancer(); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- quitter la page valide tout de suite ce qui était en attente

  const elements: Element[] = [
    ...cartes.map((c): Element => ({ sorte: "absence", cle: `a-${c.id}`, c })),
    ...feuilles.map((f): Element => ({ sorte: "feuille", cle: `f-${f.id}`, f })),
    ...arrets.map((a): Element => ({ sorte: "arret", cle: `r-${a.id}`, a })),
    ...(entretiens && entretiens.n > 0 ? [{ sorte: "entretien", cle: "e-entretiens", n: entretiens.n, enRetard: entretiens.enRetard } as Element] : []),
    ...signalements.filter((g) => g.statut === "nouveau").map((g): Element => ({ sorte: "signalement", cle: `s-${g.id}`, g })),
  ];
  const dateDe = (e: Element) => (e.sorte === "absence" ? e.c.envoyeeLe : e.sorte === "feuille" ? e.f.envoyeeLe : e.sorte === "arret" ? e.a.envoyeeLe : e.sorte === "entretien" ? null : e.g.creeLe) ?? "";
  elements.sort((a, b) => dateDe(b).localeCompare(dateDe(a))); // RG-GTA-254 : fil unique, le plus récent d'abord
  const restants = elements.filter((e) => !faits.has(e.cle) && !masques.has(e.cle));
  const selectionnables = restants.filter((e) => e.sorte !== "arret" && e.sorte !== "entretien");
  const basculer = (cle: string) => setSelection((x) => { const n = new Set(x); if (n.has(cle)) n.delete(cle); else n.add(cle); return n; });
  const gauche = (e: Element, ini: string) => (
    <span className={s.gauche}>
      {e.sorte !== "arret" && e.sorte !== "entretien" && <input type="checkbox" className={s.case} checked={selection.has(e.cle)} onChange={() => basculer(e.cle)} aria-label={TA.selectionner} />}
      <span className={s.avatar} aria-hidden="true">{ini}</span>
    </span>
  );
  const temps = (iso: string | null | undefined) => { const x = ilYA(iso, maintenant); return x ? <time className={s.temps} dateTime={iso ?? undefined} suppressHydrationWarning>{x}</time> : null; };
  async function validerLot(cles: string[]) {
    const ok: string[] = [];
    for (const cle of cles) {
      const e = elements.find((x) => x.cle === cle);
      if (!e) continue;
      try {
        const r = e.sorte === "absence" ? await actionDecider(e.c.id, e.c.maladie ? "prendre_en_compte" : "valider")
          : e.sorte === "feuille" ? await actionDeciderFeuille(e.f.id, "valider", null)
          : e.sorte === "signalement" ? await actionPrendreEnCompte(e.g.id) : null;
        if (r && r.statut === "ok") ok.push(cle); else if (r) echec(cle, technique(r as never));
      } catch { echec(cle, ECRAN.erreurGenerale); }
    }
    if (ok.length) { setFaits((x) => new Set([...x, ...ok])); setToast(TA.lotFait(ok.length)); routeur.refresh(); }
  }
  const fait = (cle: string, texte: string) => { setFaits((x) => new Set(x).add(cle)); setToast(texte); routeur.refresh(); };
  const echec = (cle: string, m: string) => setErreurs((e) => ({ ...e, [cle]: m }));
  const technique = (r: { statut: string; message?: string }) =>
    r.statut === "echec" ? (r.message ?? ECRAN.erreurGenerale) : r.statut === "session" ? M.sessionExpiree : r.statut === "refuse" ? M.plusValideur : texteEchecAction(r as never, ECRAN.erreurGenerale, BASE_PAS_A_JOUR);

  async function validerAbsence(c: CarteDemande) {
    setOccupe(`a-${c.id}`);
    try {
      const r = await actionDecider(c.id, c.maladie ? "prendre_en_compte" : "valider");
      if (r.statut === "ok") fait(`a-${c.id}`, c.maladie ? M.priseEnCompte(r.prenom, r.debut, r.fin) : r.action === "accorder" ? M.accordTeletravail(r.prenom) : M.valide(r.prenom, r.typeSolde ?? undefined, r.solde ?? undefined));
      else echec(`a-${c.id}`, technique(r as never));
    } catch { echec(`a-${c.id}`, ECRAN.erreurGenerale); } finally { setOccupe(null); }
  }
  async function refuserAbsence() {
    if (!refus) return;
    if (!refus.motif) { setRefus({ ...refus, erreur: M.motifManquant }); return; }
    if (refus.motif === "Autre motif" && refus.commentaire.trim() === "") { setRefus({ ...refus, erreur: M.commentaireManquant(refus.c.demandeur.prenom) }); return; }
    setOccupe(`a-${refus.c.id}`);
    try {
      const r = await actionDecider(refus.c.id, "refuser", refus.motif, refus.commentaire);
      if (r.statut === "ok") { fait(`a-${refus.c.id}`, M.refuse(r.prenom, refus.motif)); setRefus(null); }
      else setRefus({ ...refus, erreur: technique(r as never) });
    } catch { setRefus({ ...refus, erreur: ECRAN.erreurGenerale }); } finally { setOccupe(null); }
  }
  async function deciderFeuille(f: FeuilleAValider, action: "valider" | "refuser", motif: string | null) {
    setOccupe(`f-${f.id}`);
    try {
      const r = await actionDeciderFeuille(f.id, action, motif);
      if (r.statut === "ok") { fait(`f-${f.id}`, action === "valider" ? "Feuille validée." : "Feuille renvoyée à corriger."); setRenvoi(null); }
      else echec(`f-${f.id}`, technique(r as never));
    } catch { echec(`f-${f.id}`, ECRAN.erreurGenerale); } finally { setOccupe(null); }
  }
  async function prendre(g: SignalementRecu) {
    setOccupe(`s-${g.id}`);
    try {
      const r = await actionPrendreEnCompte(g.id);
      if (r.statut === "ok") fait(`s-${g.id}`, SIG.pris);
      else echec(`s-${g.id}`, technique(r as never));
    } catch { echec(`s-${g.id}`, ECRAN.erreurGenerale); } finally { setOccupe(null); }
  }

  return (
    <div className={s.page}>
      {remplacements.map((r) => <Banniere key={r.pour} statut="info"><p>{ECRAN.remplaces(r.pour, r.jusquau)}</p></Banniere>)}
      {repli.length > 0 && <Banniere statut="attention"><p>{ECRAN.bandeauRepli(repli.join(", "))}</p></Banniere>}
      {selectionnables.length > 0 && (
        <div className={s.barreLot}>
          <label className={s.toutSel}>
            <input type="checkbox" className={s.case} checked={selection.size > 0 && selection.size === selectionnables.length} onChange={(ev) => setSelection(ev.target.checked ? new Set(selectionnables.map((x) => x.cle)) : new Set())} />
            {TA.toutSelectionner}
          </label>
          {selection.size > 0 && <Bouton compact onClick={() => { const cles = [...selection]; differer(cles, TA.lotValide(cles.length), () => validerLot(cles)); }}>{TA.toutValider(selection.size)}</Bouton>}
        </div>
      )}
      {restants.length === 0 ? <p className={s.vide}>{TA.rien}</p> : (
        <ul className={s.liste}>
          {restants.map((e) => {
            const err = erreurs[e.cle];
            if (e.sorte === "absence") {
              const c = e.c;
              const detail = [
                TA.typeAbsence, libelleType(c.type), periodeNarrative(c),
                c.duree === 1 ? "1 j" : `${String(c.duree).replace(".", ",")} j`,
                !c.maladie && c.solde ? `${TA.soldeApresCourt(soldeTexte(c.solde.apres))}${c.solde.insuffisant ? " (insuffisant)" : ""}` : "",
                c.parDelegationDe ? TA.parDelegation(c.parDelegationDe.nom) : "",
                c.managerInactif ? TA.managerInactif : "",
              ].filter(Boolean).join(" · ");
              return (
                <li key={e.cle} className={s.ligne}>
                  {gauche(e, initiales(c.demandeur.prenom, c.demandeur.nom))}
                  <div className={s.corps}>
                    <div className={s.enteteLigne}><span className={s.nom}>{c.demandeur.prenom} {c.demandeur.nom}</span>{temps(c.envoyeeLe)}</div>
                    <p className={s.detail}><span className={`${s.point} ${s.pointAbsence}`} aria-hidden="true" />{detail}</p>
                    {err && <p role="alert" className={s.erreur}>{err}</p>}
                  </div>
                  <div className={s.actions}>
                    <Bouton disabled={occupe === e.cle} onClick={() => differer([e.cle], TA.valideePour(c.demandeur.prenom), () => validerAbsence(c))}>
                      {c.maladie ? ECRAN.prendreEnCompte : c.etapeTeletravail === 1 ? ECRAN.donnerAccord : TA.valider}
                    </Bouton>
                    {!c.maladie && <button type="button" className={s.lien} onClick={() => setRefus({ c, motif: "", commentaire: "", erreur: null })}>{TA.refuser}</button>}
                  </div>
                </li>
              );
            }
            if (e.sorte === "feuille") {
              const f = e.f; const ecart = f.totaux.realiseHeures - f.totaux.prevuHeures;
              const forfait = f.totaux.prevuJours > 0 || f.totaux.realiseJours > 0;
              return (
                <li key={e.cle} className={s.ligne}>
                  {gauche(e, initiales(f.prenom, f.nom))}
                  <div className={s.corps}>
                    <div className={s.enteteLigne}><span className={s.nom}>{f.prenom} {f.nom}</span>{temps(f.envoyeeLe)}</div>
                    <p className={s.detail}><span className={`${s.point} ${s.pointFeuille}`} aria-hidden="true" />
                      {[TA.typeFeuille, `semaine du ${dateFr(f.semaine)}`,
                        forfait ? TA.prevuRealise(joursTexte(f.totaux.prevuJours), joursTexte(f.totaux.realiseJours)) : TA.prevuRealise(heuresTexte(f.totaux.prevuHeures), heuresTexte(f.totaux.realiseHeures)),
                        !forfait && Math.abs(ecart) > 0.04 ? TA.ecart(heuresTexte(ecart)) : forfait ? "" : "aucun écart", f.managerInactif ? TA.managerInactif : ""].filter(Boolean).join(" · ")}
                    </p>
                    {err && <p role="alert" className={s.erreur}>{err}</p>}
                  </div>
                  <div className={s.actions}>
                    <Bouton disabled={occupe === e.cle} onClick={() => differer([e.cle], TA.valideePour(f.prenom), () => deciderFeuille(f, "valider", null))}>{TA.valider}</Bouton>
                    <button type="button" className={s.lien} onClick={() => setRenvoi({ id: f.id, motif: "" })}>{TA.renvoyer}</button>
                  </div>
                  {renvoi?.id === f.id && (
                    <div className={s.motif}>
                      <input aria-label={TA.motif} placeholder={TA.motif} maxLength={255} value={renvoi.motif} onChange={(ev) => setRenvoi({ id: f.id, motif: ev.target.value })} />
                      <Bouton compact disabled={occupe === e.cle || renvoi.motif.trim() === ""} onClick={() => void deciderFeuille(f, "refuser", renvoi.motif)}>{TA.confirmer}</Bouton>
                      <button type="button" className={s.lien} onClick={() => setRenvoi(null)}>{TA.annuler}</button>
                    </div>
                  )}
                </li>
              );
            }
            if (e.sorte === "entretien") {
              return (
                <li key={e.cle} className={s.ligne}>
                  <span className={s.gauche}><span className={s.avatar} aria-hidden="true">E</span></span>
                  <div className={s.corps}>
                    <div className={s.enteteLigne}><span className={s.nom}>{TA.entretiensTitre}</span></div>
                    <p className={s.detail}><span className={`${s.point} ${s.pointSignalement}`} aria-hidden="true" />{TA.entretiensDetail(e.n, e.enRetard)}</p>
                  </div>
                  <div className={s.actions}><LienBouton href="/entretiens?onglet=a_realiser">{TA.entretiensLien}</LienBouton></div>
                </li>
              );
            }
            if (e.sorte === "arret") {
              const a = e.a; const [prenom, ...reste] = a.personne.split(" ");
              return (
                <li key={e.cle} className={s.ligne}>
                  {gauche(e, initiales(prenom ?? "", reste.join(" ")))}
                  <div className={s.corps}>
                    <div className={s.enteteLigne}><span className={s.nom}>{a.personne}</span>{temps(a.envoyeeLe)}</div>
                    <p className={s.detail}><span className={`${s.point} ${s.pointArret}`} aria-hidden="true" />{[TA.typeArret, a.depose ? TA.justificatifDepose : TA.aucunJustificatif, a.envoyeeLe ? TA.demandeEnvoyeeLe(dateFr(a.envoyeeLe.slice(0, 10))) : ""].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className={s.actions}><LienBouton href={`/absences/demande/${a.id}`}>{a.depose ? TA.verifier : TA.suivre}</LienBouton></div>
                </li>
              );
            }
            const g = e.g;
            return (
              <li key={e.cle} className={s.ligne}>
                {gauche(e, initiales(g.prenom, g.nom))}
                <div className={s.corps}>
                  <div className={s.enteteLigne}><span className={s.nom}>{g.prenom} {g.nom}</span>{temps(g.creeLe)}</div>
                  <p className={s.detail}><span className={`${s.point} ${s.pointSignalement}`} aria-hidden="true" />{[TA.typeSignalement, SIG.natures[g.nature], g.message ? `« ${g.message} »` : "", g.managerInactif ? TA.managerInactif : ""].filter(Boolean).join(" · ")}</p>
                  {err && <p role="alert" className={s.erreur}>{err}</p>}
                </div>
                <div className={s.actions}>
                  <Bouton disabled={occupe === e.cle} onClick={() => differer([e.cle], TA.valideePour(g.prenom), () => prendre(g))}>{TA.priseEnCompte}</Bouton>
                  <Link href={`/collaborateurs/${g.idCollaborateur}`} className={s.lien}>{TA.ouvrirFiche}</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {refus && (
        <FenetreConfirmation titre={ECRAN.refuserTitre(refus.c.demandeur.prenom)} libelleConfirmer={ECRAN.refuser} danger libelleAnnuler={ECRAN.neRienRefuser}
          enCours={occupe === `a-${refus.c.id}`} onAnnuler={() => setRefus(null)} onConfirmer={() => void refuserAbsence()}>
          <div className={s.page}>
            <label>{ECRAN.motifRefus} *
              <select value={refus.motif} onChange={(ev) => setRefus({ ...refus, motif: ev.target.value, erreur: null })}>
                <option value="">—</option>
                {MOTIFS_REFUS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </label>
            <label>{ECRAN.commentaireRefus}
              <textarea rows={3} maxLength={255} value={refus.commentaire} onChange={(ev) => setRefus({ ...refus, commentaire: ev.target.value })} />
            </label>
            {refus.erreur && <p role="alert" className={s.erreur}>{refus.erreur}</p>}
          </div>
        </FenetreConfirmation>
      )}
      {attente && (
        <div className={s.annulation} role="status">
          <span>{attente}</span>
          <button type="button" className={s.lienAnnuler} onClick={annulerDelai}>{TA.annulerDecision}</button>
        </div>
      )}
      {toast && <Toast type="succes" onFermer={() => setToast(null)}>{toast}</Toast>}
    </div>
  );
}
