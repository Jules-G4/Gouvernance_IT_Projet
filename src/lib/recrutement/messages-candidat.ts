/**
 * RG-REC-126 (D-293, RB-38) : envoi par l'application d'un message au candidat (modèles RG-REC-120) et, pour la confirmation
 * d'entretien, de l'invitation .ics de l'entretien planifié. SERVEUR UNIQUEMENT.
 * Le navigateur n'envoie que la carte, le modèle choisi et le texte relu : destinataire, objet, étape, entretien et signataire sont relus ici.
 * Réservé au RH gestionnaire de l'offre (action « candidat_message », D-206). Trace : un échange « email sortant » (RG-REC-114) sans le texte.
 * RG-REC-127 (D-437) : envoi AUTOMATIQUE (texte du modèle, personnalisé prénom / nom / poste / entretien) en un clic ; la table mails_candidat_envoyes
 * garde « mail déjà envoyé » et sert de verrou anti double envoi (insertion AVANT l'envoi, retrait si l'envoi échoue). Un renvoi est explicite (`renvoyer`).
 */
import { admin, droitSurCarte, echec, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { envoyerCourriels, modeEnvoi, type ModeEnvoi, type PieceJointe } from "./courriel";
import { donneesOffreContrat } from "./offre-contrat";
import { genererPdfOffreContrat, NOM_PDF_OFFRE_CONTRAT, offreContratPossible } from "./pdf";
import { icsInvitation } from "./ics";
import { lienSuivi } from "@/lib/carriere/suivi";
import { controleMessage, modelesEtape, prochainEntretien, signer } from "./modeles-messages";

/** `texte` absent (null) : le texte du modèle est envoyé tel quel (mail automatique) ; `renvoyer` : renvoi volontaire d'un mail déjà parti. */
export async function envoyerMessageCandidat(ctx: CtxRec, carteId: unknown, modeleId: unknown, texte: unknown, renvoyer = false): Promise<{ statut: "ok"; mode: ModeEnvoi; invitation: boolean; pdf: boolean } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "candidat_message");
  if (!d) return refuse;
  if (typeof modeleId !== "string") return echec("REC_MESSAGE_MODELE");
  const auto = texte === null || texte === undefined;
  if (!auto) {
    const ko = controleMessage(typeof texte === "string" ? signer(texte, ctx.libelle).trim() : texte);
    if (ko) return echec(ko);
  }
  const a = admin();
  const [c, o, e] = await Promise.all([
    a.from("candidatures").select("prenom, nom, email, colonne, offre_delai_reponse").eq("id", d.carte.id).single(),
    a.from("offres_emploi").select("intitule, type_contrat").eq("id", d.offre.id).single(),
    a.from("entretiens_recrutement").select("id, type_entretien, debut, duree_minutes, statut, lien_visio").eq("candidature_id", d.carte.id).limit(100),
  ]);
  if (c.error || o.error || e.error || !c.data || !o.data) throw new Error("message");
  const entretien = prochainEntretien((e.data ?? []).map((x) => ({ id: x.id as string, debut: x.debut as string, statut: x.statut as string, type: x.type_entretien as string, dureeMinutes: x.duree_minutes as number, lienVisio: (x.lien_visio as string | null) ?? null })), new Date());
  const modele = modelesEtape(c.data.colonne, {
    prenom: c.data.prenom, nom: c.data.nom, poste: o.data.intitule,
    entretien: entretien ? { debut: entretien.debut, type: entretien.type, lienVisio: entretien.lienVisio } : null, delaiReponse: c.data.offre_delai_reponse ?? null,
  }).find((m) => m.id === modeleId);
  if (!modele) return echec("REC_MESSAGE_MODELE");
  const corps = signer(auto ? modele.texte : (texte as string), ctx.libelle).trim();
  const koCorps = controleMessage(corps);
  if (koCorps) return echec(koCorps);
  if (!c.data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.data.email)) return echec("REC_MESSAGE_ADRESSE");
  const invitation = modele.id === "confirmation" && entretien !== null;
  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const pieceJointe = invitation && entretien
    ? { nom: "entretien.ics", type: "text/calendar", contenu: icsInvitation({ ...entretien, poste: o.data.intitule }, maintenant) }
    : undefined;
  // D-306 (lot B) : l'« Envoi de l'offre » joint l'offre de contrat PDF (RG-REC-119) quand elle est possible ; l'export reste tracé par donneesOffreContrat
  let pdf: PieceJointe | undefined;
  if (modele.id === "offre" && d.acces === "rh" && offreContratPossible(c.data.colonne, (o.data.type_contrat as string | null) ?? null)) {
    const oc = await donneesOffreContrat(ctx, d.carte.id).catch(() => null);
    if (oc && oc.statut === "ok") pdf = { nom: NOM_PDF_OFFRE_CONTRAT, type: "application/pdf", contenu: Buffer.from(genererPdfOffreContrat(oc.donnees, new Date())).toString("base64"), base64: true };
  }
  // D-321 : lien de suivi signé ajouté à la fin du message (si le site a son secret)
  const lien = lienSuivi(d.carte.id);
  const corpsFinal = lien ? `${corps}\n\nPour suivre l'avancement de votre candidature : ${lien}` : corps;
  const mode = modeEnvoi();
  // RG-REC-127 : verrou anti double envoi (la clé unique refuse la 2e insertion, même simultanée)
  const verrou = await a.from("mails_candidat_envoyes").insert({ candidature_id: d.carte.id, modele_id: modele.id, etape: c.data.colonne, mode, envoye_par: ctx.moi.id });
  let nouveau = true;
  if (verrou.error) {
    if (verrou.error.code !== "23505") throw new Error("verrou");
    if (!renvoyer) return echec("REC_MAIL_DEJA");
    nouveau = false;
  }
  const ok = await envoyerCourriels({ candidatureId: d.carte.id }, [{ destinataire: c.data.email, objet: modele.objet, corps: corpsFinal, pieceJointe: pieceJointe ?? pdf }]);
  if (!ok) {
    if (nouveau) await a.from("mails_candidat_envoyes").delete().eq("candidature_id", d.carte.id).eq("modele_id", modele.id);
    return echec("REC_MESSAGE_ENVOI");
  }
  if (!nouveau) {
    const n = await a.from("mails_candidat_envoyes").select("nb_envois").eq("candidature_id", d.carte.id).eq("modele_id", modele.id).maybeSingle();
    await a.from("mails_candidat_envoyes").update({ envoye_le: new Date().toISOString(), nb_envois: ((n.data?.nb_envois as number | undefined) ?? 1) + 1, mode, envoye_par: ctx.moi.id }).eq("candidature_id", d.carte.id).eq("modele_id", modele.id);
  }
  const resume = `Courriel envoyé : ${modele.libelle}${invitation ? " (invitation .ics jointe)" : ""}${pdf ? " (offre de contrat PDF jointe)" : ""}${mode === "demo" ? " (mode démonstration)" : ""}`;
  await rpc("rec_ajouter_echange", { p_carte: d.carte.id, p_canal: "email", p_sens: "sortant", p_texte: resume, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return { statut: "ok", mode, invitation, pdf: pdf !== undefined };
}

/** RG-REC-127 : mails déjà envoyés pour UNE candidature (lecture réservée au RH gestionnaire, comme l'envoi). */
export async function mailsEnvoyesDeLaCarte(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; envoyes: Record<string, { le: string; nb: number }> } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "candidat_message");
  if (!d) return refuse;
  const r = await admin().from("mails_candidat_envoyes").select("modele_id, envoye_le, nb_envois").eq("candidature_id", d.carte.id).limit(50);
  if (r.error) throw new Error("mails");
  return { statut: "ok", envoyes: Object.fromEntries((r.data ?? []).map((x) => [x.modele_id as string, { le: x.envoye_le as string, nb: x.nb_envois as number }])) };
}
