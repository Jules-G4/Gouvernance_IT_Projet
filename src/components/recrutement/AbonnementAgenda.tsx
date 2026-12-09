"use client";
/**
 * D-329 (RG-REC-140) : abonner son agenda (Google, Outlook, Apple) aux entretiens. Le lien n'est affiché qu'une fois ; en générer un autre révoque l'ancien.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionGenererLienAgenda, actionRevoquerLienAgenda } from "@/app/(app)/recrutement/actions";
import { Banniere, Bouton, Carte, Champ } from "@/components/ui/base";
import s from "./recrutement.module.css";

export default function AbonnementAgenda({ actif }: { actif: boolean }) {
  const routeur = useRouter();
  const [lien, setLien] = useState<{ https: string; webcal: string } | null>(null);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  async function lancer(f: () => Promise<{ statut: string; lien?: string; abonnement?: string }>, ok: string) {
    setOccupe(true); setMessage(null);
    try {
      const r = await f();
      if (r.statut === "session") { window.location.assign("/connexion"); return; }
      if (r.statut === "ok") { setLien(r.lien ? { https: r.lien, webcal: r.abonnement ?? r.lien } : null); setMessage({ type: "succes", texte: ok }); routeur.refresh(); return; }
      setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : réessaie dans un instant." });
    } catch { setMessage({ type: "erreur", texte: "Oups, ça n'a pas marché : vérifie ta connexion, puis réessaie." }); }
    finally { setOccupe(false); }
  }
  return (
    <Carte as="section" aria-labelledby="h-agenda" className={s.pile}>
      <h2 id="h-agenda">Mon agenda externe</h2>
      <p className="legende">Retrouve tes entretiens dans Google Agenda, Outlook ou Apple Calendrier : ils se mettent à jour tout seuls. Seuls le poste, la date et l&apos;heure sont transmis, jamais le nom du candidat. Ce lien est personnel : ne le partage pas.</p>
      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p>{message.texte}</p></Banniere>}
      {lien && (
        <div className={s.pile}>
          <Champ id="agenda-lien" libelle="Lien à coller dans ton agenda (« À partir de l'URL »)" value={lien.https} readOnly onFocus={(e) => e.currentTarget.select()} />
          <p className="legende">Il ne sera plus affiché : copie-le maintenant. Google Agenda : Autres agendas, « + », « À partir de l&apos;URL ». Outlook : Ajouter un calendrier, « S&apos;abonner à partir du web ». Un clic suffit sur un Mac ou un iPhone : <a href={lien.webcal}>m&apos;abonner</a>.</p>
        </div>
      )}
      <div className={s.actions}>
        <Bouton type="button" enCours={occupe} onClick={() => lancer(actionGenererLienAgenda, actif ? "Nouveau lien créé : l'ancien ne fonctionne plus." : "Lien créé.")}>{actif ? "Créer un nouveau lien" : "Créer mon lien d'agenda"}</Bouton>
        {actif && <Bouton type="button" variante="secondaire" enCours={occupe} onClick={() => lancer(actionRevoquerLienAgenda, "Lien supprimé : plus rien n'est transmis.")}>Supprimer le lien</Bouton>}
      </div>
    </Carte>
  );
}
