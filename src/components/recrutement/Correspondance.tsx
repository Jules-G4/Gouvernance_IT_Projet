/**
 * Affichage de la correspondance CV / offre (maquette docs/maquettes/analyse-cv.md §1, 3, 4 ; RG-REC-58, RG-FIL-21 ; D-140).
 * Aucun calcul ici : le serveur envoie le pourcentage, les mots et les extraits. Badge NEUTRE (même couleur pour 10 % et 90 % : le pourcentage
 * n'est pas un verdict, RG-REC-59). Les extraits sont rendus comme du TEXTE (jamais de HTML venu d'un CV, ACV-S3).
 */
import { Badge } from "@/components/ui/base";
import type { Correspondance, Morceau, ResumeCorrespondance } from "@/lib/recrutement/correspondance";
import { LIBELLES_CORRESPONDANCE as L, nomAccessibleBadge, phraseSynthese, RAISONS_NON_CALCULE, texteBadge } from "@/lib/libelles-correspondance";

/** Badge de carte ou de ligne : « 67 % », « Non calculé » (gris) ou « Analyse… ». */
export function BadgeCorrespondance({ c }: { c: ResumeCorrespondance }) {
  return (
    <span role="img" aria-label={nomAccessibleBadge(c)} title={c.etat === "non_calcule" ? RAISONS_NON_CALCULE[c.raison] : undefined} data-correspondance={c.etat === "calcule" ? c.pourcentage : c.etat}>
      <Badge statut={c.etat === "calcule" ? "info" : "inactif"} icone={null}>{texteBadge(c)}</Badge>
    </span>
  );
}

/** « Trouvé dans le CV : « …mise en place de la **GPEC**… » » (RG-FIL-21). */
export function ExtraitCv({ morceaux }: { morceaux: Morceau[] }) {
  return (
    <p className="legende" data-extrait-cv>
      <span>{L.trouveDansCv}</span>{" "}
      « {morceaux.map((m, i) => (m.fort ? <strong key={i}>{m.texte}</strong> : <span key={i}>{m.texte}</span>))} »
    </p>
  );
}

/** Bloc « Correspondance avec l'offre » de la fiche candidat (remplace le comparatif manuel, RG-REC-58). */
export function BlocCorrespondance({ c }: { c: Correspondance }) {
  return (
    <section aria-labelledby="titre-correspondance" data-bloc-correspondance>
      <h3 id="titre-correspondance">{L.titreBloc}</h3>
      {c.etat === "calcule" && (
        <>
          <p><strong>{c.pourcentage} %</strong> — {phraseSynthese(c.trouves.length, c.trouves.length + c.manquants.length)}</p>
          <dl>
            <dt>{L.trouvees}</dt><dd>{c.trouves.length ? c.trouves.join(" · ") : L.aucune}</dd>
            <dt>{L.manquantes}</dt><dd>{c.manquants.length ? c.manquants.join(" · ") : L.aucune}</dd>
          </dl>
        </>
      )}
      {c.etat === "non_calcule" && <p><strong>{L.nonCalcule}</strong> — {RAISONS_NON_CALCULE[c.raison]}</p>}
      {c.etat === "en_cours" && <p>{L.enCours}</p>}
      <p className="legende">{L.aideLecture}</p>
      <details>
        <summary>{L.commentCalcule}</summary>
        <p className="legende">{L.explication}</p>
      </details>
    </section>
  );
}
