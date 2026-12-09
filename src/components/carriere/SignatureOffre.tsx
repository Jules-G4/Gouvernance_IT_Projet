"use client";
/** D-334 (RG-REC-143) : le candidat accepte (nom saisi + case) ou refuse son offre de contrat. Le serveur relit tout ; ici seulement des choix. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionCodeSignature, actionDecisionSignature } from "@/app/carrieres/actions";
import { Banniere, Bouton, Champ, Choix } from "@/components/ui/base";

const MSG: Record<string, string> = {
  REC_SIGNATURE_DEJA: "Tu as déjà répondu à cette offre.", REC_SIGNATURE_EXPIREE: "Ce lien n'est plus valable : demande-en un nouveau au service RH.",
  REC_CODE_FAUX: "Ce code n'est pas le bon. Vérifie-le dans le courriel reçu.", REC_CODE_EXPIRE: "Ce code n'est plus valable (10 minutes). Demande-en un nouveau.",
  REC_CODE_BLOQUE: "Trop d'essais. Demande un nouveau code.", REC_CODE_REQUIS: "Confirme d'abord ton code reçu par courriel.", REC_COURRIEL: "Le courriel n'a pas pu partir. Réessaie dans un instant.",
  REC_TROP_DE_DEMANDES: "Trop d'essais : réessaie dans quelques minutes.", REC_INTROUVABLE: "Ce lien n'est pas valable.",
};

export default function SignatureOffre({ secret, codeRequis = true }: { secret: string; codeRequis?: boolean }) {
  const routeur = useRouter();
  const [nom, setNom] = useState("");
  const [lu, setLu] = useState(false);
  const [code, setCode] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function envoyer(decision: "signee" | "refusee") {
    setOccupe(true); setErreurs({}); setMessage(null);
    try {
      const r = await actionDecisionSignature(secret, { decision, nom, lu, code });
      if (r.statut === "ok") { routeur.refresh(); return; }
      setErreurs(r.champs ?? {}); setMessage(MSG[r.code] ?? (r.champs ? "Corrige les champs signalés." : "Oups, ça n'a pas marché : réessaie dans un instant."));
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  async function demanderCode() {
    setOccupe(true); setErreurs({}); setMessage(null);
    try {
      const r = await actionCodeSignature(secret);
      if (r.statut === "ok") { setEnvoye(true); setMessage("Un code à 6 chiffres vient de t'être envoyé par courriel. Il est valable 10 minutes."); }
      else setMessage(MSG[r.code] ?? "Oups, ça n'a pas marché : réessaie dans un instant.");
    } catch { setMessage("Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie."); }
    finally { setOccupe(false); }
  }
  return (
    <form style={{ display: "grid", gap: "var(--jules-esp-3)" }} onSubmit={(e) => { e.preventDefault(); envoyer("signee"); }} noValidate>
      {message && <Banniere statut="erreur"><p>{message}</p></Banniere>}
      <Champ id="sig-nom" libelle="Ton prénom et ton nom" obligatoire value={nom} onChange={(e) => setNom(e.target.value)} erreur={erreurs.nom} autoComplete="name" />
      {codeRequis && <div style={{ display: "flex", gap: "var(--jules-esp-3)", flexWrap: "wrap", alignItems: "end" }}>
        <Champ id="sig-code" libelle="Code reçu par courriel (6 chiffres)" value={code} onChange={(e) => setCode(e.target.value)} erreur={erreurs.code} inputMode="numeric" autoComplete="one-time-code" maxLength={7} />
        <Bouton type="button" variante="secondaire" enCours={occupe} onClick={demanderCode}>{envoye ? "Renvoyer un code" : "Recevoir mon code"}</Bouton>
      </div>}
      <Choix id="sig-lu" checked={lu} onChange={(e) => setLu(e.target.checked)}>J&apos;ai lu l&apos;offre et je l&apos;accepte. Je comprends que ma réponse, avec mon nom, la date et l&apos;heure, est enregistrée.</Choix>
      {erreurs.lu && <p role="alert">{erreurs.lu}</p>}
      <div style={{ display: "flex", gap: "var(--jules-esp-3)", flexWrap: "wrap" }}>
        <Bouton type="submit" enCours={occupe}>Accepter l&apos;offre</Bouton>
        <Bouton type="button" variante="secondaire" enCours={occupe} onClick={() => envoyer("refusee")}>Refuser l&apos;offre</Bouton>
      </div>
    </form>
  );
}
