import { motion } from 'motion/react';
import type { FlowData } from '../data/types';
import { coverStats } from '../lib/derive';
import { money } from '../lib/format';
import type { View } from '../lib/route';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } } };

export function Cover({ data, go }: { data: FlowData; go: (v: View) => void }) {
  const s = coverStats(data);
  const stats = [
    { value: String(s.steps), label: 'pasos del flujo' },
    { value: String(s.pains), label: 'puntos de dolor' },
    { value: String(s.initiatives), label: 'iniciativas' },
    { value: String(s.launched), label: 'lanzadas' },
    { value: money(s.revenue), label: 'ingreso en juego / año' },
  ];
  const entries = [
    { cls: 'e1', view: 'flow' as const, title: 'El flujo', text: 'Todos los pasos en orden. Abre uno para ver sus sistemas, personas, puntos de dolor e iniciativas.', cta: 'Abrir el flujo →' },
    { cls: 'e2', view: 'board' as const, title: 'Tablero de iniciativas', text: 'Cada iniciativa por estado, de idea a lanzada, y los puntos de dolor que nadie atiende todavía.', cta: 'Abrir el tablero →' },
    { cls: 'e3', view: 'heat' as const, title: 'Mapa de calor de ingresos', text: 'Qué pasos concentran más ingreso en juego y cuánto de eso ya atacan las iniciativas.', cta: 'Abrir el mapa de calor →' },
  ];
  return (
    <motion.div className="cover" variants={container} initial="hidden" animate="show">
      <motion.div className="cover-title" variants={item}>
        <div className="cover-brand">Ben &amp;<br />Frank</div>
        <span className="vbar" aria-hidden="true" style={{ minHeight: 140 }} />
        <div className="cover-main">
          <h1>Mapa de flujo E2E</h1>
          <p>Cada paso desde el primer clic hasta la posventa, los sistemas y personas detrás, los puntos de dolor que lo frenan y las iniciativas que los resuelven.</p>
        </div>
      </motion.div>
      <motion.div className="stats" variants={item}>
        {stats.map((st) => (
          <div className="stat" key={st.label}>
            <b>{st.value}</b>
            <span className="mute">{st.label}</span>
          </div>
        ))}
      </motion.div>
      <motion.div className="entries" variants={item}>
        {entries.map((e) => (
          <motion.button key={e.view} className={`entry ${e.cls}`} onClick={() => go(e.view)} whileHover={{ y: -4 }} whileTap={{ scale: 0.99 }}>
            <span className="entry-title">{e.title}</span>
            <span className="entry-text">{e.text}</span>
            <span className="entry-cta">{e.cta}</span>
          </motion.button>
        ))}
      </motion.div>
      <motion.div className="footnote" variants={item}>
        <span>Lentes para ver(te) mejor</span>
        <span className="mute">{data.mock ? 'Datos de demostración' : 'Datos reales'} · actualizado {data.updatedAt}</span>
      </motion.div>
    </motion.div>
  );
}
