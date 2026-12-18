import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlowData } from '../data/types';

const KEY = 'bf-e2e-flow-v2';

export type Update = (fn: (draft: FlowData) => void) => void;

export const uid = (prefix: string) => prefix + Math.random().toString(36).slice(2, 8);

export function patch<T extends { id: string }>(list: T[], id: string, p: Partial<T>) {
  const x = list.find((i) => i.id === id);
  if (x) Object.assign(x, p);
}

function valid(d: unknown): d is FlowData {
  const x = d as FlowData;
  return !!x && Array.isArray(x.steps) && Array.isArray(x.pains) && Array.isArray(x.initiatives);
}

/**
 * Estado editable del mapa. Parte del JSON del repo (`base`); las ediciones se guardan
 * en localStorage y se pueden exportar a JSON para versionarlas de vuelta en el repo.
 */
export function useFlowStore(base: FlowData | null) {
  const [data, setData] = useState<FlowData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    if (!base) return;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (valid(d)) {
          setData(d);
          setDirty(true);
          ready.current = true;
          return;
        }
      }
    } catch { /* datos locales ilegibles: se ignoran */ }
    setData(base);
    ready.current = true;
  }, [base]);

  useEffect(() => {
    if (!ready.current || !dirty || !data) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* sin espacio / modo privado */ }
  }, [data, dirty]);

  const update = useCallback<Update>((fn) => {
    setData((prev) => {
      if (!prev) return prev;
      const d = structuredClone(prev);
      fn(d);
      d.mock = false;
      d.updatedAt = new Date().toISOString().slice(0, 10);
      return d;
    });
    setDirty(true);
  }, []);

  const exportJson = useCallback(() => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flow.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setNotice('JSON exportado. Reemplaza src/data/flow.json y haz commit para versionarlo.');
  }, [data]);

  const importJson = useCallback(async (file: File) => {
    try {
      const d = JSON.parse(await file.text());
      if (!valid(d)) throw new Error('El archivo no tiene steps, pains e initiatives.');
      setData(d);
      setDirty(true);
      setNotice(`Importado ${file.name}.`);
    } catch (e) {
      setNotice(`No se pudo importar: ${(e as Error).message}`);
    }
  }, []);

  const reset = useCallback(() => {
    try { window.localStorage.removeItem(KEY); } catch { /* noop */ }
    setData(base);
    setDirty(false);
    setNotice('Datos restablecidos al JSON del repo.');
  }, [base]);

  return { data, dirty, notice, dismissNotice: () => setNotice(null), update, exportJson, importJson, reset };
}
