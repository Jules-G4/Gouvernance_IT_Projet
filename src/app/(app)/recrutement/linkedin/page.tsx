/** D-570 (RG-REC-171) : connexion du compte LinkedIn de Jules. RH_ADMIN en vue RH seulement ; sinon refus neutre. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { DeconnecterLinkedin } from "@/components/recrutement/LinkedinClient";
import { Banniere, Carte, EnTetePage, LienBouton } from "@/components/ui/base";
import { etatLiaison } from "@/lib/recrutement/linkedin";
import { joursRestants, urlRedirectionLinkedin } from "@/lib/recrutement/linkedin-regles";
import { baseSite } from "@/lib/carriere/diffusion";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "LinkedIn" };
const RESULTATS: Record<string, [("succes" | "erreur" | "attention"), string]> = {
  ok: ["succes", "Le compte LinkedIn est connecté."],
  erreur: ["erreur", "La connexion n'a pas abouti. Rien n'a été modifié : réessaie."],
  refuse: ["attention", "LinkedIn a annulé la connexion. Rien n'a été modifié."],
  config: ["erreur", "L'application LinkedIn n'est pas encore configurée sur le site (variables LINKEDIN_CLIENT_ID et LINKEDIN_CLIENT_SECRET)."],
};

export default async function PageLinkedin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  if (!g.ctx.estRh) return <AccesRefuse />;
  try {
    const q = await searchParams;
    const res = typeof q.resultat === "string" ? RESULTATS[q.resultat] : undefined;
    const l = await etatLiaison();
    const connecte = l.etat === "valide" || l.etat === "bientot";
    return (
      <>
        <EnTetePage titre="Compte LinkedIn de Jules" />
        {res && <Banniere statut={res[0]}><p>{res[1]}</p></Banniere>}
        <Carte>
          <p>Quand tu coches « LinkedIn » dans « Diffusion : canaux » et que tu publies une offre, le site publie un post (poste, contrat, lien de candidature) sur le profil LinkedIn connecté ici. C'est un <strong>post</strong>, pas une offre Jobs LinkedIn.</p>
          {!l.configure && <Banniere statut="attention"><p>L'application LinkedIn n'est pas configurée sur le site : ajoute LINKEDIN_CLIENT_ID et LINKEDIN_CLIENT_SECRET dans les variables Vercel. URL de redirection à déclarer chez LinkedIn : <code>{urlRedirectionLinkedin(baseSite())}</code></p></Banniere>}
          {l.etat === "absent" && l.configure && <p>Aucun compte connecté : les offres se publient sur le site carrière, le post reste à faire à la main.</p>}
          {connecte && l.expireLe && <p>Compte connecté. La connexion expire dans {joursRestants(l.expireLe)} jour(s) ; reconnecte-la avant pour ne pas perdre la publication automatique.</p>}
          {l.etat === "expire" && <Banniere statut="erreur"><p>La connexion a expiré (60 jours). Reconnecte le compte.</p></Banniere>}
          <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {l.configure && <LienBouton href="/api/linkedin/connexion">{l.etat === "absent" ? "Connecter le compte LinkedIn" : "Reconnecter"}</LienBouton>}
            {l.etat !== "absent" && <DeconnecterLinkedin />}
          </p>
        </Carte>
      </>
    );
  } catch {
    return pageErreurRec();
  }
}
