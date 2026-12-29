"use client";
/**
 * Modifier une campagne (RG-ENT-21, RH_ADMIN en vue RH) : un formulaire simple, dans la carte de la campagne.
 * Brouillon : tout se modifie. Après le lancement : le nom et la date de clôture seulement (la population est figée).
 * Le navigateur n'envoie que les champs affichés ; le serveur et la base décident de ce qui reste modifiable.
 */
import { useState } from "react";
import { actionModifierCampagne } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Champ, Selecteur } from "@/components/ui/base";
import type { CampagneVue } from "@/lib/entretiens/campagnes";
import { LIBELLE_TYPE, TYPES_CAMPAGNE } from "@/lib/entretiens/regles";
import { AIDE_DATE_CLOTURE } from "@/lib/entretiens/modeles-campagne";
import s from "./entretiens.module.css";

const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];
const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function ModifierCampagne({ campagne: k, onFini }: { campagne: CampagneVue; onFini: (message: string | null) => void }) {
  const brouillon = !k.lancee;
  const [f, setF] = useState({
    nom: k.nom, type: k.type as string, debut: k.dateDebut, cloture: k.dateCloture, population: k.populationType as string, valeur: k.populationValeur ?? "",
  });
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function enregistrer() {
    setOccupe(true); setErreur(null); setChamps({});
    try {
      const saisie = brouillon ? f : { nom: f.nom, cloture: f.cloture };
      const r = await actionModifierCampagne(k.id, saisie);
      if (r.statut === "ok") onFini(r.modifications === 0 ? "Aucun changement à enregistrer." : r.rouverte ? "Campagne modifiée : la nouvelle clôture la rouvre." : "Campagne modifiée.");
      else if (r.statut === "echec") { setChamps(r.champs ?? {}); setErreur(r.message); }
      else setErreur(ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }

  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); enregistrer(); }} aria-label={`Modifier la campagne ${k.nom}`}>
      {!brouillon && <Banniere statut="info"><p>La campagne est lancée : tu peux changer son nom et sa date de clôture. Le début, le type et la population ne changent plus.</p></Banniere>}
      {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
      <Champ id={`mod-nom-${k.id}`} libelle="Nom" value={f.nom} maxLength={100} onChange={(x) => setF({ ...f, nom: x.target.value })} erreur={champs.nom} />
      {brouillon && (
        <Selecteur id={`mod-type-${k.id}`} libelle="Type" value={f.type} onChange={(x) => setF({ ...f, type: x.target.value })} erreur={champs.type}>
          {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
        </Selecteur>
      )}
      {brouillon && <Champ id={`mod-debut-${k.id}`} type="date" libelle="Date de début" value={f.debut} onChange={(x) => setF({ ...f, debut: x.target.value })} erreur={champs.debut} />}
      <Champ id={`mod-cloture-${k.id}`} type="date" libelle="Date de clôture" value={f.cloture} onChange={(x) => setF({ ...f, cloture: x.target.value })} erreur={champs.cloture}
        aide={brouillon ? AIDE_DATE_CLOTURE : `${AIDE_DATE_CLOTURE} Elle ne peut pas être avant aujourd'hui. Repousser une campagne clôturée la rouvre ; les entretiens signés gardent leurs dates.`} />
      {brouillon && (
        <Selecteur id={`mod-pop-${k.id}`} libelle="Population" value={f.population} onChange={(x) => setF({ ...f, population: x.target.value, valeur: "" })}>
          <option value="tous">Tous les collaborateurs</option><option value="service">Un service</option><option value="contrat">Un type de contrat</option>
        </Selecteur>
      )}
      {brouillon && f.population !== "tous" && (
        <Selecteur id={`mod-valeur-${k.id}`} libelle={f.population === "service" ? "Service" : "Type de contrat"} value={f.valeur} onChange={(x) => setF({ ...f, valeur: x.target.value })} erreur={champs.valeur}>
          <option value="">Choisis…</option>
          {(f.population === "service" ? SERVICES : CONTRATS).map((v) => <option key={v}>{v}</option>)}
        </Selecteur>
      )}
      <div className={s.actions}>
        <Bouton type="submit" enCours={occupe}>Enregistrer</Bouton>
        <Bouton type="button" variante="secondaire" enCours={occupe} onClick={() => onFini(null)}>Annuler</Bouton>
      </div>
    </form>
  );
}
