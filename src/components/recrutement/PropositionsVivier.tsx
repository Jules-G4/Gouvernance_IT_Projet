"use client";
/**
 * D-423 : le nom ouvre la fiche vivier de la personne (fiche minimale : jamais de motif de refus, de note ni d'historique ; actions et droits du vivier inchangés).
 * D-221 : propositions du vivier dans une offre (80 % de correspondance ou plus, personnes jamais vues dans l'offre). « Ajouter à l'offre » = réactivation habituelle :
 * case « intérêt confirmé » obligatoire, contrôles refaits par le serveur et la base. Le pourcentage est une aide à la lecture, il ne décide de rien.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionReactiverVivier } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Choix, Tableau } from "@/components/ui/base";
import { FenetreConfirmation, PanneauLateral } from "@/components/ui/interactifs";
import PanneauVivier from "./PanneauVivier";
import type { PropositionVivier } from "@/lib/recrutement/vivier-propositions";
import s from "./recrutement.module.css";

/** D-564 : s'ouvre depuis le lien « N profils du vivier » de l'en-tête de l'offre (plus de bloc en bas de page : il faisait doublon). */
export default function PropositionsVivier({ offreId, propositions, onFermer }: { offreId: string; propositions: PropositionVivier[]; onFermer: () => void }) {
  const routeur = useRouter();
  const [choisie, setChoisie] = useState<PropositionVivier | null>(null);
  const [interet, setInteret] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null); // D-423 : fiche vivier de la personne proposée (fiche minimale, RG-VIV-05)
  if (propositions.length === 0) return null;

  async function ajouter() {
    if (!choisie) return;
    if (!interet) { setErreur("Coche la case : la personne doit avoir confirmé son intérêt pour cette offre."); return; }
    setOccupe(true); setErreur(null);
    try {
      const r = await actionReactiverVivier(choisie.id, { offreId, interetConfirme: true });
      if ("statut" in r && r.statut === "ok") { setChoisie(null); setInteret(false); routeur.refresh(); }
      else if ("statut" in r && r.statut === "session") window.location.assign("/connexion");
      else setErreur("message" in r && typeof r.message === "string" ? r.message : "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie.");
    } catch { setErreur("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    setOccupe(false);
  }

  return (
    <PanneauLateral titre={`Propositions du vivier (${propositions.length})`} sousTitre="Profils du vivier qui correspondent à cette offre (80 % ou plus)." libelleFermer="Fermer les propositions du vivier" onFermer={onFermer} large>
      {/* D-426 : D.A des petits tableaux de l'application (composant Tableau) */}
      <section aria-labelledby="h-propositions-vivier">
        <h3 id="h-propositions-vivier" className="sr-only">Propositions du vivier</h3>
        <Tableau
          legende="Propositions du vivier pour cette offre" compact
          colonnes={[{ cle: "nom", titre: "Nom" }, { cle: "competences", titre: "Compétences couvertes" }, { cle: "corr", titre: "Correspondance" }, { cle: "action", titre: "", nombre: true }]}
          lignes={propositions.map((p) => ({
            cle: p.id,
            cellules: {
              nom: <Bouton variante="discret" compact onClick={() => setOuverte(p.id)} aria-label={`Voir la fiche de ${p.prenom} ${p.nom}`}>{p.prenom} {p.nom}</Bouton>,
              competences: <span className={s.meta}>{p.couvertes.join(", ")}</span>,
              corr: <Badge statut="succes">{p.pourcentage} %</Badge>,
              action: <Bouton variante="secondaire" compact onClick={() => { setErreur(null); setInteret(false); setChoisie(p); }}>Ajouter à l&apos;offre</Bouton>,
            },
          }))}
        />
      </section>
      {ouverte && <PanneauVivier ficheId={ouverte} onFermer={() => setOuverte(null)} onMessage={() => {}} onChange={() => routeur.refresh()} />}
      {choisie && (
        <FenetreConfirmation titre={`Ajouter ${choisie.prenom} ${choisie.nom} à cette offre ?`} libelleConfirmer="Créer la candidature" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setChoisie(null)} onConfirmer={ajouter}>
          {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
          <Choix checked={interet} onChange={(e) => setInteret(e.target.checked)}>La personne a confirmé son intérêt pour cette offre.</Choix>
        </FenetreConfirmation>
      )}
    </PanneauLateral>
  );
}
