// D-352 : l'ordre à suivre pour faire une offre, en 4 étapes (RG-REC-12, 55, 131) ; lecture seule, les actions restent dans les blocs dessous.
import type { Colonne } from "@/lib/recrutement/regles";
import { etapesOffre } from "@/lib/recrutement/parcours-offre";
import { Badge } from "@/components/ui/base";
import s from "./recrutement.module.css";

const LIBELLE = { fait: "Fait", en_cours: "À faire maintenant", a_venir: "Ensuite" } as const;
const TON = { fait: "succes", en_cours: "information", a_venir: "neutre" } as const;

export default function ParcoursOffre({ colonne, signature, reponse }: { colonne: Colonne; signature: "en_attente" | "signee" | "refusee" | "annulee" | null; reponse: "acceptee" | "refusee" | null }) {
  const etapes = etapesOffre({ colonne, signature, reponse });
  return (
    <section aria-labelledby="h-parcours-offre" className={s.blocFiche}>
      <h3 id="h-parcours-offre">Faire l&apos;offre : 4 étapes</h3>
      <ol className={s.parcoursOffre}>
        {etapes.map((e) => (
          <li key={e.numero} data-etat={e.etat} aria-current={e.etat === "en_cours" ? "step" : undefined}>
            <strong>{e.numero}. {e.titre}</strong> <Badge statut={TON[e.etat]}>{LIBELLE[e.etat]}</Badge>
            <span className="legende">{e.aide}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
