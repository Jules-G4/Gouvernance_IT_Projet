"use client";
/** RB-02 / RB-03 : liste des offres. RH : toutes, avec actions ; autres rôles : offres Publiées en lecture seule (RG-REC-07). */
import ListeAClore from "./ListeAClore";
import PostulerClient from "./PostulerClient";
import type { EtatBouton } from "@/lib/recrutement/interne";
import type { CandidatureAClore } from "@/lib/recrutement/cloture";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionAnnulerOffre, actionCandidaturesAClore, actionEnregistrerFiltreOffres, actionFiltresOffres, actionPublierOffre, actionSupprimerFiltreOffres } from "@/app/(app)/recrutement/actions";
import type { FiltreEnregistre } from "@/lib/recrutement/filtres-enregistres";
import { Badge, Banniere, Bouton, Carte, EtatVide, LienBouton, Selecteur, type Statut } from "@/components/ui/base";
import { FenetreConfirmation, Toast } from "@/components/ui/interactifs";
import { NAVIGATION } from "@/lib/libelles";
import { dateFr, LIBELLE_STATUT, type StatutOffre } from "@/lib/recrutement/regles";
import type { OffreVue } from "@/lib/recrutement/offres";
import s from "./recrutement.module.css";

const STATUT: Record<StatutOffre, Statut> = { brouillon: "neutre", publiee: "succes", pourvue: "info", annulee: "erreur" };

export default function OffresClient({ offres, rh, vueCollaborateur = false, etatsPostuler = {}, filtres = [], statutInitial = "publiee" }: { offres: OffreVue[]; rh: boolean; vueCollaborateur?: boolean; etatsPostuler?: Record<string, EtatBouton>; filtres?: FiltreEnregistre[]; statutInitial?: "tous" | StatutOffre }) {
  const routeur = useRouter();
  const [filtre, setFiltre] = useState<"tous" | StatutOffre>(statutInitial);
  const [enregistres, setEnregistres] = useState<FiltreEnregistre[]>(filtres);
  const [nomFiltre, setNomFiltre] = useState("");
  const [parDefaut, setParDefaut] = useState(false);
  const [messageFiltre, setMessageFiltre] = useState<string | null>(null);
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
      {rh && (
        <section aria-labelledby="titre-filtres" className={s.pile}>
          <h2 id="titre-filtres">Filtres enregistrés</h2>
          {enregistres.length > 0 && (
            <ul className={s.pastilles}>
              {enregistres.map((f) => (
                <li key={f.id}>
                  <Bouton variante="secondaire" compact onClick={() => setFiltre(f.criteres.statut)} aria-label={`Appliquer le filtre ${f.nom}`}>
                    {f.nom}{f.parDefaut ? " (par défaut)" : ""}
                  </Bouton>
                  <Bouton variante="discret" compact aria-label={`Supprimer le filtre ${f.nom}`} onClick={async () => {
                    const r = await actionSupprimerFiltreOffres(f.id);
                    if (r.statut === "ok") setEnregistres(enregistres.filter((x) => x.id !== f.id));
                    else setMessageFiltre("message" in r ? r.message : "Le filtre n'a pas pu être supprimé.");
                  }}>×</Bouton>
                </li>
              ))}
            </ul>
          )}
          <div className={s.actions}>
            <input id="nom-filtre" aria-label="Nom du filtre" placeholder="Nom du filtre" value={nomFiltre} onChange={(e) => setNomFiltre(e.target.value)} maxLength={60} />
            <label><input type="checkbox" checked={parDefaut} onChange={(e) => setParDefaut(e.target.checked)} /> Par défaut à l'ouverture</label>
            <Bouton variante="secondaire" compact disabled={nomFiltre.trim() === ""} onClick={async () => {
              const r = await actionEnregistrerFiltreOffres(nomFiltre, { statut: filtre }, parDefaut);
              if (r.statut === "ok") {
                setMessageFiltre("Filtre enregistré.");
                setNomFiltre(""); setParDefaut(false);
                const liste = await actionFiltresOffres();
                if (Array.isArray(liste)) setEnregistres(liste);
              } else setMessageFiltre("message" in r ? r.message : "Le filtre n'a pas pu être enregistré.");
            }}>Enregistrer le filtre actuel</Bouton>
          </div>
          {messageFiltre && <p role="status" className="legende">{messageFiltre}</p>}
        </section>
      )}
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
                  {o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : "Date renseignée à la publication"}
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
