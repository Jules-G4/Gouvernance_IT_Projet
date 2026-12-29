"use client";
/** Campagnes (RH_ADMIN, vue RH) : création, lancement ; le suivi est une page à part (/entretiens/campagnes/[id]). Tout est recontrôlé par le serveur. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreerCampagne, actionLancerCampagne } from "@/app/(app)/entretiens/actions";
import type { ReactNode } from "react";
import { Badge, Banniere, Bouton, Champ, EnTetePage, EtatVide, LienBouton, Selecteur, type Statut } from "@/components/ui/base";
import type { CampagneVue } from "@/lib/entretiens/campagnes";
import { dateFr, TYPES_CAMPAGNE, LIBELLE_TYPE, AIDE_TYPE } from "@/lib/entretiens/regles";
import { AIDE_DATE_CLOTURE, MENTION_DATES_SUGGEREES, reconduire, type ModeleCampagne } from "@/lib/entretiens/modeles-campagne";
import ModifierCampagne from "./ModifierCampagne";
import s from "./entretiens.module.css";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];
const BADGE_ETAT: Record<CampagneVue["etat"], Statut> = { brouillon: "neutre", ouverte: "succes", cloturee: "information", annulee: "inactif" };
const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

/** `alerte` : bloc « parcours à prévoir », posé sous le bandeau titre (D-698). */
export default function CampagnesClient({ campagnes, modeles = [], alerte }: { campagnes: CampagneVue[]; modeles?: ModeleCampagne[]; alerte?: ReactNode }) {
  const routeur = useRouter();
  const [creation, setCreation] = useState(false);
  const [f, setF] = useState({ nom: "", type: "annuel", debut: "", cloture: "", population: "tous", valeur: "" });
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [modele, setModele] = useState<string | null>(null);
  const [enModification, setEnModification] = useState<string | null>(null);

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
  function reconduireCampagne(k: CampagneVue) {
    setF(reconduire(k)); setChamps({}); setErreur(null); setInfo(null); setModele(null); setCreation(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function lancer(id: string) {
    setOccupe(true); setErreur(null); setInfo(null);
    try {
      const r = await actionLancerCampagne(id);
      if (r.statut === "ok") { setInfo(`Campagne lancée : ${r.entretiens} entretiens créés.`); routeur.refresh(); }
      else setErreur("message" in r && r.message ? r.message : ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  return (
    <div className={s.pile}>
      <EnTetePage titre="Entretiens et performance" actions={<Bouton onClick={() => setCreation((x) => !x)} aria-expanded={creation}>Nouvelle campagne</Bouton>} />
      {alerte}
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
          <Selecteur id="camp-type" libelle="Type" aide={AIDE_TYPE[f.type as keyof typeof AIDE_TYPE]} value={f.type} onChange={(x) => setF({ ...f, type: x.target.value })}>
            {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
          </Selecteur>
          <Champ id="camp-debut" type="date" libelle="Date de début" value={f.debut} onChange={(x) => setF({ ...f, debut: x.target.value })} erreur={champs.debut} />
          <Champ id="camp-cloture" type="date" libelle="Date de clôture" aide={AIDE_DATE_CLOTURE} value={f.cloture} onChange={(x) => setF({ ...f, cloture: x.target.value })} erreur={champs.cloture} />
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
          <div className={s.actions}><Bouton type="submit" enCours={occupe}>Créer la campagne</Bouton></div>
        </form>
      )}
      {campagnes.length === 0 ? <EtatVide titre="Aucune campagne pour l'instant." /> : (
        <ul className={s.cartes}>
          {campagnes.map((k) => (
            <li key={k.id} className={`${s.carte} ${s.carteCampagne} ${s[`campagne_${k.etat}`] ?? ""}`}>
              <div className={s.entete}>
                <strong className={s.nomCampagne}>{k.nom}</strong>
                <Badge statut={BADGE_ETAT[k.etat]}>{k.etatLibelle}</Badge>
              </div>
              <p className={s.puces}>
                <span className={s.puceType}>{k.typeLibelle}</span>
                <span className={s.puce}>{`Du ${dateFr(k.dateDebut)} au ${dateFr(k.dateCloture)}`}</span>
                <span className={s.puce}>{k.population}</span>
              </p>
              {enModification === k.id ? (
                <ModifierCampagne campagne={k} onFini={(m) => { setEnModification(null); if (m) { setInfo(m); setErreur(null); routeur.refresh(); } }} />
              ) : (
                <>
                  {k.etat === "annulee" ? (
                    <p>Campagne annulée : {k.signes} entretien{k.signes > 1 ? "s" : ""} signé{k.signes > 1 ? "s" : ""} conservé{k.signes > 1 ? "s" : ""}, {k.annules} annulé{k.annules > 1 ? "s" : ""}.</p>
                  ) : k.lancee ? (
                    <div className={s.avancementCampagne}>
                      <p className={s.chiffresCampagne}>
                        <strong>{`${k.pourcent} %`}</strong>
                        <span>{`complétés (${k.signes} signés sur ${k.total})`}</span>
                        {k.retardataires > 0 ? <span className={s.pastilleRetard}>{`${k.retardataires} en retard`}</span> : <span className={s.pastilleOk}>✓ Aucun retard</span>}
                      </p>
                      <div className={s.barreCampagne} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, k.pourcent)} aria-label={`${k.pourcent} % complétés`}>
                        <span style={{ width: `${Math.min(100, k.pourcent)}%` }} />
                      </div>
                    </div>
                  ) : null}
                  {!k.lancee && k.attribution && <p className={s.meta}>{`Formulaires : ${k.attribution}`}</p>}
                  <div className={s.actions}>
                    {!k.lancee && <Bouton enCours={occupe} onClick={() => lancer(k.id)}>Lancer la campagne</Bouton>}
                    {k.etat !== "annulee" && <Bouton variante="secondaire" compact className={s.btnModifier} enCours={occupe} onClick={() => { setEnModification(k.id); setInfo(null); setErreur(null); }}>Modifier</Bouton>}
                    <Bouton variante="secondaire" compact className={s.btnReconduire} onClick={() => reconduireCampagne(k)}>Reconduire</Bouton>
                    <LienBouton variante="secondaire" compact className={s.btnSuivi} href={`/entretiens/campagnes/${k.id}`}>{k.lancee ? "Voir le suivi" : "Ouvrir la campagne"}</LienBouton>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
