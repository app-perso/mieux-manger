// Réglages : quota de plaisirs, repères, mots appris, sauvegarde et restauration.
import { useRef, useState } from 'react';
import { db, DEFAULT_SETTINGS, getSettings, updateSettings } from '../db/db';
import { exportBackup, readBackupFile, restoreBackup, summarize, type BackupFile } from '../lib/backup';
import { num } from '../lib/format';
import { href } from '../lib/router';
import { toast } from '../lib/toast';
import { useLive } from '../lib/useLive';
import { IconChevron, IconTrash } from '../components/Icons';

function Row({ label, sub, value, step, min, max, unit, onChange }: { label: string; sub: string; value: number; step: number; min: number; max: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <div className="list-row">
      <span className="grow">
        <span className="title">{label}</span>
        <div className="sub">{sub}</div>
      </span>
      <span className="stepper">
        <span className="ctrl">
          <button type="button" aria-label={`Moins : ${label}`} onClick={() => onChange(Math.max(min, value - step))}>
            −
          </button>
          <output>
            {num(value)}
            {unit ?? ''}
          </output>
          <button type="button" aria-label={`Plus : ${label}`} onClick={() => onChange(Math.min(max, value + step))}>
            +
          </button>
        </span>
      </span>
    </div>
  );
}

export function Reglages() {
  const s = useLive(getSettings);
  const words = useLive(() => db.words.toArray());
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [busy, setBusy] = useState(false);
  if (!s) return <main className="screen" />;

  const onExport = async () => {
    setBusy(true);
    try {
      const r = await exportBackup();
      if (r !== 'cancelled') toast('Sauvegarde prête');
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      setPending(await readBackupFile(f));
    } catch (e) {
      toast((e as Error).message);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onRestore = async (mode: 'replace' | 'merge') => {
    if (!pending) return;
    await restoreBackup(pending, mode);
    setPending(null);
    toast('Sauvegarde restaurée');
  };

  const last = s.lastBackupAt ? new Date(s.lastBackupAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const sum = pending ? summarize(pending) : null;

  return (
    <main className="screen">
      <div>
        <a className="btn btn-plain" href={href('semaine')} style={{ paddingLeft: 0 }}>
          <IconChevron dir="left" /> Semaine
        </a>
      </div>
      <header className="screen-head" style={{ paddingTop: 0 }}>
        <h1 className="screen-title">Réglages</h1>
      </header>

      <div className="list">
        <div className="list-head">Repères</div>
        <Row label="Plaisirs par semaine" sub="Quota · 5 par défaut" value={s.quota} step={0.5} min={0} max={21} onChange={(v) => void updateSettings({ quota: v })} />
        <Row label="Légumes et fruits" sub="Portions par jour · repère 5" value={s.vegPerDay} step={1} min={1} max={10} onChange={(v) => void updateSettings({ vegPerDay: v })} />
        <Row label="Sucre ajouté" sub="Max par jour · repère 50 g" value={s.sugarPerDay} step={5} min={10} max={100} unit=" g" onChange={(v) => void updateSettings({ sugarPerDay: v })} />
        {(s.quota !== DEFAULT_SETTINGS.quota || s.vegPerDay !== DEFAULT_SETTINGS.vegPerDay || s.sugarPerDay !== DEFAULT_SETTINGS.sugarPerDay) && (
          <button className="list-row" style={{ color: 'var(--green)' }} onClick={() => void updateSettings({ quota: 5, vegPerDay: 5, sugarPerDay: 50 })}>
            Revenir aux repères conseillés
          </button>
        )}
      </div>
      <p className="hint">
        Repères de santé publique (Santé publique France, OMS) : au moins 5 portions de légumes et fruits par jour, une source de protéines à chaque repas principal, un féculent à chaque repas (sans limite pour un sportif), sucre ajouté sous 10 % de l'énergie. Toutes les valeurs de l'appli sont des estimations.
      </p>

      <div className="list">
        <div className="list-head">Mots appris</div>
        {words && words.length > 0 ? (
          words.map((w) => (
            <div className="list-row" key={w.key}>
              <span className="grow title">{w.label}</span>
              <button className="icon-btn" style={{ color: 'var(--muted)', width: 36, height: 36 }} aria-label={`Oublier ${w.label}`} onClick={() => void db.words.delete(w.key)}>
                <IconTrash size={19} />
              </button>
            </div>
          ))
        ) : (
          <div className="list-row muted">Aucun pour l'instant. Quand l'appli ne connaît pas un mot, elle te demande ce que c'est et s'en souvient.</div>
        )}
      </div>

      <div className="list">
        <div className="list-head">Sauvegarde</div>
        <button className="list-row" onClick={() => void onExport()} disabled={busy}>
          <span className="grow">
            <span className="title" style={{ color: 'var(--green)' }}>
              Faire une sauvegarde
            </span>
            <div className="sub">{last ? `Dernière : ${last}` : 'Aucune sauvegarde pour le moment'}</div>
          </span>
        </button>
        <button className="list-row" onClick={() => fileRef.current?.click()}>
          <span className="grow">
            <span className="title" style={{ color: 'var(--green)' }}>
              Restaurer une sauvegarde
            </span>
            <div className="sub">Fichier sauvegarde-assiette-….json</div>
          </span>
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
      </div>
      {pending && sum && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>Sauvegarde du {new Date(pending.exportedAt).toLocaleDateString('fr-FR')}</b>
          <span className="muted">
            {sum.meals} repas, {sum.treats} plaisirs, {sum.words} mots appris.
          </span>
          <button className="btn btn-primary" onClick={() => void onRestore('merge')}>
            Ajouter à ce qui est dans l'appli
          </button>
          <button className="btn btn-tinted" onClick={() => void onRestore('replace')}>
            Tout remplacer par la sauvegarde
          </button>
          <button className="btn btn-plain" onClick={() => setPending(null)}>
            Annuler
          </button>
        </div>
      )}
      <p className="hint">
        Tes données restent uniquement dans ce téléphone. La sauvegarde crée un fichier à ranger dans Fichiers ou iCloud Drive : pense à en faire une de temps en temps.
      </p>
    </main>
  );
}
