/**
 * Tableau de bord du collaborateur sur l'accueil (D-143) : ses droits (soldes de congés, RG-GTA existants) et des offres internes
 * qui pourraient l'intéresser (RG-SUG-01 à 05). COMPOSANT SERVEUR, vue collaborateur seulement.
 * Les soldes ne sont plus dans la phrase de Jules (retour du 01/12/2026) : ils sont ici, avec le bouton « Demander une absence » (D-146).
 * D-153 (retours d'Elsa PAYAN) : encart titré comme les autres blocs ; chiffres en tuiles ; une carte par offre, sans la raison écrite :
 * Jules dit « Je pense que cela peut t'intéresser » (souhait de l'entretien) ou « Tu as le profil pour » (compétence, service).
 * Plus de case d'accord ni de phrase de confidentialité : les souhaits de l'entretien sont utilisés par défaut.
 */
import Link from "next/link";
import BulleJules from "@/components/jules/BulleJules";
import { Carte, LienBouton } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { suggestionsCollaborateur, type SuggestionsVue } from "@/lib/recrutement/suggestions-service";
import type { Suggestion } from "@/lib/recrutement/suggestions-offres";
import { ACCUEIL_COLLAB } from "@/lib/libelles-accueil";
import st from "./accueil.module.css";

const solde = (n: number | null) => (n === null ? "—" : n.toLocaleString("fr-FR", { maximumFractionDigits: 1 }));

async function lire(): Promise<SuggestionsVue | null> {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    return await suggestionsCollaborateur(c.ctx);
  } catch {
    return null;
  }
}

const phraseJules = (x: Suggestion) => (x.raisons.some((r) => r.genre === "souhait") ? ACCUEIL_COLLAB.interet : ACCUEIL_COLLAB.profil);

export default async function TableauCollaborateur({ soldes, contrat }: { soldes: { cp: number | null; rtt: number | null } | null; contrat: string | null }) {
  const s = await lire();
  const sansConges = contrat === "Freelance" || contrat === "Stage";
  return (
    <Carte as="section" className={st.tdbCollab} aria-labelledby="titre-tdb-collab">
      <h2 id="titre-tdb-collab">{ACCUEIL_COLLAB.titre}</h2>
      <div className={st.tdbCollabGrille}>
        <section className={st.droits} aria-labelledby="titre-droits">
          <h3 id="titre-droits">{ACCUEIL_COLLAB.droits}</h3>
          {sansConges ? (
            <p className="legende">Ton contrat ({contrat}) ne donne pas lieu à un solde de congés payés ou de RTT dans l&apos;application.</p>
          ) : (
            <ul className={st.soldes}>
              <li className={st.soldeTuile}><span className={st.soldeValeur}>{solde(soldes?.cp ?? null)}<span className={st.soldeUnite}> j</span></span><span className={st.soldeLibelle}>Congés payés</span></li>
              <li className={st.soldeTuile}><span className={st.soldeValeur}>{solde(soldes?.rtt ?? null)}<span className={st.soldeUnite}> j</span></span><span className={st.soldeLibelle}>RTT</span></li>
            </ul>
          )}
          {/* D-146 : bouton « Demander une absence » sous les soldes (exception assumée à « aucun bouton d'action directe sur l'accueil ») */}
          <div className={st.droitsAction}><LienBouton href="/absences/nouvelle">Demander une absence</LienBouton></div>
        </section>
        <section className={st.opportunites} aria-labelledby="titre-opportunites">
          <h3 id="titre-opportunites">{ACCUEIL_COLLAB.offres}</h3>
          {s === null ? (
            <p className="legende">Les suggestions ne sont pas disponibles pour l&apos;instant.</p>
          ) : s.suggestions.length === 0 ? (
            <p className="legende">Aucune offre ouverte ne correspond à ton profil pour l&apos;instant.</p>
          ) : (
            <ul className={st.suggestionsOffres}>
              {s.suggestions.map((x) => (
                <li key={x.offre.id} className={st.offreCarte}>
                  <BulleJules taille={24}>{phraseJules(x)}</BulleJules>
                  <Link href={`/recrutement/offres/${x.offre.id}`} className={st.offreTitre}>{x.offre.intitule}</Link>
                </li>
              ))}
            </ul>
          )}
          <div><LienBouton href="/recrutement" variante="secondaire" compact>Voir toutes les offres ouvertes</LienBouton></div>
        </section>
      </div>
    </Carte>
  );
}
