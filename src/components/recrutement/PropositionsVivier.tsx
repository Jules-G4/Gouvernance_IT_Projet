"use client";
/**
 * D-423 : le nom ouvre la fiche vivier de la personne (fiche minimale : jamais de motif de refus, de note ni d'historique ; actions et droits du vivier inchangés).
 * D-221 : propositions du vivier dans une offre (80 % de correspondance ou plus, personnes jamais vues dans l'offre). « Ajouter à l'offre » = réactivation habituelle :
 * case « intérêt confirmé » obligatoire, contrôles refaits par le serveur et la base. Le pourcentage est une aide à la lecture, il ne décide de rien.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionReactiverVivier } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, Choix, LienBouton, Repliable, Tableau } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import PanneauVivier from "./PanneauVivier";
import type { PropositionVivier } from "@/lib/recrutement/vivier-propositions";
import s from "./recrutement.module.css";

export default function PropositionsVivier({ offreId, propositions }: { offreId: string; propositions: PropositionVivier[] }) {
  const routeur = useRouter();
  const [choisie, setChoisie] = useState<PropositionVivier | null>(null);
  const [interet, setInteret] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null); // D-423 : fiche vivier de la personne proposée (fiche minimale, RG-VIV-05)
  if (propositions.length === 0) return (
    <div className={s.actions}>
      <p className={s.meta}>Aucun profil suggéré pour cette offre pour le moment.</p>
      <LienBouton compact variante="secondaire" href="/recrutement/vivier">Explorer le vivier</LienBouton>
    </div>
  );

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
    <Carte as="section" aria-labelledby="h-propositions-vivier" className={s.pile}>
      {/* D-426 : D.A des petits tableaux de l'application (composant Tableau) ; D-236 : repliées par défaut, le tableau reste visible dès l'ouverture */}
      <Repliable bouton resume={<span id="h-propositions-vivier">Propositions du vivier ({propositions.length})</span>}>
        <p className={s.meta}>Ces profils couvrent au moins 80 % des compétences recherchées. Ouvre une fiche pour consulter le profil. Vérifie son intérêt avant de créer une candidature.</p>
        <Tableau
          legende="Propositions du vivier pour cette offre" compact
          colonnes={[{ cle: "nom", titre: "Nom" }, { cle: "competences", titre: "Compétences couvertes" }, { cle: "corr", titre: "Correspondance" }, { cle: "action", titre: "Action", nombre: true }]}
          lignes={propositions.map((p) => ({
            cle: p.id,
            cellules: {
              nom: <Bouton variante="discret" compact onClick={() => setOuverte(p.id)} aria-label={`Voir la fiche de ${p.prenom} ${p.nom}`}>{p.prenom} {p.nom}</Bouton>,
              competences: <span className={s.meta}>{p.couvertes.join(", ")}</span>,
              corr: <Badge statut="information">{p.pourcentage} %</Badge>,
              action: <Bouton variante="secondaire" compact aria-label={`Ajouter à l’offre · ${p.prenom} ${p.nom}`} onClick={() => { setErreur(null); setInteret(false); setChoisie(p); }}>Ajouter à l&apos;offre</Bouton>,
            },
          }))}
        />
      </Repliable>
      {ouverte && <PanneauVivier ficheId={ouverte} onFermer={() => setOuverte(null)} onMessage={() => {}} onChange={() => routeur.refresh()} />}
      {choisie && (
        <FenetreConfirmation titre={`Ajouter ${choisie.prenom} ${choisie.nom} à cette offre ?`} libelleConfirmer="Créer la candidature" libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setChoisie(null)} onConfirmer={ajouter}>
          <p>Cette action crée une candidature pour cette offre. Annule si tu attends encore la réponse de la personne.</p>
          {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
          <Choix checked={interet} onChange={(e) => setInteret(e.target.checked)}>La personne a confirmé son intérêt pour cette offre.</Choix>
        </FenetreConfirmation>
      )}
    </Carte>
  );
}
