// Onglets pas encore construits (Idées : étape 3, Progrès : étape 4).
import { IconIdeas, IconProgress } from '../components/Icons';

const CONTENT = {
  idees: {
    title: 'Idées',
    Icon: IconIdeas,
    step: 'étape 3',
    text: 'Ta boîte à idées équilibrées : filtres Flemme, Normal, Envie, Sucré, restes du frigo à finir, fiches recettes pas à pas avec de vraies photos, et 2 ou 3 prochains repas proposés avec ce qui manque à acheter.',
  },
  progres: {
    title: 'Progrès',
    Icon: IconProgress,
    step: 'étape 4',
    text: "L'évolution sur 4 semaines (légumes, protéines, sodas, plaisirs, plats maison), ton parcours de cuisine par niveaux et le carnet de tes photos de plats.",
  },
};

export function Bientot({ tab }: { tab: 'idees' | 'progres' }) {
  const c = CONTENT[tab];
  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">{c.title}</h1>
      </header>
      <div className="placeholder-art">
        <c.Icon size={56} />
      </div>
      <div className="card">
        <b>Arrive à l'{c.step}</b>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          {c.text}
        </p>
      </div>
    </main>
  );
}
