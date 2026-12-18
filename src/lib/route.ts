import { useCallback, useEffect, useState } from 'react';

export type View = 'cover' | 'flow' | 'board' | 'heat' | 'present';
export type SelKind = 'step' | 'pain' | 'init';
export interface Selection {
  kind: SelKind;
  id: string;
}
export interface Route {
  view: View;
  sel: Selection | null;
  /** Solo en la presentación: ids de iniciativas, en orden. */
  ids: string[];
  /** Solo en la presentación: índice de la diapositiva (0 = portada). */
  slide: number;
}

const VIEW_SLUG: Record<View, string> = { cover: '', flow: 'flujo', board: 'tablero', heat: 'calor', present: 'presentar' };
const KIND_SLUG: Record<SelKind, string> = { step: 'paso', pain: 'dolor', init: 'iniciativa' };

const SLUG_VIEW = Object.fromEntries(Object.entries(VIEW_SLUG).map(([v, s]) => [s, v])) as Record<string, View>;
const SLUG_KIND = Object.fromEntries(Object.entries(KIND_SLUG).map(([k, s]) => [s, k])) as Record<string, SelKind>;

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const [, v = '', a, b] = path.split('/');
  const view = SLUG_VIEW[v] ?? 'cover';
  if (view === 'present') {
    const ids = (new URLSearchParams(query).get('i') ?? '').split(',').filter(Boolean);
    return { view, sel: null, ids, slide: Math.max(0, parseInt(a ?? '0', 10) || 0) };
  }
  const kind = a ? SLUG_KIND[a] : undefined;
  return { view, sel: view !== 'cover' && kind && b ? { kind, id: decodeURIComponent(b) } : null, ids: [], slide: 0 };
}

export function toHash(route: Route): string {
  if (route.view === 'present') {
    const q = route.ids.length ? `?i=${route.ids.map(encodeURIComponent).join(',')}` : '';
    return `#/presentar/${route.slide}${q}`;
  }
  const parts = ['', VIEW_SLUG[route.view]];
  if (route.sel) parts.push(KIND_SLUG[route.sel.kind], encodeURIComponent(route.sel.id));
  return '#' + parts.join('/');
}

/** Enlace absoluto a la presentación con la selección incluida (se puede compartir tal cual). */
export function presentUrl(ids: string[]): string {
  return `${window.location.origin}${window.location.pathname}${toHash({ view: 'present', sel: null, ids, slide: 0 })}`;
}

/** Router mínimo basado en el hash: permite enlazar directamente a un paso, dolor, iniciativa o presentación. */
export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next: Route, replace = false) => {
    const hash = toHash(next);
    if (replace) {
      window.history.replaceState(null, '', hash);
      setRoute(next);
    } else if (hash === window.location.hash) setRoute(next);
    else window.location.hash = hash;
  }, []);

  const go = useCallback((view: View) => navigate({ view, sel: null, ids: [], slide: 0 }), [navigate]);
  const select = useCallback(
    (sel: Selection | null) => navigate({ view: route.view === 'cover' || route.view === 'present' ? 'flow' : route.view, sel, ids: [], slide: 0 }),
    [navigate, route.view],
  );
  const present = useCallback((ids: string[], slide = 0, replace = false) => navigate({ view: 'present', sel: null, ids, slide }, replace), [navigate]);

  return { route, go, select, present };
}
