/** Onglets du module Entretiens selon le rôle et la vue active (relus côté serveur). RG-ENT-28 : « Mes entretiens » seulement en vue Collaborateur. RG-ENT-38 : « Formulaires » pour le RH en vue RH seulement. */
import type { OngletId } from "@/components/entretiens/OngletsEntretiens";
import { vueDeGestion, type CtxRec } from "./contexte";

export function ongletsDisponibles(ctx: CtxRec): OngletId[] {
  if (ctx.estRh) return ["campagnes", "pilotage", "formulaires", "a_realiser", "talents", "succession"];
  if (ctx.vue === "manager" && vueDeGestion(ctx)) return ["equipe", "talents"]; // D-439 : « À réaliser » fusionné dans « Mon équipe » (filtre « À faire »)
  return ["mes"];
}
