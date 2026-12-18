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
  return envoyerInterne(ctx, { carteId: d.carte.id, offreId: d.offre.id, acces: d.acces }, modeleId, texte, renvoyer, {});
}

/** D-630 : options d'un envoi automatique (colonne servant à choisir le modèle, motif du refus, signature). */
interface OptionsEnvoi { colonne?: string; motif?: string | null; signature?: string; renvoyer?: boolean }

/**
 * D-630 (RG-REC-127) : mail AUTOMATIQUE déclenché par une action déjà autorisée (présélection, planification d'entretien, refus, clôture de l'offre).
 * Le droit a été contrôlé par l'action appelante ; au mieux : un échec d'envoi ne défait jamais l'action (retourne « echec »). Le mail est consigné dans l'historique.
 */
export async function envoyerMailAutomatique(ctx: CtxRec, carteId: string, offreId: string, modeleId: string, options: OptionsEnvoi = {}): Promise<"envoye" | "echec"> {
  try {
    const r = await envoyerInterne(ctx, { carteId, offreId, acces: ctx.estRh ? "rh" : "manager" }, modeleId, null, options.renvoyer === true, options);
    return "statut" in r && r.statut === "ok" ? "envoye" : "echec";
  } catch {
    return "echec";
  }
}

async function envoyerInterne(ctx: CtxRec, d: { carteId: string; offreId: string; acces: string }, modeleId: unknown, texte: unknown, renvoyer: boolean, options: OptionsEnvoi): Promise<{ statut: "ok"; mode: ModeEnvoi; invitation: boolean; pdf: boolean } | Refus | Echec> {
  if (typeof modeleId !== "string") return echec("REC_MESSAGE_MODELE");
  const auto = texte === null || texte === undefined;
  if (!auto) {
    const ko = controleMessage(typeof texte === "string" ? signer(texte, ctx.libelle).trim() : texte);
    if (ko) return echec(ko);
  }
  const a = admin();
  const [c, o, e] = await Promise.all([
    a.from("candidatures").select("numero, prenom, nom, email, colonne, offre_delai_reponse").eq("id", d.carteId).single(),
    a.from("offres_emploi").select("intitule, type_contrat").eq("id", d.offreId).single(),
    a.from("entretiens_recrutement").select("id, type_entretien, debut, duree_minutes, statut, lien_visio").eq("candidature_id", d.carteId).limit(100),
  ]);
  if (c.error || o.error || e.error || !c.data || !o.data) throw new Error("message");
  const entretien = prochainEntretien((e.data ?? []).map((x) => ({ id: x.id as string, debut: x.debut as string, statut: x.statut as string, type: x.type_entretien as string, dureeMinutes: x.duree_minutes as number, lienVisio: (x.lien_visio as string | null) ?? null })), new Date());
  // D-630 : adresse de l'entretien en présentiel (colonne ajoutée par la migration 65 : lecture tolérante tant qu'elle n'est pas appliquée)
  let lieu: string | null = null;
  if (entretien) {
    const l = await a.from("entretiens_recrutement").select("lieu").eq("id", entretien.id).maybeSingle();
    lieu = l.error ? null : ((l.data as { lieu?: string | null } | null)?.lieu ?? null);
  }
  const colonneModele = options.colonne ?? c.data.colonne;
  const modele = modelesEtape(colonneModele, {
    prenom: c.data.prenom, nom: c.data.nom, poste: o.data.intitule,
    entretien: entretien ? { debut: entretien.debut, type: entretien.type, lienVisio: entretien.lienVisio, lieu } : null, delaiReponse: c.data.offre_delai_reponse ?? null, motif: options.motif ?? null,
  }).find((m) => m.id === modeleId);
  if (!modele) return echec("REC_MESSAGE_MODELE");
  const corps = signer(auto ? modele.texte : (texte as string), options.signature ?? ctx.libelle).trim();
  const koCorps = controleMessage(corps);
  if (koCorps) return echec(koCorps);
  if (!c.data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.data.email)) return echec("REC_MESSAGE_ADRESSE");
  const invitation = modele.id === "confirmation" && entretien !== null;
  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const pieceJointe = invitation && entretien
    ? { nom: "entretien.ics", type: "text/calendar", contenu: icsInvitation({ ...entretien, lieu, poste: o.data.intitule, reference: (c.data as { numero?: string | null }).numero ?? null }, maintenant) }
    : undefined;
  // D-306 (lot B) : l'« Envoi de l'offre » joint l'offre de contrat PDF (RG-REC-119) quand elle est possible ; l'export reste tracé par donneesOffreContrat
  let pdf: PieceJointe | undefined;
  if (modele.id === "offre" && d.acces === "rh" && offreContratPossible(c.data.colonne, (o.data.type_contrat as string | null) ?? null)) {
    const oc = await donneesOffreContrat(ctx, d.carteId).catch(() => null);
    if (oc && oc.statut === "ok") pdf = { nom: NOM_PDF_OFFRE_CONTRAT, type: "application/pdf", contenu: Buffer.from(genererPdfOffreContrat(oc.donnees, new Date())).toString("base64"), base64: true };
  }
  // D-321 : lien de suivi signé ajouté à la fin du message (si le site a son secret)
  const lien = lienSuivi(d.carteId);
  const corpsLien = lien ? `${corps}\n\nPour suivre l'avancement de votre candidature : ${lien}` : corps;
  // D-640 : numéro de la candidature rappelé en pied de mail (sans donnée personnelle), à citer dans tout échange
  const numeroCand = (c.data as { numero?: string | null }).numero;
  const corpsFinal = numeroCand ? `${corpsLien}\n\nRéférence de votre candidature : ${numeroCand}` : corpsLien;
  const mode = modeEnvoi();
  // RG-REC-127 : verrou anti double envoi (la clé unique refuse la 2e insertion, même simultanée)
  const verrou = await inscrireMail(a, { candidature_id: d.carteId, modele_id: modele.id, etape: c.data.colonne, mode, envoye_par: ctx.moi.id }, modele.objet, corps);
  let nouveau = true;
  if (verrou.error) {
    if (verrou.error.code !== "23505") throw new Error("verrou");
    if (!renvoyer) return echec("REC_MAIL_DEJA");
    nouveau = false;
  }
  const ok = await envoyerCourriels({ candidatureId: d.carteId }, [{ destinataire: c.data.email, objet: modele.objet, corps: corpsFinal, pieceJointe: pieceJointe ?? pdf }]);
  if (!ok) {
    if (nouveau) await a.from("mails_candidat_envoyes").delete().eq("candidature_id", d.carteId).eq("modele_id", modele.id);
    return echec("REC_MESSAGE_ENVOI");
  }
  if (!nouveau) {
    const n = await a.from("mails_candidat_envoyes").select("nb_envois").eq("candidature_id", d.carteId).eq("modele_id", modele.id).maybeSingle();
    const maj = { envoye_le: new Date().toISOString(), nb_envois: ((n.data?.nb_envois as number | undefined) ?? 1) + 1, mode, envoye_par: ctx.moi.id };
    const m1 = await a.from("mails_candidat_envoyes").update({ ...maj, objet: modele.objet, corps }).eq("candidature_id", d.carteId).eq("modele_id", modele.id);
    if (m1.error) await a.from("mails_candidat_envoyes").update(maj).eq("candidature_id", d.carteId).eq("modele_id", modele.id); // migration 65 pas encore appliquée
  }
  const resume = `Courriel envoyé : ${modele.libelle}${invitation ? " (invitation .ics jointe)" : ""}${pdf ? " (offre de contrat PDF jointe)" : ""}${mode === "demo" ? " (mode démonstration)" : ""}`;
  await rpc("rec_ajouter_echange", { p_carte: d.carteId, p_canal: "email", p_sens: "sortant", p_texte: resume, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return { statut: "ok", mode, invitation, pdf: pdf !== undefined };
}

/** D-630 : un mail de l'historique (libellé de l'objet, date du dernier envoi, texte s'il a été conservé). */
export interface MailHistorique { modele: string; objet: string; le: string; nb: number; corps: string | null }

/** RG-REC-127, D-630 : historique des mails envoyés pour UNE candidature (lecture réservée au RH gestionnaire, comme l'envoi), le plus récent d'abord. */
export async function mailsEnvoyesDeLaCarte(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; mails: MailHistorique[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "candidat_message");
  if (!d) return refuse;
  const a = admin();
  let r = await a.from("mails_candidat_envoyes").select("modele_id, envoye_le, nb_envois, objet, corps").eq("candidature_id", d.carte.id).order("envoye_le", { ascending: false }).limit(50);
  if (r.error) r = (await a.from("mails_candidat_envoyes").select("modele_id, envoye_le, nb_envois").eq("candidature_id", d.carte.id).order("envoye_le", { ascending: false }).limit(50)) as typeof r; // migration 65 pas encore appliquée
  if (r.error) throw new Error("mails");
  return { statut: "ok", mails: (r.data ?? []).map((x) => {
    const y = x as { modele_id: string; envoye_le: string; nb_envois: number; objet?: string | null; corps?: string | null };
    return { modele: y.modele_id, objet: y.objet ?? LIBELLE_MODELE[y.modele_id] ?? y.modele_id, le: y.envoye_le, nb: y.nb_envois, corps: y.corps ?? null };
  }) };
}

const LIBELLE_MODELE: Record<string, string> = { accuse: "Accusé de réception", preselection: "Présélection", proposition: "Proposition d'entretien", confirmation: "Confirmation d'entretien", offre: "Envoi de l'offre", relance: "Relance de l'offre", refus_direct: "Refus", refus_apres_entretien: "Refus après entretien" };

/** D-630 : inscrit le mail dans l'historique et sert de verrou anti double envoi ; repli sans objet ni texte tant que la migration 65 n'est pas appliquée. */
export async function inscrireMail(a: ReturnType<typeof admin>, ligne: Record<string, unknown>, objet: string, corps: string) {
  const r = await a.from("mails_candidat_envoyes").insert({ ...ligne, objet, corps });
  if (r.error && r.error.code !== "23505") return await a.from("mails_candidat_envoyes").insert(ligne);
  return r;
}
