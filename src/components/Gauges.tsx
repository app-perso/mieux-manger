// Jauges d'équilibre de la semaine. Calories cachées : un toucher sur « kcal » les affiche.
import { useState } from 'react';
import type { Balance, Gauge } from '../lib/balance';
import { half, num } from '../lib/format';

function note(g: Gauge): string {
  if (g.isMax) {
    if (g.value > g.target) return 'Au-dessus du repère : on vise un peu moins de sucré';
    return `Repère : moins de ${num(g.target)} g à ce jour`;
  }
  if (g.target === 0) return '';
  if (g.value >= g.target) return 'Repère atteint pour tes repas notés';
  return `Repère ≈ ${half(g.target)} pour tes repas notés`;
}

export function Gauges({ balance }: { balance: Balance }) {
  const [showKcal, setShowKcal] = useState(false);
  const empty = balance.mealsCount === 0;
  return (
    <div className="card">
      <div className="gauge-top" style={{ marginBottom: 14 }}>
        <span className="gauge-label" style={{ fontSize: 17 }}>
          Équilibre
        </span>
        <button className="kcal-toggle" aria-pressed={showKcal} onClick={() => setShowKcal((v) => !v)}>
          kcal
        </button>
      </div>
      <div className="gauges">
        {balance.gauges.map((g) => {
          const ratio = g.target > 0 ? g.value / g.target : g.value > 0 ? 1 : 0;
          const width = `${Math.min(100, Math.round(ratio * 100))}%`;
          const over = g.isMax && g.value > g.target;
          return (
            <div key={g.id}>
              <div className="gauge-top">
                <span className="gauge-label">{g.label}</span>
                <span className="gauge-value">
                  {g.isMax ? `≈ ${num(Math.round(g.value))} g` : `≈ ${half(g.value)} ${g.unit}`}
                </span>
              </div>
              <div className={`bar${g.isMax ? ' max' : ''}${over ? ' over' : ''}`} role="meter" aria-valuenow={g.value} aria-valuemax={g.target} aria-label={g.label}>
                <span style={{ width }} />
              </div>
              {!empty && <div className="gauge-note">{note(g)}</div>}
            </div>
          );
        })}
      </div>
      {empty && <p className="gauge-note" style={{ marginTop: 12 }}>Note tes repas : les jauges se remplissent au fil de la semaine.</p>}
      {showKcal && (
        <div className="kcal-line">
          {balance.kcalPerDay === null
            ? 'Pas encore de repas noté cette semaine.'
            : `≈ ${num(Math.round(balance.kcalPerDay / 50) * 50)} kcal par jour en moyenne, sur les ${balance.daysWithMeals} jour${balance.daysWithMeals > 1 ? 's' : ''} notés. Une estimation, juste pour info.`}
        </div>
      )}
    </div>
  );
}
