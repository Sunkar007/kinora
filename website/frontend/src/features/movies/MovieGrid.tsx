import { CardSkeleton } from '../../design-system/components/Skeleton';
import type { MovieCard as Movie } from '../../lib/types';
import { MovieCard } from './MovieCard';
import styles from './MovieGrid.module.css';

export function MovieGrid({
  movies,
  loading,
  count = 18,
  notes,
}: {
  movies?: Movie[];
  loading?: boolean;
  count?: number;
  /** Optional line under each card, keyed by movie id ("Because you liked …"). */
  notes?: Record<number, string | null | undefined>;
}) {
  return (
    <ul className={styles.grid} aria-busy={loading || undefined}>
      {loading
        ? Array.from({ length: count }, (_, i) => <li key={i}><CardSkeleton /></li>)
        : movies?.map((m, i) => (
            <li key={m.id}><MovieCard movie={m} eager={i < 12} note={notes?.[m.id]} /></li>
          ))}
    </ul>
  );
}
