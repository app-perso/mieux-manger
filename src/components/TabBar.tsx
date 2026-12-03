import { href, type RouteName } from '../lib/router';
import { IconIdeas, IconProgress, IconWeek } from './Icons';

const TABS: { route: RouteName; label: string; Icon: (p: { size?: number }) => React.JSX.Element }[] = [
  { route: 'semaine', label: 'Semaine', Icon: IconWeek },
  { route: 'idees', label: 'Idées', Icon: IconIdeas },
  { route: 'progres', label: 'Progrès', Icon: IconProgress },
];

export function TabBar({ route }: { route: RouteName }) {
  return (
    <nav className="tabbar" aria-label="Onglets">
      {TABS.map(({ route: r, label, Icon }) => (
        <a key={r} href={href(r)} aria-current={r === route ? 'page' : undefined}>
          <Icon size={26} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
