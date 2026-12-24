"use client";
/** D-684 (RG-ONB-ACC-01) : le manager de l'arrivant écrit son mot d'accueil ; le RH le valide avant qu'il soit visible par la personne. Le serveur revérifie le droit. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionSaisirMotManager } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, ZoneTexte } from "@/components/ui/base";
import { MOT_MANAGER_MAX } from "@/lib/recrutement/accueil-regles";

export default function MotManager({ onboardingId, prenom, mot, statut }: { onboardingId: string; prenom: string; mot: string | null; statut: "brouillon" | "valide" | null }) {
  const routeur = useRouter();
  const [texte, setTexte] = useState(mot ?? "");
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  async function enregistrer() {
    setOccupe(true); setMsg(null);
    try {
      const r = (await actionSaisirMotManager(onboardingId, texte)) as { statut: string; message?: string };
      if (r.statut === "ok") { setMsg({ type: "succes", texte: "Mot enregistré. Il sera visible par la personne une fois validé par le service RH." }); routeur.refresh(); }
      else setMsg({ type: "erreur", texte: r.message ?? "Enregistrement impossible." });
    } catch { setMsg({ type: "erreur", texte: "Enregistrement impossible." }); }
    setOccupe(false);
  }
  return (
    <div style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
      <p>Un mot de bienvenue pour {prenom}. {statut && <Badge statut={statut === "valide" ? "succes" : "attention"}>{statut === "valide" ? "Validé par le service RH" : "En attente de validation RH"}</Badge>}</p>
      <ZoneTexte id="mot-manager" libelle="Ton mot" value={texte} maxLength={MOT_MANAGER_MAX} onChange={(e) => setTexte(e.target.value)} aide={`${texte.length}/${MOT_MANAGER_MAX} caractères`} />
      {msg && <Banniere statut={msg.type === "succes" ? "succes" : "erreur"} role={msg.type === "erreur" ? "alert" : "status"}>{msg.texte}</Banniere>}
      <div><Bouton enCours={occupe} disabled={texte.trim().length === 0} onClick={enregistrer}>Enregistrer mon mot</Bouton></div>
    </div>
  );
}
