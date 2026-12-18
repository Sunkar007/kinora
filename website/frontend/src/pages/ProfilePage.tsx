import { Link, useLocation } from 'react-router';
import { Avatar } from '../design-system/components/Avatar';
import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { Skeleton } from '../design-system/components/Skeleton';
import { MovieGrid } from '../features/movies/MovieGrid';
import { formatNumber, plural } from '../lib/format';
import { useMe, useRatedList, useStats } from '../lib/queries';
import type { ProfileStats } from '../lib/types';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './ProfilePage.module.css';

const monthYear = (sqlDate: string) =>
  new Date(`${sqlDate.replace(' ', 'T')}Z`).toLocaleDateString('en', { month: 'long', year: 'numeric' });

const hours = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${formatNumber(Math.round(minutes / 6) / 10)} h`);

/** The viewer's own corner: what they rate, how they rate, and what they keep coming back to. */
export function ProfilePage() {
  const me = useMe();
  const signedIn = !!me.data;
  const stats = useStats(signedIn);
  const recent = useRatedList('recent', signedIn);
  const location = useLocation();
  usePageTitle('Your profile');

  if (me.isSuccess && !signedIn) {
    return (
      <div className={`page ${styles.page}`}>
        <EmptyState
          title="Sign in to see your profile"
          action={<Button to={`/signin?next=${encodeURIComponent(location.pathname)}`} variant="primary">Sign in</Button>}
        >
          Your ratings, favorite genres and directors appear here once you start rating films.
        </EmptyState>
      </div>
    );
  }

  const s = stats.data;
  const empty = s && s.totals.ratings === 0 && s.totals.favorites === 0;

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        {me.data && <Avatar name={me.data.displayName} size={72} />}
        <div className={styles.identity}>
          <h1 className={styles.title}>{me.data?.displayName ?? 'Your profile'}</h1>
          <p className={styles.since}>{s ? `Member since ${monthYear(s.totals.memberSince)}` : ' '}</p>
        </div>
        <nav className={styles.links} aria-label="Your pages">
          <Link to="/for-you" className="link">For you</Link>
          <Link to="/ratings" className="link">Your ratings</Link>
          <Link to="/favorites" className="link">Favorites</Link>
          <Link to="/watchlist" className="link">Watchlist</Link>
        </nav>
      </header>

      {stats.isError && (
        <EmptyState tone="error" title="Your profile didn’t load" action={<Button variant="primary" onClick={() => stats.refetch()}>Try again</Button>}>
          Something went wrong on our side. Try again in a moment.
        </EmptyState>
      )}

      {stats.isLoading && <Skeleton height={120} radius="var(--r-md)" />}

      {empty && (
        <EmptyState title="Your profile fills up as you rate" action={<Button to="/browse/top-rated" variant="primary">Rate a few classics</Button>}>
          Give films a score from 1 to 10 or add them to favorites. Kinora will show how you rate, the genres and
          directors you come back to, and suggestions made for you.
        </EmptyState>
      )}

      {s && !empty && (
        <>
          <dl className={styles.totals}>
            <Total label="Films rated" value={formatNumber(s.totals.ratings)} />
            <Total label="Your average" value={s.totals.averageScore != null ? s.totals.averageScore.toFixed(1) : '—'} />
            <Total label="Favorites" value={formatNumber(s.totals.favorites)} />
            <Total label="On watchlist" value={formatNumber(s.totals.watchlist)} />
            <Total label="Time with rated films" value={hours(s.totals.minutesRated)} />
          </dl>

          <div className={styles.split}>
            <section className={styles.panel} aria-labelledby="dist-title">
              <h2 id="dist-title" className={styles.h2}>How you rate</h2>
              <Histogram data={s.histogram} />
            </section>
            <section className={styles.panel} aria-labelledby="genres-title">
              <h2 id="genres-title" className={styles.h2}>Your genres</h2>
              <ol className={styles.genres}>
                {s.genres.map((g) => (
                  <li key={g.slug}>
                    <Link to={`/genre/${g.slug}`} className={styles.genre}>{g.name}</Link>
                    <span className={`${styles.genreMeta} num`}>
                      {plural(g.films, 'film')}
                      {g.yourAverage != null && <> · avg {g.yourAverage.toFixed(1)}</>}
                    </span>
                    <span className={styles.genreBar} style={{ '--share': g.films / s.genres[0].films } as React.CSSProperties} aria-hidden="true" />
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {s.directors.length > 0 && (
            <section className={styles.section} aria-labelledby="directors-title">
              <h2 id="directors-title" className={styles.h2}>Directors you come back to</h2>
              <ul className={styles.directors}>
                {s.directors.map((d) => (
                  <li key={d.id}>
                    <Link to={`/person/${d.id}`} className={styles.director}>
                      <Avatar name={d.name} src={d.photoUrl} size={48} />
                      <span>
                        <span className={styles.directorName}>{d.name}</span>
                        <span className={`${styles.directorMeta} num`}>
                          {plural(d.films, 'film')}
                          {d.yourAverage != null && <> · avg {d.yourAverage.toFixed(1)}</>}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(recent.data?.total ?? 0) > 0 && (
            <section className={styles.section} aria-labelledby="recent-title">
              <div className={styles.sectionHead}>
                <h2 id="recent-title" className={styles.h2}>Recently rated</h2>
                <Link to="/ratings" className="link">All ratings</Link>
              </div>
              <MovieGrid movies={recent.data?.items.slice(0, 12).map((i) => i.movie)} loading={recent.isLoading} count={6} />
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.total}>
      <dt>{label}</dt>
      <dd className="num">{value}</dd>
    </div>
  );
}

/** Ten columns, one per score. The most common score carries the one Ember accent. */
function Histogram({ data }: { data: ProfileStats['histogram'] }) {
  const max = Math.max(...data, 1);
  const mode = data.indexOf(Math.max(...data));
  return (
    <figure className={styles.histogram}>
      <ol className={styles.bars} aria-label="Number of films per score">
        {data.map((count, i) => (
          <li key={i} className={styles.barItem}>
            <span className={`${styles.barCount} num`}>{count || ''}</span>
            <span
              className={`${styles.bar} ${count > 0 && i === mode ? styles.mode : ''}`}
              style={{ height: `${Math.max((count / max) * 100, count ? 4 : 0)}%` }}
              aria-label={`${i + 1} out of 10: ${plural(count, 'film')}`}
              role="img"
            />
            <span className={`${styles.barLabel} num`} aria-hidden="true">{i + 1}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
