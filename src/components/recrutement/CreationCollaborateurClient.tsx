"use client";
/** RB-15 : formulaire « Créer le collaborateur » (D-071). Rien n'est créé tant que la confirmation n'est pas donnée. */
import { useState } from "react";
import { actionCreerCollaborateur } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, LienBouton } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import type { FormulaireCreation } from "@/lib/recrutement/onboarding";
import { dateDuJourParis } from "@/lib/import/outils";
import { dateFr, NIVEAUX } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

export default function CreationCollaborateurClient({ f }: { f: FormulaireCreation }) {
  const [v, setV] = useState({
    nom: f.nom, prenom: f.prenom, email: f.email, dateNaissance: "", salaire: "", taux: "1,0", soldeCp: "0,0", soldeRtt: "0,0", niveau: f.niveau,
    intitule: f.intitule, competences: f.competences.replaceAll("|", ", "), niveauFormation: "", dateFinContrat: "", idManager: "", sansManager: false,
  });
  const [confirmer, setConfirmer] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [fait, setFait] = useState<{ id: number; actif: boolean; arrivee: string; avertissements: string[] } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));
  const champ = (k: keyof typeof v, libelle: string, o: { type?: string; aide?: string; lecture?: boolean; obligatoire?: boolean } = {}) => (
    <div className={s.champ}>
      <label className={s.libelle} htmlFor={`f-${k}`}>{libelle}{o.obligatoire && <> <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></>}</label>
      <input id={`f-${k}`} type={o.type ?? "text"} className={s.choix} value={String(v[k])} readOnly={o.lecture} disabled={o.lecture} onChange={(e) => maj(k, e.target.value)} aria-invalid={!!erreurs[k]} aria-describedby={o.aide ? `a-${k}` : undefined} />
      {o.aide && <p id={`a-${k}`} className={s.aide}>{o.aide}</p>}
      {erreurs[k] && <p className={s.erreurChamp}>{erreurs[k]}</p>}
    </div>
  );

  async function creer() {
    setOccupe(true); setErreurs({}); setGlobal(null);
    try {
      const r = await actionCreerCollaborateur(f.onboardingId, { ...v, confirmeSansManager: v.sansManager, confirmation: true });
      if ("statut" in r && r.statut === "ok") { setFait({ id: r.id, actif: r.actif, arrivee: r.arrivee, avertissements: r.avertissements }); setConfirmer(false); return; }
      setConfirmer(false);
      if ("statut" in r && r.statut === "echec") { setErreurs(r.champs ?? {}); setGlobal(r.message); }
      else setGlobal("Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé.");
    } catch { setConfirmer(false); setGlobal("Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé."); }
    finally { setOccupe(false); }
  }

  if (fait) {
    return (
      <div className={s.pile}>
        <Banniere statut="succes" titre="C'est créé !">
          <p>La fiche {fait.id} de {f.prenom} {f.nom} existe.{fait.actif ? " Son compte est actif." : ` Statut : Inactif — Embauche à venir le ${dateFr(fait.arrivee)}. Elle deviendra active toute seule le jour de son arrivée.`}</p>
          {fait.avertissements.map((a) => <p key={a} className={s.avertissement}>{a}</p>)}
          <p>Le mot de passe de démonstration commun est indiqué dans le README.</p>
        </Banniere>
        <div className={s.actions}>
          <LienBouton href={`/recrutement/onboarding/${f.onboardingId}`}>Retour à la fiche d'onboarding</LienBouton>
          <LienBouton href={`/collaborateurs/${fait.id}`} variante="secondaire">Ouvrir la fiche collaborateur</LienBouton>
        </div>
      </div>
    );
  }
  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); setConfirmer(true); }} noValidate>
      <h1>Créer le collaborateur</h1>
      <p className={s.aide}>Rien n'est créé tant que tu n'as pas validé. Les champs grisés viennent de l'offre : ils ne se modifient pas ici. Cette action crée la fiche ET le compte de connexion.</p>
      {global && <p className={s.erreurs} role="alert">{global}</p>}
      <div className={s.grille2}>
        {champ("nom", "Nom", { obligatoire: true })}
        {champ("prenom", "Prénom", { obligatoire: true })}
      </div>
      {champ("email", "Adresse e-mail professionnelle", { type: "email", obligatoire: true, aide: "Saisis l'adresse professionnelle de la personne : elle servira d'identifiant de connexion." })}
      <div className={s.grille2}>
        <div className={s.champ}><span className={s.libelle}>Date d'embauche</span><input className={s.choix} value={dateFr(f.arrivee)} disabled readOnly aria-label="Date d'embauche (date d'arrivée)" /></div>
        <div className={s.champ}><span className={s.libelle}>Type de contrat</span><input className={s.choix} value={f.contrat} disabled readOnly aria-label="Type de contrat" /></div>
        <div className={s.champ}><span className={s.libelle}>Service</span><input className={s.choix} value={f.service} disabled readOnly aria-label="Service" /></div>
        <div className={s.champ}><span className={s.libelle}>Profil d'accès</span><input className={s.choix} value="COLLABORATEUR" disabled readOnly aria-label="Profil d'accès" /></div>
      </div>
      {champ("intitule", "Intitulé du poste", { obligatoire: true })}
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="f-niveau">Niveau de classification</label>
        <select id="f-niveau" className={s.choix} value={v.niveau} onChange={(e) => maj("niveau", e.target.value)}>{NIVEAUX.map((n) => <option key={n}>{n}</option>)}</select>
        {erreurs.niveau && <p className={s.erreurChamp}>{erreurs.niveau}</p>}
      </div>
      {f.managerInactif ? (
        <div className={s.champ}>
          <p className={s.avertissement}>Le manager de l'offre n'est plus actif. Choisis un autre manager.</p>
          <label className={s.libelle} htmlFor="f-manager">Manager</label>
          <select id="f-manager" className={s.choix} value={v.idManager} onChange={(e) => maj("idManager", e.target.value)}>
            <option value="">À choisir</option>{f.managers.map((m) => <option key={m.id} value={m.id}>{m.prenom} {m.nom}</option>)}
          </select>
          <label><input type="checkbox" checked={v.sansManager} onChange={(e) => setV({ ...v, sansManager: e.target.checked })} /> Créer sans manager (ses demandes d'absence iront au service RH)</label>
          {erreurs.idManager && <p className={s.erreurChamp}>{erreurs.idManager}</p>}
        </div>
      ) : <div className={s.champ}><span className={s.libelle}>Manager</span><input className={s.choix} value={f.managerNom ?? ""} disabled readOnly aria-label="Manager" /></div>}
      <div className={s.grille2}>
        {champ("dateNaissance", "Date de naissance", { type: "date", obligatoire: true })}
        {champ("salaire", "Salaire brut mensuel (euros)", { obligatoire: true, aide: "Deux décimales au plus." })}
        {champ("taux", "Taux de temps de travail", { aide: "Entre 0 et 1, par exemple 0,8." })}
        {champ("dateFinContrat", "Date de fin de contrat (facultatif)", { type: "date" })}
        {champ("soldeCp", f.soldesForces ? `Solde CP (non applicable, ${f.contrat === "Stage" ? "stagiaire" : "freelance"})` : "Solde CP de départ (jours)", { lecture: f.soldesForces })}
        {champ("soldeRtt", f.soldesForces ? "Solde RTT (non applicable)" : "Solde RTT de départ (jours)", { lecture: f.soldesForces })}
      </div>
      {champ("competences", "Compétences clés (facultatif, séparées par des virgules)")}
      {champ("niveauFormation", "Niveau de formation (facultatif)")}
      <div className={s.actions}>
        <Bouton type="submit" disabled={occupe}>Créer le collaborateur</Bouton>
        <LienBouton href={`/recrutement/onboarding/${f.onboardingId}`} variante="discret">Retour au formulaire</LienBouton>
      </div>
      {confirmer && (
        <FenetreConfirmation titre={`Créer la fiche et le compte de ${v.prenom} ${v.nom} ?`} libelleConfirmer="Créer" libelleAnnuler="Retour au formulaire" enCours={occupe} onAnnuler={() => setConfirmer(false)} onConfirmer={creer}>
          <ul className={s.liste}>
            <li>Une fiche collaborateur et un compte de connexion (identifiant : {v.email}) seront créés ensemble.</li>
            <li>Le mot de passe de démonstration commun s'applique (voir le README).</li>
            <li>{f.arrivee > dateDuJourParis() ? `Embauche à venir le ${dateFr(f.arrivee)} : la personne sera inactive et invisible des managers jusqu'à son arrivée.` : "La date d'arrivée est atteinte : la personne sera active tout de suite."}</li>
            <li>Un collaborateur ne se supprime pas dans l'application.</li>
          </ul>
        </FenetreConfirmation>
      )}
    </form>
  );
}
