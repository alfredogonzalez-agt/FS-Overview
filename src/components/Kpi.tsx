import { motion } from 'motion/react';
import type { Kpi } from '../data/types';
import { kpiSummary } from '../lib/derive';

const fmt = (n: number | null, unit: string) => (n == null ? '—' : `${n.toLocaleString('es-MX')} ${unit}`.trim());

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const { hasChart, current, progress } = kpiSummary(kpi);
  const all = kpi.target != null ? [...kpi.values, kpi.target] : kpi.values;
  const lo = Math.min(0, ...all);
  const hi = Math.max(...all, 1);
  const span = hi - lo || 1;
  const pct = (v: number) => `${((v - lo) / span) * 100}%`;
  const last = kpi.values.length - 1;

  return (
    <div className="kpi">
      <div className="kpi-head">
        <b>{kpi.name}</b>
        <span className="mute" style={{ fontSize: 12 }}>
          Meta: {fmt(kpi.target, kpi.unit)}
        </span>
      </div>
      {hasChart ? (
        <div className="kpi-body">
          <div className="kpi-chart">
            <div className="kpi-axis mute" aria-hidden="true">
              <span>{hi.toLocaleString('es-MX')}</span>
              <span>{lo.toLocaleString('es-MX')}</span>
            </div>
            <div className="kpi-plot" role="img" aria-label={`${kpi.name}: ${kpi.values.join(', ')} ${kpi.unit}${kpi.target != null ? `; meta ${kpi.target}` : ''}`}>
              {kpi.values.map((v, i) => (
                <motion.div
                  key={i}
                  className="kpi-bar"
                  style={{ height: pct(v), background: i === last ? 'var(--green)' : 'var(--tan-soft)' }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, delay: i * 0.05, ease: 'easeOut' }}
                />
              ))}
              {kpi.target != null && <div className="kpi-target" aria-hidden="true" style={{ bottom: pct(kpi.target) }} />}
            </div>
          </div>
          <div className="kpi-side">
            <div>
              <span className="lbl tight">Actual</span>
              <span className="cur">{fmt(current, kpi.unit)}</span>
            </div>
            <div>
              <span className="lbl tight">Meta</span>
              <span className="tgt">{fmt(kpi.target, kpi.unit)}</span>
            </div>
            {progress != null && (
              <div>
                <span className="lbl">Avance hacia la meta · {Math.round(progress * 100)} %</span>
                <div className="kpi-prog">
                  <motion.div className="fill" style={{ width: `${progress * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }} />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <span className="mute" style={{ fontSize: 13 }}>
          Aún no hay al menos dos valores para dibujar la gráfica.
        </span>
      )}
    </div>
  );
}
