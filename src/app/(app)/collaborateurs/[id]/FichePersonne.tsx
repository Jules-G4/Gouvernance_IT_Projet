/**
 * Chargement serveur d'une fiche collaborateur (R-15 / R-16) : périmètre recontrôlé à CHAQUE ouverture, quelle que soit l'origine du clic.
 * Fiche hors périmètre, inexistante ou inactive (pour un manager) : EXACTEMENT la même page « Oups, cette page n'est pas pour toi. ».
 * D-163 : partagé par la page de la fiche et par la page « Moi » (sa propre fiche, en volets).
 */
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { JulesState } from "@/components/jules/Jules";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { absencesDeLaFiche, type BlocAbsences } from "@/lib/absences/services";
import { contexteServeur } from "@/lib/collaborateurs/adaptateurs";
import { lireFiche } from "@/lib/collaborateurs/services";
import { ALT_JULES, BASE_PAS_A_JOUR, ERREUR, FICHE } from "@/lib/libelles";
import { texteSelonErreur } from "@/lib/erreurs-base";
import ObjectifsBloc from "@/components/entretiens/ObjectifsBloc";
import { contexteRec } from "@/lib/entretiens/contexte";
import { carteTalent, type CarteTalent } from "@/lib/entretiens/carte-talent";
import { blocEntretiensFiche } from "@/lib/entretiens/objectifs";
import { cookies } from "next/headers";
import { COOKIE_PREFERENCES, lirePreferences } from "@/lib/preferences";
import BlocTempsTravail from "@/components/temps-travail/BlocTempsTravail";
import { contexteN1, contexteTempsTravail } from "@/lib/temps-travail/adaptateurs";
import { lireCompteurN1 } from "@/lib/temps-travail/n1";
import { lireTempsTravail } from "@/lib/temps-travail/services";
import s from "../collaborateurs.module.css";
import FicheClient from "./FicheClient";


/** Fiche d'une personne (périmètre recontrôlé à chaque ouverture) ; `pied` : contenu ajouté en bas (page « Moi » : déconnexion). */
export default async function FichePersonne({ id, pied }: { id: string; pied?: React.ReactNode }) {
  const c = await contexteServeur();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={FICHE.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  let r;
  try {
    r = await lireFiche(c.ctx, id);
  } catch (e) {
    return <JulesState etat="erreur" titre={ERREUR.titre} texte={texteSelonErreur(e, FICHE.erreur, BASE_PAS_A_JOUR)} alt={ALT_JULES.oups} niveauTitre={1} />;
  }
  if (r.statut === "vue_changee") redirect("/");
  if (r.statut !== "ok") return <AccesRefuse />;
  // Bloc « Absences » : seulement APRÈS le contrôle du périmètre de la fiche ; le manager y reçoit le type, jamais le commentaire ni la pièce jointe (D-151).
  let absences: BlocAbsences | null = null;
  try {
    const a = await contexteAbsences();
    if (a.etat === "actif") absences = await absencesDeLaFiche(a.ctx, r.fiche.id, r.fiche.soldes);
  } catch {
    absences = null;
  }
  // Entretiens : objectifs du dernier entretien annuel signé et 3 derniers entretiens, APRÈS le contrôle du périmètre de la fiche (RG-ENT-15, 17).
  // Aucun potentiel ni case 9-box ici (C3) ; le service refait son propre contrôle (soi-même, RH en vue RH, manager de la ligne en vue manager).
  let entretiens = null;
  let talent: CarteTalent | null = null;
  try {
    const e = await contexteRec();
    const bloc = e.etat === "actif" ? await blocEntretiensFiche(e.ctx, r.fiche.id) : null;
    entretiens = bloc ? <ObjectifsBloc bloc={bloc} titre="Entretiens et objectifs" lectureSeule vueCollaborateur={e.etat === "actif" && e.ctx.vue === "collaborateur"} /> : null;
    // Carte Talent allégée : seulement pour la fiche d'une AUTRE personne, même périmètre que les entretiens (contrôlé dans le service).
    talent = e.etat === "actif" ? await carteTalent(e.ctx, r.fiche.id) : null;
  } catch {
    entretiens = null;
    talent = null;
  }
  // Bloc « Temps de travail » (RG-GTA-203 à 207) : APRÈS le contrôle du périmètre de la fiche ; alertes et historique pour le RH seulement (contrôlé dans le service).
  let tempsTravail: React.ReactNode = null;
  try {
    const t = await contexteTempsTravail();
    const bloc = t.etat === "actif" ? await lireTempsTravail(t.ctx, r.fiche.id, true) : null;
    const n = await contexteN1();
    const n1 = n.etat === "actif" ? await lireCompteurN1(n.ctx, r.fiche.id) : null; // RG-GTA-226 : RH seulement
    tempsTravail = bloc && t.etat === "actif" ? <BlocTempsTravail d={bloc} aujourdhui={t.ctx.dateRef} className={s.blocFiche} n1={n1} /> : null;
  } catch {
    tempsTravail = null;
  }
  return <FicheClient fiche={r.fiche} tempsTravail={tempsTravail} soi={r.fiche.id === c.ctx.moi.id} absences={absences} entretiens={entretiens} talent={talent} pied={pied} preferences={r.fiche.id === c.ctx.moi.id ? lirePreferences((await cookies()).get(COOKIE_PREFERENCES)?.value) : null} />;
}
