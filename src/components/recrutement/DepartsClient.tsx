"use client";
/** Liste, filtre et À faire : page.tsx (même structure que l'onglet Onboarding). Ici : bouton « Ouvrir un départ » et formulaire. D-402 : personne choisie par recherche, motif et date proposés (fin de CDD ou d'alternance), préavis calculé avant l'ouverture, ouverture automatique signalée. D-333 (RG-OFF-01) : liste des départs et ouverture d'un dossier de départ (RH). Le motif est une donnée sensible : jamais montré hors RH. */
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { actionOuvrirDepart } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte, Champ, Selecteur } from "@/components/ui/base";
import ChoixPersonneDepart from "./ChoixPersonneDepart";
import { calculerPreavis } from "@/lib/recrutement/preavis-regles";
import { dateFr } from "@/lib/recrutement/regles";
import { MOTIFS_DEPART } from "@/lib/recrutement/cycle-regles";
import type { PersonneDepart } from "@/lib/recrutement/cycle";
import s from "./recrutement.module.css";

export default function DepartsClient({ personnes, children }: { personnes: PersonneDepart[]; children?: ReactNode }) {
  const routeur = useRouter();
  const [v, setV] = useState({ idCollaborateur: "", date: "", motif: "" });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const choisie = personnes.find((p) => String(p.id) === v.idCollaborateur);
  const apercu = choisie && v.date && v.motif ? calculerPreavis({ motif: v.motif, contrat: choisie.contrat, categorie: choisie.categorie, embauche: choisie.embauche, depart: v.date }) : null;
  const [formulaire, setFormulaire] = useState(false); // D-410 : la liste des départs en cours s'affiche d'abord ; le formulaire s'ouvre par un bouton
  async function ouvrir() {
    setOccupe(true); setErreurs({}); setMessage(null);
    try {
      const r = await actionOuvrirDepart(v);
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { routeur.push(`/onboarding/departs/${r.id}`); return; }
      if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage(r.message ?? "Le départ n'a pas pu être ouvert."); return; }
      setMessage("Oups, cette action n'est pas pour toi.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <div className={s.filtreListe} style={{ justifyContent: "space-between" }}>
        {children}
        <Bouton type="button" variante={formulaire ? "secondaire" : "principal"} aria-expanded={formulaire} onClick={() => setFormulaire((x) => !x)}>{formulaire ? "Fermer" : "Ouvrir un départ"}</Bouton>
      </div>
      {formulaire && (
      <Carte as="section" aria-labelledby="h-depart-nouveau" className={s.pile}>
        <h2 id="h-depart-nouveau">Ouvrir un départ</h2>
        <p className="legende">Une checklist de fin de contrat est créée (restitution du matériel, accès, solde de tout compte, certificat de travail…). Rien n&apos;est modifié sur la fiche de la personne.</p>
        {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
        <div className={s.formulaire}>
          <ChoixPersonneDepart id="dep-personne" personnes={personnes} valeur={v.idCollaborateur} erreur={erreurs.idCollaborateur}
            onChoix={(p) => setV((x) => p
              ? { idCollaborateur: String(p.id), date: p.fin ?? x.date, motif: p.contrat === "CDD" && p.fin ? "fin_cdd" : p.contrat === "Alternance" && p.fin ? "fin_alternance" : x.motif }
              : { ...x, idCollaborateur: "" })} />
          <Champ id="dep-date" type="date" libelle="Dernier jour dans l'entreprise" obligatoire value={v.date} onChange={(e) => setV((x) => ({ ...x, date: e.target.value }))} erreur={erreurs.date} />
          <Selecteur id="dep-motif" libelle="Motif" obligatoire value={v.motif} onChange={(e) => setV((x) => ({ ...x, motif: e.target.value }))} erreur={erreurs.motif}>
            <option value="">À choisir</option>{MOTIFS_DEPART.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
          </Selecteur>
          {apercu && <Banniere statut="info"><p><strong>Préavis : </strong>{apercu.libelle}{apercu.aConfirmer ? " À confirmer." : ""}{apercu.debutAuPlusTard ? ` À notifier au plus tard le ${dateFr(apercu.debutAuPlusTard)}.` : ""}</p></Banniere>}
          <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={ouvrir}>Ouvrir le dossier de départ</Bouton></div>
        </div>
      </Carte>
      )}
    </div>
  );
}
