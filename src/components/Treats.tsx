// Plaisirs de la semaine : quota en pastilles, liste avec le jour, ajout par le bouton +, suppression.
import { useState } from 'react';
import { db, newId } from '../db/db';
import type { Meal, Treat } from '../db/types';
import { addDays, dayTitle, todayISO } from '../lib/dates';
import { num } from '../lib/format';
import { quotaUsed } from '../lib/balance';
import { TREATS, treatDef } from '../lib/treats';
import { toast } from '../lib/toast';
import { DayPicker } from './DayPicker';
import { IconPlus, IconTrash } from './Icons';
import { Sheet } from './Sheet';

function Dots({ used, quota }: { used: number; quota: number }) {
  const n = Math.max(quota, Math.ceil(used));
  return (
    <div className="dots" aria-label={`${num(used)} plaisirs sur ${quota}`}>
      {Array.from({ length: n }, (_, i) => {
        const fill = Math.max(0, Math.min(1, used - i));
        const cls = i >= quota ? 'extra' : fill >= 1 ? 'full' : fill > 0 ? 'half' : '';
        return <span key={i} className={`dot ${cls}`} />;
      })}
    </div>
  );
}

/** Aujourd'hui si la semaine affichée est la semaine en cours, sinon son dimanche. */
export function defaultDay(monday: string) {
  const today = todayISO();
  const sunday = addDays(monday, 6);
  return today >= monday && today <= sunday ? today : sunday < today ? sunday : monday;
}

const countLabel = (c: number) => (c === 1 ? '1' : c === 0.5 ? '½' : '0');

export function treatLabel(t: Treat) {
  return t.label ?? treatDef(t.kind)?.label ?? 'Plaisir';
}

export function TreatsCard({ treats, quota, monday }: { treats: Treat[]; quota: number; monday: string }) {
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const used = quotaUsed(treats);
  const sorted = [...treats].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  const remove = async (t: Treat) => {
    await db.transaction('rw', db.treats, db.meals, async () => {
      await db.treats.delete(t.id);
      // Dessert noté avec un repas : il redevient un simple dessert du repas
      if (t.mealId) {
        const m = await db.meals.get(t.mealId);
        const back = (n: Meal['nutri']) => ({ ...n, sugar: n.sugar + t.sugar, veg: n.veg + t.veg, kcal: n.kcal + t.kcal });
        if (m) await db.meals.put({ ...m, dessertTreat: undefined, auto: back(m.auto), nutri: back(m.nutri) });
      }
    });
    setConfirm(null);
    toast('Plaisir supprimé');
  };

  return (
    <>
      <div className="section-title">
        <span>Plaisirs</span>
        <button className="icon-btn tinted" aria-label="Ajouter un plaisir" onClick={() => setAdding(true)} style={{ width: 36, height: 36 }}>
          <IconPlus size={20} />
        </button>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="gauge-top" style={{ margin: 0 }}>
          <span className="gauge-label">
            {num(used)} sur {quota} cette semaine
          </span>
        </div>
        <Dots used={used} quota={quota} />
        <div className="gauge-note">
          {used > quota
            ? 'Un peu plus que prévu : pas grave, on vise la semaine prochaine.'
            : used === quota
              ? 'Quota atteint. Les goûters maison fruit et yaourt ne comptent pas.'
              : 'Acheté = 1 · goûter maison sucré = ½ · fruit et yaourt maison = 0'}
        </div>
      </div>
      {sorted.length > 0 && (
        <div className="list">
          {sorted.map((t) => (
            <div className="list-row" key={t.id}>
              <span className="grow">
                <span className="title">{treatLabel(t)}</span>
                <div className="sub">
                  {dayTitle(t.date)} · {t.sugar > 0 ? `≈ ${num(t.sugar)} g de sucre` : 'sans sucre ajouté'}
                </div>
              </span>
              <span className="count-badge" title="Part du quota">
                {countLabel(t.count)}
              </span>
              {confirm === t.id ? (
                <button className="btn btn-danger" style={{ minHeight: 36, padding: '0 6px', fontSize: 15 }} onClick={() => void remove(t)}>
                  Supprimer
                </button>
              ) : (
                <button className="icon-btn" style={{ color: 'var(--muted)', width: 36, height: 36 }} aria-label="Supprimer" onClick={() => setConfirm(t.id)}>
                  <IconTrash size={19} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {adding && <TreatSheet monday={monday} onClose={() => setAdding(false)} />}
    </>
  );
}

function TreatSheet({ monday, onClose }: { monday: string; onClose: () => void }) {
  const [date, setDate] = useState(defaultDay(monday));
  const bought = TREATS.filter((t) => t.count === 1);
  const home = TREATS.filter((t) => t.count < 1);

  const add = async (kind: Treat['kind']) => {
    const def = treatDef(kind)!;
    await db.treats.add({ id: newId(), date, kind, count: def.count, sugar: def.sugar, veg: def.veg, kcal: def.kcal, createdAt: new Date().toISOString() });
    toast(`${def.label} ajouté`);
    onClose();
  };

  return (
    <Sheet title="Un plaisir" onClose={onClose}>
      <DayPicker monday={monday} value={date} onChange={setDate} />
      <div className="field-label" style={{ padding: '4px 4px 0' }}>
        Acheté · compte 1
      </div>
      <div className="tiles">
        {bought.map((t) => (
          <button key={t.kind} className="tile" onClick={() => void add(t.kind)}>
            <b>{t.label}</b>
            <span>{t.hint}</span>
          </button>
        ))}
      </div>
      <div className="field-label" style={{ padding: '4px 4px 0' }}>
        Goûter maison
      </div>
      <div className="tiles">
        {home.map((t) => (
          <button key={t.kind} className="tile" onClick={() => void add(t.kind)}>
            <b>{t.label.replace('Goûter maison ', '').replace(/^./, (c) => c.toUpperCase())}</b>
            <span>{t.count === 0.5 ? 'compte ½ · ' : 'compte 0 · '}{t.hint}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}
