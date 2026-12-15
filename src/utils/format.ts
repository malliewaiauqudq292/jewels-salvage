/**
 * Thousands separator without Intl — Hermes ships an incomplete
 * Intl.NumberFormat, so a plain regex is the safe route.
 */
export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const sign = safe < 0 ? '-' : '';
  return sign + String(Math.abs(safe)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
