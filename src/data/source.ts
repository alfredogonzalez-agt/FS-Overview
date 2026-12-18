import type { FlowData } from './types';
import flowJson from './flow.json';

/**
 * Punto de integración de datos.
 *
 * La UI solo conoce esta interfaz. Hoy la única implementación lee el JSON
 * versionado en el repo. Para conectar Redash o un MCP de datos basta con
 * añadir otra implementación (por ejemplo `RedashDataSource`, que haga fetch
 * a la API de un query y mapee filas a `FlowData`) y elegirla en `activeSource`.
 */
export interface DataSource {
  readonly name: string;
  load(): Promise<FlowData>;
}

export class JsonDataSource implements DataSource {
  readonly name = 'JSON versionado';
  async load(): Promise<FlowData> {
    return flowJson as FlowData;
  }
}

// Ejemplo de esqueleto para una integración futura (no se usa todavía):
//
// export class RedashDataSource implements DataSource {
//   readonly name = 'Redash';
//   constructor(private baseUrl: string, private queryId: number, private apiKey: string) {}
//   async load(): Promise<FlowData> { /* fetch + mapear filas → FlowData */ }
// }

export const activeSource: DataSource = new JsonDataSource();
