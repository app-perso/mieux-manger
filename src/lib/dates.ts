// Dates au format AAAA-MM-JJ, en heure locale. La semaine commence le lundi.
const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const parseISO = (s: string) => new Date(`${s}T12:00:00`);

export function addDays(s: string, n: number): string {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function mondayOf(s: string): string {
  const d = parseISO(s);
  return addDays(s, -((d.getDay() + 6) % 7));
}

export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

const DOW = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const dowLong = (s: string) => DOW[parseISO(s).getDay()];
export const dowShort = (s: string) => {
  const l = dowLong(s);
  return l.charAt(0).toUpperCase() + l.slice(1, 3);
};

export function dayTitle(s: string): string {
  const t = todayISO();
  if (s === t) return "Aujourd'hui";
  if (s === addDays(t, -1)) return 'Hier';
  const d = parseISO(s);
  const l = dowLong(s);
  return `${l.charAt(0).toUpperCase() + l.slice(1)} ${d.getDate()}`;
}

export function weekTitle(monday: string): string {
  const cur = mondayOf(todayISO());
  if (monday === cur) return 'Cette semaine';
  if (monday === addDays(cur, -7)) return 'La semaine dernière';
  const a = parseISO(monday);
  const b = parseISO(addDays(monday, 6));
  return a.getMonth() === b.getMonth()
    ? `Du ${a.getDate()} au ${b.getDate()} ${MONTHS[b.getMonth()]}`
    : `Du ${a.getDate()} ${MONTHS[a.getMonth()]} au ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}

/** Nombre de jours de la semaine déjà commencés (7 pour une semaine passée). */
export function daysElapsed(monday: string): number {
  const t = todayISO();
  if (t < monday) return 0;
  const n = Math.round((parseISO(t).getTime() - parseISO(monday).getTime()) / 86_400_000) + 1;
  return Math.min(7, n);
}
