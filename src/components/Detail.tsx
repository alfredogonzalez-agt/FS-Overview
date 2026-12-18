import { motion } from 'motion/react';
import type { FlowData, Initiative, PainPoint, Step } from '../data/types';
import { initsForPain, initsOf, painsOf, stepNumber, stepOf } from '../lib/derive';
import { money, monthLabel } from '../lib/format';
import { SEVERITIES, SEVERITY_LABEL, STATUSES, STATUS_LABEL } from '../lib/labels';
import type { Selection } from '../lib/route';
import { KpiCard } from './Kpi';

interface Props {
  data: FlowData;
  sel: Selection;
  select: (s: Selection | null) => void;
}

const slide = {
  initial: { opacity: 0, x: 28 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
};

export function Detail({ data, sel, select }: Props) {
  let body: JSX.Element | null = null;
  if (sel.kind === 'step') {
    const step = data.steps.find((s) => s.id === sel.id);
    if (step) body = <StepDetail data={data} step={step} select={select} />;
  } else if (sel.kind === 'pain') {
    const pain = data.pains.find((p) => p.id === sel.id);
    if (pain) body = <PainDetail data={data} pain={pain} select={select} />;
  } else {
    const init = data.initiatives.find((i) => i.id === sel.id);
    if (init) body = <InitDetail data={data} init={init} select={select} />;
  }
  if (!body) return null;
  return (
    <motion.section className="detail" aria-label="Detalle" {...slide}>
      {body}
    </motion.section>
  );
}

function Close({ select }: { select: Props['select'] }) {
  return (
    <button className="btn" onClick={() => select(null)}>
      Cerrar
    </button>
  );
}

function PainPill({ p, select }: { p: PainPoint; select: Props['select'] }) {
  return (
    <button className="pill pain" onClick={() => select({ kind: 'pain', id: p.id })}>
      <span className="tagb">{SEVERITY_LABEL[p.severity]}</span>
      <span>{p.title}</span>
    </button>
  );
}

function InitPill({ i, select }: { i: Initiative; select: Props['select'] }) {
  return (
    <button className="pill init" onClick={() => select({ kind: 'init', id: i.id })}>
      <span className="tagb">{STATUS_LABEL[i.status]}</span>
      <span>{i.name}</span>
    </button>
  );
}

function StepLink({ data, stepId, select }: { data: FlowData; stepId: string; select: Props['select'] }) {
  const step = stepOf(data, stepId);
  return (
    <button className="linkbtn small" onClick={() => select({ kind: 'step', id: stepId })}>
      Paso {stepNumber(data, stepId)} · {step?.name}
    </button>
  );
}

function StepDetail({ data, step, select }: { data: FlowData; step: Step; select: Props['select'] }) {
  const pains = painsOf(data, step.id);
  const inits = initsOf(data, step.id);
  const groups: Array<{ label: string; cls: string; items: string[] }> = [
    { label: 'Sistemas', cls: 'sys', items: step.systems },
    { label: 'Roles', cls: 'role', items: step.roles },
    { label: 'Personas', cls: 'ppl', items: step.people },
  ];
  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--yellow)' }}>PASO {stepNumber(data, step.id)}</span>
        <span className="grow" />
        <Close select={select} />
      </div>
      <h2 className="title-big">{step.name}</h2>
      <p className="desc">{step.description}</p>
      {groups.map((g) => (
        <div key={g.label} className="section" style={{ gap: 0 }}>
          <span className="lbl">{g.label}</span>
          <div className="chips">
            {g.items.length ? g.items.map((x) => <span key={x} className={`chip ${g.cls}`}>{x}</span>) : <span className="mute" style={{ fontSize: 13 }}>Sin registrar</span>}
          </div>
        </div>
      ))}
      <div className="section ruled">
        <span className="lbl">Puntos de dolor en este paso</span>
        {pains.length ? pains.map((p) => <PainPill key={p.id} p={p} select={select} />) : <span className="mute" style={{ fontSize: 13 }}>Ninguno registrado.</span>}
      </div>
      <div className="section">
        <span className="lbl">Iniciativas en este paso</span>
        {inits.length ? inits.map((i) => <InitPill key={i.id} i={i} select={select} />) : <span className="mute" style={{ fontSize: 13 }}>Ninguna todavía.</span>}
      </div>
    </>
  );
}

function PainDetail({ data, pain, select }: { data: FlowData; pain: PainPoint; select: Props['select'] }) {
  const linked = initsForPain(data, pain.id);
  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--coral)' }}>PUNTO DE DOLOR</span>
        <StepLink data={data} stepId={pain.stepId} select={select} />
        <span className="grow" />
        <Close select={select} />
      </div>
      <h2 className="title-big">{pain.title}</h2>
      <div className="rev-row">
        <div className="rev-card">
          <span className="lbl" style={{ margin: 0 }}>Ingreso / beneficio estimado</span>
          <b>{money(pain.revenueMxnYear)}</b>
          <span>por año, si se resuelve</span>
        </div>
        <div className="facts">
          <div className="fact">
            <span className="lbl">Severidad</span>
            <span className={`sevtag ${pain.severity}`}>{SEVERITY_LABEL[pain.severity]}</span>
          </div>
          <div className="fact">
            <span className="lbl">Planteado por</span>
            <span>{pain.raisedBy || '—'}</span>
          </div>
          <div className="fact">
            <span className="lbl">Fecha</span>
            <span>{monthLabel(pain.raisedOn)}</span>
          </div>
        </div>
      </div>
      <div className="section" style={{ gap: 0 }}>
        <span className="lbl">Resumen</span>
        <p className="desc">{pain.summary || '—'}</p>
      </div>
      <div className="section" style={{ gap: 0 }}>
        <span className="lbl">Por qué importa</span>
        <p className="desc">{pain.why || '—'}</p>
      </div>
      <div className="section ruled">
        <span className="lbl">Iniciativas que lo atienden</span>
        {linked.length ? linked.map((i) => <InitPill key={i.id} i={i} select={select} />) : <span className="mute" style={{ fontSize: 13 }}>Todavía no hay iniciativas vinculadas.</span>}
      </div>
    </>
  );
}

function InitDetail({ data, init, select }: { data: FlowData; init: Initiative; select: Props['select'] }) {
  const pains = init.painIds.map((id) => data.pains.find((p) => p.id === id)).filter((p): p is PainPoint => !!p);
  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--green)' }}>INICIATIVA</span>
        <StepLink data={data} stepId={init.stepId} select={select} />
        <span className="grow" />
        <Close select={select} />
      </div>
      <h2 className="title-big">{init.name}</h2>
      <div className="section" style={{ gap: 0 }}>
        <span className="lbl">Estado</span>
        <div className="stepper" role="list" aria-label="Estado de la iniciativa">
          {STATUSES.map((s) => (
            <span key={s} role="listitem" className={`seg ${s === init.status ? 'on' : ''}`} aria-current={s === init.status ? 'step' : undefined}>
              {STATUS_LABEL[s]}
            </span>
          ))}
        </div>
      </div>
      <div className="facts" style={{ flex: 'none', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <div className="fact"><span className="lbl">Responsable</span><span>{init.owner || '—'}</span></div>
        <div className="fact"><span className="lbl">Inicio</span><span>{monthLabel(init.start)}</span></div>
        <div className="fact"><span className="lbl">Fecha objetivo</span><span>{monthLabel(init.target)}</span></div>
        <div className="fact"><span className="lbl">Impacto esperado / año</span><span>{money(init.impactMxnYear)}</span></div>
      </div>
      <div className="section" style={{ gap: 0 }}>
        <span className="lbl">Detalle del proyecto</span>
        <p className="desc">{init.description || '—'}</p>
      </div>
      <div className="section">
        <span className="lbl">Puntos de dolor que atiende</span>
        {pains.length ? pains.map((p) => <PainPill key={p.id} p={p} select={select} />) : <span className="mute" style={{ fontSize: 13 }}>Sin puntos de dolor vinculados.</span>}
      </div>
      <div className="section ruled">
        <span className="lbl">KPIs y métricas</span>
        {init.kpis.length ? init.kpis.map((k) => <KpiCard key={k.id} kpi={k} />) : <span className="mute" style={{ fontSize: 13 }}>Esta iniciativa aún no define KPIs.</span>}
      </div>
    </>
  );
}

export function Hint() {
  return (
    <motion.section className="hint" {...slide}>
      <h2>Elige un elemento para ver su detalle</h2>
      <p>
        Haz clic en cualquier paso para abrir sus sistemas, roles, personas, puntos de dolor e iniciativas. Desde ahí también puedes abrir un punto de dolor o una iniciativa.
      </p>
      <span className="lbl" style={{ margin: 0 }}>Cómo leer el flujo</span>
      <div className="legend-row"><span className="mk pain" /><span>Un cuadro coral por cada punto de dolor</span></div>
      <div className="legend-row"><span className="mk init" /><span>Un cuadro verde por cada iniciativa</span></div>
      <div className="sevs">
        <span>La barra izquierda muestra la mayor severidad:</span>
        {SEVERITIES.map((s) => (
          <span key={s} className="sevchip"><i className={s === 'high' ? 'h3' : s === 'medium' ? 'h2' : 'h1'} />{SEVERITY_LABEL[s]}</span>
        ))}
        <span className="sevchip"><i className="h0" />Ninguna</span>
      </div>
    </motion.section>
  );
}
