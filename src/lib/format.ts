// Nombres au format français : virgule décimale, espace pour les milliers.
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
export const num = (n: number) => nf.format(Math.round(n * 10) / 10).replace(/ /g, ' ');
export const round5 = (n: number) => Math.round(n / 5) * 5;
export const kcal = (n: number) => `≈ ${num(Math.round(n / 10) * 10)} kcal`;
export const half = (n: number) => num(Math.round(n * 2) / 2);
