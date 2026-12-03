// Plaisirs et règles du quota (cahier des charges §3) :
//   plaisir acheté = 1 ; goûter maison sucré = ½ ; goûter maison fruit et yaourt = 0.
// Le sucre est une estimation par type (modifiable plus tard).
import type { TreatKind } from '../db/types';

export interface TreatDef {
  kind: TreatKind;
  label: string;
  hint: string;
  count: number;
  sugar: number;
  veg: number;
  kcal: number;
}

export const TREATS: TreatDef[] = [
  { kind: 'soda', label: 'Soda', hint: 'canette ≈ 35 g de sucre', count: 1, sugar: 35, veg: 0, kcal: 140 },
  { kind: 'painchoc', label: 'Pain au chocolat', hint: '≈ 10 g de sucre', count: 1, sugar: 10, veg: 0, kcal: 280 },
  { kind: 'croissant', label: 'Croissant', hint: '≈ 5 g de sucre', count: 1, sugar: 5, veg: 0, kcal: 230 },
  { kind: 'gouter', label: 'Goûter', hint: 'biscuits, gâteau acheté', count: 1, sugar: 20, veg: 0, kcal: 250 },
  { kind: 'dessert', label: 'Dessert', hint: 'pâtisserie, glace…', count: 1, sugar: 22, veg: 0, kcal: 300 },
  { kind: 'chocolat', label: 'Chocolat ou bonbons', hint: '≈ 18 g de sucre', count: 1, sugar: 18, veg: 0, kcal: 160 },
  { kind: 'maison-sucre', label: 'Goûter maison sucré', hint: 'banana bread, gâteau', count: 0.5, sugar: 12, veg: 0, kcal: 250 },
  { kind: 'maison-fruit', label: 'Goûter maison fruit et yaourt', hint: 'fruit, yaourt nature', count: 0, sugar: 0, veg: 1, kcal: 150 },
];

export const treatDef = (k: TreatKind) => TREATS.find((t) => t.kind === k);

/** Part du quota pour un dessert noté avec un repas. */
export const DESSERT_COUNT = { achete: 1, maison: 0.5 } as const;
