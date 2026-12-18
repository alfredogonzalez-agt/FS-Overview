/**
 * Modelo de datos del mapa de flujo E2E.
 *
 * Es el contrato único entre la UI y cualquier fuente de datos
 * (JSON versionado hoy; Redash o un MCP de datos mañana).
 * Los códigos (`severity`, `status`) son estables; las etiquetas en español
 * viven en `lib/labels.ts`.
 */

export type Severity = 'high' | 'medium' | 'low';
export type InitiativeStatus = 'idea' | 'discovery' | 'in_progress' | 'launched';

export interface Step {
  id: string;
  name: string;
  description: string;
  systems: string[];
  roles: string[];
  people: string[];
}

export interface PainPoint {
  id: string;
  stepId: string;
  title: string;
  severity: Severity;
  /** Ingreso estimado en juego, MXN por año. `null` si no hay estimación. */
  revenueMxnYear: number | null;
  raisedBy: string;
  /** Mes en formato ISO `YYYY-MM`. */
  raisedOn: string;
  summary: string;
  why: string;
}

export interface Kpi {
  id: string;
  name: string;
  unit: string;
  target: number | null;
  /** Serie histórica, del valor más antiguo al más reciente. */
  values: number[];
}

export interface Initiative {
  id: string;
  stepId: string;
  name: string;
  status: InitiativeStatus;
  owner: string;
  /** Mes ISO `YYYY-MM` o cadena vacía si aún no está definido. */
  start: string;
  target: string;
  /** Impacto esperado, MXN por año. */
  impactMxnYear: number | null;
  description: string;
  painIds: string[];
  kpis: Kpi[];
}

export interface FlowData {
  /** `true` mientras los datos sean de demostración. */
  mock: boolean;
  /** Fecha de última actualización de los datos (ISO). */
  updatedAt: string;
  steps: Step[];
  pains: PainPoint[];
  initiatives: Initiative[];
}
