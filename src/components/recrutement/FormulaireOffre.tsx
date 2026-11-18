"use client";
/** RB-04 : créer ou modifier une offre (RG-REC-01, 05, 06). Les valeurs saisies sont conservées après une erreur. */
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { actionEnregistrerOffre, actionPublierOffre } from "@/app/(app)/recrutement/actions";
import { Bouton, LienBouton } from "@/components/ui/base";
import { CODES_SERVICE, NIVEAUX, TYPES_CONTRAT } from "@/lib/recrutement/regles";
import type { OffreVue, PersonneChoix } from "@/lib/recrutement/offres";
import s from "./recrutement.module.css";

interface Props {
  offre: OffreVue | null;
  managers: PersonneChoix[];
  postes: string[];
  /** Date de clôture : seule modification possible hors brouillon avec les autres champs (RG-REC-03 pt 4). */
}

export default function FormulaireOffre({ offre, managers, postes }: Props) {
  const routeur = useRouter();
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [global, setGlobal] = useState<string | null>(null);
  const [avert, setAvert] = useState<string[]>([]);
  const [occupe, setOccupe] = useState(false);
  const resume = useRef<HTMLDivElement>(null);
  const [v, setV] = useState({
    intitule: offre?.intitule ?? "", codeService: offre?.codeService ?? "", typeContrat: offre?.typeContrat ?? "", niveau: offre?.niveau ?? "",
    description: offre?.description ?? "", profil: offre?.profil ?? "", competences: (offre?.competences ?? []).join(", "),
    posteReference: offre?.posteReference ?? "", idManager: "", dateCloture: offre?.dateCloture ?? "",
  });
  const [manager, setManager] = useState<string>(offre?.idManager && managers.some((m) => m.id === offre.idManager) ? String(offre.idManager) : "");
  const maj = (k: keyof typeof v, val: string) => setV((x) => ({ ...x, [k]: val }));

  async function envoyer(publier: boolean) {
    setOccupe(true);
    setGlobal(null);
    setErreurs({});
    const r = await actionEnregistrerOffre(offre?.id ?? null, { ...v, idManager: manager });
    if (!("statut" in r) || r.statut === "session") { setOccupe(false); window.location.assign("/connexion"); return; }
    if (r.statut === "erreur" || r.statut === "refuse") { setOccupe(false); setGlobal("Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie."); return; }
    if (r.statut === "echec") {
      setOccupe(false);
      setErreurs(r.champs ?? {});
      setGlobal(r.message);
      resume.current?.focus();
      return;
    }
    setAvert(r.avertissements);
    if (publier) {
      const p = await actionPublierOffre(r.id);
      if (!("statut" in p) || p.statut !== "ok") {
        setOccupe(false);
        setGlobal("message" in p && typeof p.message === "string" ? p.message : "Oups, ça n'a pas marché.");
        if (offre === null) routeur.replace(`/recrutement/offres/${r.id}/modifier`);
        return;
      }
    }
    routeur.push("/recrutement");
    routeur.refresh();
  }

  const libelleOffre = (m: PersonneChoix) => `${m.prenom} ${m.nom} (${m.service})`;
  const champErr = (k: string) => (erreurs[k] ? <p className={s.erreurChamp} id={`err-${k}`}>{erreurs[k]}</p> : null);
  return (
    <form className={s.formulaire} onSubmit={(e) => { e.preventDefault(); envoyer(false); }} noValidate>
      <h1>{offre ? "Modifier l'offre" : "Nouvelle offre"}</h1>
      {global && (
        <div ref={resume} tabIndex={-1} role="alert" className={s.erreurs}>
          <p>{global}</p>
          {Object.keys(erreurs).length > 0 && <ul>{Object.entries(erreurs).map(([k, m]) => <li key={k}>{m}</li>)}</ul>}
        </div>
      )}
      {avert.map((a) => <p key={a} className={s.avertissement}>{a}</p>)}
      <p className={s.aide}>Pour un brouillon, seul l'intitulé est obligatoire. Pour publier, tout le reste l'est aussi (sauf le poste de référence). La date de publication est inscrite par l'application à la publication.</p>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="intitule">Intitulé du poste <span aria-hidden="true">*</span><span className="sr-only"> (obligatoire)</span></label>
        <input id="intitule" className={s.choix} value={v.intitule} maxLength={120} onChange={(e) => maj("intitule", e.target.value)} aria-invalid={!!erreurs.intitule} aria-describedby={erreurs.intitule ? "err-intitule" : undefined} />
        {champErr("intitule")}
      </div>
      <div className={s.grille2}>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="service">Service</label>
          <select id="service" className={s.choix} value={v.codeService} onChange={(e) => maj("codeService", e.target.value)}>
            <option value="">À choisir</option>{CODES_SERVICE.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>{champErr("codeService")}
        </div>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="contrat">Type de contrat</label>
          <select id="contrat" className={s.choix} value={v.typeContrat} onChange={(e) => maj("typeContrat", e.target.value)}>
            <option value="">À choisir</option>{TYPES_CONTRAT.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>{champErr("typeContrat")}
        </div>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="niveau">Niveau de classification cible</label>
          <select id="niveau" className={s.choix} value={v.niveau} onChange={(e) => maj("niveau", e.target.value)}>
            <option value="">À choisir</option>{NIVEAUX.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>{champErr("niveau")}
        </div>
        <div className={s.champ}>
          <label className={s.libelle} htmlFor="cloture">Date de clôture</label>
          <input id="cloture" type="date" className={s.choix} value={v.dateCloture} onChange={(e) => maj("dateCloture", e.target.value)} />
          {champErr("dateCloture")}
        </div>
      </div>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="manager">Manager qui suit les candidatures</label>
        <select id="manager" className={s.choix} value={manager} onChange={(e) => setManager(e.target.value)}>
          <option value="">À choisir</option>{managers.map((m) => <option key={m.id} value={m.id}>{libelleOffre(m)}</option>)}
        </select>{champErr("idManager")}
      </div>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="description">Description du poste</label>
        <textarea id="description" className={s.zone} value={v.description} onChange={(e) => maj("description", e.target.value)} />
        <p className={s.aide}>{v.description.length} / 2 000 caractères</p>{champErr("description")}
      </div>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="profil">Profil recherché</label>
        <textarea id="profil" className={s.zone} value={v.profil} onChange={(e) => maj("profil", e.target.value)} />
        <p className={s.aide}>{v.profil.length} / 2 000 caractères</p>{champErr("profil")}
      </div>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="competences">Compétences souhaitées</label>
        <input id="competences" className={s.choix} value={v.competences} onChange={(e) => maj("competences", e.target.value)} aria-describedby="aide-comp" />
        <p id="aide-comp" className={s.aide}>Sépare les compétences par des virgules (20 au plus, 50 caractères chacune).</p>{champErr("competences")}
      </div>
      <div className={s.champ}>
        <label className={s.libelle} htmlFor="poste">Poste de référence (pour le comparatif de compétences)</label>
        <select id="poste" className={s.choix} value={v.posteReference} onChange={(e) => maj("posteReference", e.target.value)}>
          <option value="">Aucun</option>
          {postes.map((p) => <option key={p} value={p}>{p}</option>)}
          {v.posteReference && !postes.includes(v.posteReference) && <option value={v.posteReference}>{v.posteReference}</option>}
        </select>{champErr("posteReference")}
      </div>
      <div className={s.actions}>
        <Bouton type="submit" disabled={occupe}>Enregistrer{offre?.statut === "publiee" ? "" : " en brouillon"}</Bouton>
        {(!offre || offre.statut === "brouillon") && <Bouton variante="secondaire" disabled={occupe} onClick={() => envoyer(true)}>Enregistrer et publier</Bouton>}
        <LienBouton href="/recrutement" variante="discret">Annuler</LienBouton>
      </div>
    </form>
  );
}
