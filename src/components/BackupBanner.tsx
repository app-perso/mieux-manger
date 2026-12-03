import { db, getSettings } from '../db/db';
import { useLive } from '../lib/useLive';
import { href } from '../lib/router';
import { IconShield } from './Icons';

const WEEK = 7 * 86_400_000;

/** Bannière discrète si la dernière sauvegarde date de plus de 7 jours (reprise de l'appli trail). */
export function BackupBanner() {
  const state = useLive(async () => {
    const s = await getSettings();
    const count = (await db.meals.count()) + (await db.treats.count());
    const last = s.lastBackupAt ? new Date(s.lastBackupAt).getTime() : null;
    const days = last ? Math.floor((Date.now() - last) / 86_400_000) : null;
    // Pas de bannière tant qu'il y a peu de choses à sauvegarder
    const show = last ? Date.now() - last > WEEK : count >= 10;
    return { show, days };
  });
  if (!state?.show) return null;
  return (
    <a className="banner" href={href('reglages')}>
      <span className="badge">
        <IconShield size={20} />
      </span>
      <span style={{ flex: 1 }}>
        <b style={{ fontWeight: 600 }}>Pense à faire une sauvegarde</b>
        <br />
        <span className="muted small">{state.days === null ? 'Aucune sauvegarde pour le moment' : `Dernière il y a ${state.days} jours`}</span>
      </span>
      <span className="chev" aria-hidden="true" />
    </a>
  );
}
