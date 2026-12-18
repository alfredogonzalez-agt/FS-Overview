import { motion } from 'motion/react';
import type { FlowData } from '../data/types';
import { heatRows } from '../lib/derive';
import { money, moneyShort, percent, plural } from '../lib/format';
import type { Selection } from '../lib/route';

const ALPHA = [0, 0.3, 0.6, 1];
const bg = (level: 0 | 1 | 2 | 3) => (level === 0 ? 'var(--cream)' : `rgba(250,116,92,${ALPHA[level]})`);

export function Heat({ data, sel, select }: { data: FlowData; sel: Selection | null; select: (s: Selection) => void }) {
  const { rows, totalRevenue, totalImpact } = heatRows(data);
  const ranked = [...rows].sort((a, b) => b.revenue - a.revenue);
  const max = Math.max(1, ...rows.map((r) => Math.max(r.revenue, r.impact)));
  const open = (id: string) => select({ kind: 'step', id });

  return (
    <div className="heat">
      <div className="row">
        <h2 className="pane-title">Mapa de calor de ingresos</h2>
      </div>
      <div className="heat-kpis">
        <div><span className="lbl tight">Ingreso en juego / año</span><span className="big-num">{money(totalRevenue)}</span></div>
        <div><span className="lbl tight">Atacado por iniciativas / año</span><span className="big-num">{money(totalImpact)}</span></div>
        <div className="legend mute" aria-hidden="true">
          <span>Menos</span>
          {[0, 1, 2, 3].map((l) => <i key={l} style={{ background: bg(l as 0 | 1 | 2 | 3) }} />)}
          <span>Más</span>
        </div>
      </div>
      {!totalRevenue && <div className="banner">Aún no hay estimaciones de ingreso. Abre un punto de dolor y captura su ingreso estimado para colorear el mapa.</div>}

      <motion.div className="hcells" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}>
        {rows.map((r) => (
          <motion.button
            key={r.step.id}
            className={`hcell ${sel?.kind === 'step' && sel.id === r.step.id ? 'on' : ''}`}
            style={{ background: bg(r.level) }}
            onClick={() => open(r.step.id)}
            variants={{ hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: 'easeOut' } } }}
            whileHover={{ y: -3 }}
          >
            <span className="hcell-top"><span className="numbox">{r.num}</span><span>{r.step.name}</span></span>
            <span className="hcell-amt">{moneyShort(r.revenue)}</span>
          </motion.button>
        ))}
      </motion.div>

      <div>
        <span className="lbl">Pasos ordenados por ingreso en juego</span>
        <div className="rank-legend mute"><span>Barra coral: ingreso de los puntos de dolor</span><span>Barra verde: impacto esperado de las iniciativas</span></div>
        {ranked.map((r, idx) => (
          <div className="rank-row" key={r.step.id}>
            <div className="rank-head">
              <span className="numbox">{r.num}</span>
              <button className="linkbtn" onClick={() => open(r.step.id)}>{r.step.name}</button>
              <b style={{ fontSize: 14 }}>{money(r.revenue)}</b>
              <span className="mute" style={{ fontSize: 12 }}>{percent(r.share)} del total</span>
            </div>
            <div className="track" aria-hidden="true"><motion.div className="fill coral" style={{ width: `${(r.revenue / max) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: idx * 0.04, ease: 'easeOut' }} /></div>
            <div className="track thin" aria-hidden="true"><motion.div className="fill green" style={{ width: `${(r.impact / max) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: idx * 0.04 + 0.1, ease: 'easeOut' }} /></div>
            <span className="mute" style={{ fontSize: 11 }}>{plural(r.painCount, 'dolor', 'dolores')} · {plural(r.initCount, 'iniciativa', 'iniciativas')} · impacto esperado {moneyShort(r.impact)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
