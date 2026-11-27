/**
 * Réception d'une candidature publique (RG-REC-57 à 59). Aucune donnée n'est lue ni écrite directement par le navigateur :
 * la route contrôle la saisie, limite le débit par adresse (condensée, jamais stockée en clair), dépose le CV dans l'espace privé,
 * puis appelle la fonction de base. Si la base refuse, le CV déposé est supprimé. Réponses : messages généraux, sans donnée de candidat.
 */
import { NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { admin } from "@/lib/recrutement/contexte";
import { lienCvValide, pdfValide, TAILLE_CV_MAX, validerCandidaturePublique } from "@/lib/recrutement/candidature-publique";

export const dynamic = "force-dynamic";
const BUCKET_CV = "cv-candidats";
const ENTETES = { "Cache-Control": "no-store" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LIMITE_PAR_MINUTE = 5;

const MESSAGES: Record<string, string> = {
  REC_OFFRE_FERMEE: "Cette offre n'accepte plus de candidatures.",
  REC_CV_REQUIS: "Joins ton CV : un fichier PDF de 2 Mo au plus, ou un lien https.",
  REC_DOUBLON: "Tu as déjà candidaté à cette offre.",
  REC_EMAIL_INVALIDE: "Vérifie ton adresse e-mail.",
  REC_IDENTITE_REQUISE: "Indique ton nom et ton prénom.",
  REC_TELEPHONE_INVALIDE: "Vérifie ton numéro de téléphone.",
  REC_REPONSES_INCOMPLETES: "Réponds à toutes les questions de l'offre.",
};
const repondre = (corps: object, status = 200) => NextResponse.json(corps, { status, headers: ENTETES });

export async function POST(req: Request, { params }: { params: Promise<{ offre: string }> }) {
  const { offre } = await params;
  if (!UUID.test(offre)) return repondre({ ok: false, message: "Offre introuvable." }, 404);
  const form = await req.formData().catch(() => null);
  if (!form) return repondre({ ok: false, message: "Envoi impossible. Réessaie." }, 400);

  // Champ piège : un humain ne le remplit jamais
  if (String(form.get("site_web") ?? "") !== "") return repondre({ ok: false, message: "Envoi impossible. Réessaie." }, 400);

  // Débit par adresse, condensée : le navigateur ne voit jamais la clé
  const ip = (req.headers.get("x-forwarded-for") ?? "inconnue").split(",")[0].trim();
  const cle = `candidature:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
  const debit = await admin().rpc("consommer_debit_glissant", { p_cle: cle, p_max: LIMITE_PAR_MINUTE });
  if (debit.error || debit.data !== true) return repondre({ ok: false, message: "Trop d'envois en peu de temps. Attends une minute." }, 429);

  // CV : fichier PDF (contrôlé sur son contenu) ou lien HTTPS
  const fichier = form.get("cv");
  const lien = String(form.get("cv_lien") ?? "").trim();
  let cvType: "pdf" | "lien" | null = null;
  let chemin: string | null = null;
  let nomCv: string | null = null;
  if (fichier instanceof File && fichier.size > 0) {
    if (fichier.size > TAILLE_CV_MAX) return repondre({ ok: false, champs: { cv: "Le CV dépasse 2 Mo." }, message: MESSAGES.REC_CV_REQUIS }, 400);
    const octets = new Uint8Array(await fichier.arrayBuffer());
    if (!pdfValide(octets)) return repondre({ ok: false, champs: { cv: "Le fichier doit être un PDF valide." }, message: MESSAGES.REC_CV_REQUIS }, 400);
    chemin = `publique/${randomUUID()}.pdf`; // jamais le nom d'origine comme nom de fichier
    const depot = await admin().storage.from(BUCKET_CV).upload(chemin, octets, { contentType: "application/pdf", upsert: false });
    if (depot.error) return repondre({ ok: false, message: "Le CV n'a pas pu être enregistré. Réessaie." }, 500);
    cvType = "pdf";
    nomCv = fichier.name.slice(0, 100) || "cv.pdf";
  } else if (lien) {
    if (!lienCvValide(lien)) return repondre({ ok: false, champs: { cv: "Le lien doit commencer par https:// (255 caractères au plus)." }, message: MESSAGES.REC_CV_REQUIS }, 400);
    cvType = "lien";
  }

  const saisie = validerCandidaturePublique({
    nom: form.get("nom"), prenom: form.get("prenom"), email: form.get("email"), telephone: form.get("telephone"),
    accordVivier: form.get("accord_vivier"), infoLue: form.get("info_lue"), cvLien: cvType === "lien" ? lien : null,
  });
  if (!saisie.ok) {
    if (chemin) await admin().storage.from(BUCKET_CV).remove([chemin]);
    return repondre({ ok: false, champs: saisie.champs }, 400);
  }

  // RG-REC-65 : une réponse par question de l'offre, lue dans les champs q_<identifiant> (oui / non)
  const questions = await admin().from("questions_preselection").select("id").eq("offre_id", offre);
  if (questions.error) return repondre({ ok: false, message: "Envoi impossible pour le moment. Réessaie." }, 500);
  const reponses: Record<string, boolean> = {};
  for (const q of questions.data ?? []) {
    const r = form.get(`q_${q.id}`);
    if (r === "oui" || r === "non") reponses[q.id] = r === "oui";
  }

  const v = saisie.valeurs;
  const { data, error } = await admin().rpc("rec_candidater_publique", {
    p_offre: offre, p_nom: v.nom, p_prenom: v.prenom, p_email: v.email, p_telephone: v.telephone,
    p_cv_type: cvType, p_cv_chemin: chemin, p_cv_nom: nomCv, p_cv_lien: cvType === "lien" ? v.cvLien : null,
    p_accord_vivier: v.accordVivier,
    p_reponses: reponses,
  });
  const resultat = data as { ok?: boolean; code?: string } | null;
  if (error || !resultat) {
    if (chemin) await admin().storage.from(BUCKET_CV).remove([chemin]);
    return repondre({ ok: false, message: "Envoi impossible pour le moment. Réessaie." }, 500);
  }
  if (!resultat.ok) {
    if (chemin) await admin().storage.from(BUCKET_CV).remove([chemin]);
    return repondre({ ok: false, message: MESSAGES[resultat.code ?? ""] ?? "Envoi impossible." }, 400);
  }
  return repondre({ ok: true });
}
