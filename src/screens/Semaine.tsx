// Onglet Semaine : équilibre en jauges, repas notés, plaisirs.
import { useState } from 'react';
import { db, getSettings } from '../db/db';
import type { Meal } from '../db/types';
import { addDays, mondayOf, todayISO, weekTitle } from '../lib/dates';
import { weekBalance } from '../lib/balance';
import { href } from '../lib/router';
import { useLive } from '../lib/useLive';
import { BackupBanner } from '../components/BackupBanner';
import { Gauges } from '../components/Gauges';
import { MealList } from '../components/MealList';
import { MealSheet } from '../components/MealSheet';
import { TreatsCard } from '../components/Treats';
import { IconChevron, IconGear, IconPlus } from '../components/Icons';

export function Semaine({ weekParam }: { weekParam?: string }) {
  const current = mondayOf(todayISO());
  const monday = weekParam && /^\d{4}-\d{2}-\d{2}$/.test(weekParam) ? mondayOf(weekParam) : current;
  const [sheet, setSheet] = useState<{ meal?: Meal } | null>(null);

  const data = useLive(async () => {
    const end = addDays(monday, 6);
    const [meals, treats, settings] = await Promise.all([
      db.meals.where('date').between(monday, end, true, true).toArray(),
      db.treats.where('date').between(monday, end, true, true).toArray(),
      getSettings(),
    ]);
    return { meals, treats, settings };
  }, [monday]);

  if (!data) return <main className="screen" />;
  const { meals, treats, settings } = data;
  const balance = weekBalance(meals, treats, settings, monday);
  const isCurrent = monday === current;

  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">Semaine</h1>
        <a className="icon-btn" href={href('reglages')} aria-label="Réglages">
          <IconGear size={22} />
        </a>
      </header>
      <div className="week-nav">
        <a className="icon-btn" href={href('semaine', addDays(monday, -7))} aria-label="Semaine précédente">
          <IconChevron dir="left" />
        </a>
        <span className="label">{weekTitle(monday)}</span>
        {isCurrent ? (
          <span style={{ width: 44 }} />
        ) : (
          <a className="icon-btn" href={addDays(monday, 7) === current ? href('semaine') : href('semaine', addDays(monday, 7))} aria-label="Semaine suivante">
            <IconChevron dir="right" />
          </a>
        )}
      </div>

      <BackupBanner />
      <Gauges balance={balance} />

      <button className="btn btn-primary btn-block" onClick={() => setSheet({})}>
        <IconPlus size={20} />
        Noter un repas
      </button>

      {meals.length > 0 ? (
        <>
          <div className="section-title">
            <span>Repas</span>
            <span className="muted small" style={{ fontWeight: 400 }}>
              {meals.length} noté{meals.length > 1 ? 's' : ''}
            </span>
          </div>
          <MealList meals={meals} onOpen={(m) => setSheet({ meal: m })} />
        </>
      ) : (
        <p className="hint center">
          Écris ton repas comme tu le dirais : « pâtes au pesto, grosse assiette ».
          <br />
          Pas besoin d'être précis.
        </p>
      )}

      <TreatsCard treats={treats} quota={settings.quota} monday={monday} />

      {sheet && <MealSheet key={sheet.meal?.id ?? 'new'} monday={monday} meal={sheet.meal} onClose={() => setSheet(null)} />}
    </main>
  );
}
