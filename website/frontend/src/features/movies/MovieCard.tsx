import { Link } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, BookmarkCheck, Heart } from 'lucide-react';
import { Poster } from '../../design-system/components/Poster';
import { api } from '../../lib/api';
import { formatRating } from '../../lib/format';
import type { MovieCard as Movie, MovieDetail } from '../../lib/types';
import { usePersonal } from '../lists/usePersonal';
import styles from './MovieCard.module.css';

/**
 * The poster card used in every rail and grid. Hover or focus raises it into the spotlight and reveals
 * the quick actions (favorite, watchlist), which stay visible once switched on.
 */
export function MovieCard({ movie, eager, note }: { movie: Movie; eager?: boolean; note?: string | null }) {
  const qc = useQueryClient();
  const personal = usePersonal();
  const fav = personal.isFavorite(movie.id);
  const watch = personal.onWatchlist(movie.id);
  const yours = personal.ratingOf(movie.id);
  // Start loading the detail page as soon as the pointer shows intent.
  const prefetch = () =>
    qc.prefetchQuery({ queryKey: ['movie', movie.id], queryFn: () => api.get<MovieDetail>(`/api/movies/${movie.id}`), staleTime: 60_000 });

  return (
    <div className={styles.card} onPointerEnter={prefetch}>
      <Link to={`/movie/${movie.id}`} className={styles.link} onFocus={prefetch}>
        <div className={styles.frame}>
          <Poster title={movie.title} src={movie.posterUrl} eager={eager} />
        </div>
        <div className={styles.meta}>
          {/* A typographic poster already shows the title; keep it for screen readers only. */}
          <h3 className={movie.posterUrl ? styles.title : 'visually-hidden'}>{movie.title}</h3>
          <p className={styles.sub}>
            <span className="num">{movie.year ?? '—'}</span>
            {movie.rating != null && (
              <>
                <span className={styles.sep} aria-hidden="true" />
                <span className={styles.dot} aria-hidden="true" />
                <span className="num">
                  <span className="visually-hidden">rated </span>
                  {formatRating(movie.rating)}
                </span>
              </>
            )}
            {yours != null && (
              <>
                <span className={styles.sep} aria-hidden="true" />
                <span className={styles.yours}>
                  You <span className="num">{yours}</span>
                </span>
              </>
            )}
          </p>
          {note && <p className={styles.note}>{note}</p>}
        </div>
      </Link>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.action} ${watch ? styles.active : ''}`}
          aria-pressed={watch}
          aria-label={watch ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
          title={watch ? 'On your watchlist' : 'Add to watchlist'}
          onClick={() => personal.flip('watchlist', movie.id, movie.title, !watch)}
        >
          {watch ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        </button>
        <button
          type="button"
          className={`${styles.action} ${fav ? styles.active : ''}`}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
          title={fav ? 'In your favorites' : 'Add to favorites'}
          onClick={() => personal.flip('favorites', movie.id, movie.title, !fav)}
        >
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  );
}
