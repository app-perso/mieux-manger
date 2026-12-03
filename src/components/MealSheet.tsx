// Noter (ou modifier) un repas en quelques mots : « pâtes au pesto, grosse assiette ».
// L'appli montre ce qu'elle a compris ; un toucher permet de corriger.
import { useMemo, useState } from 'react';
import { db, newId } from '../db/db';
import type { Meal, Moment, Nutri, Origin, Size } from '../db/types';
import { analyzeMeal, defaultMoment, isMain, MOMENTS, momentLabel } from '../lib/meal';
import { addN, learnedKey, UNKNOWN_CHOICES, ZERO, type ParsedField } from '../lib/food/parse';
import { DESSERT_COUNT } from '../lib/treats';
import { half, kcal, num } from '../lib/format';
import { useLive } from '../lib/useLive';
import { toast } from '../lib/toast';
import { DayPicker } from './DayPicker';
import { IconCheck } from './Icons';
import { Sheet } from './Sheet';
import { defaultDay } from './Treats';

const SIZES: { id: Size; label: string }[] = [
  { id: 'petite', label: 'Petite' },
  { id: 'normale', label: 'Normale' },
  { id: 'grosse', label: 'Grosse' },
];
const ORIGINS: { id: Origin; label: string }[] = [
  { id: 'maison', label: 'Fait maison' },
  { id: 'achete', label: 'Acheté prêt' },
  { id: 'dehors', label: 'Resto, RU' },
];

const PLACEHOLDER: Record<Moment, string> = {
  petitdej: 'pain, beurre, confiture, jus d’orange',
  dejeuner: 'pâtes au pesto, grosse assiette',
  diner: 'poulet, riz, courgettes',
  encas: 'banane et yaourt',
};

const SUGARY = 12; // g : au-delà, on propose de compter le dessert comme un plaisir

function Check({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" className="check" role="checkbox" aria-checked={on} onClick={onToggle}>
      <span className="box">{on && <IconCheck size={15} />}</span>
      {label}
    </button>
  );
}

function Segmented<T extends string>({ items, value, onChange, label }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {items.map((it) => (
        <button key={it.id} type="button" aria-pressed={it.id === value} onClick={() => onChange(it.id)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}

function Understood({ f }: { f?: ParsedField }) {
  if (!f || (!f.items.length && !f.unknown.length)) return null;
  return (
    <div className="understood" aria-label="Ce que l'appli a compris">
      {f.items.map((it, i) => (
        <span key={i} className="chip ok">
          <IconCheck size={14} />
          {it.label.charAt(0).toUpperCase() + it.label.slice(1)}
          {it.qty !== 1 ? ` ×${num(it.qty)}` : ''}
        </span>
      ))}
      {f.unknown.map((u) => (
        <span key={u} className="chip ask">
          {u} ?
        </span>
      ))}
    </div>
  );
}

function Stepper({ label, value, step, unit, onChange }: { label: string; value: number; step: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <span>{label}</span>
      <span className="ctrl">
        <button type="button" aria-label={`Moins de ${label}`} onClick={() => onChange(Math.max(0, value - step))}>
          −
        </button>
        <output>{unit === 'g' ? `${num(Math.round(value))} g` : half(value)}</output>
        <button type="button" aria-label={`Plus de ${label}`} onClick={() => onChange(value + step)}>
          +
        </button>
      </span>
    </div>
  );
}

const clampN = (n: Nutri): Nutri => ({ veg: Math.max(0, n.veg), prot: Math.max(0, n.prot), starch: Math.max(0, n.starch), sugar: Math.max(0, n.sugar), kcal: Math.max(0, n.kcal) });
const isZero = (n: Nutri) => Object.values(n).every((v) => Math.abs(v) < 0.01);

export function MealSheet({ monday, meal, onClose }: { monday: string; meal?: Meal; onClose: () => void }) {
  const words = useLive(() => db.words.toArray());
  const [date, setDate] = useState(meal?.date ?? defaultDay(monday));
  const [moment, setMoment] = useState<Moment>(meal?.moment ?? defaultMoment());
  const [origin, setOrigin] = useState<Origin>(meal?.origin ?? 'maison');
  const [originTouched, setOriginTouched] = useState(!!meal);
  const [size, setSize] = useState<Size>(meal?.size ?? 'normale');
  const [sizeLocked, setSizeLocked] = useState(false);
  const [entree, setEntree] = useState(meal?.entree ?? '');
  const [noEntree, setNoEntree] = useState(meal ? meal.entree === undefined : true);
  const [plat, setPlat] = useState(meal?.plat ?? '');
  const [dessert, setDessert] = useState(meal?.dessert ?? '');
  const [noDessert, setNoDessert] = useState(meal ? meal.dessert === undefined : true);
  // null = l'appli décide (dessert sucré → plaisir) ; sinon ton choix
  const [treatChoice, setTreatChoice] = useState<'none' | 'achete' | 'maison' | null>(meal ? (meal.dessertTreat ?? 'none') : null);
  const [delta, setDelta] = useState<Nutri>(meal && meal.corrected ? addN(meal.nutri, meal.auto, -1) : ZERO);
  const [adjust, setAdjust] = useState(false);
  const [showKcal, setShowKcal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const main = isMain(moment);
  const hasDessert = main && !noDessert && dessert.trim() !== '';

  // Analyse sans plaisir, pour savoir si le dessert est sucré
  const base = useMemo(
    () => analyzeMeal({ moment, size, sizeLocked, entree: main && !noEntree ? entree : undefined, plat, dessert: hasDessert ? dessert : undefined }, words),
    [moment, size, sizeLocked, main, noEntree, entree, plat, hasDessert, dessert, words],
  );
  const autoTreat: 'achete' | 'maison' | undefined = hasDessert && base.dessert.sugar >= SUGARY ? (origin === 'maison' ? 'maison' : 'achete') : undefined;
  const dessertTreat = !hasDessert ? undefined : treatChoice === null ? autoTreat : treatChoice === 'none' ? undefined : treatChoice;
  const a = useMemo(
    () => analyzeMeal({ moment, size, sizeLocked, entree: main && !noEntree ? entree : undefined, plat, dessert: hasDessert ? dessert : undefined, dessertTreat }, words),
    [moment, size, sizeLocked, main, noEntree, entree, plat, hasDessert, dessert, dessertTreat, words],
  );
  const effOrigin: Origin = !originTouched && a.outside ? 'dehors' : origin;
  const final = clampN(addN(a.meal, delta));
  const filled = plat.trim() !== '' || (main && !noEntree && entree.trim() !== '') || hasDessert;

  const learn = async (phrase: string, nutri: Nutri) => {
    await db.words.put({ key: learnedKey(phrase), label: phrase, nutri });
    toast(`« ${phrase} » : c'est noté, je m'en souviendrai`);
  };

  const save = async () => {
    const id = meal?.id ?? newId();
    const record: Meal = {
      id,
      date,
      moment,
      origin: effOrigin,
      size: a.size,
      entree: main && !noEntree && entree.trim() ? entree.trim() : undefined,
      plat: plat.trim(),
      dessert: hasDessert ? dessert.trim() : undefined,
      dessertTreat,
      auto: a.meal,
      nutri: final,
      corrected: !isZero(delta),
      createdAt: meal?.createdAt ?? new Date().toISOString(),
    };
    const treatId = `dessert-${id}`;
    await db.transaction('rw', db.meals, db.treats, async () => {
      await db.meals.put(record);
      if (dessertTreat) {
        await db.treats.put({
          id: treatId,
          date,
          kind: 'dessert-repas',
          label: `Dessert du ${momentLabel(moment).toLowerCase()}`,
          count: DESSERT_COUNT[dessertTreat],
          sugar: a.dessert.sugar,
          veg: a.dessert.veg,
          kcal: a.dessert.kcal,
          mealId: id,
          createdAt: record.createdAt,
        });
      } else {
        await db.treats.delete(treatId);
      }
    });
    toast(meal ? 'Repas modifié' : 'Repas noté');
    onClose();
  };

  const remove = async () => {
    if (!meal) return;
    await db.transaction('rw', db.meals, db.treats, async () => {
      await db.meals.delete(meal.id);
      await db.treats.delete(`dessert-${meal.id}`);
    });
    toast('Repas supprimé');
    onClose();
  };

  const setD = (k: keyof Nutri) => (v: number) => setDelta((d) => ({ ...d, [k]: v - a.meal[k] }));

  return (
    <Sheet title={meal ? 'Modifier le repas' : 'Noter un repas'} onClose={onClose} action={{ label: 'OK', onClick: () => void save(), disabled: !filled }}>
      <Segmented items={MOMENTS} value={moment} onChange={setMoment} label="Moment" />
      <DayPicker monday={monday} value={date} onChange={setDate} />

      {main && (
        <div className="field">
          <div className="field-head">
            <label htmlFor="f-entree">Entrée</label>
            <Check on={noEntree} label="Pas d'entrée" onToggle={() => setNoEntree((v) => !v)} />
          </div>
          {!noEntree && (
            <>
              <input id="f-entree" className="text-input" value={entree} onChange={(e) => setEntree(e.target.value)} placeholder="carottes râpées" autoComplete="off" />
              <Understood f={a.fields.entree} />
            </>
          )}
        </div>
      )}

      <div className="field">
        <div className="field-head">
          <label htmlFor="f-plat">{main ? 'Plat' : "Ce que j'ai mangé"}</label>
        </div>
        <textarea
          id="f-plat"
          className="text-input"
          rows={2}
          value={plat}
          onChange={(e) => setPlat(e.target.value)}
          placeholder={PLACEHOLDER[moment]}
          autoComplete="off"
          autoFocus={!meal}
        />
        <Understood f={a.fields.plat ?? a.fields.seul} />
        <Segmented
          items={SIZES}
          value={a.size}
          onChange={(v) => {
            setSize(v);
            setSizeLocked(true);
          }}
          label="Taille de l'assiette"
        />
      </div>

      {main && (
        <div className="field">
          <div className="field-head">
            <label htmlFor="f-dessert">Dessert</label>
            <Check on={noDessert} label="Pas de dessert" onToggle={() => setNoDessert((v) => !v)} />
          </div>
          {!noDessert && (
            <>
              <input id="f-dessert" className="text-input" value={dessert} onChange={(e) => setDessert(e.target.value)} placeholder="yaourt et une pomme" autoComplete="off" />
              <Understood f={a.fields.dessert} />
              {hasDessert && (
                <>
                  <Check
                    on={!!dessertTreat}
                    label={dessertTreat ? `Compte comme un plaisir (${dessertTreat === 'maison' ? '½, fait maison' : '1, acheté'})` : 'Compter comme un plaisir'}
                    onToggle={() => setTreatChoice(dessertTreat ? 'none' : origin === 'maison' ? 'maison' : 'achete')}
                  />
                  {dessertTreat && (
                    <Segmented
                      items={[
                        { id: 'achete', label: 'Acheté · 1' },
                        { id: 'maison', label: 'Fait maison · ½' },
                      ]}
                      value={dessertTreat}
                      onChange={(v) => setTreatChoice(v)}
                      label="Dessert acheté ou fait maison"
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}

      {a.unknown.length > 0 && (
        <div className="field">
          <span className="field-label">Je ne connais pas encore</span>
          {a.unknown.map((u) => (
            <div key={u} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span>
                « <b>{u}</b> », c'est plutôt :
              </span>
              <div className="chips">
                {UNKNOWN_CHOICES.map((c) => (
                  <button key={c.label} type="button" className="chip" onClick={() => void learn(u, c.nutri)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <span className="hint" style={{ padding: 0 }}>
            Sans réponse, j'utilise une estimation moyenne.
          </span>
        </div>
      )}

      <div className="field">
        <span className="field-label">Mon repas compte pour</span>
        <Segmented items={ORIGINS} value={effOrigin} onChange={(v) => (setOrigin(v), setOriginTouched(true))} label="Origine du repas" />
        <div className="nutri" aria-label="Estimation">
          <div>
            <b>{half(final.veg)}</b>
            <span>légumes, fruits</span>
          </div>
          <div>
            <b>{half(final.prot)}</b>
            <span>protéines</span>
          </div>
          <div>
            <b>{half(final.starch)}</b>
            <span>féculents</span>
          </div>
          <div>
            <b>{num(Math.round(final.sugar))} g</b>
            <span>sucre ajouté</span>
          </div>
        </div>
        {dessertTreat && <span className="hint" style={{ padding: 0 }}>Le sucre du dessert (≈ {num(Math.round(a.dessert.sugar))} g) est compté avec les plaisirs.</span>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button type="button" className="btn btn-plain" style={{ paddingLeft: 0 }} onClick={() => setAdjust((v) => !v)}>
            {adjust ? 'Fermer' : 'Corriger'}
          </button>
          <button type="button" className="kcal-toggle" onClick={() => setShowKcal((v) => !v)}>
            {showKcal ? kcal(final.kcal) : 'kcal'}
          </button>
        </div>
        {adjust && (
          <div>
            <Stepper label="Légumes et fruits" value={final.veg} step={0.5} onChange={setD('veg')} />
            <Stepper label="Protéines" value={final.prot} step={0.5} onChange={setD('prot')} />
            <Stepper label="Féculents" value={final.starch} step={0.5} onChange={setD('starch')} />
            <Stepper label="Sucre ajouté" value={final.sugar} step={5} unit="g" onChange={setD('sugar')} />
            {!isZero(delta) && (
              <button type="button" className="btn btn-plain" style={{ paddingLeft: 0 }} onClick={() => setDelta(ZERO)}>
                Revenir à l'estimation
              </button>
            )}
          </div>
        )}
        <span className="hint" style={{ padding: 0 }}>
          Portions estimées d'après tes mots. 1 portion de légumes ≈ 80 à 100 g.
        </span>
      </div>

      <button className="btn btn-primary btn-block" disabled={!filled} onClick={() => void save()}>
        {meal ? 'Enregistrer' : 'Noter ce repas'}
      </button>
      {meal &&
        (confirmDelete ? (
          <button className="btn btn-danger btn-block" onClick={() => void remove()}>
            Confirmer la suppression
          </button>
        ) : (
          <button className="btn btn-danger btn-block" onClick={() => setConfirmDelete(true)}>
            Supprimer ce repas
          </button>
        ))}
    </Sheet>
  );
}
