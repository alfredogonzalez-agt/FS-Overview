import { useCallback, useEffect, useMemo, useState } from 'react';

const KEY = 'bf-e2e-present-v1';

/**
 * Iniciativas marcadas "para la presentación", en el orden en que se marcaron.
 * Es una preferencia de quien presenta (no forma parte de los datos); vive en este navegador
 * y viaja en la URL del enlace de presentación.
 */
export function usePresentSelection(validIds: string[] | null) {
  const [raw, setRaw] = useState<string[]>(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { window.localStorage.setItem(KEY, JSON.stringify(raw)); } catch { /* modo privado */ }
  }, [raw]);

  const validKey = validIds?.join('|') ?? null;
  const ids = useMemo(() => (validIds ? raw.filter((id) => validIds.includes(id)) : raw), [raw, validKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = useCallback((id: string) => setRaw((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id])), []);
  const clear = useCallback(() => setRaw([]), []);
  return { ids, has: (id: string) => ids.includes(id), toggle, clear };
}

export type PresentSelection = ReturnType<typeof usePresentSelection>;
