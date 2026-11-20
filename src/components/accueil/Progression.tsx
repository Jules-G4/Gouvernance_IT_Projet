/**
 * Progression de l'accueil copilote (D-094, D-095, section 7), affichée DANS l'en-tête du bloc « Mes tâches » : UNE ligne, seulement des nombres déjà calculés par les services d'entretiens
 * existants (« 5 entretiens signés sur 9 », « Ton entretien : étape 2 sur 4 »). Aucune nouvelle lecture, aucune série, aucun record,
 * aucune comparaison entre personnes, aucun état mémorisé. Le serveur relit la vue active : la ligne dépend de la vue, pas d'un paramètre.
 * Lecture impossible ou rien à compter : rien n'est affiché (jamais un faux chiffre).
 */
import { LienBouton } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { listeCampagnes } from "@/lib/entretiens/campagnes";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { phraseEtape, phraseSignes, signesDeLaCampagneEnCours } from "@/lib/accueil-phrases";
import { PROGRESSION } from "@/lib/libelles-accueil";
import st from "./accueil.module.css";

async function phrase(): Promise<string | null> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const ctx = c.ctx;
    if (ctx.vue === "collaborateur") {
      const r = await listeEntretiens(ctx, "mes");
      const l = r.statut === "ok" ? r.lignes[0] : undefined; // non signés d'abord : l'entretien en cours
      return l ? phraseEtape(l.statut, l.statutLibelle) : null;
    }
    if (ctx.vue === "manager" && ctx.moi.profil !== "COLLABORATEUR") {
      const r = await listeEntretiens(ctx, "equipe");
      if (r.statut !== "ok") return null;
      const { signes, total } = signesDeLaCampagneEnCours(r.lignes);
      return phraseSignes(signes, total);
    }
    if (ctx.estRh) {
      const r = await listeCampagnes(ctx);
      const k = r.statut === "ok" ? r.campagnes.find((x) => x.lancee) : undefined; // la plus récente des campagnes lancées
      return k ? phraseSignes(k.signes, k.total) : null;
    }
    return null;
  } catch {
    return null;
  }
}

export default async function Progression() {
  const texte = await phrase();
  if (!texte) return null;
  return (
    <section aria-labelledby="titre-progression" className={st.progression}>
      <h3 id="titre-progression" className={st.titreGroupe}>{PROGRESSION.titre}</h3>
      <p>{texte}</p>
      <LienBouton href="/entretiens" variante="secondaire" compact>{PROGRESSION.voir}</LienBouton>
    </section>
  );
}
