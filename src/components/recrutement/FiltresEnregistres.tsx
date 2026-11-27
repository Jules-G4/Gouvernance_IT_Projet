"use client";
/**
 * Filtres enregistrés, commun à tous les écrans à filtres (lot M étendu). Le serveur relit la personne et filtre ses seuls filtres.
 * Le filtre par défaut s'applique à l'ouverture quand l'adresse ne porte aucun critère.
 */
import { useEffect, useState } from "react";
import { actionEnregistrerFiltreModule, actionFiltresModule, actionSupprimerFiltreModule } from "@/app/(app)/recrutement/actions";
import { Bouton } from "@/components/ui/base";
import type { ModuleFiltre } from "@/lib/recrutement/filtres-modules";
import s from "./recrutement.module.css";

type Filtre = { id: string; nom: string; criteres: Record<string, unknown>; parDefaut: boolean };
type Props = {
  module: ModuleFiltre;
  /** Critères de l'écran tels qu'ils sont en ce moment (sans texte libre). */
  criteresActuels: Record<string, unknown>;
  /** Appelé pour appliquer un filtre enregistré (ou le filtre par défaut à l'ouverture). */
  onAppliquer: (criteres: Record<string, unknown>) => void;
  /** Vrai quand l'adresse ne porte aucun critère : le filtre par défaut peut alors s'appliquer. */
  auDemarrage: boolean;
};

export default function FiltresEnregistres({ module, criteresActuels, onAppliquer, auDemarrage }: Props) {
  const [liste, setListe] = useState<Filtre[]>([]);
  const [nom, setNom] = useState("");
  const [parDefaut, setParDefaut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    actionFiltresModule(module).then((r) => {
      if (!actif || !Array.isArray(r)) return;
      setListe(r as Filtre[]);
      const defaut = (r as Filtre[]).find((f) => f.parDefaut);
      if (defaut && auDemarrage) onAppliquer(defaut.criteres);
    }).catch(() => {});
    return () => { actif = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module]);

  async function enregistrer() {
    setMessage(null);
    const r = await actionEnregistrerFiltreModule(module, nom, criteresActuels, parDefaut);
    if (r.statut === "ok") {
      setMessage("Filtre enregistré.");
      setNom(""); setParDefaut(false);
      const nouvelle = await actionFiltresModule(module);
      if (Array.isArray(nouvelle)) setListe(nouvelle as Filtre[]);
    } else setMessage("message" in r ? r.message : "Le filtre n'a pas pu être enregistré.");
  }

  return (
    <section aria-labelledby={`filtres-${module}`} className={s.pile}>
      <h2 id={`filtres-${module}`}>Filtres enregistrés</h2>
      {liste.length > 0 && (
        <ul className={s.pastilles}>
          {liste.map((f) => (
            <li key={f.id}>
              <Bouton variante="secondaire" compact onClick={() => onAppliquer(f.criteres)} aria-label={`Appliquer le filtre ${f.nom}`}>
                {f.nom}{f.parDefaut ? " (par défaut)" : ""}
              </Bouton>
              <Bouton variante="discret" compact aria-label={`Supprimer le filtre ${f.nom}`} onClick={async () => {
                const r = await actionSupprimerFiltreModule(f.id);
                if (r.statut === "ok") setListe(liste.filter((x) => x.id !== f.id));
                else setMessage("message" in r ? r.message : "Le filtre n'a pas pu être supprimé.");
              }}>×</Bouton>
            </li>
          ))}
        </ul>
      )}
      <div className={s.actions}>
        <input aria-label="Nom du filtre" placeholder="Nom du filtre" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} />
        <label><input type="checkbox" checked={parDefaut} onChange={(e) => setParDefaut(e.target.checked)} /> Par défaut à l'ouverture</label>
        <Bouton variante="secondaire" compact disabled={nom.trim() === ""} onClick={enregistrer}>Enregistrer le filtre actuel</Bouton>
      </div>
      {message && <p role="status" className="legende">{message}</p>}
    </section>
  );
}
