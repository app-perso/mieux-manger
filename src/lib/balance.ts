// Jauges d'équilibre de la semaine : ce que tu as mangé comparé aux repères,
// rapportés aux repas que tu as notés (on ne te reproche jamais un repas non noté).
import type { Meal, Settings, Treat } from '../db/types';
import { daysElapsed } from './dates';

// Repère « 5 par jour » réparti : 1 au petit-déj, 2 au déjeuner, 2 au dîner.
const VEG_PER_MEAL = { petitdej: 1, dejeuner: 2, diner: 2, encas: 0 };
// Une source de protéines à chaque repas principal.
const PROT_PER_MEAL = { petitdej: 0, dejeuner: 1, diner: 1, encas: 0 };
// Un féculent à chaque repas (besoin accru du sportif, pas de plafond).
const STARCH_PER_MEAL = { petitdej: 1, dejeuner: 1, diner: 1, encas: 0 };

export interface Gauge {
  id: 'veg' | 'prot' | 'starch' | 'sugar';
  label: string;
  value: number;
  target: number;
  unit: string;
  /** true pour le sucre : la jauge est un maximum, pas un objectif. */
  isMax: boolean;
}

export interface Balance {
  gauges: Gauge[];
  mealsCount: number;
  daysWithMeals: number;
  kcalPerDay: number | null;
}

export function weekBalance(meals: Meal[], treats: Treat[], s: Settings, monday: string): Balance {
  const sum = (f: (m: Meal) => number) => meals.reduce((a, m) => a + f(m), 0);
  const vegK = s.vegPerDay / 5;
  const veg = sum((m) => m.nutri.veg) + treats.reduce((a, t) => a + t.veg, 0);
  const sugar = sum((m) => m.nutri.sugar) + treats.reduce((a, t) => a + t.sugar, 0);
  const kcal = sum((m) => m.nutri.kcal) + treats.reduce((a, t) => a + t.kcal, 0);
  const days = new Set(meals.map((m) => m.date)).size;
  const elapsed = Math.max(1, daysElapsed(monday));
  return {
    mealsCount: meals.length,
    daysWithMeals: days,
    kcalPerDay: days ? kcal / days : null,
    gauges: [
      { id: 'veg', label: 'Légumes et fruits', value: veg, target: sum((m) => VEG_PER_MEAL[m.moment]) * vegK, unit: 'portions', isMax: false },
      { id: 'prot', label: 'Protéines', value: sum((m) => m.nutri.prot), target: sum((m) => PROT_PER_MEAL[m.moment]), unit: 'portions', isMax: false },
      { id: 'starch', label: 'Féculents', value: sum((m) => m.nutri.starch), target: sum((m) => STARCH_PER_MEAL[m.moment]), unit: 'portions', isMax: false },
      { id: 'sugar', label: 'Sucre ajouté', value: sugar, target: s.sugarPerDay * elapsed, unit: 'g', isMax: true },
    ],
  };
}

/** Plaisirs comptés dans le quota (½ pour le maison sucré). */
export const quotaUsed = (treats: Treat[]) => treats.reduce((a, t) => a + t.count, 0);
