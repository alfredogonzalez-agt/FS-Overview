import type { InitiativeStatus, Severity } from '../data/types';

export const SEVERITIES: Severity[] = ['high', 'medium', 'low'];
export const SEVERITY_LABEL: Record<Severity, string> = {
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};
/** Ranking numérico para elegir la mayor severidad de un paso. */
export const SEVERITY_RANK: Record<Severity, number> = { high: 3, medium: 2, low: 1 };

export const STATUSES: InitiativeStatus[] = ['idea', 'discovery', 'in_progress', 'launched'];
export const STATUS_LABEL: Record<InitiativeStatus, string> = {
  idea: 'Idea',
  discovery: 'Discovery',
  in_progress: 'En curso',
  launched: 'Lanzada',
};
export const STATUS_SUB: Record<InitiativeStatus, string> = {
  idea: 'Aún sin arrancar',
  discovery: 'Explorando la solución',
  in_progress: 'Construyendo',
  launched: 'Ya en producción',
};
