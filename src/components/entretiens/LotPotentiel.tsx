"use client";
/**
 * Saisie du potentiel en lot (RG-ENT-23, RH_ADMIN en vue RH) : les personnes cochées dans les tableaux de la page Talent arrivent ici (50 au plus).
 * Saisie rapide d'une valeur 1, 2 ou 3 par personne (ou la même pour toutes), récapitulatif calculé par le serveur, UNE confirmation.
 * Chaque ligne est jugée seule : les valides sont enregistrées, les refusées sont listées avec leur motif. Un double clic ne rejoue rien.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionConfirmerLot, actionPreparerLot } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, Selecteur, Tableau } from "@/components/ui/base";
import { LOT_MAX, type RapportLot, type RecapLot } from "@/lib/entretiens/lot";
import { nombreAvecMot } from "@/lib/format";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie.";
const VALEURS = [["1", "1 — faible"], ["2", "2 — moyen"], ["3", "3 — fort"]];
const libelleValeur = (v: number | null) => (v === null ? "—" : VALEURS.find(([k]) => k === String(v))?.[1] ?? String(v));

export default function LotPotentiel({ lot, noms, onChange, onFini }: {
  lot: Record<number, string>; noms: Record<number, string>; onChange: (lot: Record<number, string>) => void; onFini: () => void;
}) {
  const routeur = useRouter();
  const ids = Object.keys(lot).map(Number);
  const [recap, setRecap] = useState<RecapLot | null>(null);
  const [rapport, setRapport] = useState<RapportLot | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [toutes, setToutes] = useState("");

  const lignes = () => ids.map((id) => ({ id, valeur: lot[id] === "" ? null : Number(lot[id]) }));

  async function voirRecap() {
    if (occupe) return;
    setOccupe(true); setErreur(null); setRapport(null);
    try {
      const r = await actionPreparerLot(lignes());
      if (r.statut === "ok") setRecap(r.recap);
      else setErreur(r.statut === "echec" ? r.message : ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  async function confirmer() {
    if (occupe || !recap) return;                     // un seul clic compte ; le jeton ne sert de toute façon qu'une fois
    setOccupe(true); setErreur(null);
    try {
      const r = await actionConfirmerLot(recap.jeton, lignes());
      if (r.statut === "ok") { setRapport(r.rapport); setRecap(null); onChange({}); routeur.refresh(); }
      else { setErreur(r.statut === "echec" ? r.message : ERR); setRecap(null); }
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }

  return (
    <section className={s.pile} aria-labelledby="lot-potentiel">
      <h3 id="lot-potentiel">Saisie du potentiel en lot</h3>
      <div aria-live="polite">
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {rapport && (
          <Banniere statut={rapport.refuses.length ? "attention" : "succes"} titre="Lot traité">
            <p>{nombreAvecMot(rapport.enregistres, "valeur")} enregistrée{rapport.enregistres > 1 ? "s" : ""}, {nombreAvecMot(rapport.inchanges, "personne")} inchangée{rapport.inchanges > 1 ? "s" : ""}, {nombreAvecMot(rapport.refuses.length, "ligne")} refusée{rapport.refuses.length > 1 ? "s" : ""}.</p>
            {rapport.refuses.length > 0 && <ul className={s.liste}>{rapport.refuses.map((x) => <li key={x.id}>{x.nom} : {x.motif}</li>)}</ul>}
          </Banniere>
        )}
      </div>
      {ids.length === 0 && !recap && <p className="legende">Coche des personnes dans les tableaux ci-dessous ({LOT_MAX} au plus), puis choisis leur potentiel ici.</p>}
      {ids.length > 0 && !recap && (
        <>
          <p><strong>{ids.length} / {LOT_MAX}</strong> personne{ids.length > 1 ? "s" : ""} dans le lot.</p>
          <div className={s.actions}>
            <Selecteur id="lot-toutes" libelle="Même valeur pour tout le lot" largeur="auto" value={toutes} onChange={(x) => setToutes(x.target.value)}>
              <option value="">—</option>{VALEURS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </Selecteur>
            <Bouton variante="secondaire" compact disabled={toutes === ""} onClick={() => onChange(Object.fromEntries(ids.map((id) => [id, toutes])))}>Appliquer à tout le lot</Bouton>
            <Bouton variante="discret" compact onClick={() => { onChange({}); setErreur(null); }}>Vider le lot</Bouton>
          </div>
          <Tableau
            legende="Personnes du lot et potentiel à saisir"
            colonnes={[{ cle: "personne", titre: "Personne" }, { cle: "valeur", titre: "Potentiel" }, { cle: "retirer", titre: "" }]}
            lignes={ids.map((id) => ({
              cle: String(id),
              cellules: {
                personne: noms[id] ?? `Personne ${id}`,
                valeur: (
                  <Selecteur id={`lot-valeur-${id}`} libelle={`Potentiel de ${noms[id] ?? id}`} libelleMasque largeur="auto" value={lot[id]} onChange={(x) => onChange({ ...lot, [id]: x.target.value })}>
                    <option value="">—</option>{VALEURS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </Selecteur>
                ),
                retirer: <Bouton variante="discret" compact onClick={() => { const { [id]: _retire, ...reste } = lot; void _retire; onChange(reste); }}>Retirer</Bouton>,
              },
            }))}
          />
          <div className={s.actions}><Bouton onClick={voirRecap} disabled={occupe || ids.every((id) => lot[id] === "")}>Voir le récapitulatif</Bouton></div>
        </>
      )}
      {recap && (
        <>
          <Banniere statut="attention" titre="Vérifie le récapitulatif, puis confirme une seule fois">
            <p>{nombreAvecMot(recap.aEnregistrer, "valeur")} à enregistrer, {nombreAvecMot(recap.inchanges, "personne")} inchangée{recap.inchanges > 1 ? "s" : ""}, {nombreAvecMot(recap.refuses, "ligne")} refusée{recap.refuses > 1 ? "s" : ""}. Les lignes refusées ne bloquent pas les autres.</p>
          </Banniere>
          <Tableau
            legende="Récapitulatif du lot de potentiel"
            colonnes={[{ cle: "personne", titre: "Personne" }, { cle: "ancienne", titre: "Ancienne valeur" }, { cle: "nouvelle", titre: "Nouvelle valeur" }, { cle: "etat", titre: "Résultat" }]}
            lignes={recap.lignes.map((l) => ({
              cle: String(l.id),
              cellules: {
                personne: l.nom,
                ancienne: l.ancienneCommuniquee ? libelleValeur(l.ancienne) : "Non communiqué",
                nouvelle: libelleValeur(l.nouvelle),
                etat: l.etat === "enregistre" ? <Badge statut="succes">Sera enregistré</Badge> : l.etat === "inchange" ? <Badge statut="neutre">Inchangé</Badge> : <Badge statut="erreur">Refusé : {l.motif}</Badge>,
              },
            }))}
          />
          <div className={s.actions}>
            <Bouton onClick={confirmer} disabled={occupe || recap.aEnregistrer + recap.inchanges === 0}>Confirmer le lot</Bouton>
            <Bouton variante="secondaire" disabled={occupe} onClick={() => { setRecap(null); onFini(); }}>Modifier la saisie</Bouton>
          </div>
        </>
      )}
    </section>
  );
}
