const mxn = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
const mxnCompact = new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 1 });
const month = new Intl.DateTimeFormat('es-MX', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** `1 200 000` → "MXN 1,200,000"; `null` → "MXN —". */
export function money(value: number | null | undefined): string {
  return value ? `MXN ${mxn.format(value)}` : 'MXN —';
}

/** Versión corta para celdas pequeñas: "MXN 4.5 M". */
export function moneyShort(value: number | null | undefined): string {
  if (!value) return 'MXN —';
  return `MXN ${mxnCompact.format(value)}`;
}

/** `2026-10` → "oct 2026"; vacío → "Sin definir". */
export function monthLabel(iso: string): string {
  if (!/^\d{4}-\d{2}$/.test(iso)) return 'Sin definir';
  return month.format(new Date(`${iso}-01T00:00:00Z`)).replace('.', '');
}

export function percent(ratio: number): string {
  return `${Math.round(ratio * 100)} %`;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
