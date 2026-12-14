"use client";
/**
 * Page d'un modèle (RH_ADMIN, vue RH ; E-01a, RG-ENT-33, 34, 36, 37). Les 5 sections du CDC sont affichées verrouillées : un modèle ne peut ni les
 * retirer ni les modifier. Seul le bloc métier se modifie. Modèle utilisé par une campagne lancée : lecture seule, on le duplique (RG-ENT-34).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionDupliquerModele, actionEnregistrerModele } from "@/app/(app)/entretiens/actions";
import { Banniere, Bouton, Champ, LienBouton, Selecteur } from "@/components/ui/base";
import { FAMILLES, LIBELLE_FAMILLE } from "@/lib/entretiens/familles";
import type { ModeleDetail } from "@/lib/entretiens/formulaires";
import { LIBELLE_TYPE, TYPES_CAMPAGNE } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
export const SOCLE_CDC = [
  "1 — Bilan de l'année", "2 — Compétences (notées de 1 à 5)", "3 — Objectifs (3 à 5, poids = 100 %)", "4 — Souhaits d'évolution", "5 — Évaluation globale",
] as const;
export const MESSAGE_SOCLE = "Section obligatoire du CDC, non modifiable.";

export default function FormulaireEditeur({ modele }: { modele: ModeleDetail | null }) {
  const routeur = useRouter();
  const verrouille = !!modele?.utilise;
  const [nom, setNom] = useState(modele?.nom ?? "");
  const [famille, setFamille] = useState<string>(modele?.famille ?? "GENERIQUE");
  const [type, setType] = useState<string>(modele?.type ?? "annuel");
  const [competences, setCompetences] = useState<string[]>(modele?.competences ?? []);
  const [objectifs, setObjectifs] = useState(modele?.objectifs ?? []);
  const [apercu, setApercu] = useState(false);
  const [champs, setChamps] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  const deplacer = <T,>(l: T[], i: number, d: -1 | 1): T[] => { const j = i + d; if (j < 0 || j >= l.length) return l; const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };

  async function enregistrer() {
    setOccupe(true); setErreur(null); setInfo(null); setChamps({});
    try {
      const r = await actionEnregistrerModele(modele?.id ?? null, { nom, famille, type, competences, objectifs });
      if (r.statut === "ok") { setInfo("Modèle enregistré."); if (!modele) routeur.replace(`/entretiens?onglet=formulaires&modele=${r.id}`); else routeur.refresh(); }
      else if (r.statut === "echec") { setChamps(r.champs ?? {}); setErreur(r.message); }
      else setErreur(ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }
  async function dupliquer() {
    if (!modele) return;
    setOccupe(true); setErreur(null);
    try {
      const r = await actionDupliquerModele(modele.id);
      if (r.statut === "ok") routeur.push(`/entretiens?onglet=formulaires&modele=${r.id}`);
      else setErreur(ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }

  return (
    <div className={s.pile}>
      <div><LienBouton href="/entretiens?onglet=formulaires" variante="secondaire">Retour aux formulaires</LienBouton></div>
      <h2>{modele ? modele.nom : "Nouveau modèle"}</h2>
      {verrouille && (
        <Banniere statut="info">
          <p>Ce modèle est utilisé par une campagne lancée : duplique-le pour le modifier.</p>
          <p><Bouton variante="secondaire" compact enCours={occupe} onClick={dupliquer}>Dupliquer ce modèle</Bouton></p>
        </Banniere>
      )}
      <div aria-live="polite">
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {info && <Banniere statut="succes"><p>{info}</p></Banniere>}
      </div>

      <section aria-labelledby="socle" className={s.pile}>
        <h3 id="socle">Socle du CDC</h3>
        <ul className={s.socle}>
          {SOCLE_CDC.map((x) => <li key={x}><span aria-hidden="true">🔒 </span>{x} <span className="legende">({MESSAGE_SOCLE})</span></li>)}
        </ul>
      </section>

      <section aria-labelledby="identite" className={s.pile}>
        <h3 id="identite">Modèle</h3>
        <Champ id="modele-nom" libelle="Nom du modèle" maxLength={100} value={nom} disabled={verrouille} erreur={champs.nom} onChange={(x) => setNom(x.target.value)} />
        <Selecteur id="modele-famille" libelle="Famille" value={famille} disabled={verrouille} erreur={champs.famille} onChange={(x) => setFamille(x.target.value)}>
          {FAMILLES.map((f) => <option key={f} value={f}>{LIBELLE_FAMILLE[f]}</option>)}
        </Selecteur>
        <Selecteur id="modele-type" libelle="Type de campagne" value={type} disabled={verrouille} erreur={champs.type} onChange={(x) => setType(x.target.value)}>
          {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
        </Selecteur>
      </section>

      <section aria-labelledby="bloc-competences" className={s.pile}>
        <h3 id="bloc-competences">Compétences métier (8 au plus)</h3>
        {champs.competences && <Banniere statut="erreur"><p>{champs.competences}</p></Banniere>}
        {competences.map((c, i) => (
          <div key={i} className={s.actions}>
            <Champ id={`competence-${i}`} libelle={`Compétence ${i + 1}`} libelleMasque maxLength={100} value={c} disabled={verrouille} onChange={(x) => setCompetences((l) => l.map((y, j) => (j === i ? x.target.value : y)))} />
            {!verrouille && (
              <>
                <Bouton variante="discret" compact onClick={() => setCompetences((l) => deplacer(l, i, -1))}>{`Monter la compétence ${i + 1}`}</Bouton>
                <Bouton variante="discret" compact onClick={() => setCompetences((l) => deplacer(l, i, 1))}>{`Descendre la compétence ${i + 1}`}</Bouton>
                <Bouton variante="discret" compact onClick={() => setCompetences((l) => l.filter((_, j) => j !== i))}>{`Retirer la compétence ${i + 1}`}</Bouton>
              </>
            )}
          </div>
        ))}
        {!verrouille && competences.length < 8 && <div><Bouton variante="secondaire" compact onClick={() => setCompetences((l) => [...l, ""])}>Ajouter une compétence</Bouton></div>}
      </section>

      <section aria-labelledby="bloc-objectifs" className={s.pile}>
        <h3 id="bloc-objectifs">Objectifs types (12 au plus)</h3>
        {champs.objectifs && <Banniere statut="erreur"><p>{champs.objectifs}</p></Banniere>}
        {objectifs.map((o, i) => (
          <div key={i} className={s.ligneObjectif}>
            <Champ id={`type-${i}-intitule`} libelle={`Objectif type ${i + 1} : intitulé`} libelleMasque placeholder="Intitulé" maxLength={200} value={o.intitule} disabled={verrouille} onChange={(x) => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, intitule: x.target.value } : y)))} />
            <Champ id={`type-${i}-indicateur`} libelle={`Objectif type ${i + 1} : indicateur`} libelleMasque placeholder="Indicateur" maxLength={200} value={o.indicateur} disabled={verrouille} onChange={(x) => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, indicateur: x.target.value } : y)))} />
            {!verrouille && (
              <span className={s.actions}>
                <Bouton variante="discret" compact onClick={() => setObjectifs((l) => deplacer(l, i, -1))}>{`Monter l'objectif type ${i + 1}`}</Bouton>
                <Bouton variante="discret" compact onClick={() => setObjectifs((l) => deplacer(l, i, 1))}>{`Descendre l'objectif type ${i + 1}`}</Bouton>
                <Bouton variante="discret" compact onClick={() => setObjectifs((l) => l.filter((_, j) => j !== i))}>{`Retirer l'objectif type ${i + 1}`}</Bouton>
              </span>
            )}
          </div>
        ))}
        {!verrouille && objectifs.length < 12 && <div><Bouton variante="secondaire" compact onClick={() => setObjectifs((l) => [...l, { intitule: "", indicateur: "" }])}>Ajouter un objectif type</Bouton></div>}
      </section>

      <div className={s.actions}>
        {!verrouille && <Bouton enCours={occupe} onClick={enregistrer}>Enregistrer</Bouton>}
        <Bouton variante="secondaire" onClick={() => setApercu((v) => !v)}>{apercu ? "Masquer l'aperçu" : "Voir comme le manager"}</Bouton>
      </div>

      {apercu && (
        <section aria-labelledby="apercu" className={s.pile}>
          <h3 id="apercu">Aperçu : ce que verra le manager</h3>
          <p className="legende">Section 2 : les compétences du collaborateur, puis celles-ci.</p>
          <ul>{competences.filter((c) => c.trim()).map((c, i) => <li key={i}>{c}</li>)}</ul>
          <p className="legende">Section 3 : « Choisir dans les objectifs types ».</p>
          <ul>{objectifs.filter((o) => o.intitule.trim()).map((o, i) => <li key={i}>{`${o.intitule}${o.indicateur ? ` — ${o.indicateur}` : ""}`}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
