import { Link } from 'react-router';
import { LISTS } from '../features/browse/lists';
import { useFacets, useMe } from '../lib/queries';
import { formatNumber } from '../lib/format';
import styles from './Footer.module.css';

export function Footer() {
  const facets = useFacets();
  const f = facets.data;
  const me = useMe();
  return (
    <footer className={styles.footer}>
      <div className={`page ${styles.grid}`}>
        <div className={styles.brand}>
          <img src="/brand/kinora-wordmark-paper.svg" alt="Kinora" width="110" height="32" />
          <p className={styles.tagline}>
            Films, the people who make them, and what to watch next.
          </p>
        </div>
        <nav aria-label="Movies" className={styles.col}>
          <h2 className={styles.colTitle}>Movies</h2>
          {LISTS.map((l) => (
            <Link key={l.slug} to={`/browse/${l.slug}`}>{l.label}</Link>
          ))}
          <Link to="/genres">Genres</Link>
        </nav>
        <nav aria-label="Your lists" className={styles.col}>
          <h2 className={styles.colTitle}>Your lists</h2>
          <Link to="/favorites">Favorites</Link>
          <Link to="/watchlist">Watchlist</Link>
          {me.data ? <Link to="/profile">Profile</Link> : <Link to="/signin">Sign in</Link>}
        </nav>
        <nav aria-label="Kinora" className={styles.col}>
          <h2 className={styles.colTitle}>Kinora</h2>
          <Link to="/about">About</Link>
          <Link to="/search">Search</Link>
        </nav>
      </div>
      <div className={`page ${styles.legal}`}>
        <div className={styles.attribution}>
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className={styles.tmdb}>
            {/* TMDB's own logo, unaltered and smaller than Kinora's, as their attribution terms require. */}
            <img src="/brand/tmdb-logo.svg" alt="TMDB" width="92" height="12" />
          </a>
          <p>Film data: IMDb. Images: TMDB. This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</p>
        </div>
        <p>
          {f && (
            <span className={f.datasetLabel ? styles.sample : undefined}>
              {f.datasetLabel && <span className={styles.dot} aria-hidden="true" />}
              {f.datasetLabel ? `${f.datasetLabel} · ` : ''}
              <span className="num">{formatNumber(f.movieCount)}</span> films ·{' '}
            </span>
          )}
          Kinora · 2026
        </p>
      </div>
    </footer>
  );
}
