/**
 * Carte « À faire maintenant » (D-091) : présentation seule. Elle reçoit le résultat déjà composé par le serveur
 * (src/lib/accueil-faire-maintenant.ts) ; rien n'est calculé, filtré ni mémorisé ici. Région nommée par son titre ;
 * les lignes forment une liste (lecteurs d'écran : « liste de 3 éléments ») ; un seul lien par ligne.
 */
import { Carte, LienBouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import LienFermeRejets from "./LienFermeRejets";
import { BlocErreur } from "@/components/tableau-de-bord/Interactifs";
import { FAIRE } from "@/lib/libelles";
import type { CarteFaire } from "@/lib/accueil-faire-maintenant";
import st from "./accueil.module.css";

export default function CarteFaireMaintenant({ carte }: { carte: CarteFaire }) {
  return (
    <Carte aria-labelledby="titre-faire-maintenant" className={st.faire}>
      <h2 id="titre-faire-maintenant">{FAIRE.titre}</h2>
      {carte.etat === "a_jour" && <p>{FAIRE.aJour}</p>}
      {carte.etat === "panne" && <BlocErreur message={FAIRE.erreurCarte} />}
      {carte.etat === "lignes" && (
        <ul className={st.faireListe}>
          {carte.lignes.map((l) => (
            <li key={l.id} className={st.faireLigne}>
              <span className={st.faireIcone} aria-hidden="true"><Icone nom={l.attention ? "attention" : "info"} taille={20} /></span>
              <p>{l.attention && <span className="sr-only">Attention : </span>}{l.texte}</p>
              {l.fermeImport
                ? <LienFermeRejets importId={l.fermeImport} href={l.lien.href}>{l.lien.libelle}</LienFermeRejets>
                : <LienBouton href={l.lien.href} variante="secondaire" compact>{l.lien.libelle}</LienBouton>}
            </li>
          ))}
        </ul>
      )}
      {carte.etat === "lignes" && carte.autres ? <p>{FAIRE.autres(carte.autres)}</p> : null}
    </Carte>
  );
}
