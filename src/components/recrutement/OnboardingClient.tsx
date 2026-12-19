"use client";
/** RB-14 : fiche d'onboarding (CDC §7.5). Les cases sont modifiables selon le rôle ; le serveur revérifie chaque cochage. RG-REC-121 (D-283) : phases et échéances. */
import { documentsAccueil } from "@/lib/recrutement/documents-accueil";
import { Icone } from "@/components/ui/Icone";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { frisePersonnelle } from "@/lib/recrutement/onboarding-echeances";
import { OngletsEtat } from "@/components/ui/interactifs";
import { actionCocherTache, actionCorrigerArrivee, actionMarquerPointIntegration } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, Choix, Definitions, EnTetePage, LienBouton } from "@/components/ui/base";
import { Toast } from "@/components/ui/interactifs";
import { dateHeure } from "@/lib/format";
import type { OnboardingVue } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleEssai } from "@/lib/recrutement/pdf";
import { PHASES_ONBOARDING } from "@/lib/recrutement/onboarding-echeances";
import { ECHELLE_INTEGRATION, QUESTIONS_INTEGRATION } from "@/lib/recrutement/suivi-integration-regles";
import s from "./recrutement.module.css";

export default function OnboardingClient({ fiche: f, dossier, parrainage, materiel, propositions, ongletInitial }: { fiche: OnboardingVue; /** Onglet ouvert d'emblée (?onglet=). */ ongletInitial?: "checklist" | "suivi" | "collab" | "dossier" | "parrainage" | "materiel" | "documents"; /** D-387 : blocs RH rendus côté serveur, un onglet chacun (absents = pas d'onglet). */ dossier?: ReactNode; parrainage?: ReactNode; materiel?: ReactNode; /** D-683 : parcours appliqué et tâches proposées (RH). */ propositions?: ReactNode }) {
  const routeur = useRouter();
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [nouvelle, setNouvelle] = useState("");
  const [onglet, setOnglet] = useState<"checklist" | "suivi" | "collab" | "dossier" | "parrainage" | "materiel" | "documents">(ongletInitial ?? "checklist");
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
  // D-291 : J+60 / J+90 marqués par le RH (le questionnaire J+30 est rempli par la personne elle-même)
  async function marquerPoint(jalon: string, fait: boolean) {
    setOccupe(true);
    try {
      const r = await actionMarquerPointIntegration(f.id, jalon, fait);
      if ("statut" in r && r.statut === "ok") routeur.refresh();
      else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié." });
    } catch { setToast({ type: "erreur", texte: "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." }); }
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

  const dateRefFiche = f.dateRef;
  const tachesDes = (ids: readonly string[]) => (
    <>
        {PHASES_ONBOARDING.filter((ph) => ids.includes(ph.id)).map((ph) => {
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
                      {t.bloqueePar && !coche && <Badge statut="attention">Bloquée : {t.bloqueePar}</Badge>}
                      {etat === "en_retard" && !t.bloqueePar && <Badge statut="erreur">En retard</Badge>}
                      {(t.numero === 2 || t.numero === 3) && materiel && <button type="button" className={s.meta} onClick={() => setOnglet("materiel")}>Voir le détail dans « Matériel »</button>}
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
    </>
  );
  return (
    <div className={s.pile}>
      {/* D-273 : le retour mène à la liste des onboardings (entrée du menu) ; le tableau de l'offre reste accessible en action secondaire */}
      <EnTetePage
        retour={{ href: "/onboarding", libelle: "Retour aux onboardings" }}
        titre={<>Onboarding : {f.prenom} {f.nom}</>}
        actions={<>
          {!("interne" in f.collaborateur) && !f.collaborateur.cree && f.collaborateur.peutCreer && <LienBouton href={`/onboarding/${f.id}/creer`}>Créer le collaborateur</LienBouton>}
          <LienBouton href={`/onboarding/${f.id}/pdf`} variante="secondaire">Exporter en PDF</LienBouton>
          <LienBouton href={`/recrutement/offres/${f.offreId}`} variante="secondaire">Voir l&apos;offre</LienBouton>
        </>}
      />
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      {/* D-400 : résumé compact sous le titre, puis les onglets ; le détail administratif est dans « Informations du dossier » sous les onglets */}
      <p className={s.meta}><strong>{f.poste}</strong> · {f.service} · arrivée le {dateFr(f.arrivee)} · {f.avancement.total > 0 ? `${faites} tâche${faites > 1 ? "s" : ""} sur ${f.avancement.total} (${pourcent} %)` : "aucune tâche"}{enRetard > 0 ? ` · ${enRetard} en retard` : ""}</p>
      {/* D-385 (corrigé) : les trois sections d'origine (Checklist, Suivi des 90 jours, Collaborateur) en onglets, un contenu par onglet ; étape 1 avant, 2 pendant, 3 après en repère ; aucune règle changée */}
      <OngletsEtat
        etiquette="Sections de la fiche d'onboarding" prefixe="onb-" actif={onglet} onChoisir={setOnglet}
        onglets={[{ id: "checklist", libelle: "Checklist" }, { id: "suivi", libelle: "Suivi des 90 jours" }, { id: "collab", libelle: "Collaborateur" }, ...(dossier ? [{ id: "dossier" as const, libelle: "Dossier d'arrivée" }] : []), ...(parrainage ? [{ id: "parrainage" as const, libelle: "Parrainage" }] : []), ...(materiel ? [{ id: "materiel" as const, libelle: "Matériel" }, { id: "documents" as const, libelle: "Documents" }] : [])]}
      />
      {onglet === "checklist" && (
        <Carte aria-labelledby="titre-checklist">
          <div role="tabpanel" id="onb-panneau-checklist" aria-labelledby="onb-onglet-checklist" className={s.pile}>
            <h2 id="titre-checklist">Checklist d&apos;intégration</h2>
            <ol className={s.friseFiche} aria-label="Frise de l'intégration, de J-30 à J+90">
              {frisePersonnelle(f.arrivee, dateRefFiche).map((e) => (
                <li key={e.libelle} className={`${s.etapeFrise} ${e.etat === "fait" ? s.etapeFaite : e.etat === "en_cours" ? s.etapeCours : ""}`} aria-current={e.etat === "en_cours" ? "step" : undefined}>
                  <strong>{e.libelle}</strong><span>{e.sous}</span><span>{dateFr(e.date)}</span>
                  <span className="sr-only">{e.etat === "fait" ? " : fait" : e.etat === "en_cours" ? " : étape en cours" : " : à venir"}</span>
                </li>
              ))}
            </ol>
            <p className="legende">Étape 1 : avant</p>
            <p role="status">Avancement : {faites} tâche{faites > 1 ? "s" : ""} sur {f.avancement.total} · {pourcent} %</p>
            {enRetard > 0 && <p><Badge statut="erreur">{enRetard === 1 ? "1 tâche en retard" : `${enRetard} tâches en retard`}</Badge></p>}
            {tachesDes(["avant", "premier_jour", "premier_mois", "essai"])}
          </div>
        </Carte>
      )}
      {onglet === "checklist" && propositions}
      {onglet === "suivi" && (
        <Carte aria-labelledby="titre-suivi">
          <div role="tabpanel" id="onb-panneau-suivi" aria-labelledby="onb-onglet-suivi" className={s.pile}>
            <h2 id="titre-suivi">Suivi des 90 premiers jours</h2>
            <p className="legende">Étape 2 : pendant</p>
        {/* RG-REC-127 (D-294) : vigilance explicable, sans score, RH seulement */}
        {f.suivi.vigilance.length > 0 && (
          <Banniere statut="attention">
            <p><strong>À surveiller : risque de départ pendant la période d&apos;essai</strong></p>
            <ul>{f.suivi.vigilance.map((v) => <li key={v}>{v}</li>)}</ul>
            <p className="legende">Propose un échange à la personne, puis à son manager si besoin. Ces signaux viennent du seul suivi d&apos;intégration ; ce n&apos;est pas une évaluation.</p>
          </Banniere>
        )}
        <ul className={s.taches}>
          {f.suivi.jalons.map((j) => {
            const interne = j.id === "j30" && "interne" in f.collaborateur;
            return (
              <li key={j.id} className={s.tache}>
                {j.id === "j30"
                  ? <span>{j.libelle}</span>
                  : <Choix checked={j.etat === "faite"} disabled={occupe} onChange={(e) => marquerPoint(j.id, e.target.checked)}>{j.libelle}</Choix>}
                {interne ? <Badge statut="neutre">Sans objet</Badge> : <>
                  {j.etat !== "faite" && <span className={s.meta}>{j.id === "j30" ? "S'ouvre le" : "Pour le"} {dateFr(j.echeance)}</span>}
                  {j.etat === "en_retard" && <Badge statut="erreur">{j.id === "j30" ? "Pas encore de réponse" : "En retard"}</Badge>}
                  {j.etat === "aujourdhui" && <Badge statut="attention">Aujourd&apos;hui</Badge>}
                  {j.etat === "faite" && j.faitLe && <span className={s.meta}>{j.id === "j30" ? `Répondu le ${dateHeure(j.faitLe)}` : `${dateHeure(j.faitLe)} — ${j.par}`}</span>}
                </>}
              </li>
            );
          })}
        </ul>
        {f.suivi.reponses ? (
          <section aria-labelledby="titre-reponses" className={s.phaseOnboarding}>
            <h3 id="titre-reponses">Réponses au questionnaire d&apos;intégration</h3>
            <Definitions elements={QUESTIONS_INTEGRATION.map((q, i) => {
              const v = f.suivi.reponses!.valeurs[i] as 1 | 2 | 3 | 4;
              return { cle: `q${i}`, terme: q, valeur: <Badge statut={v >= 3 ? "succes" : "attention"} icone={null}>{ECHELLE_INTEGRATION[v] ?? "—"}</Badge> };
            })} />
            {f.suivi.reponses.commentaire && <p><q>{f.suivi.reponses.commentaire}</q></p>}
            <p className="legende">Ces réponses aident à réussir l&apos;intégration ; elles n&apos;évaluent pas la personne et ne sont pas visibles du manager.</p>
          </section>
        ) : !("interne" in f.collaborateur) && <p className="legende">La personne reçoit le questionnaire sur son accueil 30 jours après son arrivée.</p>}
          </div>
        </Carte>
      )}
      {onglet === "collab" && (
        <Carte aria-labelledby="titre-collab">
          <div role="tabpanel" id="onb-panneau-collab" aria-labelledby="onb-onglet-collab" className={s.pile}>
            <h2 id="titre-collab">Collaborateur</h2>
            <p className="legende">Étape 3 : après</p>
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
            {f.collaborateur.peutCreer && <LienBouton href={`/onboarding/${f.id}/creer`}>Créer le collaborateur</LienBouton>}
          </>
        )}
          </div>
        </Carte>
      )}
      {onglet === "dossier" && dossier}
      {onglet === "parrainage" && parrainage}
      {onglet === "materiel" && materiel}
      {onglet === "documents" && materiel && (
        <Carte aria-labelledby="titre-documents">
          <div role="tabpanel" id="onb-panneau-documents" aria-labelledby="onb-onglet-documents" className={s.pile}>
            <h2 id="titre-documents">Documents d&apos;accueil</h2>
            <p className="legende">Pré-remplis depuis le dossier : télécharge, complète les zones vides (lieu, horaires, rémunération), signe, puis envoie. Le contrat de travail reste l&apos;offre de contrat.</p>
            <ul className={s.listePropositions}>
              {documentsAccueil("interne" in f.collaborateur).map((d) => (
                <li key={d.type} className={s.ligneProposition}>
                  <span className={s.cellulePrincipale}><strong>{d.libelle}</strong><span className={s.meta}>{d.aide}</span></span>
                  <LienBouton href={`/onboarding/${f.id}/document/${d.type}`} variante="secondaire" compact>Télécharger le PDF</LienBouton>
                </li>
              ))}
            </ul>
          </div>
        </Carte>
      )}
      {!("interne" in f.collaborateur) && !f.collaborateur.cree && !f.collaborateur.peutCreer && <Banniere statut="info"><p>La création du collaborateur est réservée au service RH interne.</p></Banniere>}
      <details>
        <summary>Informations du dossier (poste, contrat, manager, date d&apos;arrivée)</summary>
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
      </details>
    </div>
  );
}
