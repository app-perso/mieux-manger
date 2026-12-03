// Comprendre un repas écrit en quelques mots : « pâtes au pesto, grosse assiette ».
// Tout se passe dans le téléphone, sans internet ni IA : on cherche les mots connus du dictionnaire
// (le plus long d'abord : « pomme de terre » avant « pomme »), on additionne leurs apports,
// on applique la taille de l'assiette et on signale les mots inconnus.
import type { LearnedWord, Nutri, Size } from '../../db/types';
import { FOODS, NUMBER_WORDS, OUTSIDE_WORDS, SIZE_WORDS, STOP_WORDS, type Row } from './dictionary';

export type Field = 'entree' | 'plat' | 'dessert' | 'seul';

export const ZERO: Nutri = { veg: 0, prot: 0, starch: 0, sugar: 0, kcal: 0 };

export const SIZE_FACTOR: Record<Size, number> = { petite: 0.7, normale: 1, grosse: 1.5 };
/** Une entrée est une petite portion. */
const ENTREE_FACTOR = 0.6;

export function addN(a: Nutri, b: Nutri, k = 1): Nutri {
  return { veg: a.veg + b.veg * k, prot: a.prot + b.prot * k, starch: a.starch + b.starch * k, sugar: a.sugar + b.sugar * k, kcal: a.kcal + b.kcal * k };
}
export const scaleN = (a: Nutri, k: number): Nutri => addN(ZERO, a, k);

/** Minuscules, sans accents, sans pluriel simple. Sert à comparer les mots. */
export function norm(word: string): string {
  let w = word
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  if (w.length > 3 && /[sx]$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1);
  return w;
}

/** Découpe un texte en mots (on garde le mot d'origine pour l'affichage). */
export function tokenize(text: string): { raw: string; n: string }[] {
  return text
    .replace(/[’'`]/g, ' ')
    .split(/[^0-9A-Za-zÀ-ÖØ-öø-ÿœŒæÆ&.,]+|(?<!\d)[.,]|[.,](?!\d)/)
    .filter(Boolean)
    .map((raw) => ({ raw, n: norm(raw) }));
}

interface Entry {
  tokens: string[];
  label: string;
  nutri: Nutri;
  unit: boolean;
  ctx: '' | 'D' | 'P';
  outside: boolean;
  learned: boolean;
}

function rowToEntries(row: Row): Entry[] {
  const [keys, veg, prot, starch, sugar, kcal, opts = ''] = row;
  const all = keys.split('|');
  const label = all[0].charAt(0).toUpperCase() + all[0].slice(1);
  const ctx = opts.includes('D') ? 'D' : opts.includes('P') ? 'P' : '';
  return all.map((k) => ({
    tokens: tokenize(k).map((t) => t.n),
    label,
    nutri: { veg, prot, starch, sugar, kcal },
    unit: opts.includes('u'),
    ctx,
    outside: opts.includes('R'),
    learned: false,
  }));
}

const BASE: Entry[] = FOODS.flatMap(rowToEntries);
const STOP = new Set(STOP_WORDS.map(norm));
const OUTSIDE = OUTSIDE_WORDS.map((w) => tokenize(w).map((t) => t.n).join(' '));
const SIZES = new Map(Object.entries(SIZE_WORDS).map(([k, v]) => [norm(k), v]));
const NUMBERS = new Map(Object.entries(NUMBER_WORDS).map(([k, v]) => [norm(k), v]));

let cache: { words: LearnedWord[] | undefined; index: Map<string, Entry[]> } | null = null;

function indexFor(words: LearnedWord[] | undefined): Map<string, Entry[]> {
  if (cache && cache.words === words) return cache.index;
  const index = new Map<string, Entry[]>();
  const learned: Entry[] = (words ?? []).map((w) => ({
    tokens: w.key.split(' '),
    label: w.label,
    nutri: w.nutri,
    unit: false,
    ctx: '',
    outside: false,
    learned: true,
  }));
  for (const e of [...learned, ...BASE]) {
    if (!e.tokens.length) continue;
    const list = index.get(e.tokens[0]) ?? [];
    list.push(e);
    index.set(e.tokens[0], list);
  }
  // Le plus long d'abord, puis les mots appris avant le dictionnaire
  for (const list of index.values()) list.sort((a, b) => b.tokens.length - a.tokens.length || Number(b.learned) - Number(a.learned));
  cache = { words, index };
  return index;
}

export interface Item {
  label: string; // mots tels que tu les as écrits
  name: string; // nom dans le dictionnaire
  qty: number;
  nutri: Nutri; // pour la quantité, avant la taille de l'assiette
}

export interface ParsedField {
  items: Item[];
  unknown: string[];
  size?: Size; // taille lue dans le texte (« grosse assiette »)
  outside: boolean; // le texte indique un repas pris dehors
  nutri: Nutri; // total, taille de l'assiette comprise
  generic: boolean; // rien de reconnu : estimation moyenne
}

/** Valeurs moyennes quand aucun mot n'est reconnu (on ne bloque jamais la saisie). */
export const GENERIC: Record<Field, Nutri> = {
  entree: { veg: 1, prot: 0, starch: 0, sugar: 0, kcal: 120 },
  plat: { veg: 0.5, prot: 1, starch: 1, sugar: 0, kcal: 600 },
  dessert: { veg: 0, prot: 0, starch: 0, sugar: 15, kcal: 200 },
  seul: { veg: 0, prot: 0.3, starch: 0.5, sugar: 5, kcal: 300 },
};

function pick(list: Entry[], toks: string[], i: number, field: Field): Entry | undefined {
  const wantD = field === 'dessert' || field === 'seul';
  const fits = (e: Entry) => e.tokens.every((t, k) => toks[i + k] === t);
  const matches = list.filter(fits);
  if (!matches.length) return undefined;
  const len = matches[0].tokens.length;
  const best = matches.filter((e) => e.tokens.length === len);
  const learned = best.find((e) => e.learned);
  if (learned) return learned;
  return best.find((e) => e.ctx === (wantD ? 'D' : 'P')) ?? best.find((e) => e.ctx === '') ?? best[0];
}

export function parseField(text: string, field: Field, size: Size, words?: LearnedWord[], sizeLocked = false): ParsedField {
  const toks = tokenize(text);
  const n = toks.map((t) => t.n);
  const index = indexFor(words);
  const items: Item[] = [];
  const unknown: string[] = [];
  let pending: string[] = [];
  let qty: number | null = null;
  let readSize: Size | undefined;
  const joined = ` ${n.join(' ')} `;
  const outside = OUTSIDE.some((w) => joined.includes(` ${w} `));

  const flush = () => {
    if (pending.length) unknown.push(pending.join(' '));
    pending = [];
  };

  for (let i = 0; i < toks.length; ) {
    const e = pick(index.get(n[i]) ?? [], n, i, field);
    if (e) {
      flush();
      const words = toks.slice(i, i + e.tokens.length).map((t) => t.raw);
      const head = toks[i].raw;
      // « œufs » sans nombre : on compte 2 ; « 3 œufs » : 3 ; « yaourt aux fruits » : 1
      const plural = /[sx]$/i.test(head) && head.length > 3;
      const q = e.unit ? (qty ?? (plural ? 2 : 1)) : (qty ?? 1);
      items.push({ label: words.join(' '), name: e.label, qty: q, nutri: scaleN(e.nutri, q) });
      qty = null;
      i += e.tokens.length;
      continue;
    }
    const t = n[i];
    if (/^\d+([.,]\d+)?$/.test(t)) {
      flush();
      qty = Math.min(10, Number(t.replace(',', '.')));
    } else if (NUMBERS.has(t) && i + 1 < toks.length && index.has(n[i + 1])) {
      flush();
      qty = NUMBERS.get(t)!;
    } else if (SIZES.has(t)) {
      flush();
      readSize = SIZES.get(t);
    } else if (STOP.has(t) || t.length < 2) {
      flush();
    } else {
      pending.push(toks[i].raw);
    }
    i++;
  }
  flush();

  const effectiveSize = sizeLocked ? size : (readSize ?? size);
  const factor = field === 'entree' ? ENTREE_FACTOR : field === 'dessert' ? 1 : SIZE_FACTOR[effectiveSize];
  let total = items.reduce((acc, it) => addN(acc, it.nutri), ZERO);
  const generic = text.trim() !== '' && items.length === 0;
  if (generic) total = GENERIC[field];
  return { items, unknown, size: readSize, outside, nutri: scaleN(total, factor), generic };
}

/** Choix rapides pour un mot inconnu (valeurs pour une portion normale). */
export const UNKNOWN_CHOICES: { label: string; nutri: Nutri }[] = [
  { label: 'Un plat complet', nutri: { veg: 0.5, prot: 1, starch: 1, sugar: 0, kcal: 600 } },
  { label: 'Des légumes ou des fruits', nutri: { veg: 1, prot: 0, starch: 0, sugar: 0, kcal: 60 } },
  { label: 'Viande, poisson, œufs', nutri: { veg: 0, prot: 1, starch: 0, sugar: 0, kcal: 250 } },
  { label: 'Un féculent', nutri: { veg: 0, prot: 0, starch: 1, sugar: 0, kcal: 350 } },
  { label: 'Quelque chose de sucré', nutri: { veg: 0, prot: 0, starch: 0, sugar: 15, kcal: 200 } },
  { label: 'Rien de tout ça', nutri: { veg: 0, prot: 0, starch: 0, sugar: 0, kcal: 80 } },
];

export const learnedKey = (phrase: string) =>
  tokenize(phrase)
    .map((t) => t.n)
    .join(' ');
