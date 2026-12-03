/**
 * E-08 Détail d'une ligne en incohérence (RG-GTA-32), en LECTURE SEULE dans cette version.
 * - RH_ADMIN actif uniquement, relu en base ; même « Accès refusé » que la ligne existe ou non (P-07, INC-02).
 * - Aucun Jules sur cette vue (données sensibles, charte §5.2, RJ-06).
 * - Seules les colonnes en cause sont présentées « à corriger » ; identifiant jamais modifiable (INC-03).
 * - Ligne qui concerne la personne connectée : consultation seule (D-036 point 1, INC-09).
 * Les décisions (conversion, corriger et valider, rejeter) demandent l'accès d'écriture serveur :
 * elles ne sont pas encore branchées (voir README).
 */
import { rhAdminOuRefus } from "@/lib/refus";
import { urlSuivi } from "@/lib/liens";
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, BadgeNiveau, Banniere, Carte, Definitions, LienRetour, Repliable } from "@/components/ui/base";
import { COLONNES_SENSIBLES, LIBELLES_COLONNES, TOUTES_COLONNES, type NomColonne } from "@/lib/import/constantes";
import { detailIncoherence, type FicheActuelle } from "@/lib/donnees-import";
import { dateCourte, dateHeure, nombreFrancais } from "@/lib/format";
import { ACCES_REFUSE, INCOHERENCES } from "@/lib/libelles";
import { libelleAuteur, rhAdminActif } from "@/lib/session";
import ValeursSensibles from "./ValeursSensibles";
import FormulaireDecision, { type ColonneACorriger } from "./FormulaireDecision";
import { CODES_SERVICE, PROFILS_ACCES, TYPES_CONTRAT } from "@/lib/import/constantes";
import { subordonnesDuManager } from "@/lib/import/decisions";
import { clientServeur } from "@/lib/supabase/serveur";
import FilAriane from "@/components/pages/FilAriane";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  // Titre d'onglet générique, sans nom, identifiant ni montant (RJ-10)
  return { title: (await rhAdminActif()) ? INCOHERENCES.titreOnglet : ACCES_REFUSE.titreOnglet };
}

const SOLDES: NomColonne[] = ["solde_cp", "solde_rtt"];
const libelle = (c: NomColonne) => LIBELLES_COLONNES[c];
const sensible = (c: NomColonne) => COLONNES_SENSIBLES.includes(c);

function texteValeur(c: NomColonne, v: string | number | null | undefined, noms: Map<number, string>): string {
  if (v === null || v === undefined || v === "") return "(vide)";
  const t = String(v);
  if (/^\d{4}-\d{2}-\d{2}/.test(t) && c.startsWith("date_")) return dateCourte(t);
  if (c === "id_manager") {
    const n = Number(t);
    return noms.has(n) ? `${n} — ${noms.get(n)}` : t;
  }
  if (c === "taux_temps_travail" && Number(t) === 1) return "1,0 (temps plein)";
  if (["taux_temps_travail", "salaire_brut_mensuel", "solde_cp", "solde_rtt"].includes(c) && /^-?\d+(\.\d+)?$/.test(t)) return nombreFrancais(Number(t));
  return t;
}

function egales(a: unknown, b: unknown): boolean {
  const vide = (x: unknown) => x === null || x === undefined || x === "";
  if (vide(a) && vide(b)) return true;
  if (vide(a) || vide(b)) return false;
  const na = Number(a), nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && String(a).trim() !== "" && String(b).trim() !== "") return na === nb;
  return String(a).slice(0, 10) === String(b).slice(0, 10) || String(a) === String(b);
}

export default async function DetailIncoherence({ params }: { params: Promise<{ id: string }> }) {
  const moi = await rhAdminOuRefus("incoherence_page");
  if (!moi) return <AccesRefuse />;
  const { id } = await params;
  const d = await detailIncoherence(id);
  if (!d) {
    return (
      <>
        <LienRetour href={urlSuivi("incoherences")}>{INCOHERENCES.retourListe}</LienRetour>
        <h1>{INCOHERENCES.titre}</h1>
        <Banniere statut="info">{INCOHERENCES.introuvable}</Banniere>
      </>
    );
  }
  const { ligne: l, actuelle, noms } = d;
  const propre = l.id_collaborateur === moi.id;
  const enCause = l.anomalies.filter((a) => a.niveau === "incoherence");
  const colonnesEnCause = new Set(enCause.map((a) => a.colonne as NomColonne));
  const avertissements = l.anomalies.filter((a) => a.niveau === "avertissement");
  const valeurs = l.valeurs as Record<NomColonne, string>;
  const act = (actuelle ?? {}) as FicheActuelle;
  const LISTES: Partial<Record<NomColonne, readonly string[]>> = { type_contrat: TYPES_CONTRAT, profil_acces: PROFILS_ACCES, code_service: CODES_SERVICE };
  const aCorriger: ColonneACorriger[] = [...colonnesEnCause].map((c) => ({
    colonne: c,
    libelle: LIBELLES_COLONNES[c],
    options: LISTES[c] ? [...LISTES[c]!] : null,
    proposition: c === "taux_temps_travail" && l.proposition_taux !== null ? nombreFrancais(Number(l.proposition_taux)) : null,
  }));
  let collaborateurs: { id: number; libelle: string }[] = [];
  if (!propre && colonnesEnCause.has("id_manager")) {
    const supabase = await clientServeur();
    const { data } = await supabase.from("collaborateurs").select("id_collaborateur, nom, prenom").order("id_collaborateur");
    collaborateurs = (data ?? []).map((x) => ({ id: x.id_collaborateur as number, libelle: `${x.nom} ${x.prenom}` }));
  }

  // RG-GTA-35 : subordonnés déjà importés de cette ligne, calculés ici (serveur), jamais reçus du navigateur
  const subordonnesLaisses = propre ? [] : await subordonnesDuManager(await clientServeur(), l.id_collaborateur);

  const cellule = (c: NomColonne, v: string | number | null | undefined, etiquette?: string) =>
    sensible(c) ? <ValeursSensibles libelleColonne={LIBELLES_COLONNES[c]} valeurs={[{ etiquette, valeur: texteValeur(c, v, noms) }]} /> : texteValeur(c, v, noms);

  // Autres colonnes : nouvelle personne → toutes ; collaborateur en base → celles qui changent (soldes exclus, D-015)
  const autres = TOUTES_COLONNES.filter((c) => !colonnesEnCause.has(c));
  const quiChangent = l.existant ? autres.filter((c) => !SOLDES.includes(c) && c !== "id_collaborateur" && !egales(valeurs[c], act[c])) : [];
  const identiques = l.existant ? autres.filter((c) => !quiChangent.includes(c)) : [];

  return (
    <>
      <LienRetour href={urlSuivi("incoherences")}>{INCOHERENCES.retourListe}</LienRetour>
      <div className={s.entete}>
        <FilAriane etapes={[...INCOHERENCES.filAriane, INCOHERENCES.titreDetail(l.ligne)]} className={`${s.filAriane} ${s.masqueMobile}`} />
        <div className={s.entre}>
          <h1>{INCOHERENCES.enteteDetail(l.ligne, l.id_collaborateur, `${l.nom} ${l.prenom}`)}</h1>
          <Badge statut="attention" icone="question">{INCOHERENCES.statutEnAttente}</Badge>
        </div>
        {l.imports && <p className="texte-2">{INCOHERENCES.importDu(dateHeure(l.imports.debute_le), l.imports.nom_fichier, libelleAuteur(l.imports.auteur_libelle, l.imports.auteur_id))}</p>}
      </div>

      {propre ? (
        <Banniere statut="info">{INCOHERENCES.infoPropre}</Banniere>
      ) : (
        <Banniere statut="info">{l.existant ? INCOHERENCES.infoExistant : INCOHERENCES.infoNouvelle}</Banniere>
      )}

      <Carte className={s.aCorriger}>
        <div className={s.pile}>
          <h2>{propre ? INCOHERENCES.colonneEnCause : INCOHERENCES.aCorriger(enCause.length)}</h2>
          {enCause.map((a, i) => {
            const c = a.colonne as NomColonne;
            return (
              <div key={`${c}-${i}`} className={s.pileSerree}>
                <p><BadgeNiveau niveau="incoherence" /> <strong>{libelle(c)}</strong></p>
                <Definitions
                  elements={[
                    ...(l.existant ? [{ cle: "a", terme: INCOHERENCES.valeurActuelle, valeur: cellule(c, act[c] as string | number | null) }] : []),
                    { cle: "f", terme: INCOHERENCES.valeurFichier, valeur: sensible(c) ? cellule(c, a.valeur) : <span className={s.valeurCode}>{a.valeur || "(vide)"}</span> },
                    { cle: "r", terme: INCOHERENCES.raison, valeur: a.raison },
                  ]}
                />
                {c === "taux_temps_travail" && l.proposition_taux !== null && (
                  <p>{INCOHERENCES.propositionTaux(valeurs.taux_temps_travail, nombreFrancais(Number(l.proposition_taux)))}</p>
                )}
              </div>
            );
          })}
          {!propre && (
            <FormulaireDecision
              id={l.id}
              ligne={l.ligne}
              idCollaborateur={l.id_collaborateur}
              nom={`${l.nom} ${l.prenom}`}
              email={valeurs.email}
              existant={l.existant}
              colonnes={aCorriger}
              conversionAcceptee={l.conversion_acceptee}
              collaborateurs={collaborateurs}
              subordonnesLaisses={subordonnesLaisses}
            />
          )}
        </div>
      </Carte>

      <Carte>
        <div className={s.pile}>
          <h2>{l.existant ? INCOHERENCES.colonnesQuiChangent : INCOHERENCES.autresColonnes}</h2>
          {l.existant ? (
            quiChangent.length === 0 ? (
              <p className="texte-2">{INCOHERENCES.aucuneAutreDifference}</p>
            ) : (
              <Definitions
                elements={quiChangent.map((c) => ({
                  cle: c,
                  terme: libelle(c),
                  valeur: sensible(c) ? (
                    <ValeursSensibles
                      libelleColonne={LIBELLES_COLONNES[c]}
                      valeurs={[
                        { etiquette: INCOHERENCES.valeurActuelle, valeur: texteValeur(c, act[c] as string | number | null, noms) },
                        { etiquette: INCOHERENCES.valeurFichier, valeur: texteValeur(c, valeurs[c], noms) },
                      ]}
                    />
                  ) : (
                    <>
                      <span className="legende">{INCOHERENCES.valeurActuelle} : </span>{texteValeur(c, act[c] as string | number | null, noms)}
                      <br />
                      <span className="legende">{INCOHERENCES.valeurFichier} : </span>{texteValeur(c, valeurs[c], noms)}
                    </>
                  ),
                }))}
              />
            )
          ) : (
            <Definitions
              elements={autres.map((c) => ({
                cle: c,
                terme: libelle(c),
                valeur: (
                  <>
                    {cellule(c, valeurs[c])}
                    {c === "id_collaborateur" && <> <span className="legende">{INCOHERENCES.nonModifiable}</span></>}
                    {c === "intitule_poste" && l.intitule_corrige && <p className="legende">{INCOHERENCES.corrigeImport}</p>}
                  </>
                ),
              }))}
            />
          )}
          {identiques.length > 0 && (
            <Repliable resume={INCOHERENCES.colonnesIdentiques(identiques.length)}>
              <Definitions elements={identiques.map((c) => ({ cle: c, terme: libelle(c), valeur: cellule(c, act[c] as string | number | null) }))} />
            </Repliable>
          )}
        </div>
      </Carte>

      {!propre && (
        <Carte>
          <div className={s.pileSerree}>
            <h2>{INCOHERENCES.avertissementsSiValide}</h2>
            {avertissements.length === 0 ? (
              <p>{INCOHERENCES.aucun}</p>
            ) : (
              <ul className={`${s.pileSerree} ${s.listePuces}`}>
                {avertissements.map((a, i) => <li key={i}>{a.raison}</li>)}
              </ul>
            )}
          </div>
        </Carte>
      )}

    </>
  );
}
