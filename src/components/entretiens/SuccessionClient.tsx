"use client";
/**
 * Plan de succession (RG-ENT-50 à 54, D-443) : RH_ADMIN seul. Postes clés, successeurs retenus par horizon, propositions par règles avec leur « pourquoi ».
 * Le navigateur n'envoie que des choix (intitulé, personne, décision, horizon) ; droits et calculs sont côté serveur.
 */
import MenuActionsPortail from "./MenuActionsPortail";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionDeciderSuccesseur, actionMarquerPosteCle } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton, Carte, CarteCompteur, Champ, EtatVide, Selecteur } from "@/components/ui/base";
import { LIBELLE_HORIZON, type Horizon, type PosteCle, type Proposition, type VueSuccession } from "@/lib/entretiens/succession";
import ui from "@/components/ui/ui.module.css";
import c from "./entretiens.module.css";

const HORIZONS = Object.keys(LIBELLE_HORIZON) as Horizon[];
const POTENTIEL = ["", "potentiel faible", "potentiel moyen", "potentiel fort"];

function pourquoi(p: Proposition): string {
  const r = [`${p.communes.length} compétence${p.communes.length > 1 ? "s" : ""} en commun (${Math.round(p.taux * 100)} %) : ${p.communes.join(", ")}`];
  if (p.souhait) r.unshift("a exprimé ce poste dans ses souhaits");
  if (p.potentiel && p.potentiel >= 2) r.push(POTENTIEL[p.potentiel]);
  return r.join(" · ");
}

export default function SuccessionClient({ vue }: { vue: VueSuccession }) {
  const routeur = useRouter();
  const [choix, setChoix] = useState("");
  const [recherche, setRecherche] = useState("");
  const sans = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const suggeresSet = new Set(vue.suggeres);
  // Postes suggérés d'abord, puis les autres ; correspondance sur le début ou le milieu d'un mot, sans accents.
  const trouves = [...vue.suggeres, ...vue.marquables.filter((m) => !suggeresSet.has(m))].filter((m) => sans(m).includes(sans(recherche.trim()))).slice(0, 8);
  const [ouvert, setOuvert] = useState("");
  const [horizons, setHorizons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  async function agir(f: () => Promise<{ statut: string; message?: string }>) {
    setMessage("");
    try {
      const r = await f();
      if (r.statut === "ok") routeur.refresh(); else setMessage(r.message ?? "Oups, ça n'a pas marché. Réessaie dans un instant.");
    } catch { setMessage("Oups, ça n'a pas marché. Réessaie dans un instant."); }
  }
  // Priorité : les postes sans successeur retenu d'abord ; un seul poste affiché à la fois (page légère)
  const postes = [...vue.postes].sort((a, b) => Number(b.risque) - Number(a.risque) || a.intitule.localeCompare(b.intitule, "fr"));
  const courant = postes.find((x) => x.intitule === ouvert) ?? postes[0];
  const aTraiter = postes.filter((x) => x.risque);
  const couverts = postes.filter((x) => !x.risque);
  const option = (x: PosteCle) => <option key={x.intitule} value={x.intitule}>{x.intitule}{x.risque ? " : sans successeur retenu" : ` : ${x.retenus.length} retenu${x.retenus.length > 1 ? "s" : ""}`}</option>;
  const cle = (p: PosteCle, id: number) => `${p.intitule}|${id}`;
  return (
    <div className={c.pileSuccession}>
      <div className={c.ligneTitreSection}><h2>Plan de succession</h2>{vue.postes.length > 0 && <a className={`${ui.bouton} ${ui.secondaire}`} href="/entretiens/succession/pdf" download>Télécharger le PDF</a>}</div>
      <div className={c.statsSuccession}>
        <CarteCompteur titre="Postes clés" chiffre={vue.synthese.postesCles} />
        <CarteCompteur titre="Sans successeur" chiffre={vue.synthese.sansSuccesseur} statut={vue.synthese.sansSuccesseur > 0 ? "erreur" : "succes"} />
        <CarteCompteur titre="Prêts maintenant" chiffre={vue.synthese.pretsMaintenant} statut="succes" />
      </div>
      <div className={c.marquerPoste}>
        <div className={c.rechercheBloc}>
          <Champ id="poste-cle-ajout" type="search" libelle="Marquer un poste clé" placeholder="Chercher un poste…" autoComplete="off" maxLength={80}
            value={recherche} onChange={(e) => { setRecherche(e.target.value); setChoix(""); }} />
          {recherche.trim() !== "" && !choix && (
            <ul className={c.resultatsPoste} aria-label="Postes trouvés">
              {trouves.length === 0 && <li className={c.meta}>Aucun poste ne correspond.</li>}
              {trouves.map((m) => (
                <li key={m}><button type="button" className={c.resultatPoste} onClick={() => { setChoix(m); setRecherche(m); }}>{m}{suggeresSet.has(m) && <span className={c.meta}> · titulaire unique (suggéré)</span>}</button></li>
              ))}
            </ul>
          )}
        </div>
        <Bouton variante="principal" disabled={!choix} onClick={() => agir(async () => { const r = await actionMarquerPosteCle(choix, true); if (r.statut === "ok") { setChoix(""); setRecherche(""); } return r; })}>Marquer comme poste clé</Bouton>
      </div>
      {!choix && <p className="legende">Écris quelques lettres, puis choisis le poste dans la liste.</p>}
      {message && <p role="alert" className="erreur">{message}</p>}
      {vue.postes.length === 0 && <EtatVide titre="Aucun poste clé pour l'instant">Marque les postes dont l&apos;absence poserait problème : Jules te proposera des successeurs possibles.</EtatVide>}
      {postes.length > 1 && (
        <div className={c.choixPoste}>
          <Selecteur id="poste-cle-examen" libelle="Poste clé à examiner" value={courant?.intitule ?? ""} onChange={(e) => setOuvert(e.target.value)}>
            {aTraiter.length > 0 && <optgroup label={`À traiter en priorité (${aTraiter.length})`}>{aTraiter.map(option)}</optgroup>}
            {couverts.length > 0 && <optgroup label={`Avec successeur retenu (${couverts.length})`}>{couverts.map(option)}</optgroup>}
          </Selecteur>
        </div>
      )}
      {(courant ? [courant] : []).map((p) => (
        <Carte key={p.intitule} as="article" aria-label={`Poste clé : ${p.intitule}`} className={`${c.cartePosteCle} ${p.risque ? c.posteRisque : c.posteCouvert}`}>
          <header className={c.entetePosteCle}>
            <div>
              <h3>{p.intitule}</h3>
              <p className="legende">{p.service ? `${p.service} · ` : ""}Titulaire{p.titulaires.length > 1 ? "s" : ""} : {p.titulaires.join(", ") || "aucun"}</p>
            </div>
            <div className={c.actionsPosteCle}>
              <Badge statut={p.risque ? "erreur" : "succes"}>{p.risque ? "Sans successeur retenu" : `${p.retenus.length} successeur${p.retenus.length > 1 ? "s" : ""} retenu${p.retenus.length > 1 ? "s" : ""}`}</Badge>
              <MenuActionsPortail libelle={`Autres actions pour le poste ${p.intitule}`} entrees={[{ libelle: "Retirer le poste clé", danger: true, onSelect: () => { if (window.confirm(`Retirer le poste clé « ${p.intitule} » ? Les successeurs retenus pour ce poste seront retirés.`)) void agir(() => actionMarquerPosteCle(p.intitule, false)); } }]} />
            </div>
          </header>
          {p.sansCompetence && <p className="legende">Aucune compétence connue pour ce poste : impossible de proposer des successeurs. Ajoute des compétences dans la fiche des titulaires ou dans une offre.</p>}
          {p.retenus.length > 0 && (
            <ul className={c.cartesPersonnes} aria-label="Successeurs retenus">
              {p.retenus.map((r) => (
                <li key={r.id} className={c.cartePersonne}>
                  <span className={c.avatarPersonne} aria-hidden="true">{r.nom.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>
                  <span className={c.textesPersonne}><strong>{r.nom}</strong><span className="legende">{r.poste}</span><span className={c.horizonRetenu}><Badge statut="succes" icone={null}>{LIBELLE_HORIZON[r.horizon]}</Badge></span></span>
                  <Bouton variante="secondaire" compact onClick={() => agir(() => actionDeciderSuccesseur(p.intitule, r.id, "lever", null))}>Lever</Bouton>
                </li>
              ))}
            </ul>
          )}
          {p.propositions.length > 0 && (
            <>
              <h4 className={c.titrePropositions}>Successeurs proposés <span className="legende">(selon les compétences en commun)</span></h4>
              <ul className={c.cartesPersonnes} aria-label="Successeurs proposés">
                {p.propositions.map((s) => (
                  <li key={s.id} className={`${c.cartePersonne} ${c.carteProposition}`}>
                    <div className={c.teteProposition}>
                      <span className={c.avatarPersonne} aria-hidden="true">{s.nom.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>
                      <span className={c.textesPersonne}>
                        <strong>{s.nom}</strong>
                        <span className="legende">{s.poste} · {s.service}</span>
                      </span>
                    </div>
                    <dl className={c.motifsProposition}>
                      <div><dt>Pourquoi</dt><dd>{pourquoi(s)}</dd></div>
                      {s.manquantes.length > 0 && <div><dt>À développer</dt><dd>{s.manquantes.join(", ")}</dd></div>}
                    </dl>
                    <div className={c.actionsProposition}>
                      <Selecteur id={`h-${p.intitule}-${s.id}`} libelle={`Horizon pour ${s.nom}`} libelleMasque largeur="auto" value={horizons[cle(p, s.id)] ?? (s.niveau === "pret" ? "maintenant" : "1_2_ans")} onChange={(e) => setHorizons((h) => ({ ...h, [cle(p, s.id)]: e.target.value }))}>
                        {HORIZONS.map((h) => <option key={h} value={h}>{LIBELLE_HORIZON[h]}</option>)}
                      </Selecteur>
                      <div className={c.boutonsProposition}>
                        <Bouton variante="principal" compact onClick={() => agir(() => actionDeciderSuccesseur(p.intitule, s.id, "retenu", horizons[cle(p, s.id)] ?? (s.niveau === "pret" ? "maintenant" : "1_2_ans")))}>Retenir</Bouton>
                        <Bouton variante="secondaire" compact onClick={() => agir(() => actionDeciderSuccesseur(p.intitule, s.id, "ecarte", null))}>Écarter</Bouton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {p.propositions.length === 0 && p.retenus.length === 0 && !p.sansCompetence && <p className="legende">Aucune personne n&apos;a de compétence en commun avec ce poste pour l&apos;instant.</p>}
        </Carte>
      ))}
    </div>
  );
}
