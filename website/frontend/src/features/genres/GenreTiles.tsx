import { Link } from 'react-router';
import { Skeleton } from '../../design-system/components/Skeleton';
import { formatRating, plural } from '../../lib/format';
import { useGenres } from '../../lib/queries';
import styles from './GenreTiles.module.css';

/** Genre tiles: name, film count and average rating, with posters fanned in when TMDb has them. */
export function GenreTiles({ limit }: { limit?: number }) {
  const { data, isLoading } = useGenres();
  const genres = limit ? data?.slice(0, limit) : data;

  return (
    <ul className={styles.grid}>
      {isLoading &&
        Array.from({ length: limit ?? 12 }, (_, i) => (
          <li key={i}><Skeleton height={148} radius={12} /></li>
        ))}
      {genres?.map((g) => (
        <li key={g.slug}>
          <Link to={`/genre/${g.slug}`} className={styles.tile}>
            <span className={styles.name}>{g.name}</span>
            <span className={`${styles.meta} num`}>
              {plural(g.films, 'film')}
              <span className={styles.sep} aria-hidden="true" />
              <span className={styles.dot} aria-hidden="true" />
              {formatRating(g.averageRating)} avg
            </span>
            {g.posterUrls.length > 0 && (
              <span className={styles.posters} aria-hidden="true">
                {g.posterUrls.slice(0, 3).map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" />
                ))}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
