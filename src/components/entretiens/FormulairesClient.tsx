"use client";
/**
 * Onglet « Formulaires » (RH_ADMIN, vue RH ; E-01a, RG-ENT-33, 34, 38) : liste des modèles, filtres, duplication, activation. Chaque action est
 * recontrôlée par le serveur ; masquer un bouton ne protège rien. Le modèle utilisé par une campagne lancée ne se modifie plus : on le duplique.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import MenuActionsPortail from "./MenuActionsPortail";
import { actionBasculerModele, actionDupliquerModele } from "@/app/(app)/entretiens/actions";
import { Badge, Banniere, Bouton, LienBouton, Selecteur, Tableau } from "@/components/ui/base";
import { FAMILLES, LIBELLE_FAMILLE } from "@/lib/entretiens/familles";
import type { ModeleVue } from "@/lib/entretiens/formulaires";
import { LIBELLE_TYPE, TYPES_CAMPAGNE } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function FormulairesClient({ modeles }: { modeles: ModeleVue[] }) {
  const routeur = useRouter();
  const [famille, setFamille] = useState("");
  const [type, setType] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const liste = modeles.filter((m) => (!famille || m.famille === famille) && (!type || m.type === type));

  async function agir(f: () => Promise<{ statut: string; message?: string }>, ok: string) {
    setOccupe(true); setErreur(null); setInfo(null);
    try {
      const r = await f();
      if (r.statut === "ok") { setInfo(ok); routeur.refresh(); }
      else setErreur(("message" in r && r.message) || ERR);
    } catch { setErreur(ERR); } finally { setOccupe(false); }
  }

  return (
    <div className={s.pile}>
      <div className={`${s.actions} ${s.barreModeles}`}>
        <Selecteur id="filtre-famille" libelle="Famille" largeur="auto" value={famille} onChange={(x) => setFamille(x.target.value)}>
          <option value="">Toutes</option>
          {FAMILLES.map((f) => <option key={f} value={f}>{LIBELLE_FAMILLE[f]}</option>)}
        </Selecteur>
        <Selecteur id="filtre-type" libelle="Type" largeur="auto" value={type} onChange={(x) => setType(x.target.value)}>
          <option value="">Tous</option>
          {TYPES_CAMPAGNE.map((t) => <option key={t} value={t}>{LIBELLE_TYPE[t]}</option>)}
        </Selecteur>
        <span className={s.creerModele}><LienBouton href="/entretiens?onglet=formulaires&modele=nouveau">Nouveau modèle</LienBouton></span>
      </div>
      <div aria-live="polite">
        {erreur && <Banniere statut="erreur"><p>{erreur}</p></Banniere>}
        {info && <Banniere statut="succes"><p>{info}</p></Banniere>}
      </div>
      <div className={`${s.defilant} ${s.tableFormulaires}`}>
        <Tableau
          legende="Modèles de formulaire"
          vide={{ titre: "Aucun modèle pour ce filtre.", action: <LienBouton href="/entretiens?onglet=formulaires&modele=nouveau">Nouveau modèle</LienBouton> }}
          colonnes={[
            { cle: "nom", titre: "Nom" }, { cle: "famille", titre: "Famille" }, { cle: "type", titre: "Type" },
            { cle: "competences", titre: "Compétences", nombre: true }, { cle: "objectifs", titre: "Objectifs types", nombre: true },
            { cle: "campagnes", titre: "Campagnes", nombre: true }, { cle: "statut", titre: "Statut" }, { cle: "actions", titre: "Actions", sansTri: true },
          ]}
          lignes={liste.map((m) => ({
            cle: m.id,
            inactif: !m.actif,
            cellules: {
              nom: <span className={s.sansCoupure}>{m.nom}</span>, famille: m.familleLibelle, type: <span className={s.sansCoupure}>{m.typeLibelle}</span>, competences: m.nbCompetences, objectifs: m.nbObjectifs, campagnes: m.utilisePar,
              statut: <span className={s.sansCoupure}><Badge statut={m.actif ? "succes" : "inactif"}>{m.actif ? "Actif" : "Inactif"}</Badge></span>,
              actions: (
                <span className={s.actionsTableau}>
                  <LienBouton href={`/entretiens?onglet=formulaires&modele=${m.id}`} variante="secondaire" compact aria-label={`Ouvrir ${m.nom}`}>Ouvrir</LienBouton>
                  <MenuActionsPortail libelle={`Autres actions pour ${m.nom}`} entrees={[
                    { libelle: "Dupliquer", disabled: occupe, onSelect: () => agir(() => actionDupliquerModele(m.id), "Modèle dupliqué : la copie est inactive.") },
                    { libelle: m.actif ? "Désactiver" : "Activer", disabled: occupe, danger: m.actif, onSelect: () => agir(() => actionBasculerModele(m.id, !m.actif), m.actif ? "Modèle désactivé." : "Modèle activé.") },
                  ]} />
                </span>
              ),
            },
            textes: { statut: m.actif ? "Actif" : "Inactif" },
            tris: { statut: m.actif ? 1 : 0 },
          }))}
        />
      </div>
    </div>
  );
}
