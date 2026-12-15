"use client";
/** RB-11 : entretiens d'une candidature : planifier (avertissements non bloquants), marquer réalisé, annuler (RG-REC-23 à 25). */
import { useEffect, useId, useRef, useState } from "react";
import { actionAgendaJour, actionAvertissementsEntretien, actionInterlocuteurs, actionLienVisio, actionPlanifierEntretien, actionStatutEntretien } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { lienVisioAffichage } from "@/lib/recrutement/visio";
import { dateHeure } from "@/lib/format";
import { dateFr } from "@/lib/recrutement/regles";
import type { FicheVue } from "@/lib/recrutement/fiche";
import type { PersonneChoix } from "@/lib/recrutement/offres";
import { DUREES, TYPES_ENTRETIEN } from "@/lib/recrutement/regles";
import { chevauche, decouperLibelle, evaluerDisponibilite, heureFin } from "@/lib/recrutement/evenements-calendrier-regles";
import s from "./recrutement.module.css";
import f from "./filtres.module.css";
import ListeSuggestions, { clavierSuggestions, proprietesCombobox } from "./ListeSuggestions";
import { suggerer, type Suggestion } from "@/lib/recrutement/suggestions";

const STATUT = { planifie: "Planifié", realise: "Réalisé", annule: "Annulé" } as const;

export default function PlanificationEntretien({ fiche, modifiable, recharger, grille, onGrille, peutAnnuler }: { fiche: FicheVue; modifiable: boolean; /** D-226 : annuler un entretien planifié reste possible quand la candidature est refusée. */ peutAnnuler?: boolean; recharger: () => Promise<void>; /** Entretien dont la grille est ouverte (la grille s'affiche à côté de la fiche, gérée par le panneau). */ grille: string | null; onGrille: (id: string | null) => void }) {
  const [ouvert, setOuvert] = useState(false);
  const [annuler, setAnnuler] = useState<string | null>(null);
  const rendezVous = fiche.entretiens.find((e) => e.id === annuler);
  const [message, setMessage] = useState<string | null>(null);

  async function statut(id: string, st: "realise" | "annule") {
    setMessage(null);
    try {
      const r = await actionStatutEntretien(id, st);
      if ("statut" in r && r.statut === "ok") await recharger();
      else setMessage("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché.");
    } catch { setMessage("Oups, ça n'a pas marché : rien n'a été modifié."); }
  }

  const grillesTerminees = new Set((fiche.avis?.avis ?? []).map((x) => x.entretienId));
  return (
    <section aria-labelledby="h-ent" className={s.blocFiche}>
      <h3 id="h-ent">Entretiens</h3>
      {fiche.entretiens.length === 0 ? <EtatVide titre="Aucun entretien." /> : (
        <ul className={s.listeEntretiens}>
          {fiche.entretiens.map((e) => (
            <li key={e.id} className={s.carteEntretien}>
              <header>
                <strong>{e.type}</strong>
                <Badge statut={e.statut === "realise" ? "succes" : e.statut === "annule" ? "neutre" : "info"}>{STATUT[e.statut]}</Badge>
              </header>
              <p className={s.meta}>Le {dateHeure(e.debut)} · {e.dureeMinutes} min</p>
              <p className={s.meta}>Avec {e.interlocuteurs.map((i) => `${i.prenom} ${i.nom}${i.inactif ? " (inactif)" : ""}`).join(", ")}</p>
              {e.lienVisio && lienVisioAffichage(e.lienVisio) && <p className={s.meta}><a className="lien-autonome" href={e.lienVisio} target="_blank" rel="noopener noreferrer">Rejoindre la visio ({lienVisioAffichage(e.lienVisio)})</a></p>}
              {e.aRenseigner && <Banniere statut="attention"><p>À renseigner : l'entretien a-t-il eu lieu ? Marque-le comme réalisé ou annule-le.</p></Banniere>}
              {/* D-309 (lot C, point 18) : entretien passé sans grille terminée : « Remplir la grille » devient l'action principale */}
              {e.statut !== "annule" && (() => {
                const aRemplir = Date.parse(e.debut) < Date.now() && !grillesTerminees.has(e.id);
                return <div className={s.actions}><Bouton variante={aRemplir ? "principal" : "secondaire"} compact onClick={() => onGrille(e.id)}>{aRemplir ? "Remplir la grille" : e.statut === "realise" ? "Voir la grille" : "Grille d'entretien"}</Bouton></div>;
              })()}
              {(modifiable || peutAnnuler) && e.statut === "planifie" && (
                <div className={s.actions}>
                  {modifiable && <Bouton variante="secondaire" compact onClick={() => statut(e.id, "realise")}>Marquer comme réalisé</Bouton>}
                  <Bouton variante="discret" compact onClick={() => setAnnuler(e.id)}>Annuler l'entretien</Bouton>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
      {!modifiable && <p className="legende">Tu ne peux plus planifier d'entretien : la candidature est « {fiche.colonne} ».</p>}
      {ouvert && <FormulaireEntretien carteId={fiche.id} onFermer={() => setOuvert(false)} onFait={async () => { setOuvert(false); await recharger(); }} />}
      {annuler && rendezVous && (
        <FenetreConfirmation titre="Annuler cet entretien ?" libelleConfirmer="Annuler l'entretien" libelleAnnuler="Garder l’entretien" danger onAnnuler={() => setAnnuler(null)} onConfirmer={async () => { const id = annuler; setAnnuler(null); await statut(id, "annule"); }}>
          <p><strong>{fiche.prenom} {fiche.nom}</strong> · {rendezVous.type}</p>
          <p>{dateHeure(rendezVous.debut)} · {rendezVous.dureeMinutes} min</p>
          <p>Ce rendez-vous disparaîtra du calendrier. Pense à prévenir les participants, aucun message automatique ne sera envoyé.</p>
        </FenetreConfirmation>
      )}
    </section>
  );
}

export function FormulaireEntretien({ carteId, onFermer, onFait, initial, dejaPasse = false }: { carteId: string; onFermer: () => void; onFait: (idEntretien?: string) => Promise<void>; /** D-246 : enregistre un entretien DÉJÀ passé pour en remplir la grille (date du jour proposée, grille ouverte ensuite). */ dejaPasse?: boolean; /** D-226 : date et heure choisies dans le calendrier. */ initial?: { date: string; heure: string } }) {
  const [personnes, setPersonnes] = useState<PersonneChoix[]>([]);
  const [v, setV] = useState({ type: "", date: initial?.date ?? (dejaPasse ? new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }) : ""), heure: initial?.heure ?? "", duree: "45", visio: "" });
  const [choisis, setChoisis] = useState<number[]>([]);
  // D-210 : la personne RH qui planifie est ajoutée d'office (et ne se retire pas) ; sans saisie, seul le manager de l'offre est suggéré ; on trouve les autres en tapant
  const [dOffice, setDOffice] = useState<number[]>([]);
  const [suggeres, setSuggeres] = useState<number[]>([]);
  const [texteInter, setTexteInter] = useState("");
  const [actif, setActif] = useState(-1);
  const [fermee, setFermee] = useState(false);
  const idListeInter = useId();
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const refErreur = useRef<HTMLDivElement>(null);
  const [avert, setAvert] = useState<string[]>([]);
  // D-203 : agenda du jour choisi (entretiens et événements), pour voir ses disponibilités en planifiant
  const [agenda, setAgenda] = useState<{ jour: string; lignes: { heure: string; dureeMinutes: number; libelle: string; genre: string }[] } | null>(null);
  const [occupe, setOccupe] = useState(false);
  useEffect(() => { actionInterlocuteurs(carteId).then((r) => { if (r.statut === "ok") { setPersonnes(r.personnes); setDOffice(r.parDefaut); setSuggeres(r.suggeres); setChoisis((c) => (c.length ? c : r.parDefaut)); } }).catch(() => setGlobal("La liste des interlocuteurs n'a pas pu être chargée.")); }, [carteId]);
  useEffect(() => {
    if (!v.date) { setAgenda(null); return; }
    let actif = true;
    actionAgendaJour(v.date).then((r) => { if (actif && "statut" in r && r.statut === "ok") setAgenda({ jour: r.jour, lignes: r.lignes }); else if (actif) setAgenda(null); }).catch(() => { if (actif) setAgenda(null); });
    return () => { actif = false; };
  }, [v.date]);
  useEffect(() => {
    if (!v.date || choisis.length === 0) { setAvert([]); return; }
    let actif = true;
    actionAvertissementsEntretien(carteId, v.date, choisis).then((r) => { if (actif && r.statut === "ok") setAvert(r.avertissements); }).catch(() => {});
    return () => { actif = false; };
  }, [carteId, v.date, choisis]);
  // D-233 : le message d'échec reste visible même si la fenêtre a défilé
  useEffect(() => { if (global) refErreur.current?.scrollIntoView({ block: "nearest" }); }, [global]);
  const nom = (id: number) => { const p = personnes.find((x) => x.id === id); return p ? `${p.prenom} ${p.nom}` : String(id); };
  return (
    <FenetreConfirmation
      titre={dejaPasse ? "Remplir la grille d'un entretien déjà passé" : "Planifier un entretien"} libelleConfirmer={dejaPasse ? "Enregistrer et ouvrir la grille" : "Planifier"} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={onFermer}
      onConfirmer={async () => {
        setOccupe(true); setErreurs({}); setGlobal(null);
        try {
          const r = await actionPlanifierEntretien(carteId, { type: v.type, date: v.date, heure: v.heure, duree: Number(v.duree), interlocuteurs: choisis });
          if ("statut" in r && r.statut === "ok") {
            // D-178 : le lien de visio s'enregistre juste après la planification (il est facultatif ; en cas d'erreur, l'entretien est planifié et le lien se corrige ensuite)
            if (v.type === "Visio" && v.visio.trim()) await actionLienVisio(r.id, v.visio.trim()).catch(() => null);
            await onFait(r.id); return;
          }
          if ("statut" in r && r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
          else setGlobal("Oups, ça n'a pas marché : rien n'a été planifié. Vérifie ta connexion, puis réessaie.");
        } catch { setGlobal("Oups, ça n'a pas marché : rien n'a été planifié."); }
        finally { setOccupe(false); }
      }}
    >
      <div className={s.formulaire}>
        {global && <Banniere statut="erreur" ref={refErreur} tabIndex={-1}><p>{global}</p></Banniere>}
        <Selecteur id="e-type" libelle="Type d'entretien" value={v.type} onChange={(e) => setV({ ...v, type: e.target.value })} erreur={erreurs.type}>
          <option value="">À choisir</option>{TYPES_ENTRETIEN.map((t) => <option key={t}>{t}</option>)}
        </Selecteur>
        <div className={s.grille2}>
          <Champ id="e-date" type="date" libelle="Date" value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} erreur={erreurs.date} />
          <Champ id="e-heure" type="time" libelle="Heure de début (Paris)" erreur={erreurs.heure} value={v.heure} onChange={(e) => setV({ ...v, heure: e.target.value })} />
        </div>
        {v.type === "Visio" && <Champ id="e-visio" libelle="Lien de visio (facultatif)" value={v.visio} onChange={(e) => setV({ ...v, visio: e.target.value })} placeholder="https://" aide="Commence par https://. Le lien est visible du service RH et du manager de l'offre." />}
        <Selecteur id="e-duree" libelle="Durée" value={v.duree} onChange={(e) => setV({ ...v, duree: e.target.value })} erreur={erreurs.duree}>
          {DUREES.map((d) => <option key={d} value={d}>{d} minutes</option>)}
        </Selecteur>
        {avert.map((a) => <Banniere key={a} statut="attention"><p>{a}</p></Banniere>)}
        {agenda && (() => {
          const duree = Number(v.duree) || 45;
          const dispo = evaluerDisponibilite(v.heure, duree, agenda.lignes);
          return (
            <section className={s.blocFiche} aria-label="Mon agenda du jour">
              <h4>Mon agenda du {dateFr(agenda.jour)}</h4>
              {/* D-203 : état de disponibilité du créneau choisi, annoncé à chaque changement de date, d'heure ou de durée */}
              <div aria-live="polite" aria-atomic="true">
                {dispo.etat === "dispo" && <Banniere statut="succes"><p><strong>Tu es dispo</strong> de {v.heure} à {heureFin(v.heure, duree)}.</p></Banniere>}
                {dispo.etat === "pas_dispo" && (
                  <Banniere statut="attention">
                    <p><strong>Tu n&apos;es pas dispo</strong> de {v.heure} à {heureFin(v.heure, duree)}.</p>
                    {dispo.conflits.map((c, i) => { const d = decouperLibelle(c.libelle, c.genre); return <p key={i}>Chevauche {c.heure}-{c.fin} · {d.nature ? `${d.nature} : ` : ""}{d.objet}</p>; })}
                  </Banniere>
                )}
                {dispo.etat === "incomplet" && <p className="legende">Choisis une heure de début pour voir si tu es dispo.</p>}
              </div>
              {agenda.lignes.length === 0 ? <p className="legende">Rien de prévu ce jour-là.</p> : (
                <ul className={s.agendaJour}>
                  {agenda.lignes.map((l, i) => {
                    const conflit = dispo.etat === "pas_dispo" && chevauche(v.heure, duree, l);
                    const d = decouperLibelle(l.libelle, l.genre);
                    return (
                      <li key={i} className={conflit ? s.agendaConflit : undefined}>
                        <span className={s.agendaHeure}>{l.heure} – {heureFin(l.heure, l.dureeMinutes)}</span>
                        <span className={s.agendaObjet}>{d.objet}{d.nature && <> <Badge statut="neutre" icone={null}>{d.nature}</Badge></>}{!d.nature && l.genre === "evenement" && <> <Badge statut="neutre" icone={null}>Événement</Badge></>}{conflit && <strong> · chevauche ton créneau</strong>}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })()}
        <div className={s.pile}>
          {(() => {
            const options: Suggestion[] = personnes.map((p) => ({ groupe: p.service || "Collaborateur", valeur: String(p.id), libelle: `${p.prenom} ${p.nom} (${p.service})` }));
            const dejaCles = choisis.map((id) => { const p = personnes.find((x) => x.id === id); return `${p?.service || "Collaborateur"}:${id}`; });
            const vide = texteInter.trim() === "";
            const liste: Suggestion[] = fermee ? [] : vide
              ? suggeres.filter((id) => !choisis.includes(id)).map((id) => ({ groupe: "Manager de l'offre", valeur: String(id), libelle: (options.find((o) => o.valeur === String(id))?.libelle ?? String(id)) }))
              : suggerer(texteInter, options, dejaCles);
            const choisir = (o: Suggestion) => { if (choisis.length < 5 && !choisis.includes(Number(o.valeur))) setChoisis([...choisis, Number(o.valeur)]); setTexteInter(""); setActif(-1); setFermee(false); };
            return (
              <div className={f.champBarreForm}>
                <Champ
                  id="e-inter" libelle="Interlocuteurs (1 à 5)" placeholder="Tape un prénom ou un nom pour ajouter quelqu'un" value={texteInter} maxLength={50} autoComplete="off" spellCheck={false}
                  erreur={erreurs.interlocuteurs}
                  onChange={(x) => { setTexteInter(x.target.value); setActif(-1); setFermee(false); }}
                  onFocus={() => setFermee(false)} onClick={() => setFermee(false)}
                  onBlur={() => setTimeout(() => setFermee(true), 150)}
                  onKeyDown={(x) => { if (clavierSuggestions(x, liste.length, actif, setActif, (i) => choisir(liste[i]), () => setFermee(true))) return; if (x.key === "Enter") x.preventDefault(); }}
                  {...proprietesCombobox(idListeInter, liste.length > 0, actif)}
                />
                <ListeSuggestions id={idListeInter} suggestions={liste} active={actif} onChoisir={choisir} titre={vide ? "Manager de l'offre" : "Personnes trouvées"} />
              </div>
            );
          })()}
          <ul className={s.pastilles}>
            {choisis.map((id) => <li key={id}><Badge statut="neutre">{nom(id)}{dOffice.includes(id) ? " (RH, d'office)" : ""}</Badge>{!dOffice.includes(id) && <Bouton variante="discret" compact onClick={() => setChoisis(choisis.filter((x) => x !== id))} aria-label={`Retirer ${nom(id)}`}>×</Bouton>}</li>)}
          </ul>
        </div>
      </div>
    </FenetreConfirmation>
  );
}
