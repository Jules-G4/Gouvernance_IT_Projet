/**
 * Écart de compétences entre une personne et son poste visé (Q-ENT-12, D-459, RG-ENT-55) : SERVEUR. Lit les compétences de la fiche de la personne
 * et celles du poste (titulaires + offres de même intitulé), puis calcule l'écart (fonction pure `competencesManquantes`). Ne renvoie que des
 * intitulés de compétence, jamais de note, de potentiel ni de donnée d'une autre personne. Sert uniquement à orienter les pistes.
 */
import { admin, organisation } from "./contexte";
import { competencesDuPoste, competencesManquantes } from "./succession";
import { normaliser } from "@/lib/recherche";

const liste = (t: string | null | undefined) => String(t ?? "").split("|").map((c) => c.trim()).filter(Boolean);

export async function ecartVersPoste(idPersonne: number, posteVise: string): Promise<string[] | undefined> {
  if (!posteVise.trim()) return undefined;
  const a = admin();
  const o = await organisation();
  const cible = normaliser(posteVise);
  const titulaires = [...o.identites].filter(([id, i]) => id !== idPersonne && normaliser(i.poste) === cible).map(([id]) => id);
  const [fiches, offres] = await Promise.all([
    a.from("collaborateurs").select("id_collaborateur, competences_cles").in("id_collaborateur", [idPersonne, ...titulaires]).limit(500),
    a.from("offres_emploi").select("intitule, competences").limit(1000),
  ]);
  if (fiches.error || offres.error) return undefined;
  const parId = new Map((fiches.data ?? []).map((f) => [f.id_collaborateur as number, liste(f.competences_cles)]));
  const poste = competencesDuPoste([...titulaires.map((t) => parId.get(t) ?? []), ...(offres.data ?? []).filter((x) => normaliser(x.intitule) === cible).map((x) => x.competences ?? [])]);
  if (poste.length === 0) return undefined;
  return competencesManquantes(poste, parId.get(idPersonne) ?? []);
}
