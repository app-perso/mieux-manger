import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { ToastHost } from './lib/toast';
import { TabBar } from './components/TabBar';
import { Semaine } from './screens/Semaine';
import { Reglages } from './screens/Reglages';
import { Bientot } from './screens/Bientot';

export function App() {
  const { name: route, params } = useRoute();

  useEffect(() => {
    // Demande à l'iPhone de ne pas effacer les données de l'appli pour libérer de la place
    void navigator.storage?.persist?.();
  }, []);

  return (
    <>
      {route === 'semaine' && <Semaine key={params[0] ?? 'c'} weekParam={params[0]} />}
      {route === 'idees' && <Bientot tab="idees" />}
      {route === 'progres' && <Bientot tab="progres" />}
      {route === 'reglages' && <Reglages />}
      <TabBar route={route === 'reglages' ? 'semaine' : route} />
      <ToastHost />
    </>
  );
}
