// Modèle de données de l'appli (tout reste dans le téléphone).

/** Apports estimés : portions de légumes et fruits, de protéines, de féculents, grammes de sucre ajouté, calories. */
export interface Nutri {
  veg: number;
  prot: number;
  starch: number;
  sugar: number;
  kcal: number;
}

export type Moment = 'petitdej' | 'dejeuner' | 'diner' | 'encas';
export type Origin = 'maison' | 'achete' | 'dehors';
export type Size = 'petite' | 'normale' | 'grosse';

export interface Meal {
  id: string;
  date: string; // AAAA-MM-JJ
  moment: Moment;
  origin: Origin;
  size: Size; // taille de l'assiette (plat principal)
  entree?: string; // absent = « pas d'entrée »
  plat: string;
  dessert?: string; // absent = « pas de dessert »
  /** Le dessert compte comme un plaisir (son sucre passe alors dans la liste des plaisirs). */
  dessertTreat?: 'achete' | 'maison';
  auto: Nutri; // ce que l'appli a déduit des mots
  nutri: Nutri; // valeurs retenues (corrigées ou non)
  corrected: boolean;
  createdAt: string;
}

export type TreatKind = 'soda' | 'painchoc' | 'croissant' | 'gouter' | 'dessert' | 'chocolat' | 'maison-sucre' | 'maison-fruit' | 'dessert-repas';

export interface Treat {
  id: string;
  date: string;
  kind: TreatKind;
  count: number; // part du quota : 1, 0,5 ou 0
  sugar: number; // g de sucre ajouté estimé
  veg: number;
  kcal: number;
  mealId?: string; // dessert noté avec un repas
  label?: string;
  createdAt: string;
}

/** Mot inconnu que tu as classé une fois : l'appli s'en souvient. */
export interface LearnedWord {
  key: string; // mot normalisé
  label: string;
  nutri: Nutri;
}

export interface Settings {
  id: 'main';
  quota: number; // plaisirs par semaine
  vegPerDay: number; // portions de légumes et fruits par jour
  sugarPerDay: number; // g de sucre ajouté par jour, au maximum
  lastBackupAt?: string;
}
