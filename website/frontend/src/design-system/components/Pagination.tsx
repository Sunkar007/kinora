import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '../../lib/format';
import styles from './Pagination.module.css';

/** Pages 1 … 4 5 [6] 7 8 … 40, with the range shown ("Showing 101–120 of 3,214"). */
export function Pagination({ page, totalPages, total, size, onChange }: {
  page: number;
  totalPages: number;
  total: number;
  size: number;
  onChange: (page: number) => void;
}) {
  if (total === 0) return null;
  const from = (page - 1) * size + 1;
  const to = Math.min(total, page * size);
  const pages = pageWindow(page, totalPages);

  return (
    <nav className={styles.nav} aria-label="Pagination">
      <p className={`${styles.range} num`}>
        {formatNumber(from)}–{formatNumber(to)} <span>of {formatNumber(total)}</span>
      </p>
      {totalPages > 1 && (
        <ol className={styles.pages}>
          <li>
            <button className={styles.step} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
              <ChevronLeft size={18} />
            </button>
          </li>
          {pages.map((p, i) =>
            p === null ? (
              <li key={`gap-${i}`} className={styles.gap} aria-hidden="true">…</li>
            ) : (
              <li key={p}>
                <button
                  className={`${styles.page} num`}
                  aria-current={p === page ? 'page' : undefined}
                  onClick={() => onChange(p)}
                >
                  {p}
                </button>
              </li>
            ),
          )}
          <li>
            <button className={styles.step} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
              <ChevronRight size={18} />
            </button>
          </li>
        </ol>
      )}
    </nav>
  );
}

function pageWindow(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}
