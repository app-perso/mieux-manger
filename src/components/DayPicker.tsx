// Choix du jour dans la semaine affichée (les jours à venir sont grisés).
import { dowShort, parseISO, todayISO, weekDays } from '../lib/dates';

export function DayPicker({ monday, value, onChange }: { monday: string; value: string; onChange: (d: string) => void }) {
  const today = todayISO();
  return (
    <div className="days" role="group" aria-label="Jour">
      {weekDays(monday).map((d) => (
        <button key={d} type="button" aria-pressed={d === value} disabled={d > today} onClick={() => onChange(d)}>
          {dowShort(d)}
          <b>{parseISO(d).getDate()}</b>
        </button>
      ))}
    </div>
  );
}
