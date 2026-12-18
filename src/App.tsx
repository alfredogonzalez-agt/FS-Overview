import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Header } from './components/Header';
import { Detail, Hint } from './components/Detail';
import { activeSource } from './data/source';
import type { FlowData } from './data/types';
import { useRoute } from './lib/route';
import { Board } from './views/Board';
import { Cover } from './views/Cover';
import { Flow } from './views/Flow';
import { Heat } from './views/Heat';

export default function App() {
  const { route, go, select } = useRoute();
  const [data, setData] = useState<FlowData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    activeSource.load().then(setData, (e) => setError(String(e?.message ?? e)));
  }, []);

  // Al cambiar de vista, vuelve al inicio.
  useEffect(() => window.scrollTo({ top: 0 }), [route.view]);

  const { view, sel } = route;
  const hasSel = !!sel;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Header view={view} go={go} />
        <main>
          {error && <div className="banner" role="alert" style={{ marginTop: 24 }}><span>No se pudieron cargar los datos: {error}</span></div>}
          {!data && !error && <p className="mute" style={{ padding: '48px 0' }} role="status">Cargando…</p>}
          {data && (
            <AnimatePresence mode="wait">
              {view === 'cover' ? (
                <motion.div key="cover" exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                  <Cover data={data} go={go} />
                </motion.div>
              ) : (
                <motion.div key={view} className="work" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <div className={`mainpane ${hasSel ? 'narrow' : 'wide'}`}>
                    {data.mock && (
                      <div className="banner">
                        <span><b>Datos de demostración.</b> Todo lo que ves aquí (pasos, dolores, cifras y nombres) es inventado para mostrar cómo se comporta el mapa. Reemplaza <code>src/data/flow.json</code> con los datos reales y pon <code>"mock": false</code>.</span>
                      </div>
                    )}
                    {view === 'flow' && <Flow data={data} sel={sel} select={select} />}
                    {view === 'board' && <Board data={data} sel={sel} select={select} />}
                    {view === 'heat' && <Heat data={data} sel={sel} select={select} />}
                  </div>
                  <AnimatePresence mode="wait">
                    {sel ? <Detail key={`${sel.kind}:${sel.id}`} data={data} sel={sel} select={select} /> : view === 'flow' ? <Hint key="hint" /> : null}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
