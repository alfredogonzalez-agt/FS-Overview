import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Header } from './components/Header';
import { Detail, Hint } from './components/Detail';
import { activeSource } from './data/source';
import type { FlowData } from './data/types';
import { DataBar } from './components/DataBar';
import { useFlowStore } from './lib/store';
import { usePresentSelection } from './lib/present';
import { Present } from './views/Present';
import { useRoute } from './lib/route';
import { Board } from './views/Board';
import { Cover } from './views/Cover';
import { Flow } from './views/Flow';
import { Heat } from './views/Heat';

export default function App() {
  const { route, go, select, present: openPresent } = useRoute();
  const [base, setBase] = useState<FlowData | null>(null);
  const store = useFlowStore(base);
  const { data, update } = store;
  const pres = usePresentSelection(data ? data.initiatives.map((i) => i.id) : null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    activeSource.load().then(setBase, (e) => setError(String(e?.message ?? e)));
  }, []);

  // Al cambiar de vista, vuelve al inicio.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route.view]);

  const { view, sel } = route;

  if (view === 'present') {
    return (
      <MotionConfig reducedMotion="user">
        {data ? (
          <Present data={data} ids={route.ids} slide={route.slide} setSlide={(n) => openPresent(route.ids, n, true)} exit={() => go('board')} />
        ) : (
          <p className="mute" style={{ padding: 48 }} role="status">{error ? `No se pudieron cargar los datos: ${error}` : 'Cargando…'}</p>
        )}
      </MotionConfig>
    );
  }
  const hasSel = !!sel;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Header view={view} go={go} presentIds={pres.ids} onPresent={() => openPresent(pres.ids)} />
        {data && <DataBar dirty={store.dirty} notice={store.notice} dismiss={store.dismissNotice} exportJson={store.exportJson} importJson={store.importJson} reset={store.reset} />}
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
                        <span><b>Datos de demostración.</b> Todo lo que ves aquí (pasos, dolores, cifras y nombres) es inventado. Edita lo que quieras: al primer cambio se marcan como tuyos. Exporta el JSON y reemplaza <code>src/data/flow.json</code> para versionarlos.</span>
                      </div>
                    )}
                    {view === 'flow' && <Flow data={data} sel={sel} select={select} update={update} />}
                    {view === 'board' && <Board data={data} sel={sel} select={select} update={update} present={pres} />}
                    {view === 'heat' && <Heat data={data} sel={sel} select={select} />}
                  </div>
                  <AnimatePresence mode="wait">
                    {sel ? <Detail key={`${sel.kind}:${sel.id}`} data={data} sel={sel} select={select} update={update} present={pres} /> : view === 'flow' ? <Hint key="hint" /> : null}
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
