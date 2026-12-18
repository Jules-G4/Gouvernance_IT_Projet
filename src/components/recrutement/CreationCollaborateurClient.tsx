"use client";
/** RB-15 : formulaire « Créer le collaborateur » (D-071). Rien n'est créé tant que la confirmation n'est pas donnée. */
import { useState } from "react";
import ChoixPersonne from "@/components/ui/ChoixPersonne";
import { actionCreerCollaborateur } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Champ, Choix, LienBouton, Selecteur } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import type { FormulaireCreation } from "@/lib/recrutement/onboarding";
import { dateDuJourParis } from "@/lib/import/outils";
import { DOMAINE_EMAIL_AUTO, racineEmailAuto } from "@/lib/recrutement/creation";
import { dateFr, NIVEAUX } from "@/lib/recrutement/regles";
import { mensuelDepuisHoraire, messageSmic, phraseConversion, saisieApresBascule } from "@/lib/recrutement/smic";
import s from "./recrutement.module.css";

export default function CreationCollaborateurClient({ f }: { f: FormulaireCreation }) {
  const [v, setV] = useState({
    nom: f.nom, prenom: f.prenom, email: "" /* jamais l'adresse personnelle du candidat : adresse pro automatique (D-190, D-299) */, dateNaissance: "", salaire: f.salaireSuggere ?? "", /* D-420 : repris de la grille (négociation de salaire), modifiable */ modeSalaire: "mois", taux: "1,0", soldeCp: "0,0", soldeRtt: "0,0", niveau: f.niveau,
    intitule: f.intitule, competences: f.competences.replaceAll("|", ", "), niveauFormation: "", dateFinContrat: "", idManager: "", sansManager: false,
  });
  const [confirmer, setConfirmer] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [fait, setFait] = useState<{ id: number; actif: boolean; arrivee: string; avertissements: string[]; acces: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));
  // RG-REC-51 : conversion affichée avant validation ; RG-REC-50 : message du plancher dès la saisie (le serveur recontrôle tout)
  const nb = (t: string) => (/^\d+([.,]\d+)?$/.test(t.trim()) ? Number(t.trim().replace(",", ".")) : NaN);
  const tx = nb(v.taux);
  const val = nb(v.salaire);
  const conversion = v.modeSalaire === "heure" && val > 0 && tx > 0 && tx <= 1 ? { phrase: phraseConversion(val, tx), mensuel: mensuelDepuisHoraire(val, tx) } : null;
  const smic = val > 0 && tx > 0 && tx <= 1 ? messageSmic({ typeContrat: f.contrat, arrivee: f.arrivee, taux: tx, salaireMensuel: conversion ? conversion.mensuel : val }) : null;
  const champ = (k: keyof typeof v, libelle: string, o: { type?: string; aide?: string; lecture?: boolean; obligatoire?: boolean } = {}) => (
    <Champ id={`f-${k}`} type={o.type ?? "text"} libelle={libelle} obligatoire={o.obligatoire} aide={o.aide} erreur={erreurs[k] ?? (k === "salaire" ? smic ?? undefined : undefined)} value={String(v[k])} readOnly={o.lecture} disabled={o.lecture} onChange={(e) => maj(k, e.target.value)} />
  );

  async function creer() {
    setOccupe(true); setErreurs({}); setGlobal(null);
    try {
      const r = await actionCreerCollaborateur(f.onboardingId, { ...v, confirmeSansManager: v.sansManager, confirmation: true });
      if ("statut" in r && r.statut === "ok") { setFait({ id: r.id, actif: r.actif, arrivee: r.arrivee, avertissements: r.avertissements, acces: r.acces }); setConfirmer(false); return; }
      setConfirmer(false);
      if ("statut" in r && r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
      else setGlobal("Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé.");
    } catch { setConfirmer(false); setGlobal("Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé."); }
    finally { setOccupe(false); }
  }

  if (fait) {
    return (
      <div className={s.pile}>
        {fait.acces === "echec" && <Banniere statut="attention"><p>Les accès n&apos;ont pas pu être envoyés. Renvoie-les depuis le dossier d&apos;arrivée de la fiche d&apos;onboarding.</p></Banniere>}
        <Banniere statut="succes" titre="C'est créé !">
          <p>La fiche {fait.id} de {f.prenom} {f.nom} existe.{fait.actif ? " Son compte est actif." : ` Son compte est actif, limité à « Mon arrivée » (dépôt des documents) jusqu'au ${dateFr(fait.arrivee)} ; accès complet le jour de son arrivée.`}</p>
          {fait.avertissements.map((a) => <p key={a}>{a}</p>)}
          {fait.acces === "reel" && <p>Le lien d&apos;activation et le code sont partis à son adresse personnelle.</p>}
          {fait.acces === "demo" && <p>Mode démonstration : le lien d&apos;activation et le code sont dans la boîte d&apos;envoi de démonstration du dossier d&apos;arrivée (aucun envoi réel).</p>}
          {fait.acces === "sans_objet" && <p>Le mot de passe de démonstration commun est indiqué dans le README.</p>}
        </Banniere>
        <div className={s.actions}>
          <LienBouton href={`/onboarding/${f.onboardingId}`}>Retour à l'onboarding</LienBouton>
          <LienBouton href={`/collaborateurs/${fait.id}`} variante="secondaire">Ouvrir la fiche collaborateur</LienBouton>
        </div>
      </div>
    );
  }
  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); if (smic) { document.getElementById("f-salaire")?.focus(); return; } /* D-567 : sous le SMIC, la validation est bloquée (le serveur refuse aussi) */ setConfirmer(true); }} noValidate>
      <h1>Créer le collaborateur</h1>
      <p className="legende">Rien n'est créé avant ta validation. Les champs grisés viennent de l'offre.</p>
      {global && <Banniere statut="erreur"><p>{global}</p></Banniere>}
      <div className={s.grille2}>
        {champ("nom", "Nom", { obligatoire: true })}
        {champ("prenom", "Prénom", { obligatoire: true })}
      </div>
      {/* D-358, D-566 : adresse professionnelle calculée automatiquement, grisée et jamais vide ; le serveur la recalcule et la confirme à la création (un numéro est ajouté si elle a été prise entre-temps) */}
      <Champ id="f-ro-email" libelle="Adresse e-mail professionnelle" value={v.prenom === f.prenom && v.nom === f.nom ? f.emailPrevu : v.prenom && v.nom ? `${racineEmailAuto(v.prenom, v.nom)}@${DOMAINE_EMAIL_AUTO}` : f.emailPrevu} disabled readOnly aide="Créée automatiquement (première lettre du prénom + nom@entreprise.fr, avec 1, 2, 3… si elle existe déjà). Elle servira d'identifiant de connexion et est confirmée à la création." />
      <div className={s.grille2}>
        <Champ id="f-ro-embauche" libelle="Date d'embauche" value={dateFr(f.arrivee)} disabled readOnly aria-label="Date d'embauche (date d'arrivée)" />
        <Champ id="f-ro-contrat" libelle="Type de contrat" value={f.contrat} disabled readOnly aria-label="Type de contrat" />
        <Champ id="f-ro-service" libelle="Service" value={f.service} disabled readOnly aria-label="Service" />
        <Champ id="f-ro-profil" libelle="Profil d'accès" value="COLLABORATEUR" disabled readOnly aria-label="Profil d'accès" />
      </div>
      {champ("intitule", "Intitulé du poste", { obligatoire: true })}
      <Selecteur id="f-niveau" libelle="Niveau de classification" value={v.niveau} onChange={(e) => maj("niveau", e.target.value)} erreur={erreurs.niveau}>{NIVEAUX.map((n) => <option key={n}>{n}</option>)}</Selecteur>
      {f.managerInactif ? (
        <div className={s.pile}>
          <Banniere statut="attention"><p>Le manager de l'offre n'est plus actif. Choisis un autre manager.</p></Banniere>
          <ChoixPersonne id="f-manager" libelle="Manager" options={f.managers.map((m) => ({ id: m.id, libelle: `${m.prenom} ${m.nom}` }))} value={String(v.idManager ?? "")} onChange={(id) => maj("idManager", id)} erreur={erreurs.idManager} />
          <Choix checked={v.sansManager} onChange={(e) => setV({ ...v, sansManager: e.target.checked })}>Créer sans manager (ses demandes d'absence iront au service RH)</Choix>
        </div>
      ) : <Champ id="f-ro-manager" libelle="Manager" value={f.managerNom ?? ""} disabled readOnly aria-label="Manager" />}
      <div className={s.grille2}>
        {champ("dateNaissance", "Date de naissance (facultative)", { type: "date", aide: "Facultative : la personne la renseigne dans son parcours d'arrivée." })}
        <Selecteur id="f-modeSalaire" libelle="Saisir le salaire" value={v.modeSalaire} onChange={(e) => setV((x) => ({ ...x, modeSalaire: e.target.value, salaire: saisieApresBascule(x.salaire, x.modeSalaire, e.target.value, x.taux) }))}>
          <option value="mois">Par mois</option><option value="heure">Par heure</option>
        </Selecteur>
        {champ("salaire", v.modeSalaire === "heure" ? "Taux horaire brut (euros)" : "Salaire brut mensuel (euros)", { obligatoire: true, aide: conversion ? conversion.phrase : f.salaireSuggere && v.salaire === f.salaireSuggere ? "Pré-rempli avec le montant noté dans la grille d'entretien (négociation de salaire) : vérifie-le et corrige-le si besoin." : "Deux décimales au plus." })}
        {champ("taux", "Taux de temps de travail", { aide: "Entre 0 et 1, par exemple 0,8." })}
        {champ("dateFinContrat", "Date de fin de contrat (facultatif)", { type: "date" })}
        {champ("soldeCp", f.soldesForces ? `Solde CP (non applicable, ${f.contrat === "Stage" ? "stagiaire" : "freelance"})` : "Solde CP de départ (jours)", { lecture: f.soldesForces })}
        {champ("soldeRtt", f.soldesForces ? "Solde RTT (non applicable)" : "Solde RTT de départ (jours)", { lecture: f.soldesForces })}
      </div>
      {champ("competences", "Compétences clés (facultatif, séparées par des virgules)", { aide: f.competences ? "Reprises du profil du candidat (déclarées et détectées dans le CV) : modifie-les si besoin." : "Aucune compétence dans le profil du candidat : tu peux en saisir ici." })}
      {champ("niveauFormation", "Niveau de formation (facultatif)")}
      <div className={s.actions}>
        <Bouton type="submit" enCours={occupe}>Créer le collaborateur</Bouton>
        <LienBouton href={`/onboarding/${f.onboardingId}`} variante="discret">Compléter plus tard</LienBouton>
      </div>
      {confirmer && (
        <FenetreConfirmation titre={`Créer la fiche et le compte de ${v.prenom} ${v.nom} ?`} libelleConfirmer="Créer" libelleAnnuler="Retour au formulaire" enCours={occupe} onAnnuler={() => setConfirmer(false)} onConfirmer={creer}>
          <ul className={s.liste}>
            <li>Une fiche collaborateur et un compte de connexion (identifiant : {f.emailPrevu || (v.prenom && v.nom ? `${racineEmailAuto(v.prenom, v.nom)}@${DOMAINE_EMAIL_AUTO}, avec un numéro si elle existe déjà` : "créé automatiquement : initiale du prénom + nom@entreprise.fr")}) seront créés ensemble.</li>
            <li>{f.arrivee > dateDuJourParis()
              ? `Le lien d'activation et le code partent tout de suite à son adresse personnelle. Compte actif, limité à « Mon arrivée » (dépôt des documents) jusqu'au ${dateFr(f.arrivee)} ; invisible des managers et accès complet le jour de son arrivée.`
              : "La date d'arrivée est atteinte : compte actif tout de suite, mot de passe de démonstration commun (voir le README)."}</li>
            <li>Un collaborateur ne se supprime pas dans l'application.</li>
          </ul>
        </FenetreConfirmation>
      )}
    </form>
  );
}
