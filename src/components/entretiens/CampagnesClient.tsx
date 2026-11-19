"use client";
/** Campagnes (RH_ADMIN, vue RH) : création, lancement, suivi (avancement, managers à campagne incomplète, retardataires). Tout est recontrôlé par le serveur. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreerCampagne, actionLancerCampagne, actionSuivi } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, Champ, EtatVide, Selecteur, Tableau } from "@/components/ui/base";
import type { CampagneVue, SuiviVue } from "@/lib/entretiens/campagnes";
import { dateFr, TYPES_CAMPAGNE, LIBELLE_TYPE } from "@/lib/entretiens/regles";
import { MENTION_DATES_SUGGEREES, type ModeleCampagne } from "@/lib/entretiens/modeles-campagne";
import s from "./entretiens.module.css";
import PanneauEntretien from "./PanneauEntretien";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];
const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function CampagnesClient({ campagnes, modeles = [] }: { campagnes: CampagneVue[]; modeles?: ModeleCampagne[] }) {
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
  const [modele, setModele] = useState<string | null>(null);

  async function creer() {
    setOccupe(true); setErreur(null); setChamps({}); setInfo(null);
    try {
      const r = await actionCreerCampagne(f);
      if (r.statut === "ok") { setInfo("Campagne créée. Aucun entretien n'existe tant qu'elle n'est pas lancée."); setCreation(false); setF({ ...f, nom: "" }); routeur.refresh(); }
      else if (r.statut === "echec") { setChamps(r.champs ?? {}); setErreur(r.message); }
      else setErreur(ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  function appliquerModele(m: ModeleCampagne) {
    setF({ nom: m.nom, type: m.type, debut: m.debut, cloture: m.cloture, population: m.population, valeur: "" });
    setChamps({}); setErreur(null); setModele(m.id);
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
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {info && <Banniere statut="succes"><p>{info}</p></Banniere>}
      </div>
      {creation && (
        <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); creer(); }}>
          {modeles.length > 0 && (
            <fieldset className={s.modeles}>
              <legend>Partir d&apos;un modèle (facultatif)</legend>
              <div className={s.actions}>
                {modeles.map((m) => <Bouton key={m.id} type="button" variante="secondaire" compact aria-pressed={modele === m.id} onClick={() => appliquerModele(m)}>{m.libelle}</Bouton>)}
              </div>
              <p className="legende" role="status" aria-live="polite">{modele ? `Formulaire prérempli. ${MENTION_DATES_SUGGEREES}` : "Le modèle remplit le formulaire ci-dessous ; tu peux tout modifier."}</p>
            </fieldset>
          )}
          <Champ id="camp-nom" libelle="Nom" value={f.nom} maxLength={100} placeholder="Entretien annuel 2027" onChange={(x) => setF({ ...f, nom: x.target.value })} erreur={champs.nom} />
          <Selecteur id="camp-type" libelle="Type" value={f.type} onChange={(x) => setF({ ...f, type: x.target.value })}>
            {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
          </Selecteur>
          <Champ id="camp-debut" type="date" libelle="Date de début" value={f.debut} onChange={(x) => setF({ ...f, debut: x.target.value })} erreur={champs.debut} />
          <Champ id="camp-cloture" type="date" libelle="Date de clôture" value={f.cloture} onChange={(x) => setF({ ...f, cloture: x.target.value })} erreur={champs.cloture} />
          <Selecteur id="camp-pop" libelle="Population" value={f.population} onChange={(x) => setF({ ...f, population: x.target.value, valeur: "" })}>
            <option value="tous">Tous les collaborateurs</option><option value="service">Un service</option><option value="contrat">Un type de contrat</option>
          </Selecteur>
          {f.population !== "tous" && (
            <Selecteur id="camp-valeur" libelle={f.population === "service" ? "Service" : "Type de contrat"} value={f.valeur} onChange={(x) => setF({ ...f, valeur: x.target.value })} erreur={champs.valeur}>
              <option value="">Choisis…</option>
              {(f.population === "service" ? SERVICES : CONTRATS).map((v) => <option key={v}>{v}</option>)}
            </Selecteur>
          )}
          <p className="legende">Les freelances, les stagiaires et les personnes inactives ne sont pas évalués.</p>
          <div className={s.actions}><Bouton type="submit" disabled={occupe}>Créer la campagne</Bouton></div>
        </form>
      )}
      {campagnes.length === 0 ? <EtatVide titre="Aucune campagne pour l'instant." /> : (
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
                  <p>
                    <strong>{k.pourcent} %</strong> complétés ({k.signes} signés sur {k.total}) · {k.retardataires > 0 ? <span className={s.retard}>{k.retardataires} en retard</span> : "aucun retard"}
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
          <div className={s.defilant}><Tableau
            legende="Entretiens de la campagne"
            colonnes={[{ cle: "evalue", titre: "Personne évaluée" }, { cle: "evaluateur", titre: "Évaluateur" }, { cle: "statut", titre: "Statut" }, { cle: "ouvrir", titre: "" }]}
            lignes={suivi.lignes.map((l) => ({
              cle: l.id,
              cellules: {
                evalue: l.evalue, evaluateur: l.evaluateur,
                statut: <>{l.statutLibelle}{l.enRetard ? <span className={s.retard}> · En retard</span> : null}</>,
                ouvrir: <Bouton variante="secondaire" compact onClick={() => setPanneau(l.id)} aria-label={`Ouvrir l'entretien de ${l.evalue}`}>Ouvrir</Bouton>,
              },
            }))}
          /></div>
        </section>
      )}
      {panneau && <PanneauEntretien id={panneau} onFermer={() => setPanneau(null)} />}
    </div>
  );
}
