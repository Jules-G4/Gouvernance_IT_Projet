"use client";
/**
 * D-630 (RG-REC-127) : historique des mails envoyés au candidat (objet, date, texte), en lecture seule. Aucun bouton d'envoi ni de modification :
 * les mails partent seuls aux étapes (présélection, entretien planifié, refus avec motif, offre envoyée, intégration). Réservé au RH gestionnaire (le serveur relit le droit).
 */
import { useEffect, useState } from "react";
import { actionMailsEnvoyes } from "@/app/(app)/recrutement/actions";
import { Repliable } from "@/components/ui/base";
import { dateFr } from "@/lib/recrutement/regles";
import type { MailHistorique } from "@/lib/recrutement/messages-candidat";
import s from "./recrutement.module.css";

export default function HistoriqueMails({ carteId }: { carteId: string }) {
  const [mails, setMails] = useState<MailHistorique[] | null>(null);
  useEffect(() => {
    let actif = true;
    actionMailsEnvoyes(carteId).then((r) => { if (actif) setMails("statut" in r && r.statut === "ok" && "mails" in r ? r.mails : []); }).catch(() => { if (actif) setMails([]); });
    return () => { actif = false; };
  }, [carteId]);
  return (
    <section aria-labelledby="h-historique-mails" className={s.blocFiche}>
      <h3 id="h-historique-mails">Historique des mails</h3>
      {mails === null && <p className="legende">Je charge l&apos;historique…</p>}
      {mails !== null && mails.length === 0 && <p className="vide">Aucun mail envoyé pour l&apos;instant. Les mails partent seuls à chaque étape.</p>}
      {mails !== null && mails.length > 0 && (
        <div className={s.pile}>
          {mails.map((m) => (
            <Repliable key={m.modele} resume={`${m.objet} · ${dateFr(m.le.slice(0, 10))}${m.nb > 1 ? ` (${m.nb} envois)` : ""}`} id={`mail-${m.modele}`}>
              {m.corps ? <p style={{ whiteSpace: "pre-wrap" }}>{m.corps}</p> : <p className="legende">Le texte de ce mail n&apos;a pas été conservé.</p>}
            </Repliable>
          ))}
        </div>
      )}
    </section>
  );
}
