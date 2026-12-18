"use client";
/**
 * D-570 (RG-REC-172, 173, 174) : morceaux interactifs du post LinkedIn : aperçu dans la fenêtre de publication, nouvel essai après échec, déconnexion.
 * Le navigateur n'envoie que des choix ; l'état, le texte et les droits sont relus sur le serveur.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { actionApercuLinkedin, actionDeconnecterLinkedin, actionReessayerLinkedin } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton } from "@/components/ui/base";
import { messageEchec } from "@/lib/recrutement/linkedin-regles";

/** Dans la fenêtre « Publier » : n'affiche rien si le canal LinkedIn n'est pas coché. */
export function ApercuLinkedin({ offreId }: { offreId: string }) {
  const [a, setA] = useState<{ demande: boolean; texte: string; liaison: { configure: boolean; etat: string } } | null>(null);
  useEffect(() => {
    let vivant = true;
    actionApercuLinkedin(offreId).then((r) => { if (vivant && r && "texte" in r && r.demande) setA(r); }).catch(() => undefined);
    return () => { vivant = false; };
  }, [offreId]);
  if (!a) return null;
  const pret = a.liaison.configure && (a.liaison.etat === "valide" || a.liaison.etat === "bientot");
  return (
    <Banniere statut={pret ? "info" : "attention"} titre="Post LinkedIn">
      <p>{pret ? "À la publication, ce post sera publié sur le profil LinkedIn de Jules (c'est un post, pas une offre Jobs LinkedIn) :" : "Le compte LinkedIn de Jules n'est pas connecté ou la connexion a expiré : l'offre sera publiée sur le site carrière, mais le post restera à publier manuellement."}</p>
      <pre style={{ whiteSpace: "pre-wrap", font: "inherit", margin: "8px 0 0" }}>{a.texte}</pre>
    </Banniere>
  );
}

export function ReessayerLinkedin({ offreId }: { offreId: string }) {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  return <Bouton compact variante="secondaire" disabled={enCours} onClick={() => demarrer(async () => { await actionReessayerLinkedin(offreId).catch(() => null); routeur.refresh(); })}>{enCours ? "Publication…" : "Réessayer le post"}</Bouton>;
}

export function DeconnecterLinkedin() {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  return <Bouton variante="secondaire" disabled={enCours} onClick={() => demarrer(async () => { await actionDeconnecterLinkedin().catch(() => null); routeur.refresh(); })}>Déconnecter le compte</Bouton>;
}

export { messageEchec };
