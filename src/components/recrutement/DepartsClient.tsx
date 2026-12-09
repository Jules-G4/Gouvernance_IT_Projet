"use client";
/** D-333 (RG-OFF-01) : liste des départs et ouverture d'un dossier de départ (RH). Le motif est une donnée sensible : jamais montré hors RH. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionOuvrirDepart } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import { libelleMotifDepart, MOTIFS_DEPART } from "@/lib/recrutement/cycle-regles";
import type { DepartLigne, PersonneDepart } from "@/lib/recrutement/cycle";
import s from "./recrutement.module.css";

const LIB = { en_cours: "En cours", termine: "Terminé", annule: "Annulé" } as const;

export default function DepartsClient({ departs, personnes }: { departs: DepartLigne[]; personnes: PersonneDepart[] }) {
  const routeur = useRouter();
  const [v, setV] = useState({ idCollaborateur: "", date: "", motif: "" });
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function ouvrir() {
    setOccupe(true); setErreurs({}); setMessage(null);
    try {
      const r = await actionOuvrirDepart(v);
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { routeur.push(`/recrutement/onboarding/departs/${r.id}`); return; }
      if (r.statut === "echec") { setErreurs(r.champs ?? {}); setMessage(r.message ?? "Le départ n'a pas pu être ouvert."); return; }
      setMessage("Oups, cette action n'est pas pour toi.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <Carte as="section" aria-labelledby="h-depart-nouveau" className={s.pile}>
        <h2 id="h-depart-nouveau">Ouvrir un départ</h2>
        <p className="legende">Une checklist de fin de contrat est créée (restitution du matériel, accès, solde de tout compte, certificat de travail…). Rien n&apos;est modifié sur la fiche de la personne.</p>
        {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
        <div className={s.formulaire}>
          <Selecteur id="dep-personne" libelle="Personne qui part" obligatoire value={v.idCollaborateur} onChange={(e) => setV((x) => ({ ...x, idCollaborateur: e.target.value }))} erreur={erreurs.idCollaborateur}>
            <option value="">À choisir</option>{personnes.map((p) => <option key={p.id} value={p.id}>{p.libelle}</option>)}
          </Selecteur>
          <Champ id="dep-date" type="date" libelle="Dernier jour dans l'entreprise" obligatoire value={v.date} onChange={(e) => setV((x) => ({ ...x, date: e.target.value }))} erreur={erreurs.date} />
          <Selecteur id="dep-motif" libelle="Motif" obligatoire value={v.motif} onChange={(e) => setV((x) => ({ ...x, motif: e.target.value }))} erreur={erreurs.motif}>
            <option value="">À choisir</option>{MOTIFS_DEPART.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
          </Selecteur>
          <div className={s.actions}><Bouton type="button" enCours={occupe} onClick={ouvrir}>Ouvrir le dossier de départ</Bouton></div>
        </div>
      </Carte>
      <Carte as="section" aria-labelledby="h-departs" className={s.pile}>
        <h2 id="h-departs">Départs ({departs.length})</h2>
        {departs.length === 0 ? <EtatVide titre="Aucun départ pour le moment.">Pour en ouvrir un, choisis la personne, son dernier jour et le motif dans le formulaire ci-dessus.</EtatVide> : (
          <ul className={s.listePropositions}>
            {departs.map((d) => (
              <li key={d.id} className={s.ligneProposition}>
                <span className={s.cellulePrincipale}>
                  <strong><Link href={`/recrutement/onboarding/departs/${d.id}`}>{d.nom}</Link></strong>
                  <span className={s.meta}>{d.poste ? `${d.poste} · ` : ""}départ le {dateFr(d.dateDepart)} · {libelleMotifDepart(d.motif)} · {d.faites} / {d.total} étapes</span>
                </span>
                {d.enRetard > 0 && <Badge statut="erreur" icone={null}>{d.enRetard} en retard</Badge>}
                <Badge statut={d.statut === "en_cours" ? "attention" : d.statut === "termine" ? "succes" : "neutre"} icone={null}>{LIB[d.statut]}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Carte>
    </div>
  );
}
