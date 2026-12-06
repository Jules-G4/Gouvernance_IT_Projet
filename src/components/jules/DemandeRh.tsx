"use client";
/**
 * D-341 (Jules J2) : « Demander à la RH » dans le pied du tiroir. Jules prépare la demande (dernière question tapée, à relire),
 * la personne choisit le sujet, corrige et envoie : rien ne part sans son clic. Absent pour le RH en vue RH (il est la RH).
 * Le navigateur envoie la catégorie, le message et la page courante ; l'auteur est relu par le serveur.
 */
import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { envoyerDemandeRhAction, mesDemandesRhAction } from "@/app/(app)/assistant/demandes/actions";
import { Banniere, Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { CATEGORIES_DEMANDE_RH, MESSAGE_MAX, brouillonDepuisQuestion } from "@/lib/assistant/demandes-rh-regles";
import type { MaDemandeRh } from "@/lib/assistant/demandes-rh";
import { JULES_DEMANDE_RH as T } from "@/lib/libelles-jules";
import s from "./tiroir.module.css";

export default function DemandeRh({ derniereQuestion }: { derniereQuestion: string | null }) {
  const page = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [categorie, setCategorie] = useState("");
  const [message, setMessage] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [mes, setMes] = useState<MaDemandeRh[]>([]);

  const ouvrir = async () => {
    setOuvert(true); setEnvoye(false); setErreur(null); setErreurs({});
    setMessage(brouillonDepuisQuestion(derniereQuestion));
    setMes(await mesDemandesRhAction().catch(() => []));
  };
  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    setOccupe(true); setErreur(null); setErreurs({});
    const r: Awaited<ReturnType<typeof envoyerDemandeRhAction>> = await envoyerDemandeRhAction({ categorie, message, page }).catch(() => ({ statut: "echec", message: T.erreur }));
    setOccupe(false);
    if (r.statut === "ok") { setEnvoye(true); setCategorie(""); setMessage(""); setMes(await mesDemandesRhAction().catch(() => [])); return; }
    if (r.statut === "refuse") { setErreur(T.erreur); return; }
    setErreur(r.message); setErreurs(r.champs ?? {});
  };

  if (!ouvert) return <p><button type="button" className={s.lienBouton} onClick={() => void ouvrir()}>{T.bouton}</button></p>;
  return (
    <section className={s.confirmation} aria-label={T.titre} style={{ margin: 0 }}>
      {envoye ? <p role="status">{T.envoye}</p> : (
        <form onSubmit={envoyer} className={s.formulaire} noValidate>
          <p>{T.intro}</p>
          {erreur && <Banniere statut="erreur" role="alert"><p>{erreur}</p></Banniere>}
          <Selecteur id="demande-rh-categorie" libelle={T.categorie} obligatoire value={categorie} onChange={(e) => setCategorie(e.target.value)} erreur={erreurs.categorie}>
            <option value="">{T.choisir}</option>
            {CATEGORIES_DEMANDE_RH.map((c) => <option key={c} value={c}>{T.categories[c]}</option>)}
          </Selecteur>
          <ZoneTexte id="demande-rh-message" libelle={T.message} obligatoire rows={4} maxLength={MESSAGE_MAX} value={message} onChange={(e) => setMessage(e.target.value)} erreur={erreurs.message} aide={T.aide} />
          <div className={s.actions}>
            <Bouton type="submit" compact disabled={occupe}>{T.envoyer}</Bouton>
            <Bouton type="button" variante="secondaire" compact onClick={() => setOuvert(false)}>{T.annuler}</Bouton>
          </div>
        </form>
      )}
      {mes.length > 0 && (
        <details>
          <summary>{T.mesDemandes} ({mes.length})</summary>
          <ul className={s.lignes}>{mes.map((d) => <li key={d.id}>{T.categories[d.categorie]} : {T.statuts[d.statut]} ({new Date(d.le).toLocaleDateString("fr-FR")})</li>)}</ul>
        </details>
      )}
      {envoye && <Bouton type="button" variante="secondaire" compact onClick={() => setOuvert(false)}>{T.annuler}</Bouton>}
    </section>
  );
}
