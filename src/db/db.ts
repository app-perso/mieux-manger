// Base de données locale (IndexedDB via Dexie). Rien ne quitte le téléphone.
// Nom distinct de l'appli trail (« appli-trail ») : les deux applis partagent la même adresse app-perso.github.io.
import Dexie, { type EntityTable } from 'dexie';
import type { LearnedWord, Meal, Settings, Treat } from './types';

export const DB_NAME = 'mon-assiette';

export const db = new Dexie(DB_NAME) as Dexie & {
  meals: EntityTable<Meal, 'id'>;
  treats: EntityTable<Treat, 'id'>;
  words: EntityTable<LearnedWord, 'key'>;
  settings: EntityTable<Settings, 'id'>;
};

db.version(1).stores({
  meals: 'id, date, moment',
  treats: 'id, date, mealId',
  words: 'key',
  settings: 'id',
});

// Repères par défaut (recommandations de santé publique, adaptés à un sportif à gros appétit)
export const DEFAULT_SETTINGS: Settings = {
  id: 'main',
  quota: 5,
  vegPerDay: 5,
  sugarPerDay: 50,
};

db.on('populate', async (tx) => {
  await tx.table('settings').add(DEFAULT_SETTINGS);
});

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await db.settings.get('main')) ?? {}) };
}

export async function updateSettings(patch: Partial<Settings>) {
  const s = await getSettings();
  await db.settings.put({ ...s, ...patch, id: 'main' });
}

export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
