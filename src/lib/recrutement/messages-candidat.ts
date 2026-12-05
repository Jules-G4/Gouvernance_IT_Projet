/**
 * RG-REC-126 (D-293, RB-38) : envoi par l'application d'un message au candidat (modèles RG-REC-120) et, pour la confirmation
 * d'entretien, de l'invitation .ics de l'entretien planifié. SERVEUR UNIQUEMENT.
 * Le navigateur n'envoie que la carte, le modèle choisi et le texte relu : destinataire, objet, étape, entretien et signataire sont relus ici.
 * Réservé au RH gestionnaire de l'offre (action « candidat_message », D-206). Trace : un échange « email sortant » (RG-REC-114) sans le texte.
 */
import { admin, droitSurCarte, echec, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { envoyerCourriels, modeEnvoi, type ModeEnvoi } from "./courriel";
import { icsInvitation } from "./ics";
import { controleMessage, modelesEtape, prochainEntretien, signer } from "./modeles-messages";

export async function envoyerMessageCandidat(ctx: CtxRec, carteId: unknown, modeleId: unknown, texte: unknown): Promise<{ statut: "ok"; mode: ModeEnvoi; invitation: boolean } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "candidat_message");
  if (!d) return refuse;
  if (typeof modeleId !== "string") return echec("REC_MESSAGE_MODELE");
  const corps = typeof texte === "string" ? signer(texte, ctx.libelle).trim() : texte;
  const ko = controleMessage(corps);
  if (ko) return echec(ko);
  const a = admin();
  const [c, o, e] = await Promise.all([
    a.from("candidatures").select("prenom, nom, email, colonne, offre_delai_reponse").eq("id", d.carte.id).single(),
    a.from("offres_emploi").select("intitule").eq("id", d.offre.id).single(),
    a.from("entretiens_recrutement").select("id, type_entretien, debut, duree_minutes, statut, lien_visio").eq("candidature_id", d.carte.id).limit(100),
  ]);
  if (c.error || o.error || e.error || !c.data || !o.data) throw new Error("message");
  const entretien = prochainEntretien((e.data ?? []).map((x) => ({ id: x.id as string, debut: x.debut as string, statut: x.statut as string, type: x.type_entretien as string, dureeMinutes: x.duree_minutes as number, lienVisio: (x.lien_visio as string | null) ?? null })), new Date());
  const modele = modelesEtape(c.data.colonne, {
    prenom: c.data.prenom, nom: c.data.nom, poste: o.data.intitule,
    entretien: entretien ? { debut: entretien.debut, type: entretien.type, lienVisio: entretien.lienVisio } : null, delaiReponse: c.data.offre_delai_reponse ?? null,
  }).find((m) => m.id === modeleId);
  if (!modele) return echec("REC_MESSAGE_MODELE");
  if (!c.data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.data.email)) return echec("REC_MESSAGE_ADRESSE");
  const invitation = modele.id === "confirmation" && entretien !== null;
  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const pieceJointe = invitation && entretien
    ? { nom: "entretien.ics", type: "text/calendar", contenu: icsInvitation({ ...entretien, poste: o.data.intitule }, maintenant) }
    : undefined;
  const ok = await envoyerCourriels({ candidatureId: d.carte.id }, [{ destinataire: c.data.email, objet: modele.objet, corps: corps as string, pieceJointe }]);
  if (!ok) return echec("REC_MESSAGE_ENVOI");
  const mode = modeEnvoi();
  const resume = `Courriel envoyé : ${modele.libelle}${invitation ? " (invitation .ics jointe)" : ""}${mode === "demo" ? " (mode démonstration)" : ""}`;
  await rpc("rec_ajouter_echange", { p_carte: d.carte.id, p_canal: "email", p_sens: "sortant", p_texte: resume, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return { statut: "ok", mode, invitation };
}
