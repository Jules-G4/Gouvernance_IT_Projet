/**
 * D-550 (RG-REC-127) : accusé de réception AUTOMATIQUE, envoyé dès qu'une candidature est déposée sur le site carrière, sans action du RH. SERVEUR UNIQUEMENT.
 * Même texte que le modèle « Accusé de réception » (formel, vouvoiement), signé « Service des ressources humaines » (aucun RH n'a cliqué).
 * RGPD : seuls prénom, nom et intitulé du poste figurent dans le mail ; la table mails_candidat_envoyes sert de verrou anti double envoi et de journal
 * (date, mode, jamais le texte ni l'adresse). Au mieux : un échec n'annule jamais le dépôt ; le RH garde le bouton manuel (même modèle, donc même verrou).
 */
import { admin } from "./contexte";
import { inscrireMail } from "./messages-candidat";
import { envoyerCourriels, modeEnvoi } from "./courriel";
import { modelesEtape, signer } from "./modeles-messages";

export async function accuseAutomatique(candidatureId: string): Promise<"envoye" | "ignore" | "echec"> {
  try {
    const a = admin();
    const c = await a.from("candidatures").select("prenom, nom, email, colonne, offre_id").eq("id", candidatureId).single();
    if (c.error || !c.data || !c.data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.data.email)) return "ignore";
    const o = await a.from("offres_emploi").select("intitule").eq("id", c.data.offre_id).single();
    if (o.error || !o.data) return "ignore";
    const modele = modelesEtape("Nouveau", { prenom: c.data.prenom, nom: c.data.nom, poste: o.data.intitule, entretien: null, delaiReponse: null }).find((m) => m.id === "accuse");
    if (!modele) return "ignore";
    const corps = signer(modele.texte, "L'équipe Recrutement");
    const verrou = await inscrireMail(a, { candidature_id: candidatureId, modele_id: "accuse", etape: c.data.colonne, mode: modeEnvoi(), envoye_par: null }, modele.objet, corps);
    if (verrou.error) return "ignore"; // déjà envoyé (clé unique) ou table absente
    const ok = await envoyerCourriels({ candidatureId }, [{ destinataire: c.data.email, objet: modele.objet, corps }]);
    if (!ok) { await a.from("mails_candidat_envoyes").delete().eq("candidature_id", candidatureId).eq("modele_id", "accuse"); return "echec"; }
    return "envoye";
  } catch {
    return "echec";
  }
}
