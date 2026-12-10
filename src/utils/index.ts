export function generateId(prefix = 'rem'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatLiters(ml: number): string {
  const liters = Number((ml / 1000).toFixed(2));
  return `${liters} L`;
}

export * from './timeFormat';
