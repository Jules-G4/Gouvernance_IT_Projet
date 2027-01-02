/**
 * D-540 : « Historique des notifications » : tout ce que la cloche a notifié à la personne connectée (90 jours), y compris ce qu'elle a effacé de la cloche.
 * Liste relue côté serveur pour la personne et la vue actives (jamais l'historique d'une autre personne). Textes : nombres seuls, aucun nom.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Carte, EnTetePage, EtatVide } from "@/components/ui/base";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { FAIRE } from "@/lib/libelles";
import { lireHistorique } from "@/lib/notifications-historique";
import { dateDuJourParis } from "@/lib/import/outils";

export const metadata: Metadata = { title: FAIRE.historique.titreOnglet };

const jourLisible = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
/** Un lien interne seulement (jamais un lien externe tiré de la base). */
const lienSur = (h: string) => (h.startsWith("/") && !h.startsWith("//") ? h : "/");

export default async function PageNotifications() {
  const c = await contexteAbsences();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  const h = FAIRE.historique;
  const liste = c.etat === "actif" ? await lireHistorique(c.ctx.moi.id, c.ctx.vue, dateDuJourParis()) : null;
  const parJour = new Map<string, NonNullable<typeof liste>>();
  for (const n of liste ?? []) parJour.set(n.jour, [...(parJour.get(n.jour) ?? []), n]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--jules-esp-4)", maxWidth: 760 }}>
      <EnTetePage retour={{ href: "/", libelle: h.retour }} titre={h.titre} sousTitre={h.sousTitre} />
      {liste === null ? <p role="alert" className="legende">{h.erreur}</p>
        : liste.length === 0 ? <EtatVide titre={h.vide}>{h.videTexte}</EtatVide>
        : [...parJour].map(([jour, lignes]) => (
          <Carte key={jour}>
            <h2 style={{ fontSize: "var(--jules-t-md)", margin: 0, textTransform: "capitalize" }}>{jourLisible(jour)}</h2>
            <ul style={{ listStyle: "none", margin: "var(--jules-esp-2) 0 0", padding: 0, display: "flex", flexDirection: "column", gap: "var(--jules-esp-2)" }}>
              {lignes.map((n) => (
                <li key={`${n.tache}-${n.jour}`} style={{ display: "flex", justifyContent: "space-between", gap: "var(--jules-esp-3)", flexWrap: "wrap" }}>
                  <span>{n.texte}{" "}<span className="legende">({n.information ? h.enCours : n.jour === dateDuJourParis() ? h.aFaire : h.passee})</span></span>
                  <Link href={lienSur(n.lien)}>{h.voir}</Link>
                </li>
              ))}
            </ul>
          </Carte>
        ))}
    </div>
  );
}
