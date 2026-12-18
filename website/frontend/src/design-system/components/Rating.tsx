import { formatRating, formatVotes } from '../../lib/format';
import styles from './Rating.module.css';

interface Props {
  value: number | null;
  votes?: number | null;
  size?: 'sm' | 'lg';
}

/** The Kinora rating: an Ember spotlight dot and a tabular number out of 10. */
export function Rating({ value, votes, size = 'sm' }: Props) {
  if (value == null) {
    return <span className={`${styles.rating} ${styles[size]} ${styles.none}`}>Not rated yet</span>;
  }
  return (
    <span className={`${styles.rating} ${styles[size]}`}>
      <span className={styles.dot} aria-hidden="true" />
      <span className="num">
        <span className="visually-hidden">Rated </span>
        {formatRating(value)}
        {size === 'lg' && <span className={styles.outOf}>/10</span>}
        <span className="visually-hidden"> out of 10</span>
      </span>
      {votes != null && size === 'lg' && (
        <span className={`${styles.votes} num`}>{formatVotes(votes)} votes</span>
      )}
    </span>
  );
}

/** A thin 0–10 bar for the movie page. */
export function RatingBar({ value }: { value: number | null }) {
  if (value == null) return null;
  return (
    <span className={styles.bar} aria-hidden="true">
      <span style={{ width: `${value * 10}%` }} />
    </span>
  );
}
