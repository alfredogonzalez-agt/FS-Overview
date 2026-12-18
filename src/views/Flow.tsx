import { motion } from 'motion/react';
import type { FlowData } from '../data/types';
import { highestSeverity, initsOf, painsOf } from '../lib/derive';
import { plural } from '../lib/format';
import type { Selection } from '../lib/route';
import type { Update } from '../lib/store';
import { newStep } from '../components/Detail';

const list = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const row = { hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.28, ease: 'easeOut' as const } } };
const heatCls = { high: 'h3', medium: 'h2', low: 'h1' } as const;

export function Flow({ data, sel, select, update }: { data: FlowData; sel: Selection | null; select: (s: Selection) => void; update: Update }) {
  const addStep = () => { const s = newStep(); update((d) => { d.steps.push(s); }); select({ kind: 'step', id: s.id }); };
  return (
    <div>
      <div className="row" style={{ marginBottom: 20 }}>
        <h2 className="pane-title">Flujo · {plural(data.steps.length, 'paso', 'pasos')}</h2>
        <span className="grow" />
        <button className="btn solid" onClick={addStep}>+ Añadir paso</button>
      </div>
      <motion.ol className="flow" style={{ listStyle: 'none', margin: 0, padding: 0 }} variants={list} initial="hidden" animate="show">
        {data.steps.map((s, idx) => {
          const pains = painsOf(data, s.id);
          const inits = initsOf(data, s.id);
          const sev = highestSeverity(pains);
          const on = sel?.kind === 'step' && sel.id === s.id;
          const last = idx === data.steps.length - 1;
          return (
            <motion.li key={s.id} className="flow-step" variants={row}>
              <div className="rail">
                <span className="numbox">{idx + 1}</span>
                {!last && <span className="rail-line" />}
              </div>
              <div className="vwrap">
                <motion.button
                  className={`vrow ${on ? 'on' : ''}`}
                  onClick={() => select({ kind: 'step', id: s.id })}
                  aria-label={`Paso ${idx + 1}: ${s.name}. ${plural(pains.length, 'punto de dolor', 'puntos de dolor')}, ${plural(inits.length, 'iniciativa', 'iniciativas')}`}
                  aria-pressed={on}
                  whileHover={{ x: 4 }}
                >
                  <span className={`vheat ${sev ? heatCls[sev] : 'h0'}`} />
                  <span className="vbody">
                    <span className="nm">{s.name}</span>
                    <span className="mks" aria-hidden="true">
                      {pains.map((p) => <span key={p.id} className="mk pain" />)}
                      {inits.map((i) => <span key={i.id} className="mk init" />)}
                    </span>
                    <span className="mute countline">{plural(pains.length, 'dolor', 'dolores')} · {plural(inits.length, 'iniciativa', 'iniciativas')}</span>
                  </span>
                </motion.button>
              </div>
            </motion.li>
          );
        })}
      </motion.ol>
      <div className="flow-step" style={{ marginTop: 0 }}>
        <span style={{ flex: '0 0 30px' }} />
        <button className="addtile" onClick={addStep}>+ Añadir paso</button>
      </div>
    </div>
  );
}
