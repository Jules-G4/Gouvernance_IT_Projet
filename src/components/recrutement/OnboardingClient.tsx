"use client";
/** RB-14 : fiche d'onboarding (CDC §7.5). Les cases sont modifiables selon le rôle ; le serveur revérifie chaque cochage. RG-REC-121 (D-283) : phases et échéances. */
import { Icone } from "@/components/ui/Icone";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { actionCocherTache, actionCorrigerArrivee } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, Definitions, EnTetePage, LienBouton } from "@/components/ui/base";
import { Toast } from "@/components/ui/interactifs";
import { dateHeure } from "@/lib/format";
import type { OnboardingVue } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleEssai } from "@/lib/recrutement/pdf";
import { PHASES_ONBOARDING } from "@/lib/recrutement/onboarding-echeances";
import s from "./recrutement.module.css";

export default function OnboardingClient({ fiche: f }: { fiche: OnboardingVue }) {
  const routeur = useRouter();
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [nouvelle, setNouvelle] = useState("");
  const [occupe, setOccupe] = useState(false);

  // Coche instantanée : l'état affiché est local (mise à jour optimiste) ; le serveur confirme en arrière-plan.
  // Échec : retour arrière de CETTE case seulement, avec un message. La page n'est plus rechargée avant d'afficher la coche.
  const [surcharge, setSurcharge] = useState<Record<number, boolean>>({});
  const [attente, setAttente] = useState<number[]>([]);
  const [, enArrierePlan] = useTransition();
  // Quand le serveur renvoie la fiche à jour (rafraîchissement en arrière-plan), les cases confirmées reprennent la valeur du serveur.
  useEffect(() => { setSurcharge((x) => Object.fromEntries(Object.entries(x).filter(([n]) => attente.includes(Number(n))))); }, [f.taches]); // eslint-disable-line react-hooks/exhaustive-deps
  const cochee = (n: number, serveur: boolean) => surcharge[n] ?? serveur;
  const ecart = f.taches.reduce((d, t) => (cochee(t.numero, t.cochee) === t.cochee ? d : d + (cochee(t.numero, t.cochee) ? 1 : -1)), 0);
  const faites = f.avancement.faites + ecart;
  const pourcent = f.avancement.total === 0 ? 0 : Math.round((faites / f.avancement.total) * 100);
  const enRetard = f.taches.filter((t) => t.etatEcheance === "en_retard" && !cochee(t.numero, t.cochee)).length;

  async function basculer(numero: number, valeur: boolean) {
    if (attente.includes(numero)) return; // un seul enregistrement à la fois par case, sans griser la case
    const MSG = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
    setSurcharge((x) => ({ ...x, [numero]: valeur }));
    setAttente((x) => [...x, numero]);
    let ok = false;
    let message = MSG;
    try {
      const r = await actionCocherTache(f.id, numero, valeur);
      if ("statut" in r && r.statut === "ok") ok = true;
      else if ("message" in r && typeof r.message === "string") message = r.message;
    } catch { /* message par défaut */ }
    setAttente((x) => x.filter((n) => n !== numero));
    if (ok) enArrierePlan(() => routeur.refresh()); // met à jour « qui / quand » sans bloquer la coche
    else {
      setSurcharge((x) => { const y = { ...x }; delete y[numero]; return y; });
      setToast({ type: "erreur", texte: message });
    }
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
      {/* D-273 : le retour mène à la liste des onboardings (entrée du menu) ; le tableau de l'offre reste accessible en action secondaire */}
      <EnTetePage
        retour={{ href: "/recrutement/onboarding", libelle: "Retour aux onboardings" }}
        titre={<>Onboarding : {f.prenom} {f.nom}</>}
        actions={<>
          <LienBouton href={`/recrutement/onboarding/${f.id}/pdf`} variante="secondaire">Exporter en PDF</LienBouton>
          <LienBouton href={`/recrutement/offres/${f.offreId}`} variante="secondaire">Voir l&apos;offre</LienBouton>
        </>}
      />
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
          { cle: "essai", terme: "Fin de période d'essai", valeur: "interne" in f.collaborateur ? "Non applicable (candidat interne)" : libelleEssai(f.essai) },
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
        <p role="status">Avancement : {faites} tâche{faites > 1 ? "s" : ""} sur {f.avancement.total} · {pourcent} %</p>
        {enRetard > 0 && <p><Badge statut="erreur">{enRetard === 1 ? "1 tâche en retard" : `${enRetard} tâches en retard`}</Badge></p>}
        {/* RG-REC-121 (D-283) : tâches rangées par phase, chacune avec son échéance calculée depuis l'arrivée */}
        {PHASES_ONBOARDING.map((ph) => {
          const liste = f.taches.filter((t) => t.phase === ph.id);
          if (!liste.length) return null;
          return (
            <section key={ph.id} aria-labelledby={`phase-${ph.id}`} className={s.phaseOnboarding}>
              <h3 id={`phase-${ph.id}`}>{ph.libelle}</h3>
              <ul className={s.taches}>
                {liste.map((t) => {
                  const coche = cochee(t.numero, t.cochee);
                  const etat = coche ? "faite" : t.etatEcheance === "faite" ? "a_venir" : t.etatEcheance;
                  return (
                    <li key={t.numero} className={s.tache}>
                      <Choix checked={coche} disabled={!t.peutBasculer} aria-busy={attente.includes(t.numero) || undefined} onChange={(e) => basculer(t.numero, e.target.checked)}>{t.libelle}</Choix>
                      {attente.includes(t.numero) && <span className={s.meta} role="status">Enregistrement…</span>}
                      {t.echeance && !coche && <span className={s.meta}>Pour le {dateFr(t.echeance)}</span>}
                      {etat === "en_retard" && <Badge statut="erreur">En retard</Badge>}
                      {etat === "aujourdhui" && <Badge statut="attention">Aujourd&apos;hui</Badge>}
                      <span className={s.meta}>Responsable : {t.responsable}</span>
                      {t.etat === "a_venir" && <Badge statut="neutre">À venir</Badge>}
                      {t.etat === "sans_objet" && <Badge statut="neutre">Sans objet</Badge>}
                      {coche && t.cochee && t.quand && <span className={s.meta}>{dateHeure(t.quand)} — {t.par}</span>}
                      {!t.peutBasculer && t.etat === "normal" && <span className="legende">Cette tâche est réservée au service RH.</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </Carte>
      <Carte aria-labelledby="titre-collab">
        <h2 id="titre-collab">Collaborateur</h2>
        {"interne" in f.collaborateur ? (
          <>
            <p>
              Collaborateur interne : fiche existante{f.collaborateur.id !== null ? <>, identifiant {f.collaborateur.id}. <Link href={`/collaborateurs/${f.collaborateur.id}`}>Ouvrir la fiche</Link></> : "."}
            </p>
            <p className={s.meta}>Période d&apos;essai : non applicable (candidat interne).</p>
            {f.collaborateur.inactif && <Banniere statut="attention"><p>Le collaborateur est inactif : sa fiche doit être mise à jour avant la prise de poste.</p></Banniere>}
            {f.collaborateur.aFaire && (
              <p className={s.meta}>
                À faire par le RH : mettre à jour la fiche par le fichier d&apos;import (poste : {f.collaborateur.aFaire.intitule}, service : {f.collaborateur.aFaire.service}, contrat : {f.collaborateur.aFaire.contrat},
                niveau : {f.collaborateur.aFaire.niveau}{f.collaborateur.aFaire.manager ? `, manager : ${f.collaborateur.aFaire.manager}` : ""}). Les soldes ne sont jamais écrasés.
              </p>
            )}
          </>
        ) : f.collaborateur.cree ? (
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
      {!("interne" in f.collaborateur) && !f.collaborateur.cree && !f.collaborateur.peutCreer && <Banniere statut="info"><p>La création du collaborateur est réservée au service RH interne.</p></Banniere>}
    </div>
  );
}
