"use client";
/** Campagnes (RH_ADMIN, vue RH) : création, lancement, suivi (avancement, managers à campagne incomplète, retardataires). Tout est recontrôlé par le serveur. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreerCampagne, actionLancerCampagne, actionSuivi } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton } from "@/components/ui/base";
import type { CampagneVue, SuiviVue } from "@/lib/entretiens/campagnes";
import { dateFr, TYPES_CAMPAGNE, LIBELLE_TYPE } from "@/lib/entretiens/regles";
import s from "@/components/recrutement/recrutement.module.css";
import c from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];
const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function CampagnesClient({ campagnes }: { campagnes: CampagneVue[] }) {
  const routeur = useRouter();
  const [creation, setCreation] = useState(false);
  const [f, setF] = useState({ nom: "", type: "annuel", debut: "", cloture: "", population: "tous", valeur: "" });
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [suivi, setSuivi] = useState<SuiviVue | null>(null);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [panneau, setPanneau] = useState<string | null>(null);

  async function creer() {
    setOccupe(true); setErreur(null); setChamps({}); setInfo(null);
    try {
      const r = await actionCreerCampagne(f);
      if (r.statut === "ok") { setInfo("Campagne créée. Aucun entretien n'existe tant qu'elle n'est pas lancée."); setCreation(false); setF({ ...f, nom: "" }); routeur.refresh(); }
      else if (r.statut === "echec") { setChamps(r.champs ?? {}); setErreur(r.message); }
      else setErreur(ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  async function lancer(id: string) {
    setOccupe(true); setErreur(null); setInfo(null);
    try {
      const r = await actionLancerCampagne(id);
      if (r.statut === "ok") { setInfo(`Campagne lancée : ${r.entretiens} entretiens créés.`); routeur.refresh(); }
      else setErreur("message" in r && r.message ? r.message : ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  async function voir(id: string) {
    setErreur(null);
    try {
      const r = await actionSuivi(id);
      if (r.statut === "ok") setSuivi(r.suivi); else setErreur(ERR);
    } catch { setErreur(ERR); }
  }

  return (
    <div className={s.pile}>
      <div className={s.entete}>
        <h2>Campagnes d&apos;entretiens</h2>
        <Bouton onClick={() => setCreation((x) => !x)} aria-expanded={creation}>Nouvelle campagne</Bouton>
      </div>
      <div aria-live="polite">
        {erreur && <p className={s.erreurs} role="alert">{erreur}</p>}
        {info && <p className={s.aide}>{info}</p>}
      </div>
      {creation && (
        <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); creer(); }}>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="camp-nom">Nom</label>
            <input id="camp-nom" className={s.choix} value={f.nom} maxLength={100} placeholder="Entretien annuel 2027" onChange={(x) => setF({ ...f, nom: x.target.value })} />
            {champs.nom && <p className={s.erreurChamp}>{champs.nom}</p>}
          </div>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="camp-type">Type</label>
            <select id="camp-type" className={s.choix} value={f.type} onChange={(x) => setF({ ...f, type: x.target.value })}>
              {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
            </select>
          </div>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="camp-debut">Date de début</label>
            <input id="camp-debut" type="date" className={s.choix} value={f.debut} onChange={(x) => setF({ ...f, debut: x.target.value })} />
            {champs.debut && <p className={s.erreurChamp}>{champs.debut}</p>}
          </div>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="camp-cloture">Date de clôture</label>
            <input id="camp-cloture" type="date" className={s.choix} value={f.cloture} onChange={(x) => setF({ ...f, cloture: x.target.value })} />
            {champs.cloture && <p className={s.erreurChamp}>{champs.cloture}</p>}
          </div>
          <div className={s.champ}>
            <label className={s.libelle} htmlFor="camp-pop">Population</label>
            <select id="camp-pop" className={s.choix} value={f.population} onChange={(x) => setF({ ...f, population: x.target.value, valeur: "" })}>
              <option value="tous">Tous les collaborateurs</option><option value="service">Un service</option><option value="contrat">Un type de contrat</option>
            </select>
          </div>
          {f.population !== "tous" && (
            <div className={s.champ}>
              <label className={s.libelle} htmlFor="camp-valeur">{f.population === "service" ? "Service" : "Type de contrat"}</label>
              <select id="camp-valeur" className={s.choix} value={f.valeur} onChange={(x) => setF({ ...f, valeur: x.target.value })}>
                <option value="">Choisis…</option>
                {(f.population === "service" ? SERVICES : CONTRATS).map((v) => <option key={v}>{v}</option>)}
              </select>
              {champs.valeur && <p className={s.erreurChamp}>{champs.valeur}</p>}
            </div>
          )}
          <p className={s.aide}>Les freelances, les stagiaires et les personnes inactives ne sont pas évalués.</p>
          <div className={s.actions}><Bouton type="submit" disabled={occupe}>Créer la campagne</Bouton></div>
        </form>
      )}
      {campagnes.length === 0 ? <p className={s.vide}>Aucune campagne pour l&apos;instant.</p> : (
        <ul className={s.cartes}>
          {campagnes.map((k) => (
            <li key={k.id} className={s.carte}>
              <div className={s.entete}>
                <strong>{k.nom}</strong>
                <Badge statut={k.lancee ? "succes" : "neutre"}>{k.lancee ? "Lancée" : "À lancer"}</Badge>
              </div>
              <p className={s.meta}>{k.typeLibelle} · du {dateFr(k.dateDebut)} au {dateFr(k.dateCloture)} · {k.population}</p>
              {k.lancee ? (
                <>
                  <p style={{ margin: 0 }}>
                    <strong>{k.pourcent} %</strong> complétés ({k.signes} signés sur {k.total}) · {k.retardataires > 0 ? <span className={c.retard}>{k.retardataires} en retard</span> : "aucun retard"}
                  </p>
                  <div><Bouton variante="secondaire" compact onClick={() => { setOuvert(k.id); voir(k.id); }}>Voir le suivi</Bouton></div>
                </>
              ) : <div><Bouton disabled={occupe} onClick={() => lancer(k.id)}>Lancer la campagne</Bouton></div>}
            </li>
          ))}
        </ul>
      )}
      {suivi && ouvert === suivi.campagne.id && (
        <section className={s.pile} aria-labelledby="titre-suivi">
          <h3 id="titre-suivi">Suivi de « {suivi.campagne.nom} »</h3>
          <p>{suivi.campagne.pourcent} % complétés — {Object.entries(suivi.campagne.repartition).map(([k, v]) => `${v} ${k.replace("_", " ")}`).join(" · ")}</p>
          {suivi.managersIncomplets.length > 0 && (
            <>
              <h4>Évaluateurs dont la campagne est incomplète</h4>
              <ul className={s.liste}>{suivi.managersIncomplets.map((m) => <li key={m.id}>{m.nom} : {m.restants} sur {m.total} à terminer</li>)}</ul>
            </>
          )}
          <div className={c.defilant}>
            <table className={s.tableauSimple}>
              <caption className="sr-only">Entretiens de la campagne</caption>
              <thead><tr><th scope="col">Personne évaluée</th><th scope="col">Évaluateur</th><th scope="col">Statut</th><th scope="col"><span className="sr-only">Ouvrir</span></th></tr></thead>
              <tbody>
                {suivi.lignes.map((l) => (
                  <tr key={l.id}>
                    <td>{l.evalue}</td><td>{l.evaluateur}</td>
                    <td>{l.statutLibelle}{l.enRetard ? <span className={c.retard}> · En retard</span> : null}</td>
                    <td><Bouton variante="secondaire" compact onClick={() => setPanneau(l.id)} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {panneau && <PanneauEntretien id={panneau} onFermer={() => setPanneau(null)} />}
    </div>
  );
}
