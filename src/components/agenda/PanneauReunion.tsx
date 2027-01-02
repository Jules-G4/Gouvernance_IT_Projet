"use client";
/**
 * Panneau d'une réunion (D-693, RG-CAL-06 à 12) : créer, modifier, lire, répondre, annuler. N'envoie que des choix ;
 * les droits, les dates et le conflit de salle sont vérifiés par le serveur.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { actionAnnulerReunion, actionDisponibilites, actionEnregistrerReunion, actionRepondreReunion } from "@/app/(app)/calendrier/actions";
import { Badge, Banniere, Bouton, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import ChoixPersonne from "@/components/ui/ChoixPersonne";
import { PanneauLateral } from "@/components/ui/interactifs";
import { ajouterJours } from "@/lib/absences/calendrier";
import { jourLong } from "@/lib/agenda/regles";
import { AUTRE_LIEU, LIBELLE_REPONSE, messageReunion, SANS_LIEU, type Reponse, type ReunionVue } from "@/lib/agenda/reunions-regles";
import type { ReponseReunion } from "@/lib/agenda/reunions";
import s from "./agenda.module.css";
import { rendreFocus } from "./fermeture";

const HEURES = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);
const STATUT: Record<Reponse, "succes" | "erreur" | "attention"> = { acceptee: "succes", refusee: "erreur", en_attente: "attention" };
type Choix = { salles: string[]; personnes: { id: number; libelle: string }[] };

export default function PanneauReunion({ nouvelle, reunion, choix, retour, aujourdhui, date, depart }: {
  depart?: { jour?: string; debut?: string; fin?: string }; nouvelle: boolean; reunion: ReunionVue | null; choix: Choix | null; retour: string; aujourdhui: string; date: string;
}) {
  const router = useRouter();
  const [modifier, setModifier] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  // D-709 : un clic sur un jour passé ouvre quand même la fenêtre ; la date proposée est alors le lendemain d'aujourd'hui (on ne planifie pas dans le passé)
  const passe = nouvelle && !!depart?.jour && depart.jour < aujourdhui ? depart.jour : null;
  const demain = ajouterJours(aujourdhui, 1);
  const [f, setF] = useState({
    titre: reunion?.titre ?? "", jour: reunion?.jour ?? (passe ? demain : depart?.jour) ?? (date > aujourdhui ? date : aujourdhui), debut: reunion?.debut ?? depart?.debut ?? "10:00", fin: reunion?.fin ?? depart?.fin ?? "11:00",
    lieu: reunion?.salle ?? (reunion?.autreLieu ? AUTRE_LIEU : SANS_LIEU), autre: reunion?.autreLieu ?? "", description: reunion?.description ?? "",
    invites: reunion?.invites.map((i) => i.id) ?? ([] as number[]),
  });
  // RG-CAL-21 : vérifié à chaque changement de date, d'heure ou d'invités ; une réponse d'un ancien créneau est ignorée
  const invitesCle = f.invites.join(",");
  const cle = `${f.jour} ${f.debut} ${f.fin} ${invitesCle}`;
  const [dispo, setDispo] = useState<{ cle: string; pris: number[] } | null>(null);
  const saisir = !!choix && (nouvelle || modifier);
  useEffect(() => {
    if (!saisir || !invitesCle) return;
    let actuel = true;
    actionDisponibilites({ jour: f.jour, debut: f.debut, fin: f.fin, invites: invitesCle.split(","), reunion: reunion?.id ?? null })
      .then((pris) => { if (actuel) setDispo(pris ? { cle, pris } : null); })
      .catch(() => { if (actuel) setDispo(null); });
    return () => { actuel = false; };
  }, [saisir, cle, invitesCle, f.jour, f.debut, f.fin, reunion?.id]);
  const verifie = dispo?.cle === cle ? dispo.pris : null;
  const champ = (cle: "titre" | "jour" | "debut" | "fin" | "lieu" | "autre" | "description") => (e: { target: { value: string } }) => { setF({ ...f, [cle]: e.target.value }); setErreur(null); };
  // D-709 : le panneau disparaît au clic, sans attendre que le serveur ait recalculé le calendrier
  const [ferme, setFerme] = useState(false);
  const fermer = () => { setFerme(true); rendreFocus(); router.push(retour, { scroll: false }); };

  async function agir(action: () => Promise<ReponseReunion>, apres: (r: { jour?: string }) => void) {
    setErreur(null);
    const r = await action();
    if (r.statut === "echec") setErreur(r.message);
    else apres(r);
  }
  const rafraichir = () => { setModifier(false); setConfirmer(false); router.refresh(); };

  const formulaire = choix && (nouvelle || modifier);
  const titre = nouvelle ? "Nouvelle réunion" : !reunion ? "Réunion" : modifier ? "Modifier la réunion" : reunion.titre;
  const nomDe = (id: number) => choix?.personnes.find((p) => p.id === id)?.libelle ?? reunion?.invites.find((i) => i.id === id)?.nom ?? "";

  if (ferme) return null;
  return (
    <PanneauLateral titre={titre} libelleFermer="Fermer" onFermer={fermer}>
      <div className={s.panneau}>
        {erreur && <Banniere statut="erreur">{erreur}</Banniere>}
        {!nouvelle && !reunion && <p>{messageReunion("AGENDA_INTROUVABLE")}</p>}
        {formulaire && (
          <form className={s.formulaire} onSubmit={(e) => e.preventDefault()}>
            {passe && f.jour === demain && <Banniere statut="attention">{`Le ${jourLong(passe)} est passé : la date proposée est demain. Change-la si besoin.`}</Banniere>}
            <Champ id="reu-titre" libelle="Titre" value={f.titre} onChange={champ("titre")} maxLength={100} obligatoire />
            <div className={s.creneau}>
              <Champ id="reu-date" libelle="Date" type="date" aide="" value={f.jour} min={aujourdhui} max="2027-12-31" onChange={champ("jour")} />
              <Selecteur id="reu-debut" libelle="Début" ordreFixe value={f.debut} onChange={champ("debut")}>{HEURES.map((h) => <option key={h}>{h}</option>)}</Selecteur>
              <Selecteur id="reu-fin" libelle="Fin" ordreFixe value={f.fin} onChange={champ("fin")}>{HEURES.map((h) => <option key={h}>{h}</option>)}</Selecteur>
            </div>
            <Selecteur id="reu-lieu" libelle="Lieu" ordreFixe value={f.lieu} onChange={champ("lieu")}>
              <option value={SANS_LIEU}>Aucun</option>
              {choix.salles.map((n) => <option key={n} value={n}>{n}</option>)}
              <option value={AUTRE_LIEU}>Autre lieu</option>
            </Selecteur>
            {f.lieu === AUTRE_LIEU && <Champ id="reu-autre" libelle="Nom du lieu ou lien visio" value={f.autre} onChange={champ("autre")} maxLength={100} />}
            <ChoixPersonne
              id="reu-invites" apresSaisie libelle="Inviter" value="" options={choix.personnes.filter((p) => !f.invites.includes(p.id))}
              onChange={(id) => { if (id && f.invites.length < 30) setF((x) => ({ ...x, invites: [...x.invites, Number(id)] })); }}
            />
            {f.invites.length > 0 && (
              <ul className={s.invites} aria-label="Personnes invitées">
                {f.invites.map((id) => (
                  <li key={id}>
                    <Bouton variante="secondaire" compact aria-label={`Retirer ${nomDe(id)}`} onClick={() => setF((x) => ({ ...x, invites: x.invites.filter((i) => i !== id) }))}>{nomDe(id)} ×</Bouton>
                    {verifie && <Badge statut={verifie.includes(id) ? "attention" : "succes"}>{verifie.includes(id) ? "Pas disponible" : "Disponible"}</Badge>}
                  </li>
                ))}
              </ul>
            )}
            <p className={s.note} role="status">{verifie && verifie.length > 0 ? `Pas disponible à cette heure : ${verifie.map(nomDe).join(", ")}. Tu peux quand même envoyer l'invitation.` : ""}</p>
            <ZoneTexte id="reu-desc" libelle="Description (facultatif)" aide="N'écris ni motif d'absence, ni nom de candidat, ni évaluation." value={f.description} onChange={champ("description")} maxLength={255} />
            {modifier && <p className={s.note}>Si tu changes la date ou l&apos;heure, les invités devront répondre à nouveau.</p>}
            <div className={s.actions}>
              {/* hors de la transition du bouton, sinon la fermeture attend la fin de la navigation */}
              <Bouton variante="secondaire" onClick={() => { setTimeout(modifier ? () => setModifier(false) : fermer); }}>Fermer</Bouton>
              <Bouton onClick={() => agir(() => actionEnregistrerReunion({ id: reunion?.id ?? null, ...f }), (r) => (nouvelle ? router.push(`/calendrier?vue=semaine&date=${r.jour ?? f.jour}`) : rafraichir()))}>
                {f.invites.length ? "Inviter et enregistrer" : "Enregistrer"}
              </Bouton>
            </div>
          </form>
        )}
        {reunion && !modifier && (
          <>
            <p className={s.quand}>{jourLong(reunion.jour)} {reunion.jour.slice(0, 4)}, {reunion.debut}–{reunion.fin}{reunion.lieu && <><br />{reunion.lieu}</>}</p>
            {reunion.description && <p>{reunion.description}</p>}
            {reunion.annulee && <Badge statut="erreur">Annulée</Badge>}
            <dl className={s.personnes}>
              {!reunion.jeSuisOrganisateur && <div><dt>Organisée par</dt><dd>{reunion.organisateur}</dd></div>}
              {reunion.invites.map((i) => (
                <div key={i.id}><dt>{i.moi ? "Toi" : i.nom}</dt><dd>{i.reponse && <Badge statut={STATUT[i.reponse]}>{LIBELLE_REPONSE[i.reponse]}</Badge>}</dd></div>
              ))}
            </dl>
            {!reunion.annulee && !reunion.commencee && (
              reunion.jeSuisOrganisateur ? (
                confirmer ? (
                  <div className={s.actions}>
                    <p>Annuler « {reunion.titre} » ? Les invités verront qu&apos;elle est annulée.</p>
                    <Bouton variante="secondaire" onClick={() => setConfirmer(false)}>Garder</Bouton>
                    <Bouton variante="danger" onClick={() => agir(() => actionAnnulerReunion(reunion.id), rafraichir)}>Confirmer l&apos;annulation</Bouton>
                  </div>
                ) : (
                  <div className={s.actions}>
                    <Bouton variante="secondaire" onClick={() => setConfirmer(true)}>Annuler la réunion</Bouton>
                    <Bouton onClick={() => setModifier(true)}>Modifier</Bouton>
                  </div>
                )
              ) : (
                <div className={s.actions}>
                  <Bouton variante="secondaire" aria-pressed={reunion.maReponse === "refusee"} onClick={() => agir(() => actionRepondreReunion(reunion.id, "refusee"), rafraichir)}>Refuser</Bouton>
                  <Bouton aria-pressed={reunion.maReponse === "acceptee"} onClick={() => agir(() => actionRepondreReunion(reunion.id, "acceptee"), rafraichir)}>Accepter</Bouton>
                </div>
              )
            )}
          </>
        )}
      </div>
    </PanneauLateral>
  );
}
