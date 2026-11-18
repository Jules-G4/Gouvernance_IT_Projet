/**
 * Source d'export « Liste des collaborateurs » (RG-GTA-104, 105, 106). Les lignes viennent de listerCollaborateurs :
 * le MÊME service que l'écran (session, profil et statut relus en base, vue revérifiée, périmètre calculé, colonnes
 * autorisées au rôle). Un MANAGER n'a donc ni e-mail, ni catégorie, ni taux, ni fin de contrat, ni formation, ni
 * compétences, et aucun inactif ; personne n'a jamais salaire, date de naissance, âge ni profil d'accès.
 */
import { colonnesListe } from "@/app/(app)/collaborateurs/colonnes";
import type { Preparation, ColonneExport, LigneExport } from "@/lib/export/moteur";
import { correspondRecherche } from "@/lib/recherche";
import { triListe, texteListe, valeurExport } from "./cellules";
import type { LigneListe } from "./liste";
import { listerCollaborateurs, type Contexte } from "./services";

export async function preparerListe(ctx: Contexte): Promise<Preparation> {
  const id = { auteurId: ctx.moi.id, profil: ctx.moi.profil };
  if (ctx.moi.profil === "COLLABORATEUR") return { ok: false, motif: "droits", ...id }; // refus avant toute lecture
  const r = await listerCollaborateurs(ctx);
  if (r.statut === "vue_changee") return { ok: false, motif: "vue", ...id };
  if (r.statut !== "ok" || (r.vue !== "rh" && r.vue !== "manager")) return { ok: false, motif: "droits", ...id };
  const rh = r.niveau === "rh";
  const colonnes: ColonneExport[] = colonnesListe(rh).map((c) => ({
    cle: c.cle, titre: c.titre, choix: c.choix !== undefined,
    format: c.cle === "cp" || c.cle === "rtt" ? "decimal" : c.cle === "taux" ? "pourcentage" : undefined,
  }));
  const cles = colonnes.map((c) => c.cle);
  const lignes: LigneExport[] = r.lignes.map((l: LigneListe) => ({
    valeurs: Object.fromEntries(cles.map((k) => [k, valeurExport(l, k)])),
    textes: Object.fromEntries(cles.map((k) => [k, texteListe(l, k)])),
    tris: Object.fromEntries(cles.map((k) => [k, triListe(l, k)])),
    // la recherche de l'accueil : mêmes champs que la barre (e-mail avant le @ pour le RH seulement)
    brut: l,
  } as LigneExport & { brut: LigneListe }));
  return {
    ok: true, ...id, vue: r.vue, colonnes, lignes,
    filtrerRecherche: (l, terme) => {
      const b = (l as LigneExport & { brut: LigneListe }).brut;
      return correspondRecherche([b.id, b.nom, b.prenom, b.poste, rh ? b.email?.split("@")[0] : null], terme);
    },
  };
}
