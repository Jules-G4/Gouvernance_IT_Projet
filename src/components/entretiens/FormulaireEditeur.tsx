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

/** Boutons d'une ligne : monter, descendre, retirer (noms accessibles complets, libellés courts à l'écran). */
function OutilsLigne({ nom, onHaut, onBas, onRetirer }: { nom: string; onHaut: () => void; onBas: () => void; onRetirer: () => void }) {
  const genre = nom.startsWith("la ") ? "la" : "l'";
  const cible = nom.replace(/^la |^l'/, "");
  return (
    <span className={s.outilsLigne}>
      <button type="button" className={s.outilDeplacer} aria-label={`Monter ${genre === "la" ? "la " : "l'"}${cible}`} title="Monter" onClick={onHaut}>↑</button>
      <button type="button" className={s.outilDeplacer} aria-label={`Descendre ${genre === "la" ? "la " : "l'"}${cible}`} title="Descendre" onClick={onBas}>↓</button>
      <button type="button" className={s.outilRetirer} aria-label={`Retirer ${genre === "la" ? "la " : "l'"}${cible}`} onClick={onRetirer}>Retirer</button>
    </span>
  );
}

const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";
export const SOCLE_CDC = [
  "Bilan de l'année", "Compétences (notées de 1 à 5)", "Objectifs (3 à 5, poids = 100 %)", "Souhaits d'évolution", "Évaluation globale",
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
      <header className={s.enteteModele}>
        <h2>{modele ? modele.nom : "Nouveau modèle"}</h2>
        {modele && <p><span className={s.pastilleModele}>{LIBELLE_FAMILLE[modele.famille as keyof typeof LIBELLE_FAMILLE] ?? modele.famille}</span><span className={s.pastilleModeleDouce}>{LIBELLE_TYPE[modele.type as keyof typeof LIBELLE_TYPE] ?? modele.type}</span></p>}
      </header>
      {verrouille && (
        <div className={s.bandeauVerrou}>
          <Banniere statut="info" action={<Bouton variante="secondaire" compact enCours={occupe} onClick={dupliquer}>Dupliquer ce modèle</Bouton>}>
            <p>Ce modèle est utilisé par une campagne lancée : duplique-le pour le modifier.</p>
          </Banniere>
        </div>
      )}
      <div aria-live="polite">
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {info && <Banniere statut="succes"><p>{info}</p></Banniere>}
      </div>

      <section aria-labelledby="socle" className={s.pile}>
        <h3 id="socle">Socle du CDC</h3>
        <ol className={s.socle} title={MESSAGE_SOCLE}>
          {SOCLE_CDC.map((x) => <li key={x}>{x}</li>)}
        </ol>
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
        <h3 id="bloc-competences">Compétences métier</h3>
        {champs.competences && <Banniere statut="erreur"><p>{champs.competences}</p></Banniere>}
        {competences.map((c, i) => (
          <div key={i} className={s.ligneModele}>
            <Champ id={`competence-${i}`} libelle={`Compétence ${i + 1}`} libelleMasque maxLength={100} value={c} disabled={verrouille} onChange={(x) => setCompetences((l) => l.map((y, j) => (j === i ? x.target.value : y)))} />
            {!verrouille && <OutilsLigne nom={`la compétence ${i + 1}`} onHaut={() => setCompetences((l) => deplacer(l, i, -1))} onBas={() => setCompetences((l) => deplacer(l, i, 1))} onRetirer={() => setCompetences((l) => l.filter((_, j) => j !== i))} />}
          </div>
        ))}
        {!verrouille && competences.length < 8 && <div><Bouton variante="secondaire" compact onClick={() => setCompetences((l) => [...l, ""])}>Ajouter une compétence</Bouton></div>}
      </section>

      <section aria-labelledby="bloc-objectifs" className={s.pile}>
        <h3 id="bloc-objectifs">Objectifs types</h3>
        {champs.objectifs && <Banniere statut="erreur"><p>{champs.objectifs}</p></Banniere>}
        {objectifs.map((o, i) => (
          <div key={i} className={`${s.ligneModele} ${s.ligneModeleDouble}`}>
            <Champ id={`type-${i}-intitule`} libelle={`Objectif type ${i + 1} : intitulé`} libelleMasque placeholder="Intitulé" maxLength={200} value={o.intitule} disabled={verrouille} onChange={(x) => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, intitule: x.target.value } : y)))} />
            <Champ id={`type-${i}-indicateur`} libelle={`Objectif type ${i + 1} : indicateur`} libelleMasque placeholder="Indicateur" maxLength={200} value={o.indicateur} disabled={verrouille} onChange={(x) => setObjectifs((l) => l.map((y, j) => (j === i ? { ...y, indicateur: x.target.value } : y)))} />
            {!verrouille && <OutilsLigne nom={`l'objectif type ${i + 1}`} onHaut={() => setObjectifs((l) => deplacer(l, i, -1))} onBas={() => setObjectifs((l) => deplacer(l, i, 1))} onRetirer={() => setObjectifs((l) => l.filter((_, j) => j !== i))} />}
          </div>
        ))}
        {!verrouille && objectifs.length < 12 && <div><Bouton variante="secondaire" compact onClick={() => setObjectifs((l) => [...l, { intitule: "", indicateur: "" }])}>Ajouter un objectif type</Bouton></div>}
      </section>

      <div className={s.actions}>
        {!verrouille && <Bouton enCours={occupe} onClick={enregistrer}>Enregistrer</Bouton>}
        <Bouton variante="secondaire" onClick={() => setApercu((v) => !v)}>{apercu ? "Masquer l'aperçu" : "Voir comme le manager"}</Bouton>
      </div>

      {apercu && (
        <dialog
          className={s.apercuModale} aria-labelledby="apercu"
          ref={(el) => { if (el && !el.open) el.showModal(); }}
          onCancel={(e) => { e.preventDefault(); setApercu(false); }}
          onClick={(e) => { if (e.target === e.currentTarget) setApercu(false); }}
        >
          <header className={s.apercuTete}>
            <div>
              <h3 id="apercu">Aperçu : ce que verra le manager</h3>
              <p className="legende">Formulaire d&apos;entretien « {nom || "Nouveau modèle"} », en lecture seule.</p>
            </div>
            <Bouton variante="secondaire" compact onClick={() => setApercu(false)} autoFocus>Fermer</Bouton>
          </header>
          <div className={s.apercuCorps}>
            <section className={s.apercuSection}>
              <h4><span className={s.apercuNumero}>1</span>Bilan de l&apos;année</h4>
              <div className={s.apercuChamp} aria-hidden="true">Le manager saisit le bilan de l&apos;année…</div>
            </section>
            <section className={s.apercuSection}>
              <h4><span className={s.apercuNumero}>2</span>Compétences <span className="legende">(notées de 1 à 5)</span></h4>
              <ul className={s.apercuListe}>
                <li className={s.apercuLigneDouce}>Compétences du collaborateur</li>
                {competences.filter((c) => c.trim()).map((c, i) => (
                  <li key={i}><span>{c}</span><span className={s.apercuNotes} aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={s.apercuPastille}>{n}</span>)}</span></li>
                ))}
              </ul>
            </section>
            <section className={s.apercuSection}>
              <h4><span className={s.apercuNumero}>3</span>Objectifs <span className="legende">(3 à 5, poids = 100 %)</span></h4>
              <ul className={s.apercuListe}>
                {objectifs.filter((o) => o.intitule.trim()).map((o, i) => (
                  <li key={i}><span><strong>{o.intitule}</strong>{o.indicateur && <span className="legende"> · {o.indicateur}</span>}</span><span className={s.apercuPoids} aria-hidden="true">Poids … %</span></li>
                ))}
                {objectifs.every((o) => !o.intitule.trim()) && <li className={s.apercuLigneDouce}>Aucun objectif type : le manager saisit les siens.</li>}
              </ul>
              <p className="legende">Le manager choisit dans ces objectifs types ou en écrit de nouveaux.</p>
            </section>
            <section className={s.apercuSection}>
              <h4><span className={s.apercuNumero}>4</span>Souhaits d&apos;évolution</h4>
              <div className={s.apercuChamp} aria-hidden="true">Souhaits du collaborateur…</div>
            </section>
            <section className={s.apercuSection}>
              <h4><span className={s.apercuNumero}>5</span>Évaluation globale</h4>
              <div className={s.apercuChamp} aria-hidden="true">Niveau d&apos;évaluation et commentaire…</div>
            </section>
          </div>
        </dialog>
      )}
    </div>
  );
}
