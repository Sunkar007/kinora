import styles from './Skeleton.module.css';

/** A placeholder block with the exact geometry of the content it stands in for. */
export function Skeleton({ width, height, radius, className = '' }: { width?: number | string; height?: number | string; radius?: number | string; className?: string }) {
  return <span className={`${styles.skeleton} ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

/** Skeleton for a movie card: poster plus two text lines. */
export function CardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <Skeleton className={styles.poster} />
      <Skeleton height={14} width="80%" />
      <Skeleton height={12} width="45%" />
    </div>
  );
}
