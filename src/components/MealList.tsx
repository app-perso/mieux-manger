// Repas de la semaine, groupés par jour (le plus récent en haut). Un toucher pour modifier.
import type { Meal } from '../db/types';
import { dayTitle } from '../lib/dates';
import { half } from '../lib/format';
import { MOMENTS, mealSummary, momentLabel } from '../lib/meal';

const ORIGIN_LABEL = { maison: 'Fait maison', achete: 'Acheté prêt', dehors: 'Resto, RU' };
const ORDER = Object.fromEntries(MOMENTS.map((m, i) => [m.id, i]));

function balanceHint(m: Meal): string {
  const parts: string[] = [];
  if (m.nutri.veg >= 0.5) parts.push(`légumes ${half(m.nutri.veg)}`);
  if (m.nutri.prot >= 0.5) parts.push('protéines');
  if (m.nutri.starch >= 0.5) parts.push('féculents');
  return parts.join(' · ');
}

export function MealList({ meals, onOpen }: { meals: Meal[]; onOpen: (m: Meal) => void }) {
  const days = [...new Set(meals.map((m) => m.date))].sort().reverse();
  return (
    <>
      {days.map((d) => (
        <div className="list" key={d}>
          <div className="list-head">{dayTitle(d)}</div>
          {meals
            .filter((m) => m.date === d)
            .sort((a, b) => ORDER[a.moment] - ORDER[b.moment])
            .map((m) => (
              <button key={m.id} className="list-row" onClick={() => onOpen(m)}>
                <span className="grow">
                  <span className="title">{momentLabel(m.moment)}</span>
                  <span className="muted small"> · {ORIGIN_LABEL[m.origin]}{m.size !== 'normale' ? ` · ${m.size} assiette` : ''}</span>
                  <div className="sub" style={{ color: 'var(--ink)' }}>{mealSummary(m)}</div>
                  {balanceHint(m) && <div className="sub">{balanceHint(m)}</div>}
                </span>
                <span className="chev" aria-hidden="true" />
              </button>
            ))}
        </div>
      ))}
    </>
  );
}
