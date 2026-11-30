/**
 * Alerte dès la connexion (CDC §11, SC-09, M-CAR-60) : candidatures reçues par le site carrière, par offre, avec l'intitulé et un NOMBRE (jamais un nom).
 * Composant SERVEUR : le rôle, la vue et le rattachement sont relus ici (RH_ADMIN en vue RH : toutes les offres ; MANAGER en vue manager : SES offres) ;
 * les autres rôles ne reçoivent rien. Une panne n'affiche rien et n'empêche pas l'accueil de s'afficher.
 */
import { Banniere, LienBouton } from "@/components/ui/base";
import { signauxNouvellesCandidatures } from "@/lib/carriere/signaux";
import { contexteRec } from "@/lib/recrutement/contexte";

const texte = (n: number, offre: string) =>
  n > 1 ? `À faire : ${n} nouvelles candidatures reçues par le site carrière (${offre}).` : `À faire : 1 nouvelle candidature reçue par le site carrière (${offre}).`;

export default async function BandeauCandidaturesSite() {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const signaux = await signauxNouvellesCandidatures(c.ctx);
    if (signaux.length === 0) return null;
    return (
      <>
        {signaux.map((x) => (
          <Banniere key={x.offreId} statut="info" action={<LienBouton href={`/recrutement/offres/${x.offreId}`} variante="secondaire" compact>Voir la candidature</LienBouton>}>
            <p>{texte(x.nombre, x.intitule)}</p>
          </Banniere>
        ))}
      </>
    );
  } catch {
    return null;
  }
}
