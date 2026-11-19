"use client";
/** RB-14 : fiche d'onboarding (CDC §7.5). Les cases sont modifiables selon le rôle ; le serveur revérifie chaque cochage. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionCocherTache, actionCorrigerArrivee } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, Definitions, LienBouton } from "@/components/ui/base";
import { Toast } from "@/components/ui/interactifs";
import { dateHeure } from "@/lib/format";
import type { OnboardingVue } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleEssai } from "@/lib/recrutement/pdf";
import s from "./recrutement.module.css";

export default function OnboardingClient({ fiche: f }: { fiche: OnboardingVue }) {
  const routeur = useRouter();
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [nouvelle, setNouvelle] = useState("");
  const [occupe, setOccupe] = useState(false);

  async function basculer(numero: number, cochee: boolean) {
    setOccupe(true);
    try {
      const r = await actionCocherTache(f.id, numero, cochee);
      if ("statut" in r && r.statut === "ok") routeur.refresh();
      else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." });
    } catch { setToast({ type: "erreur", texte: "Oups, ça n'a pas marché : rien n'a été modifié." }); }
    setOccupe(false);
  }
  async function corriger() {
    setOccupe(true);
    try {
      const r = await actionCorrigerArrivee(f.id, nouvelle);
      if ("statut" in r && r.statut === "ok") { setToast({ type: "succes", texte: "La date d'arrivée est corrigée. La fin de période d'essai est recalculée." }); setNouvelle(""); routeur.refresh(); }
      else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché." });
    } catch { setToast({ type: "erreur", texte: "Oups, ça n'a pas marché : rien n'a été modifié." }); }
    setOccupe(false);
  }

  return (
    <div className={s.pile}>
      <p><Link href={`/recrutement/offres/${f.offreId}`} className="lien-autonome">‹ Retour au tableau de l'offre</Link></p>
      <div className={s.entete}>
        <h1>Onboarding : {f.prenom} {f.nom}</h1>
        <LienBouton href={`/recrutement/onboarding/${f.id}/pdf`} variante="secondaire">Exporter en PDF</LienBouton>
      </div>
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      <Carte>
        <Definitions elements={[
          { cle: "poste", terme: "Poste", valeur: f.poste },
          { cle: "service", terme: "Service", valeur: f.service },
          { cle: "contrat", terme: "Type de contrat", valeur: f.contrat },
          { cle: "niveau", terme: "Niveau de classification", valeur: `${f.niveau}${f.categorie ? ` (${f.categorie})` : ""}` },
          { cle: "manager", terme: "Manager", valeur: f.manager ?? "Non renseigné" },
          { cle: "arrivee", terme: "Date d'arrivée", valeur: dateFr(f.arrivee) },
          { cle: "integre", terme: "Intégré le", valeur: dateHeure(f.integreLe) },
          { cle: "essai", terme: "Fin de période d'essai", valeur: libelleEssai(f.essai) },
        ]} />
        {f.peutCorrigerArrivee && (
          <div className={s.actions}>
            <Champ id="nouvelle-arrivee" type="date" libelle="Corriger la date d'arrivée" largeur="auto" value={nouvelle} onChange={(e) => setNouvelle(e.target.value)} />
            <Bouton variante="secondaire" disabled={!nouvelle || occupe} onClick={corriger}>Corriger</Bouton>
          </div>
        )}
      </Carte>
      <Carte aria-labelledby="titre-checklist">
        <h2 id="titre-checklist">Checklist d'intégration</h2>
        <p role="status">Avancement : {f.avancement.faites} tâche{f.avancement.faites > 1 ? "s" : ""} sur {f.avancement.total} · {f.avancement.pourcent} %</p>
        <ul className={s.taches}>
          {f.taches.map((t) => (
            <li key={t.numero} className={s.tache}>
              <Choix checked={t.cochee} disabled={occupe || !t.peutBasculer} onChange={(e) => basculer(t.numero, e.target.checked)}>{t.libelle}</Choix>
              <span className={s.meta}>Responsable : {t.responsable}</span>
              {t.etat === "a_venir" && <Badge statut="neutre">À venir</Badge>}
              {t.etat === "sans_objet" && <Badge statut="neutre">Sans objet</Badge>}
              {t.cochee && t.quand && <span className={s.meta}>{dateHeure(t.quand)} — {t.par}</span>}
              {!t.peutBasculer && t.etat === "normal" && <span className="legende">Cette tâche est réservée au service RH.</span>}
            </li>
          ))}
        </ul>
      </Carte>
      <Carte aria-labelledby="titre-collab">
        <h2 id="titre-collab">Collaborateur</h2>
        {f.collaborateur.cree ? (
          <p>
            {f.collaborateur.id !== null
              ? <>Fiche collaborateur créée : identifiant {f.collaborateur.id}, le {dateHeure(f.collaborateur.le).slice(0, 10)}{f.collaborateur.par ? ` par ${f.collaborateur.par}` : ""}. <Link href={`/collaborateurs/${f.collaborateur.id}`}>Ouvrir la fiche</Link></>
              : <>Fiche collaborateur créée le {dateHeure(f.collaborateur.le).slice(0, 10)}.</>}
          </p>
        ) : (
          <>
            <p>Fiche collaborateur non créée.</p>
            {f.collaborateur.peutCreer && <LienBouton href={`/recrutement/onboarding/${f.id}/creer`}>Créer le collaborateur</LienBouton>}
          </>
        )}
      </Carte>
      {!f.collaborateur.cree && !f.collaborateur.peutCreer && <Banniere statut="info"><p>La création du collaborateur est réservée au service RH interne.</p></Banniere>}
    </div>
  );
}
