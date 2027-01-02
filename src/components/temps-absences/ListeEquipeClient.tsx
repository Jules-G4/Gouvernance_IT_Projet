"use client";
/**
 * Liste « L'équipe » du RH avec une barre de recherche (RG-GTA-253) : le raccourci « / » y place le curseur (barre marquée data-filtres, comme le recrutement).
 * Filtre local sur le nom et le prénom (sans accent ni casse) des lignes déjà lues par le serveur ; aucune donnée en plus, aucune règle ici.
 */
import Link from "next/link";
import { useState } from "react";
import { TA } from "@/lib/libelles-temps-travail";
import s from "./temps-absences.module.css";

export type LigneEquipe = { id: number; prenom: string; nom: string; detail: string };
const simple = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ListeEquipeClient({ lignes }: { lignes: LigneEquipe[] }) {
  const [q, setQ] = useState("");
  const f = simple(q.trim());
  const vues = f ? lignes.filter((l) => simple(`${l.prenom} ${l.nom}`).includes(f) || simple(`${l.nom} ${l.prenom}`).includes(f)) : lignes;
  return (
    <>
      <div data-filtres>
        <input type="text" className={s.recherche} placeholder={TA.rechercherPersonne} aria-label={TA.rechercherPersonne} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {vues.length === 0 ? <p className={s.gris} role="status">{TA.aucunResultat}</p> : (
        <ul className={`${s.liste} ${s.equipeListe}`}>
          {vues.map((l) => (
            <li key={l.id} className={s.ligne}>
              <span className={s.avatar} aria-hidden="true">{l.prenom.charAt(0)}{l.nom.charAt(0)}</span>
              <div className={s.corps}>
                <Link href={`/collaborateurs/${l.id}`} className={s.nom}>{l.prenom} {l.nom}</Link>
                <p className={s.detail}>{l.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
