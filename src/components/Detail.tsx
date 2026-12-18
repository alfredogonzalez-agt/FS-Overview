import { useState } from 'react';
import { motion } from 'motion/react';
import type { FlowData, Initiative, InitiativeStatus, Kpi, PainPoint, Severity, Step } from '../data/types';
import { initsForPain, initsOf, painsOf, stepNumber, stepOf } from '../lib/derive';
import { money } from '../lib/format';
import { SEVERITIES, SEVERITY_LABEL, STATUSES, STATUS_LABEL } from '../lib/labels';
import type { Selection } from '../lib/route';
import { patch, uid, type Update } from '../lib/store';
import { ChipEditor, ConfirmButton, NumField, PresentToggle, TextArea, TextField } from './Fields';
import type { PresentSelection } from '../lib/present';
import { KpiCard } from './Kpi';

interface Props {
  data: FlowData;
  sel: Selection;
  select: (s: Selection | null) => void;
  update: Update;
  present: PresentSelection;
}

const slide = {
  initial: { opacity: 0, x: 28 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
};

/** Acciones de alta compartidas con el tablero y el flujo. */
export function newPain(stepId: string): PainPoint {
  return { id: uid('p'), stepId, title: 'Nuevo punto de dolor', severity: 'medium', revenueMxnYear: null, raisedBy: '', raisedOn: '', summary: '', why: '' };
}
export function newInit(stepId: string, painId?: string): Initiative {
  return { id: uid('i'), stepId, name: 'Nueva iniciativa', status: 'idea', owner: '', start: '', target: '', impactMxnYear: null, description: '', painIds: painId ? [painId] : [], kpis: [] };
}
export function newStep(): Step {
  return { id: uid('s'), name: 'Nuevo paso', description: '', systems: [], roles: [], people: [] };
}

export function Detail({ data, sel, select, update, present }: Props) {
  let body: JSX.Element | null = null;
  if (sel.kind === 'step') {
    const step = data.steps.find((s) => s.id === sel.id);
    if (step) body = <StepDetail data={data} step={step} select={select} update={update} />;
  } else if (sel.kind === 'pain') {
    const pain = data.pains.find((p) => p.id === sel.id);
    if (pain) body = <PainDetail data={data} pain={pain} select={select} update={update} />;
  } else {
    const init = data.initiatives.find((i) => i.id === sel.id);
    if (init) body = <InitDetail data={data} init={init} select={select} update={update} present={present} />;
  }
  if (!body) return null;
  return (
    <motion.section className="detail" aria-label="Detalle" {...slide}>
      {body}
    </motion.section>
  );
}

const Close = ({ select }: { select: Props['select'] }) => (
  <button className="btn" onClick={() => select(null)}>Cerrar</button>
);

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
  return (
    <button className="linkbtn small" onClick={() => select({ kind: 'step', id: stepId })}>
      Paso {stepNumber(data, stepId)} · {stepOf(data, stepId)?.name}
    </button>
  );
}

const none = (t: string) => <span className="mute" style={{ fontSize: 13 }}>{t}</span>;

function StepDetail({ data, step, select, update }: { data: FlowData; step: Step; select: Props['select']; update: Update }) {
  const pains = painsOf(data, step.id);
  const inits = initsOf(data, step.id);
  const idx = data.steps.findIndex((s) => s.id === step.id);
  const set = (p: Partial<Step>) => update((d) => patch(d.steps, step.id, p));
  const move = (dir: -1 | 1) => update((d) => {
    const i = d.steps.findIndex((s) => s.id === step.id);
    const j = i + dir;
    if (j < 0 || j >= d.steps.length) return;
    [d.steps[i], d.steps[j]] = [d.steps[j], d.steps[i]];
  });
  const remove = () => {
    update((d) => {
      const gone = new Set(d.pains.filter((p) => p.stepId === step.id).map((p) => p.id));
      d.steps = d.steps.filter((s) => s.id !== step.id);
      d.pains = d.pains.filter((p) => p.stepId !== step.id);
      d.initiatives = d.initiatives.filter((i) => i.stepId !== step.id);
      d.initiatives.forEach((i) => { i.painIds = i.painIds.filter((id) => !gone.has(id)); });
    });
    select(null);
  };
  const addPain = () => { const p = newPain(step.id); update((d) => { d.pains.push(p); }); select({ kind: 'pain', id: p.id }); };
  const addInit = () => { const i = newInit(step.id); update((d) => { d.initiatives.push(i); }); select({ kind: 'init', id: i.id }); };

  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--yellow)' }}>PASO {idx + 1}</span>
        <span className="grow" />
        <Close select={select} />
      </div>
      <TextField big label="Nombre del paso" value={step.name} placeholder="Nombre del paso" onChange={(v) => set({ name: v })} />
      <TextArea label="Qué pasa aquí" value={step.description} placeholder="Describe el paso en una o dos frases" onChange={(v) => set({ description: v })} />
      <ChipEditor label="Sistemas" cls="sys" items={step.systems} placeholder="Añade un sistema (p. ej. ERP, WMS)" onChange={(v) => set({ systems: v })} />
      <ChipEditor label="Roles" cls="role" items={step.roles} placeholder="Añade un rol (p. ej. Optometrista)" onChange={(v) => set({ roles: v })} />
      <ChipEditor label="Personas" cls="ppl" items={step.people} placeholder="Añade una persona" onChange={(v) => set({ people: v })} />
      <div className="section ruled">
        <span className="lbl">Puntos de dolor en este paso</span>
        {pains.map((p) => <PainPill key={p.id} p={p} select={select} />)}
        {!pains.length && none('Ninguno registrado.')}
        <div><button className="btn" onClick={addPain}>+ Añadir punto de dolor</button></div>
      </div>
      <div className="section">
        <span className="lbl">Iniciativas en este paso</span>
        {inits.map((i) => <InitPill key={i.id} i={i} select={select} />)}
        {!inits.length && none('Ninguna todavía.')}
        <div><button className="btn" onClick={addInit}>+ Añadir iniciativa</button></div>
      </div>
      <div className="section ruled">
        <div className="row">
          <button className="btn" disabled={idx === 0} onClick={() => move(-1)}>← Mover antes</button>
          <button className="btn" disabled={idx === data.steps.length - 1} onClick={() => move(1)}>Mover después →</button>
          <span className="grow" />
          <ConfirmButton label="Eliminar paso" confirmLabel={pains.length + inits.length ? `Confirmar: borra también ${pains.length + inits.length} elementos` : 'Confirmar eliminación'} onConfirm={remove} />
        </div>
      </div>
    </>
  );
}

function PainDetail({ data, pain, select, update }: { data: FlowData; pain: PainPoint; select: Props['select']; update: Update }) {
  const linked = initsForPain(data, pain.id);
  const set = (p: Partial<PainPoint>) => update((d) => patch(d.pains, pain.id, p));
  const addInit = () => { const i = newInit(pain.stepId, pain.id); update((d) => { d.initiatives.push(i); }); select({ kind: 'init', id: i.id }); };
  const remove = () => {
    update((d) => {
      d.pains = d.pains.filter((p) => p.id !== pain.id);
      d.initiatives.forEach((i) => { i.painIds = i.painIds.filter((id) => id !== pain.id); });
    });
    select(null);
  };
  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--coral)' }}>PUNTO DE DOLOR</span>
        <StepLink data={data} stepId={pain.stepId} select={select} />
        <span className="grow" />
        <Close select={select} />
      </div>
      <TextField big label="Punto de dolor" value={pain.title} placeholder="Nombra este punto de dolor" onChange={(v) => set({ title: v })} />
      <div className="rev-row">
        <div className="rev-card">
          <span className="lbl" style={{ margin: 0 }}>Ingreso / beneficio estimado</span>
          <b>{money(pain.revenueMxnYear)}</b>
          <span>por año, si se resuelve</span>
        </div>
        <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <NumField label="Monto (MXN por año)" value={pain.revenueMxnYear} placeholder="p. ej. 1200000" onChange={(v) => set({ revenueMxnYear: v })} />
          <div>
            <span className="lbl">Severidad</span>
            <div className="stepper">
              {SEVERITIES.map((s: Severity) => (
                <button key={s} className={`seg ${s === pain.severity ? 'on' : ''}`} aria-pressed={s === pain.severity} onClick={() => set({ severity: s })}>{SEVERITY_LABEL[s]}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <TextArea label="Resumen" value={pain.summary} placeholder="¿Qué sale mal, para quién, con qué frecuencia?" onChange={(v) => set({ summary: v })} />
      <div className="row" style={{ alignItems: 'flex-start', gap: 16 }}>
        <TextField label="Planteado por" value={pain.raisedBy} placeholder="Nombre · equipo" style={{ flex: '1 1 240px' }} onChange={(v) => set({ raisedBy: v })} />
        <TextField label="Fecha" type="month" value={pain.raisedOn} style={{ flex: '1 1 200px' }} onChange={(v) => set({ raisedOn: v })} />
      </div>
      <TextArea label="Por qué importa" value={pain.why} placeholder="Impacto en clientes, ingresos, costo o riesgo" onChange={(v) => set({ why: v })} />
      <div className="section ruled">
        <span className="lbl">Iniciativas que lo atienden</span>
        {linked.map((i) => <InitPill key={i.id} i={i} select={select} />)}
        {!linked.length && none('Todavía no hay iniciativas vinculadas.')}
        <div className="row">
          <button className="btn solid" onClick={addInit}>+ Añadir iniciativa para este dolor</button>
          <span className="grow" />
          <ConfirmButton label="Eliminar punto de dolor" confirmLabel="Confirmar eliminación" onConfirm={remove} />
        </div>
      </div>
    </>
  );
}

function KpiEditor({ kpi, onChange, onRemove }: { kpi: Kpi; onChange: (p: Partial<Kpi>) => void; onRemove: () => void }) {
  return (
    <div className="kpi-edit">
      <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <TextField label="KPI" value={kpi.name} placeholder="Nombre del KPI" style={{ flex: '3 1 220px' }} onChange={(v) => onChange({ name: v })} />
        <TextField label="Unidad" value={kpi.unit} placeholder="%, MXN, días" style={{ flex: '1 1 80px' }} onChange={(v) => onChange({ unit: v })} />
        <NumField label="Meta" value={kpi.target} placeholder="Objetivo" style={{ flex: '1 1 100px' }} onChange={(v) => onChange({ target: v })} />
      </div>
      <ValuesField values={kpi.values} onChange={(v) => onChange({ values: v })} />
      <KpiCard kpi={kpi} />
      <div><button className="btn" onClick={onRemove}>Quitar KPI</button></div>
    </div>
  );
}

function ValuesField({ values, onChange }: { values: number[]; onChange: (v: number[]) => void }) {
  const [text, setText] = useState(values.join(', '));
  return (
    <label>
      <span className="lbl">Valores en el tiempo, del más antiguo al más reciente (separados por coma)</span>
      <input
        className="fld"
        value={text}
        placeholder="p. ej. 10, 12, 13, 15"
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean).map(Number).filter((n) => !Number.isNaN(n)));
        }}
      />
    </label>
  );
}

function InitDetail({ data, init, select, update, present }: { data: FlowData; init: Initiative; select: Props['select']; update: Update; present: PresentSelection }) {
  const set = (p: Partial<Initiative>) => update((d) => patch(d.initiatives, init.id, p));
  const setKpi = (id: string, p: Partial<Kpi>) => update((d) => {
    const i = d.initiatives.find((x) => x.id === init.id);
    const k = i?.kpis.find((x) => x.id === id);
    if (k) Object.assign(k, p);
  });
  const addKpi = () => set({ kpis: [...init.kpis, { id: uid('k'), name: '', unit: '', target: null, values: [] }] });
  const togglePain = (id: string) => set({ painIds: init.painIds.includes(id) ? init.painIds.filter((x) => x !== id) : [...init.painIds, id] });
  const remove = () => { update((d) => { d.initiatives = d.initiatives.filter((i) => i.id !== init.id); }); select(null); };
  const linked = init.painIds.map((id) => data.pains.find((p) => p.id === id)).filter((p): p is PainPoint => !!p);

  return (
    <>
      <div className="row">
        <span className="chip tag" style={{ background: 'var(--green)' }}>INICIATIVA</span>
        <StepLink data={data} stepId={init.stepId} select={select} />
        <span className="grow" />
        <PresentToggle on={present.has(init.id)} onChange={() => present.toggle(init.id)} />
        <Close select={select} />
      </div>
      <TextField big label="Iniciativa" value={init.name} placeholder="Nombra esta iniciativa" onChange={(v) => set({ name: v })} />
      <div>
        <span className="lbl">Estado</span>
        <div className="stepper">
          {STATUSES.map((s: InitiativeStatus) => (
            <button key={s} className={`seg ${s === init.status ? 'on' : ''}`} aria-pressed={s === init.status} onClick={() => set({ status: s })}>{STATUS_LABEL[s]}</button>
          ))}
        </div>
      </div>
      <div className="row" style={{ alignItems: 'flex-start', gap: 16 }}>
        <TextField label="Responsable" value={init.owner} placeholder="Nombre · equipo" style={{ flex: '1 1 200px' }} onChange={(v) => set({ owner: v })} />
        <TextField label="Inicio" type="month" value={init.start} style={{ flex: '1 1 140px' }} onChange={(v) => set({ start: v })} />
        <TextField label="Fecha objetivo" type="month" value={init.target} style={{ flex: '1 1 140px' }} onChange={(v) => set({ target: v })} />
        <NumField label="Impacto esperado (MXN / año)" value={init.impactMxnYear} placeholder="p. ej. 800000" style={{ flex: '1 1 200px' }} onChange={(v) => set({ impactMxnYear: v })} />
      </div>
      <TextArea label="Detalle del proyecto" value={init.description} placeholder="Alcance, enfoque, dependencias, siguiente hito" onChange={(v) => set({ description: v })} />
      <div>
        <span className="lbl">Puntos de dolor que atiende</span>
        <div className="row" style={{ gap: 8 }}>
          {data.pains.map((p) => {
            const on = init.painIds.includes(p.id);
            return (
              <button key={p.id} className={`seg link ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => togglePain(p.id)}>
                {p.title || 'Sin título'}
              </button>
            );
          })}
        </div>
        {!data.pains.length && none('Añade primero un punto de dolor para vincularlo aquí.')}
        {linked.length > 0 && (
          <div className="section" style={{ marginTop: 10 }}>
            {linked.map((p) => <PainPill key={p.id} p={p} select={select} />)}
          </div>
        )}
      </div>
      <div className="section ruled" style={{ gap: 18 }}>
        <div className="row">
          <span className="lbl" style={{ margin: 0 }}>KPIs y métricas</span>
          <span className="grow" />
          <button className="btn solid" onClick={addKpi}>+ Añadir KPI</button>
        </div>
        {!init.kpis.length && none('Aún no hay KPIs. Añade uno y captura sus valores para ver la gráfica.')}
        {init.kpis.map((k) => (
          <KpiEditor key={k.id} kpi={k} onChange={(p) => setKpi(k.id, p)} onRemove={() => set({ kpis: init.kpis.filter((x) => x.id !== k.id) })} />
        ))}
      </div>
      <div className="section ruled" style={{ alignItems: 'flex-end' }}>
        <ConfirmButton label="Eliminar iniciativa" confirmLabel="Confirmar eliminación" onConfirm={remove} />
      </div>
    </>
  );
}

export function Hint() {
  return (
    <motion.section className="hint" {...slide}>
      <h2>Elige un elemento para ver y editar su detalle</h2>
      <p>
        Haz clic en cualquier paso para abrir sus sistemas, roles, personas, puntos de dolor e iniciativas. Todo se puede editar; desde ahí también puedes abrir un punto de dolor o una iniciativa.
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
