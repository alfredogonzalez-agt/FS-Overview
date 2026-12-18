import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CopyLink } from '../components/CopyLink';
import { KpiCard } from '../components/Kpi';
import type { FlowData, Initiative, PainPoint } from '../data/types';
import { heatRows, stepNumber, stepOf } from '../lib/derive';
import { money, moneyShort, monthLabel, plural } from '../lib/format';
import { SEVERITY_LABEL, STATUSES, STATUS_LABEL } from '../lib/labels';
import { presentUrl } from '../lib/route';

type Slide = { kind: 'cover' } | { kind: 'flow' } | { kind: 'heat' } | { kind: 'init'; init: Initiative };

interface Props {
  data: FlowData;
  ids: string[];
  slide: number;
  setSlide: (n: number) => void;
  exit: () => void;
}

const sum = (xs: Array<number | null>) => xs.reduce<number>((a, x) => a + (x ?? 0), 0);

export function Present({ data, ids, slide, setSlide, exit }: Props) {
  const inits = useMemo(() => ids.map((id) => data.initiatives.find((i) => i.id === id)).filter((i): i is Initiative => !!i), [ids, data]);
  const slides = useMemo<Slide[]>(() => [{ kind: 'cover' }, { kind: 'flow' }, { kind: 'heat' }, ...inits.map((init) => ({ kind: 'init' as const, init }))], [inits]);
  const idx = Math.min(slide, slides.length - 1);
  const prev = useRef(idx);
  const dir = idx >= prev.current ? 1 : -1;
  useEffect(() => { prev.current = idx; }, [idx]);

  const [full, setFull] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  const go = (n: number) => setSlide(Math.max(0, Math.min(slides.length - 1, n)));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(idx + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(idx - 1); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(slides.length - 1);
      else if (e.key === 'Escape' && !document.fullscreenElement) exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const toggleFull = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.(); };

  const current = slides[idx];
  const label = current.kind === 'init' ? current.init.name : current.kind === 'cover' ? 'Portada' : current.kind === 'flow' ? 'El flujo' : 'Mapa de calor';

  return (
    <div className="pres">
      <header className="pres-top">
        <span className="amp" aria-hidden="true" style={{ fontSize: 26 }}>&amp;</span>
        <span className="vbar" aria-hidden="true" style={{ height: 24 }} />
        <span className="brandname">Ben &amp; Frank · Mapa de flujo E2E</span>
        <span className="grow" />
        <span className="mute" style={{ fontSize: 13 }}>{idx + 1} / {slides.length}</span>
        <CopyLink url={presentUrl(ids)} />
        <button className="btn mini" onClick={toggleFull}>{full ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>
        <button className="btn mini" onClick={exit}>Salir</button>
      </header>

      <main className="pres-main">
        <div className="sr" aria-live="polite">Diapositiva {idx + 1} de {slides.length}: {label}</div>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={idx}
            custom={dir}
            variants={{ in: (d: number) => ({ opacity: 0, x: 40 * d }), show: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: -40 * d }) }}
            initial="in"
            animate="show"
            exit="out"
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {current.kind === 'cover' && <CoverSlide data={data} inits={inits} />}
            {current.kind === 'flow' && <FlowSlide data={data} inits={inits} />}
            {current.kind === 'heat' && <HeatSlide data={data} inits={inits} />}
            {current.kind === 'init' && <InitSlide data={data} init={current.init} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="pres-bottom">
        <button className="btn" disabled={idx === 0} onClick={() => go(idx - 1)} aria-label="Diapositiva anterior">←</button>
        <div className="dots" role="tablist" aria-label="Diapositivas">
          {slides.map((_, i) => (
            <button key={i} className={`dot ${i === idx ? 'on' : ''}`} role="tab" aria-selected={i === idx} aria-label={`Ir a la diapositiva ${i + 1}`} onClick={() => go(i)} />
          ))}
        </div>
        <button className="btn solid" disabled={idx === slides.length - 1} onClick={() => go(idx + 1)} aria-label="Diapositiva siguiente">→</button>
      </footer>
    </div>
  );
}

function focusNumbers(data: FlowData, inits: Initiative[]) {
  const painIds = new Set(inits.flatMap((i) => i.painIds));
  const pains = data.pains.filter((p) => painIds.has(p.id));
  return { pains, impact: sum(inits.map((i) => i.impactMxnYear)), revenue: sum(pains.map((p) => p.revenueMxnYear)) };
}

function CoverSlide({ data, inits }: { data: FlowData; inits: Initiative[] }) {
  const n = focusNumbers(data, inits);
  return (
    <div className="slide">
      <div className="cover-title">
        <div className="cover-brand">Ben &amp;<br />Frank</div>
        <span className="vbar" aria-hidden="true" style={{ minHeight: 120 }} />
        <div className="cover-main">
          <h1 className="p-h1">Iniciativas en foco</h1>
          <p className="p-lead">{plural(inits.length, 'iniciativa seleccionada', 'iniciativas seleccionadas')} del mapa de flujo E2E.</p>
        </div>
      </div>
      <div className="stats">
        <div className="stat"><b>{inits.length}</b><span className="mute">iniciativas</span></div>
        <div className="stat"><b>{money(n.impact)}</b><span className="mute">impacto esperado / año</span></div>
        <div className="stat"><b>{money(n.revenue)}</b><span className="mute">ingreso en juego que atacan / año</span></div>
      </div>
      {inits.length === 0 ? (
        <p className="p-lead">No hay iniciativas seleccionadas en este enlace.</p>
      ) : (
        <ul className="p-list">
          {inits.map((i) => (
            <li key={i.id}><span className={`chip tag c-${i.status}`}>{STATUS_LABEL[i.status]}</span><span>{i.name}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FlowSlide({ data, inits }: { data: FlowData; inits: Initiative[] }) {
  return (
    <div className="slide">
      <h2 className="p-h2">El flujo, de punta a punta</h2>
      <p className="p-lead">Los pasos resaltados son donde actúan las iniciativas en foco.</p>
      <ol className="p-steps">
        {data.steps.map((s, i) => {
          const here = inits.filter((x) => x.stepId === s.id);
          return (
            <li key={s.id} className={`p-step ${here.length ? 'focus' : ''}`}>
              <span className="numbox">{i + 1}</span>
              <b>{s.name}</b>
              {here.map((x) => <span key={x.id} className="p-step-init">{x.name}</span>)}
              {!here.length && <span className="mute" style={{ fontSize: 12 }}>Sin iniciativas en foco</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const ALPHA = [0, 0.3, 0.6, 1];

function HeatSlide({ data, inits }: { data: FlowData; inits: Initiative[] }) {
  const { rows, totalRevenue } = heatRows(data);
  const n = focusNumbers(data, inits);
  const focus = new Set(inits.map((i) => i.stepId));
  return (
    <div className="slide">
      <h2 className="p-h2">Dónde está el dinero</h2>
      <p className="p-lead">
        Las iniciativas en foco atacan <b>{money(n.revenue)}</b> de los <b>{money(totalRevenue)}</b> en juego al año.
      </p>
      <div className="hcells">
        {rows.map((r) => (
          <div key={r.step.id} className={`hcell static ${focus.has(r.step.id) ? 'focus' : ''}`} style={{ background: r.level === 0 ? 'var(--cream)' : `rgba(250,116,92,${ALPHA[r.level]})` }}>
            <span className="hcell-top"><span className="numbox">{r.num}</span><span>{r.step.name}</span></span>
            <span className="hcell-amt">{moneyShort(r.revenue)}</span>
            {focus.has(r.step.id) && <span className="tagb">● En foco</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function InitSlide({ data, init }: { data: FlowData; init: Initiative }) {
  const pains = init.painIds.map((id) => data.pains.find((p) => p.id === id)).filter((p): p is PainPoint => !!p);
  const kpis = init.kpis.slice(0, 2);
  return (
    <div className="slide init-slide">
      <div className="init-left">
        <div className="row">
          <span className={`chip tag c-${init.status}`}>{STATUS_LABEL[init.status].toUpperCase()}</span>
          <span className="mute" style={{ fontSize: 14 }}>Paso {stepNumber(data, init.stepId)} · {stepOf(data, init.stepId)?.name}</span>
        </div>
        <div className="stepper" role="img" aria-label={`Estado: ${STATUS_LABEL[init.status]}`}>
          {STATUSES.map((s) => <span key={s} className={`seg ${s === init.status ? 'on' : ''}`}>{STATUS_LABEL[s]}</span>)}
        </div>
        <h2 className="p-h2">{init.name}</h2>
        {init.description && <p className="p-body">{init.description}</p>}
        <div className="facts" style={{ flex: 'none', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
          <div className="fact"><span className="lbl">Responsable</span><span>{init.owner || '—'}</span></div>
          <div className="fact"><span className="lbl">Inicio</span><span>{monthLabel(init.start)}</span></div>
          <div className="fact"><span className="lbl">Fecha objetivo</span><span>{monthLabel(init.target)}</span></div>
        </div>
        {pains.length > 0 && (
          <div className="section">
            <span className="lbl">Problema que resuelve</span>
            {pains.map((p) => (
              <div key={p.id} className="pill pain" style={{ cursor: 'default', flexDirection: 'column', gap: 4 }}>
                <b>{p.title}</b>
                <span>Severidad {SEVERITY_LABEL[p.severity].toLowerCase()} · {money(p.revenueMxnYear)} / año en juego</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="init-right">
        <div className="rev-card" style={{ background: 'var(--green)' }}>
          <span className="lbl" style={{ margin: 0 }}>Impacto esperado</span>
          <b>{money(init.impactMxnYear)}</b>
          <span>por año</span>
        </div>
        {kpis.map((k) => <KpiCard key={k.id} kpi={k} />)}
        {!init.kpis.length && <span className="mute" style={{ fontSize: 14 }}>Esta iniciativa aún no define KPIs.</span>}
        {init.kpis.length > 2 && <span className="mute" style={{ fontSize: 13 }}>+ {init.kpis.length - 2} KPIs más</span>}
      </div>
    </div>
  );
}
