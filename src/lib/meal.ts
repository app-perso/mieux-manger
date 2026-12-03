// Calcul des apports d'un repas à partir de ses trois champs (entrée, plat, dessert).
import type { LearnedWord, Meal, Moment, Nutri, Size } from '../db/types';
import { addN, parseField, ZERO, type Field, type ParsedField } from './food/parse';

export const MOMENTS: { id: Moment; label: string }[] = [
  { id: 'petitdej', label: 'Petit-déj' },
  { id: 'dejeuner', label: 'Déjeuner' },
  { id: 'diner', label: 'Dîner' },
  { id: 'encas', label: 'En-cas' },
];
export const momentLabel = (m: Moment) => MOMENTS.find((x) => x.id === m)?.label ?? m;

/** Les repas principaux ont entrée / plat / dessert ; petit-déj et en-cas, un seul champ. */
export const isMain = (m: Moment) => m === 'dejeuner' || m === 'diner';

export function defaultMoment(d = new Date()): Moment {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 10.5) return 'petitdej';
  if (h < 15) return 'dejeuner';
  if (h < 18) return 'encas';
  return 'diner';
}

export interface MealDraft {
  moment: Moment;
  size: Size;
  /** La taille a été choisie à la main : elle l'emporte sur les mots (« grosse assiette »). */
  sizeLocked?: boolean;
  entree?: string;
  plat: string;
  dessert?: string;
  dessertTreat?: 'achete' | 'maison';
}

export interface MealAnalysis {
  fields: Partial<Record<Field, ParsedField>>;
  /** Apports du repas (sans le dessert s'il compte comme plaisir). */
  meal: Nutri;
  /** Apports du dessert (pour le plaisir associé). */
  dessert: Nutri;
  unknown: string[];
  outside: boolean;
  size: Size;
}

export function analyzeMeal(d: MealDraft, words?: LearnedWord[]): MealAnalysis {
  const fields: Partial<Record<Field, ParsedField>> = {};
  if (isMain(d.moment)) {
    // La taille écrite dans le plat (« grosse assiette ») l'emporte
    const plat = parseField(d.plat, 'plat', d.size, words, d.sizeLocked);
    fields.plat = plat;
    if (d.entree !== undefined) fields.entree = parseField(d.entree, 'entree', d.size, words);
    if (d.dessert !== undefined) fields.dessert = parseField(d.dessert, 'dessert', d.size, words);
  } else {
    fields.seul = parseField(d.plat, 'seul', d.size, words, d.sizeLocked);
  }
  const main = fields.plat ?? fields.seul!;
  const dessert = fields.dessert?.nutri ?? ZERO;
  let meal = addN(main.nutri, fields.entree?.nutri ?? ZERO);
  if (!d.dessertTreat) meal = addN(meal, dessert);
  const unknown = Object.values(fields).flatMap((f) => f!.unknown);
  return {
    fields,
    meal,
    dessert,
    unknown: [...new Set(unknown)],
    outside: Object.values(fields).some((f) => f!.outside),
    size: d.sizeLocked ? d.size : (main.size ?? d.size),
  };
}

/** Résumé court d'un repas pour la liste : « Pâtes au pesto · + dessert ». */
export function mealSummary(m: Meal): string {
  const parts = [m.entree, m.plat, m.dessert].filter((x): x is string => !!x && x.trim() !== '');
  const s = parts.join(' · ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
