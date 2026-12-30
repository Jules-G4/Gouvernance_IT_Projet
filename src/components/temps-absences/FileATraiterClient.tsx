"use client";
/**
 * File unique « À valider » (RG-GTA-221) : absences, feuilles de temps et signalements dans une même liste, un avatar, une ligne de texte, des chiffres utiles.
 * Action principale « Valider » (« Pris en compte » pour un signalement), lien « Refuser » (absence) ou « Renvoyer » (feuille). Aucune règle ici :
 * chaque action rappelle le serveur, qui recalcule le droit, la durée et le solde.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  | { sorte: "arret"; cle: string; a: ArretAVerifier };

const initiales = (prenom: string, nom: string) => `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();

export type ArretAVerifier = { id: string; personne: string; envoyeeLe: string | null; depose: boolean };

export default function FileATraiterClient({ cartes, feuilles, signalements, arrets = [], remplacements, repli }: {
  cartes: CarteDemande[]; feuilles: FeuilleAValider[]; signalements: SignalementRecu[]; /** RG-GTA-227 : justificatifs d'arrêt à vérifier (RH). */ arrets?: ArretAVerifier[]; remplacements: BanniereDelegation[]; repli: string[];
}) {
  const routeur = useRouter();
  const [faits, setFaits] = useState<Set<string>>(new Set());
  const [occupe, setOccupe] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [refus, setRefus] = useState<{ c: CarteDemande; motif: string; commentaire: string; erreur: string | null } | null>(null);
  const [renvoi, setRenvoi] = useState<{ id: string; motif: string } | null>(null);

  const elements: Element[] = [
    ...cartes.map((c): Element => ({ sorte: "absence", cle: `a-${c.id}`, c })),
    ...feuilles.map((f): Element => ({ sorte: "feuille", cle: `f-${f.id}`, f })),
    ...arrets.map((a): Element => ({ sorte: "arret", cle: `r-${a.id}`, a })),
    ...signalements.filter((g) => g.statut === "nouveau").map((g): Element => ({ sorte: "signalement", cle: `s-${g.id}`, g })),
  ];
  const restants = elements.filter((e) => !faits.has(e.cle));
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
                  <span className={s.avatar} aria-hidden="true">{initiales(c.demandeur.prenom, c.demandeur.nom)}</span>
                  <div className={s.corps}>
                    <span className={s.nom}>{c.demandeur.prenom} {c.demandeur.nom}</span>
                    <p className={s.detail}><span className={`${s.point} ${s.pointAbsence}`} aria-hidden="true" />{detail}</p>
                    {err && <p role="alert" className={s.erreur}>{err}</p>}
                  </div>
                  <div className={s.actions}>
                    <Bouton disabled={occupe === e.cle} onClick={() => void validerAbsence(c)}>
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
                  <span className={s.avatar} aria-hidden="true">{initiales(f.prenom, f.nom)}</span>
                  <div className={s.corps}>
                    <span className={s.nom}>{f.prenom} {f.nom}</span>
                    <p className={s.detail}><span className={`${s.point} ${s.pointFeuille}`} aria-hidden="true" />
                      {[TA.typeFeuille, `semaine du ${dateFr(f.semaine)}`,
                        forfait ? TA.prevuRealise(joursTexte(f.totaux.prevuJours), joursTexte(f.totaux.realiseJours)) : TA.prevuRealise(heuresTexte(f.totaux.prevuHeures), heuresTexte(f.totaux.realiseHeures)),
                        !forfait && Math.abs(ecart) > 0.04 ? TA.ecart(heuresTexte(ecart)) : forfait ? "" : "aucun écart", f.managerInactif ? TA.managerInactif : ""].filter(Boolean).join(" · ")}
                    </p>
                    {err && <p role="alert" className={s.erreur}>{err}</p>}
                  </div>
                  <div className={s.actions}>
                    <Bouton disabled={occupe === e.cle} onClick={() => void deciderFeuille(f, "valider", null)}>{TA.valider}</Bouton>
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
            if (e.sorte === "arret") {
              const a = e.a; const [prenom, ...reste] = a.personne.split(" ");
              return (
                <li key={e.cle} className={s.ligne}>
                  <span className={s.avatar} aria-hidden="true">{initiales(prenom ?? "", reste.join(" "))}</span>
                  <div className={s.corps}>
                    <span className={s.nom}>{a.personne}</span>
                    <p className={s.detail}><span className={`${s.point} ${s.pointArret}`} aria-hidden="true" />{[TA.typeArret, a.depose ? TA.justificatifDepose : TA.aucunJustificatif, a.envoyeeLe ? TA.demandeEnvoyeeLe(dateFr(a.envoyeeLe.slice(0, 10))) : ""].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className={s.actions}><LienBouton href={`/absences/demande/${a.id}`}>{a.depose ? TA.verifier : TA.suivre}</LienBouton></div>
                </li>
              );
            }
            const g = e.g;
            return (
              <li key={e.cle} className={s.ligne}>
                <span className={s.avatar} aria-hidden="true">{initiales(g.prenom, g.nom)}</span>
                <div className={s.corps}>
                  <span className={s.nom}>{g.prenom} {g.nom}</span>
                  <p className={s.detail}><span className={`${s.point} ${s.pointSignalement}`} aria-hidden="true" />{[TA.typeSignalement, SIG.natures[g.nature], g.message ? `« ${g.message} »` : "", g.managerInactif ? TA.managerInactif : ""].filter(Boolean).join(" · ")}</p>
                  {err && <p role="alert" className={s.erreur}>{err}</p>}
                </div>
                <div className={s.actions}>
                  <Bouton disabled={occupe === e.cle} onClick={() => void prendre(g)}>{TA.priseEnCompte}</Bouton>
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
      {toast && <Toast type="succes" onFermer={() => setToast(null)}>{toast}</Toast>}
    </div>
  );
}
