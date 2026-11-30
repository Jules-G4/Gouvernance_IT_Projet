/**
 * SC-03b : dépôt de candidature non ouvert (M-CAR-81, 82 ; D-124 ANO-CAR-04). UN SEUL écran pour TOUS les motifs de fermeture : le candidat ne peut pas savoir
 * pourquoi le dépôt est fermé ni si la configuration est incomplète. Aucun mot sur la cause, aucune adresse de contact, aucun réglage nommé.
 * `apresEnvoi` : le dépôt s'est fermé pendant l'envoi (M-CAR-82, role="alert") ; sinon à l'ouverture de la page (M-CAR-81, role="status").
 */
import { Banniere, LienBouton } from "@/components/ui/base";
import { MSG_CAR } from "@/lib/carriere/messages";

export default function DepotFerme({ intitule, reference, apresEnvoi = false }: { intitule: string; reference: string; apresEnvoi?: boolean }) {
  return (
    <>
      <h1>Postuler : {intitule}</h1>
      <Banniere statut="attention" role={apresEnvoi ? "alert" : "status"}><p>{apresEnvoi ? MSG_CAR.INDISPONIBLE_ENVOI : MSG_CAR.INDISPONIBLE}</p></Banniere>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <LienBouton href={`/carrieres/${reference}`} variante="secondaire">Revenir à l&apos;offre</LienBouton>
        <LienBouton href="/carrieres" variante="discret">{MSG_CAR.VOIR_OFFRES}</LienBouton>
      </div>
    </>
  );
}
