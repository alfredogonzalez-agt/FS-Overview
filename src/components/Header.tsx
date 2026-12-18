import type { View } from '../lib/route';

const TABS: Array<{ view: Exclude<View, 'cover'>; label: string }> = [
  { view: 'flow', label: 'El flujo' },
  { view: 'board', label: 'Tablero de iniciativas' },
  { view: 'heat', label: 'Mapa de calor' },
];

export function Header({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <header className="header">
      <button className="brandbtn" onClick={() => go('cover')} aria-label="Volver a la portada">
        <span className="amp" aria-hidden="true">&amp;</span>
        <span className="vbar" aria-hidden="true" style={{ height: 30 }} />
        <span className="brandname">Ben &amp; Frank · Mapa de flujo E2E</span>
      </button>
      <span className="grow" />
      <nav className="tabs" aria-label="Vistas">
        {TABS.map((t) => (
          <button key={t.view} className={`tab ${view === t.view ? 'on' : ''}`} aria-current={view === t.view ? 'page' : undefined} onClick={() => go(t.view)}>
            {t.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
