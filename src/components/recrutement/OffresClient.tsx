"use client";
/** RB-02 / RB-03 : liste des offres. RH : toutes, avec actions ; autres rôles : offres Publiées en lecture seule (RG-REC-07). */
import ListeAClore from "./ListeAClore";
import PostulerClient from "./PostulerClient";
import type { EtatBouton } from "@/lib/recrutement/interne";
import type { CandidatureAClore } from "@/lib/recrutement/cloture";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionAnnulerOffre, actionCandidaturesAClore, actionPublierOffre } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, EtatVide, LienBouton, Selecteur, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { NAVIGATION } from "@/lib/libelles";
import { dateFr, LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import type { OffreVue } from "@/lib/recrutement/offres";
import s from "./recrutement.module.css";

const STATUT: Record<StatutOffre, Statut> = { brouillon: "neutre", publiee: "succes", pourvue: "info", annulee: "erreur" };

export default function OffresClient({ offres, rh, vueCollaborateur = false, etatsPostuler = {} }: { offres: OffreVue[]; rh: boolean; vueCollaborateur?: boolean; etatsPostuler?: Record<string, EtatBouton> }) {
  const routeur = useRouter();
  const [filtre, setFiltre] = useState<"tous" | StatutOffre>("tous");
  const [toast, setToast] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [confirmer, setConfirmer] = useState<{ genre: "annuler" | "publier"; offre: OffreVue; cartes: number; liste: CandidatureAClore[] | null } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const visibles = offres.filter((o) => filtre === "tous" || o.statut === filtre);

  async function demanderAnnulation(o: OffreVue) {
    let l: CandidatureAClore[] | null = null;
    try {
      const liste = await actionCandidaturesAClore(o.id);
      l = Array.isArray(liste) ? liste : null;
    } catch {
      l = null;
    }
    setConfirmer({ genre: "annuler", offre: o, cartes: l?.length ?? 0, liste: l });
  }
  async function valider() {
    if (!confirmer) return;
    setOccupe(true);
    const { genre, offre } = confirmer;
    const r = genre === "publier" ? await actionPublierOffre(offre.id) : await actionAnnulerOffre(offre.id);
    setOccupe(false);
    setConfirmer(null);
    if ("statut" in r && r.statut === "ok") {
      const n = "cartesClose" in r ? Number(r.cartesClose) : 0;
      setToast({ type: "succes", texte: genre === "publier"
        ? `C'est publié ! L'offre « ${offre.intitule} » est visible de tous.`
        : `L'offre est annulée.${n ? ` ${n} candidature${n > 1 ? "s" : ""} en cours ${n > 1 ? "sont passées" : "est passée"} en « Refusé » (motif : poste pourvu ou offre annulée).` : ""}` });
      routeur.refresh();
    } else setToast({ type: "erreur", texte: "message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie." });
  }

  return (
    <div className={s.pile}>
      <div className={s.entete}>
        <h1>{rh ? "Recrutement" : vueCollaborateur ? NAVIGATION.offresOuvertes : "Offres d'emploi"}</h1>
        <div className={s.actions}>
          {rh && (
            <Selecteur id="filtre-statut-offre" libelle="Filtrer par statut" largeur="auto" value={filtre} onChange={(e) => setFiltre(e.target.value as "tous" | StatutOffre)}>
              <option value="tous">Tous les statuts</option>
              {(Object.keys(LIBELLE_STATUT) as StatutOffre[]).map((k) => <option key={k} value={k}>{LIBELLE_STATUT[k]}</option>)}
            </Selecteur>
          )}
          {rh && <LienBouton href="/recrutement/offres/nouvelle">Nouvelle offre</LienBouton>}
          {vueCollaborateur && <LienBouton href="/recrutement/mes-candidatures" variante="secondaire">Mes candidatures</LienBouton>}
        </div>
      </div>
      {toast && <Toast type={toast.type} onFermer={() => setToast(null)}>{toast.texte}</Toast>}
      {offres.length === 0 ? (
        <EtatVide icone="info" titre={rh ? "Aucune offre pour le moment." : "Aucune offre active pour le moment."}>{rh ? "Crée la première avec « Nouvelle offre »." : "Reviens plus tard : les nouvelles offres apparaîtront ici."}</EtatVide>
      ) : visibles.length === 0 ? (
        <EtatVide titre="Aucune offre ne correspond à ce filtre." action={<Bouton variante="secondaire" compact onClick={() => setFiltre("tous")}>Voir toutes les offres</Bouton>} />
      ) : (
        <ul className={s.cartesOffres}>
          {visibles.map((o) => (
            <li key={o.id}>
              <Carte as="article" className={s.offre}>
                <h2><Link href={`/recrutement/offres/${o.id}`} className="lien-autonome">{o.intitule}</Link></h2>
                <div className={s.badges}>
                  <Badge statut={STATUT[o.statut]}>{LIBELLE_STATUT[o.statut]}</Badge>
                  {o.clotureDepassee && <Badge statut="attention">Clôture dépassée</Badge>}
                  {o.managerInactif && <Badge statut="erreur">Manager inactif : à réaffecter</Badge>}
                </div>
                <p className={s.meta}>
                  {[o.codeService, o.typeContrat, o.niveau].filter(Boolean).join(" · ") || "À compléter"}
                </p>
                <p className={s.meta}>
                  {o.datePublication ? (o.statut === "brouillon" ? `Publication prévue le ${dateFr(o.datePublication)}` : `Publiée le ${dateFr(o.datePublication)}`) : "Date de publication : le jour de la publication"}
                  {o.dateCloture ? ` · Clôture le ${dateFr(o.dateCloture)}` : ""}
                </p>
                <p className={s.meta}>{o.managerNom ? `Manager : ${o.managerNom}` : "Manager à choisir"}</p>
                {o.candidatures !== null && <p className={s.meta}>{o.candidatures} candidature{o.candidatures > 1 ? "s" : ""} reçue{o.candidatures > 1 ? "s" : ""}</p>}
                {vueCollaborateur && etatsPostuler[o.id] && <PostulerClient offreId={o.id} intitule={o.intitule} etat={etatsPostuler[o.id]} />}
                <div className={s.actions}>
                  <LienBouton href={`/recrutement/offres/${o.id}`} variante="secondaire" compact>{o.kanban ? "Ouvrir le tableau" : "Voir l'offre"}</LienBouton>
                  {rh && (o.statut === "brouillon" || o.statut === "publiee") && <LienBouton href={`/recrutement/offres/${o.id}/modifier`} variante="secondaire" compact>Modifier</LienBouton>}
                  {rh && o.statut === "brouillon" && <Bouton compact onClick={() => setConfirmer({ genre: "publier", offre: o, cartes: 0, liste: [] })}>Publier</Bouton>}
                  {rh && (o.statut === "brouillon" || o.statut === "publiee") && <Bouton variante="danger" compact onClick={() => demanderAnnulation(o)}>Annuler l'offre</Bouton>}
                </div>
              </Carte>
            </li>
          ))}
        </ul>
      )}
      {!rh && offres.length > 0 && <Banniere statut="info"><p>Les candidatures ne sont visibles que du service RH et du manager de l'offre.</p></Banniere>}
      {confirmer && (
        <FenetreConfirmation
          titre={confirmer.genre === "publier" ? `Publier « ${confirmer.offre.intitule} » ?` : `Annuler « ${confirmer.offre.intitule} » ?`}
          libelleConfirmer={confirmer.genre === "publier" ? "Publier" : "Annuler l'offre"}
          libelleAnnuler={confirmer.genre === "publier" ? "Pas maintenant" : "Garder l'offre"}
          danger={confirmer.genre === "annuler"}
          onConfirmer={valider} onAnnuler={() => setConfirmer(null)} enCours={occupe}
        >
          {confirmer.genre === "publier"
            ? <p>L'offre sera visible de tous les rôles. Elle ne pourra plus repasser en brouillon.</p>
            : <><p>C'est définitif : l'offre ne pourra plus être rouverte.</p><ListeAClore lignes={confirmer.liste} /></>}
        </FenetreConfirmation>
      )}
    </div>
  );
}
