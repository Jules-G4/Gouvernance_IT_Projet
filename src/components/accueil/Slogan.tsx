"use client";
/**
 * Slogan de Jules sur l'accueil connecté (D-079) : une carte à la première visite sur cet appareil,
 * puis une signature discrète. Mémoire dans le navigateur seulement (aucune donnée personnelle).
 */
import { useEffect, useState } from "react";
import { Bouton, Carte } from "@/components/ui/base";
import { MARQUE, SLOGAN } from "@/lib/libelles";

const CLE = "jules.slogan.vu";

export default function Slogan() {
  const [etat, setEtat] = useState<"attente" | "carte" | "signature">("attente");
  useEffect(() => {
    let vu = false;
    try { vu = window.localStorage.getItem(CLE) === "1"; } catch { /* navigateur sans stockage */ }
    setEtat(vu ? "signature" : "carte");
  }, []);
  // Après la première visite, le slogan reste visible en pied de toutes les pages (PiedDePage, D-094).
  if (etat === "attente" || etat === "signature") return null;
  return (
    <Carte>
      <p data-slogan="carte"><strong>{MARQUE.slogan}</strong></p>
      <Bouton
        type="button" variante="secondaire" compact
        onClick={() => { try { window.localStorage.setItem(CLE, "1"); } catch { /* ignoré */ } setEtat("signature"); }}
      >{SLOGAN.compris}</Bouton>
    </Carte>
  );
}
