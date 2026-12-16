/**
 * Envoi de courriels du dossier d'arrivée (D-265, RG-REC-110, S-REC-27). SERVEUR UNIQUEMENT.
 * - D-550 : SMTP (adresse Gmail « Jules » + mot de passe d'application) si COURRIEL_SMTP_UTILISATEUR et COURRIEL_SMTP_MOT_DE_PASSE sont définis :
 *   Resend n'envoie pas depuis une adresse gmail.com sans domaine vérifié. Hôte smtp.gmail.com:465 par défaut (COURRIEL_SMTP_HOTE, COURRIEL_SMTP_PORT) ;
 *   nom affiché COURRIEL_NOM_EXPEDITEUR. Gmail impose que l'expéditeur soit le compte authentifié.
 * - Sinon, repli Resend (COURRIEL_API_CLE + COURRIEL_EXPEDITEUR) : envoi réel par l'API HTTPS du service.
 * - Sinon MODE DÉMONSTRATION : le courriel est conservé dans la boîte d'envoi de démonstration, lisible du RH_ADMIN seul. Aucun courriel réel ne part.
 * RG-REC-126 (D-293) : aussi les messages au candidat (cible = candidature), avec au plus une pièce jointe texte (invitation .ics).
 * Aucune clé dans le dépôt ; le contenu d'un courriel (lien, code) n'est jamais écrit dans la trace.
 */
import nodemailer from "nodemailer";
import { admin } from "./contexte";

/** `contenu` : texte (.ics), ou fichier binaire déjà encodé en base64 si `base64` est vrai (PDF de l'offre, D-306). */
export interface PieceJointe { nom: string; type: string; contenu: string; base64?: boolean }
export interface Courriel { destinataire: string; objet: string; corps: string; pieceJointe?: PieceJointe }
/** Rattachement du courriel en mode démonstration : dossier d'arrivée (D-265) ou candidature (RG-REC-126). */
export type CibleCourriel = string | { candidatureId: string } | { departId: number };
export type ModeEnvoi = "reel" | "demo";
export type Transport = "smtp" | "resend" | "demo";
export const transportEnvoi = (): Transport =>
  process.env.COURRIEL_SMTP_UTILISATEUR && process.env.COURRIEL_SMTP_MOT_DE_PASSE ? "smtp"
    : process.env.COURRIEL_API_CLE && process.env.COURRIEL_EXPEDITEUR ? "resend" : "demo";
export const modeEnvoi = (): ModeEnvoi => (transportEnvoi() === "demo" ? "demo" : "reel");

/** D-553 : version HTML simple du texte (paragraphes, sans lien ajouté, sans image, sans style) pour un envoi multipart/alternative, plus fiable en délivrabilité qu'un texte seul. */
export function corpsHtml(texte: string): string {
  const e = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!DOCTYPE html><html lang="fr"><body style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5">${texte.trim().split(/\n{2,}/).map((p) => `<p>${e(p).replace(/\n/g, "<br>")}</p>`).join("")}</body></html>`;
}

/** D-550 : un seul envoi SMTP ; la cause technique reste côté serveur (code seulement, jamais l'adresse ni le texte). */
async function envoyerSmtp(c: Courriel): Promise<boolean> {
  const port = Number(process.env.COURRIEL_SMTP_PORT) || 465;
  const t = nodemailer.createTransport({
    host: process.env.COURRIEL_SMTP_HOTE || "smtp.gmail.com", port, secure: port === 465,
    auth: { user: process.env.COURRIEL_SMTP_UTILISATEUR, pass: process.env.COURRIEL_SMTP_MOT_DE_PASSE },
  });
  try {
    await t.sendMail({
      from: { name: process.env.COURRIEL_NOM_EXPEDITEUR || "Jules - Ressources humaines", address: process.env.COURRIEL_SMTP_UTILISATEUR as string },
      to: c.destinataire, subject: c.objet, text: c.corps, html: corpsHtml(c.corps),
      replyTo: process.env.COURRIEL_SMTP_UTILISATEUR, headers: { "Content-Language": "fr" },
      ...(c.pieceJointe ? { attachments: [{ filename: c.pieceJointe.nom, contentType: c.pieceJointe.type, content: c.pieceJointe.base64 ? Buffer.from(c.pieceJointe.contenu, "base64") : c.pieceJointe.contenu }] } : {}),
    });
    return true;
  } catch (e) {
    console.error("courriel smtp refusé", (e as { code?: string }).code ?? "inconnu");
    return false;
  } finally {
    t.close();
  }
}

/** Envoie les courriels DANS L'ORDRE ; `false` au premier échec (le serveur n'enregistre alors rien). */
export async function envoyerCourriels(cible: CibleCourriel, liste: Courriel[]): Promise<boolean> {
  try {
    const transport = transportEnvoi();
    if (transport === "smtp") {
      for (const c of liste) if (!(await envoyerSmtp(c))) return false;
      return true;
    }
    if (transport === "resend") {
      for (const c of liste) {
        const r = await fetch(process.env.COURRIEL_API_URL || "https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.COURRIEL_API_CLE}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: process.env.COURRIEL_EXPEDITEUR, to: [c.destinataire], subject: c.objet, text: c.corps,
            ...(c.pieceJointe ? { attachments: [{ filename: c.pieceJointe.nom, content: c.pieceJointe.base64 ? c.pieceJointe.contenu : Buffer.from(c.pieceJointe.contenu).toString("base64"), content_type: c.pieceJointe.type }] } : {}),
          }),
        });
        if (!r.ok) return false;
      }
      return true;
    }
    for (const c of liste) {
      const rattachement = typeof cible === "string" ? { onboarding_id: cible } : "departId" in cible ? { depart_id: cible.departId } : { candidature_id: cible.candidatureId };
      const { error } = await admin().from("courriels_demo").insert({ ...rattachement, destinataire: c.destinataire, objet: c.objet, corps: c.corps, piece_jointe_nom: c.pieceJointe?.nom ?? null, piece_jointe: c.pieceJointe?.contenu ?? null });
      if (error) return false;
    }
    return true;
  } catch {
    return false;
  }
}
