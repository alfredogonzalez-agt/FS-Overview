import type { FlowData, InitiativeStatus, Initiative, Kpi, PainPoint, Severity, Step } from '../data/types';
import { SEVERITY_RANK, STATUSES } from './labels';

const sum = (xs: Array<number | null>) => xs.reduce<number>((a, x) => a + (x ?? 0), 0);

export function stepNumber(data: FlowData, stepId: string): number {
  return data.steps.findIndex((s) => s.id === stepId) + 1;
}

export function stepOf(data: FlowData, stepId: string): Step | undefined {
  return data.steps.find((s) => s.id === stepId);
}

export function painsOf(data: FlowData, stepId: string): PainPoint[] {
  return data.pains.filter((p) => p.stepId === stepId);
}

export function initsOf(data: FlowData, stepId: string): Initiative[] {
  return data.initiatives.filter((i) => i.stepId === stepId);
}

export function initsForPain(data: FlowData, painId: string): Initiative[] {
  return data.initiatives.filter((i) => i.painIds.includes(painId));
}

export function highestSeverity(pains: PainPoint[]): Severity | null {
  let best: Severity | null = null;
  for (const p of pains) if (!best || SEVERITY_RANK[p.severity] > SEVERITY_RANK[best]) best = p.severity;
  return best;
}

/** Dolores a los que ninguna iniciativa apunta todavía. */
export function unaddressedPains(data: FlowData): PainPoint[] {
  const covered = new Set(data.initiatives.flatMap((i) => i.painIds));
  return data.pains.filter((p) => !covered.has(p.id));
}

export function coverStats(data: FlowData) {
  return {
    steps: data.steps.length,
    pains: data.pains.length,
    initiatives: data.initiatives.length,
    launched: data.initiatives.filter((i) => i.status === 'launched').length,
    revenue: sum(data.pains.map((p) => p.revenueMxnYear)),
  };
}

export function boardColumns(data: FlowData): Array<{ status: InitiativeStatus; items: Initiative[] }> {
  return STATUSES.map((status) => ({ status, items: data.initiatives.filter((i) => i.status === status) }));
}

export interface HeatRow {
  step: Step;
  num: number;
  revenue: number;
  impact: number;
  /** Fracción del total de ingresos en juego. */
  share: number;
  /** 0..3, escala relativa al paso con más ingresos en juego. */
  level: 0 | 1 | 2 | 3;
  painCount: number;
  initCount: number;
}

export function heatRows(data: FlowData): { rows: HeatRow[]; totalRevenue: number; totalImpact: number } {
  const totalRevenue = sum(data.pains.map((p) => p.revenueMxnYear));
  const totalImpact = sum(data.initiatives.map((i) => i.impactMxnYear));
  const raw = data.steps.map((step, idx) => {
    const pains = painsOf(data, step.id);
    const inits = initsOf(data, step.id);
    return { step, num: idx + 1, revenue: sum(pains.map((p) => p.revenueMxnYear)), impact: sum(inits.map((i) => i.impactMxnYear)), painCount: pains.length, initCount: inits.length };
  });
  const max = Math.max(0, ...raw.map((r) => r.revenue));
  const rows = raw.map<HeatRow>((r) => {
    const ratio = max ? r.revenue / max : 0;
    const level = (r.revenue === 0 ? 0 : ratio > 0.66 ? 3 : ratio > 0.33 ? 2 : 1) as HeatRow['level'];
    return { ...r, share: totalRevenue ? r.revenue / totalRevenue : 0, level };
  });
  return { rows, totalRevenue, totalImpact };
}

export interface KpiSummary {
  hasChart: boolean;
  current: number | null;
  /** 0..1 — avance de la serie hacia la meta, a partir del primer valor. */
  progress: number | null;
}

export function kpiSummary(k: Kpi): KpiSummary {
  const hasChart = k.values.length >= 2;
  const current = k.values.length ? k.values[k.values.length - 1] : null;
  let progress: number | null = null;
  if (hasChart && k.target != null && current != null) {
    const first = k.values[0];
    const span = k.target - first;
    progress = span === 0 ? 1 : Math.min(1, Math.max(0, (current - first) / span));
  }
  return { hasChart, current, progress };
}
