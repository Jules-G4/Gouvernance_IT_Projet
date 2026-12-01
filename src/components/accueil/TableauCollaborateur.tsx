/**
 * Tableau de bord du collaborateur sur l'accueil (D-143) : ses droits (soldes de congés, RG-GTA existants) et des offres internes
 * qui pourraient l'intéresser, avec la RAISON de chaque suggestion (RG-SUG-01 à 05). COMPOSANT SERVEUR, vue collaborateur seulement.
 * Les soldes ne sont plus dans la phrase de Jules (retour du 01/12/2026) : ils sont ici, avec le bouton « Demander une absence » (D-146).
 */
import Link from "next/link";
import { Carte, LienBouton } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { suggestionsCollaborateur, type SuggestionsVue } from "@/lib/recrutement/suggestions-service";
import { texteRaison } from "@/lib/recrutement/suggestions-offres";
import AccordSuggestions from "./AccordSuggestions";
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

export default async function TableauCollaborateur({ soldes, contrat }: { soldes: { cp: number | null; rtt: number | null } | null; contrat: string | null }) {
  const s = await lire();
  const sansConges = contrat === "Freelance" || contrat === "Stage";
  return (
    <section className={st.tdbCollab} aria-labelledby="titre-tdb-collab">
      <h2 id="titre-tdb-collab">Mes droits et mes opportunités</h2>
      <div className={st.tdbCollabGrille}>
        <Carte as="section" aria-labelledby="titre-droits">
          <h3 id="titre-droits">Mes droits</h3>
          {sansConges ? (
            <p className="legende">Ton contrat ({contrat}) ne donne pas lieu à un solde de congés payés ou de RTT dans l&apos;application.</p>
          ) : (
            <ul className={st.soldes}>
              <li><span className={st.soldeValeur}>{solde(soldes?.cp ?? null)}</span><span className="legende">jours de congés payés</span></li>
              <li><span className={st.soldeValeur}>{solde(soldes?.rtt ?? null)}</span><span className="legende">jours de RTT</span></li>
            </ul>
          )}
          {/* D-146 : bouton « Demander une absence » sous les soldes, demandé par Elsa PAYAN (exception assumée à « aucun bouton d'action directe sur l'accueil ») */}
          <LienBouton href="/absences/nouvelle" compact>Demander une absence</LienBouton>
        </Carte>
        <Carte as="section" aria-labelledby="titre-opportunites">
          <h3 id="titre-opportunites">Offres qui pourraient t&apos;intéresser</h3>
          {s === null ? (
            <p className="legende">Les suggestions ne sont pas disponibles pour l&apos;instant.</p>
          ) : s.suggestions.length === 0 ? (
            <p className="legende">Aucune offre ouverte ne correspond à ton profil pour l&apos;instant.</p>
          ) : (
            <ul className={st.suggestionsOffres}>
              {s.suggestions.map((x) => (
                <li key={x.offre.id}>
                  <Link href={`/recrutement/offres/${x.offre.id}`}>{x.offre.intitule}</Link>
                  <span className="legende">Pour {x.raisons.map(texteRaison).join(", ")}.</span>
                </li>
              ))}
            </ul>
          )}
          {s && <AccordSuggestions accord={s.accord} />}
          <p className="legende">Toi seul vois ces suggestions : ni le service RH ni ton manager. Rien n&apos;est envoyé à personne tant que tu ne postules pas.{s?.accord && !s.aDesSouhaits ? " Ton entretien ne contient pas encore de souhait de mobilité ou d'évolution." : ""}</p>
          <LienBouton href="/recrutement" variante="secondaire" compact>Voir toutes les offres ouvertes</LienBouton>
        </Carte>
      </div>
    </section>
  );
}
