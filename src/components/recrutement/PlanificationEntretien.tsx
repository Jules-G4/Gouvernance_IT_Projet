"use client";
/** RB-11 : entretiens d'une candidature : planifier (avertissements non bloquants), marquer réalisé, annuler (RG-REC-23 à 25). */
import { useEffect, useState } from "react";
import { actionAvertissementsEntretien, actionInterlocuteurs, actionPlanifierEntretien, actionStatutEntretien } from "@/app/(app)/recrutement/actions";
import { Badge, Bouton } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { dateHeure } from "@/lib/format";
import type { FicheVue } from "@/lib/recrutement/fiche";
import type { PersonneChoix } from "@/lib/recrutement/offres";
import { DUREES, TYPES_ENTRETIEN } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

const STATUT = { planifie: "Planifié", realise: "Réalisé", annule: "Annulé" } as const;

export default function PlanificationEntretien({ fiche, modifiable, recharger }: { fiche: FicheVue; modifiable: boolean; recharger: () => Promise<void> }) {
  const [ouvert, setOuvert] = useState(false);
  const [annuler, setAnnuler] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function statut(id: string, st: "realise" | "annule") {
    setMessage(null);
    try {
      const r = await actionStatutEntretien(id, st);
      if ("statut" in r && r.statut === "ok") await recharger();
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été modifié."); }
  }

  return (
    <section aria-labelledby="h-ent">
      <h3 id="h-ent">Entretiens</h3>
      {fiche.entretiens.length === 0 ? <p className={s.vide}>Aucun entretien.</p> : (
        <ul className={s.chronologie}>
          {fiche.entretiens.map((e) => (
            <li key={e.id}>
              <strong>{e.type}</strong> le {dateHeure(e.debut)} ({e.dureeMinutes} min) <Badge statut={e.statut === "realise" ? "succes" : e.statut === "annule" ? "neutre" : "info"}>{STATUT[e.statut]}</Badge>
              {e.aRenseigner && <p className={s.avertissement}>À renseigner : l'entretien a-t-il eu lieu ? Marque-le comme réalisé ou annule-le.</p>}
              <br /><span className={s.meta}>Interlocuteurs : {e.interlocuteurs.map((i) => `${i.prenom} ${i.nom}${i.inactif ? " (inactif)" : ""}`).join(", ")}</span>
              {modifiable && e.statut === "planifie" && (
                <div className={s.actions}>
                  <Bouton variante="secondaire" compact onClick={() => statut(e.id, "realise")}>Marquer comme réalisé</Bouton>
                  <Bouton variante="discret" compact onClick={() => setAnnuler(e.id)}>Annuler l'entretien</Bouton>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {message && <p role="alert" className={s.erreurChamp}>{message}</p>}
      {modifiable ? <Bouton variante="secondaire" compact onClick={() => setOuvert(true)}>Planifier un entretien</Bouton> : <p className={s.aide}>Tu ne peux plus planifier d'entretien : la candidature est « {fiche.colonne} ».</p>}
      {ouvert && <FormulaireEntretien carteId={fiche.id} onFermer={() => setOuvert(false)} onFait={async () => { setOuvert(false); await recharger(); }} />}
      {annuler && (
        <FenetreConfirmation titre="Annuler cet entretien ?" libelleConfirmer="Annuler l'entretien" libelleAnnuler="Ne pas annuler" onAnnuler={() => setAnnuler(null)} onConfirmer={async () => { const id = annuler; setAnnuler(null); await statut(id, "annule"); }}>
          <p>Il disparaîtra du calendrier. Les interlocuteurs ne sont pas prévenus par l'application.</p>
        </FenetreConfirmation>
      )}
    </section>
  );
}

function FormulaireEntretien({ carteId, onFermer, onFait }: { carteId: string; onFermer: () => void; onFait: () => Promise<void> }) {
  const [personnes, setPersonnes] = useState<PersonneChoix[]>([]);
  const [v, setV] = useState({ type: "", date: "", heure: "", duree: "45" });
  const [choisis, setChoisis] = useState<number[]>([]);
  const [ajout, setAjout] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [avert, setAvert] = useState<string[]>([]);
  const [occupe, setOccupe] = useState(false);
  useEffect(() => { actionInterlocuteurs(carteId).then((r) => { if (r.statut === "ok") setPersonnes(r.personnes); }).catch(() => setGlobal("La liste des interlocuteurs n'a pas pu être chargée.")); }, [carteId]);
  useEffect(() => {
    if (!v.date || choisis.length === 0) { setAvert([]); return; }
    let actif = true;
    actionAvertissementsEntretien(carteId, v.date, choisis).then((r) => { if (actif && r.statut === "ok") setAvert(r.avertissements); }).catch(() => {});
    return () => { actif = false; };
  }, [carteId, v.date, choisis]);
  const nom = (id: number) => { const p = personnes.find((x) => x.id === id); return p ? `${p.prenom} ${p.nom}` : String(id); };
  return (
    <FenetreConfirmation
      titre="Planifier un entretien" libelleConfirmer="Planifier" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer}
      onConfirmer={async () => {
        setOccupe(true); setErreurs({}); setGlobal(null);
        try {
          const r = await actionPlanifierEntretien(carteId, { type: v.type, date: v.date, heure: v.heure, duree: Number(v.duree), interlocuteurs: choisis });
          if ("statut" in r && r.statut === "ok") { await onFait(); return; }
          if ("statut" in r && r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
          else setGlobal("Oups, ça n'a pas marché : rien n'a été planifié. Vérifie ta connexion, puis réessaie.");
        } catch { setGlobal("Oups, ça n'a pas marché : rien n'a été planifié."); }
        finally { setOccupe(false); }
      }}
    >
      <div className={s.formulaire}>
        {global && <p className={s.erreurChamp} role="alert">{global}</p>}
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="e-type">Type d'entretien</label>
          <select id="e-type" className={s.choix} value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })}>
            <option value="">À choisir</option>{TYPES_ENTRETIEN.map((t) => <option key={t}>{t}</option>)}
          </select>{erreurs.type && <p className={s.erreurChamp}>{erreurs.type}</p>}
        </div>
        <div className={s.grille2}>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="e-date">Date</label>
            <input id="e-date" type="date" className={s.choix} value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
          </div>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="e-heure">Heure de début</label>
            <input id="e-heure" type="time" className={s.choix} value={v.heure} onChange={(e) => setV({ ...v, heure: e.target.value })} />
          </div>
        </div>
        {erreurs.date && <p className={s.erreurChamp}>{erreurs.date}</p>}
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="e-duree">Durée</label>
          <select id="e-duree" className={s.choix} value={v.duree} onChange={(e) => setV({ ...v, duree: e.target.value })}>
            {DUREES.map((d) => <option key={d} value={d}>{d} minutes</option>)}
          </select>{erreurs.duree && <p className={s.erreurChamp}>{erreurs.duree}</p>}
        </div>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="e-inter">Interlocuteurs (1 à 5)</label>
          <div className={s.actions}>
            <select id="e-inter" className={s.choix} value={ajout} onChange={(e) => setAjout(e.target.value)}>
              <option value="">À choisir</option>
              {personnes.filter((p) => !choisis.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom} ({p.service})</option>)}
            </select>
            <Bouton variante="secondaire" compact disabled={!ajout || choisis.length >= 5} onClick={() => { setChoisis([...choisis, Number(ajout)]); setAjout(""); }}>Ajouter</Bouton>
          </div>
          <ul className={s.pastilles}>
            {choisis.map((id) => <li key={id} className={s.pastille}>{nom(id)} <button type="button" onClick={() => setChoisis(choisis.filter((x) => x !== id))} aria-label={`Retirer ${nom(id)}`}>×</button></li>)}
          </ul>
          {erreurs.interlocuteurs && <p className={s.erreurChamp}>{erreurs.interlocuteurs}</p>}
        </div>
        {avert.map((a) => <p key={a} className={s.avertissement}>{a}</p>)}
      </div>
    </FenetreConfirmation>
  );
}
