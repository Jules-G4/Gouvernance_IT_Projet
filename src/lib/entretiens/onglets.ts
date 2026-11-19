/** Onglets du module Entretiens selon le rôle et la vue active (relus côté serveur). */
import type { OngletId } from "@/components/entretiens/OngletsEntretiens";
import { vueDeGestion, type CtxRec } from "./contexte";

export function ongletsDisponibles(ctx: CtxRec): OngletId[] {
  if (ctx.estRh) return ["campagnes", "a_realiser", "talents", "mes"];
  if (ctx.vue === "manager" && vueDeGestion(ctx)) return ["a_realiser", "equipe", "talents", "mes"];
  return ["mes"];
}
