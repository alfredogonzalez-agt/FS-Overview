import { useCallback, useEffect, useState } from 'react';

export type View = 'cover' | 'flow' | 'board' | 'heat';
export type SelKind = 'step' | 'pain' | 'init';
export interface Selection {
  kind: SelKind;
  id: string;
}
export interface Route {
  view: View;
  sel: Selection | null;
}

const VIEW_SLUG: Record<View, string> = { cover: '', flow: 'flujo', board: 'tablero', heat: 'calor' };
const KIND_SLUG: Record<SelKind, string> = { step: 'paso', pain: 'dolor', init: 'iniciativa' };

const SLUG_VIEW = Object.fromEntries(Object.entries(VIEW_SLUG).map(([v, s]) => [s, v])) as Record<string, View>;
const SLUG_KIND = Object.fromEntries(Object.entries(KIND_SLUG).map(([k, s]) => [s, k])) as Record<string, SelKind>;

export function parseHash(hash: string): Route {
  const [, v = '', k, id] = hash.replace(/^#/, '').split('/');
  const view = SLUG_VIEW[v] ?? 'cover';
  const kind = k ? SLUG_KIND[k] : undefined;
  return { view, sel: view !== 'cover' && kind && id ? { kind, id: decodeURIComponent(id) } : null };
}

export function toHash(route: Route): string {
  const parts = ['', VIEW_SLUG[route.view]];
  if (route.sel) parts.push(KIND_SLUG[route.sel.kind], encodeURIComponent(route.sel.id));
  return '#' + parts.join('/');
}

/** Router mínimo basado en el hash: permite enlazar directamente a un paso, dolor o iniciativa. */
export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const hash = toHash(next);
    if (hash === window.location.hash) setRoute(next);
    else window.location.hash = hash;
  }, []);

  const go = useCallback((view: View) => navigate({ view, sel: null }), [navigate]);
  const select = useCallback((sel: Selection | null) => navigate({ view: route.view === 'cover' ? 'flow' : route.view, sel }), [navigate, route.view]);

  return { route, go, select };
}
