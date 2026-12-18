const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('en');
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const formatVotes = (n: number | null | undefined) => (n ? compact.format(n) : '—');
export const formatNumber = (n: number | null | undefined) => (n == null ? '—' : whole.format(n));
export const formatRating = (r: number | null | undefined) => (r == null ? '—' : r.toFixed(1));

export function formatRuntime(min: number | null | undefined): string {
  if (!min) return '—';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : date.format(d);
}

/** Budgets keep the dataset's currency; "$" amounts get grouping, others show their code. */
export function formatMoney(amount: number | null | undefined, currency = '$'): string {
  if (amount == null) return '—';
  return currency === '$' ? `$${whole.format(amount)}` : `${currency} ${whole.format(amount)}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${whole.format(n)} ${n === 1 ? one : many}`;

/** Stable 0–359 hue from a string, used to tint typographic posters. */
export function hueOf(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}
