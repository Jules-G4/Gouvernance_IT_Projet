/** D-703 (ANO-CAL-05) : à la fermeture d'un panneau, le focus revient sur « Planifier une réunion » au lieu du corps de la page. */
export const rendreFocus = () => { setTimeout(() => document.querySelector<HTMLElement>('a[href*="reunion=nouvelle"]')?.focus(), 50); };
