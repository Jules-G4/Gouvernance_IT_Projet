/**
 * Suivi d'une campagne (RH_ADMIN, vue RH) : page en lecture seule. Les entretiens sont menés par les managers ; aucun bouton de modification.
 * Aucune donnée sensible : noms, évaluateur, statut. Jamais de potentiel ni de 9-box.
 */
import Link from "next/link";
import { Badge, Banniere } from "@/components/ui/base";
import type { SuiviVue, LigneSuivi } from "@/lib/entretiens/campagnes";
import { dateFr } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const GROUPES: { cle: string; titre: string; statuts: string[] }[] = [
  { cle: "a_faire", titre: "À faire", statuts: ["brouillon"] },
  { cle: "en_cours", titre: "En cours", statuts: ["en_cours", "soumis"] },
  { cle: "signes", titre: "Signés", statuts: ["signe"] },
  { cle: "departs", titre: "Non réalisés (départ)", statuts: ["non_realise_depart"] },
];

function Groupe({ titre, lignes }: { titre: string; lignes: LigneSuivi[] }) {
  return (
    <section className={s.pile} aria-label={`${titre} : ${lignes.length}`}>
      <h3>{titre} ({lignes.length})</h3>
      <ul className={s.liste}>
        {lignes.map((l) => (
          <li key={l.id}>
            <strong>{l.evalue}</strong> · évaluateur : {l.evaluateur} · {l.statutLibelle}
            {l.enRetard && <> <Badge statut="attention">En retard</Badge></>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SuiviCampagne({ suivi }: { suivi: SuiviVue }) {
  const c = suivi.campagne;
  return (
    <div className={s.pile}>
      <p><Link href="/entretiens?onglet=campagnes">‹ Retour aux campagnes</Link></p>
      <h1>{c.nom}</h1>
      <p className={s.meta}>{c.typeLibelle} · du {dateFr(c.dateDebut)} au {dateFr(c.dateCloture)} · {c.population}</p>
      <p>
        <strong>{c.pourcent} %</strong> complétés ({c.signes} signés sur {c.total}) · {c.retardataires > 0 ? <span className={s.retard}>{c.retardataires} en retard</span> : "aucun retard"}
      </p>
      <Banniere statut="info"><p>Suivi de la campagne : ces entretiens sont menés par les managers, tu ne les modifies pas.</p></Banniere>
      {suivi.managersIncomplets.length > 0 && (
        <section className={s.pile}>
          <h2>Évaluateurs dont la campagne est incomplète</h2>
          <ul className={s.liste}>{suivi.managersIncomplets.map((m) => <li key={m.id}>{m.nom} : {m.restants} sur {m.total} à terminer</li>)}</ul>
        </section>
      )}
      <h2>Entretiens de la campagne</h2>
      {suivi.lignes.length === 0 && <p>Aucun entretien dans cette campagne.</p>}
      {GROUPES.map((g) => {
        const lignes = suivi.lignes.filter((l) => g.statuts.includes(l.statut));
        return lignes.length === 0 && g.cle === "departs" ? null : <Groupe key={g.cle} titre={g.titre} lignes={lignes} />;
      })}
    </div>
  );
}
