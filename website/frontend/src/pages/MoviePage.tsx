import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar } from '../design-system/components/Avatar';
import { Button } from '../design-system/components/Button';
import { ChipLink } from '../design-system/components/Chip';
import { EmptyState } from '../design-system/components/EmptyState';
import { Poster } from '../design-system/components/Poster';
import { Rating, RatingBar } from '../design-system/components/Rating';
import { Skeleton } from '../design-system/components/Skeleton';
import { RatingInput } from '../features/lists/RatingInput';
import { ListButtons } from '../features/lists/ListButtons';
import { Rail } from '../features/movies/Rail';
import { useMovie, useRecommendations, useRelated } from '../lib/queries';
import { formatDate, formatMoney, formatNumber, formatRuntime } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import type { Credit, MovieDetail } from '../lib/types';
import styles from './MoviePage.module.css';

export function MoviePage() {
  const id = Number(useParams().id);
  const { data: movie, isLoading, isError, error } = useMovie(id);
  const recs = useRecommendations(id);
  const related = useRelated(id);
  usePageTitle(movie ? `${movie.title}${movie.year ? ` (${movie.year})` : ''}` : undefined);

  if (isError) {
    const missing = (error as { status?: number }).status === 404;
    return (
      <div className={`page ${styles.state}`}>
        <EmptyState
          tone={missing ? 'empty' : 'error'}
          title={missing ? 'This film isn’t on Kinora' : 'This film didn’t load'}
          action={<Button to="/browse/popular" variant="primary">Browse popular films</Button>}
        >
          {missing
            ? 'The link may be out of date.'
            : 'Something went wrong on our side. Try again in a moment.'}
        </EmptyState>
      </div>
    );
  }

  if (isLoading || !movie) return <MovieSkeleton />;

  const directorIds = new Set(movie.directors.map((d) => d.personId));

  return (
    <article className={styles.movie}>
      <header className={styles.hero}>
        {movie.backdropUrl && <img className={styles.backdrop} src={movie.backdropUrl} alt="" />}
        <div className={styles.light} aria-hidden="true" />
        <div className={`page ${styles.heroGrid}`}>
          <div className={styles.poster}>
            <Poster title={movie.title} src={movie.posterUrl} size="hero" eager />
          </div>
          <div className={styles.identity}>
            <h1 className={styles.title}>
              {movie.title} {movie.year && <span className={`${styles.year} num`}>{movie.year}</span>}
            </h1>
            {movie.originalTitle && movie.originalTitle !== movie.title && (
              <p className={styles.original}>{movie.originalTitle}</p>
            )}
            <p className={`${styles.facts} num`}>
              {movie.datePublished && <span>{formatDate(movie.datePublished)}</span>}
              {movie.runtime && <span>{formatRuntime(movie.runtime)}</span>}
              {movie.languages[0] && <span className={styles.sans}>{movie.languages[0].name}</span>}
            </p>
            <ul className={styles.chips} aria-label="Genres">
              {movie.genres.map((g) => (
                <li key={g.id}><ChipLink to={`/genre/${g.slug}`}>{g.name}</ChipLink></li>
              ))}
            </ul>

            <div className={styles.score}>
              <div className={styles.scoreMain}>
                <Rating value={movie.rating} votes={movie.votes} size="lg" />
                <RatingBar value={movie.rating} />
              </div>
              {movie.metascore != null && (
                <div className={styles.metascore}>
                  <span className="num">{movie.metascore}</span>
                  <small>Metascore</small>
                </div>
              )}
            </div>

            <div className={styles.actions}>
              <ListButtons movieId={movie.id} title={movie.title} />
            </div>
            <RatingInput movieId={movie.id} title={movie.title} />

            <dl className={styles.crew}>
              <CrewLine label={movie.directors.length > 1 ? 'Directors' : 'Director'} people={movie.directors} />
              <CrewLine label={movie.writers.length > 1 ? 'Writers' : 'Writer'} people={movie.writers} />
            </dl>
          </div>
        </div>
      </header>

      <div className={`page ${styles.body}`}>
        <div className={styles.main}>
          {movie.description && (
            <section aria-labelledby="overview">
              <h2 id="overview" className={styles.h2}>Overview</h2>
              <p className={styles.overview}>{movie.description}</p>
            </section>
          )}
          <Cast cast={movie.cast} />
        </div>
        <aside className={styles.side} aria-labelledby="facts">
          <h2 id="facts" className={styles.h2}>Facts</h2>
          <Facts movie={movie} />
        </aside>
      </div>

      <div className={styles.rails}>
        <Rail
          title="Recommended if you liked this"
          description="Shares its director, genres or leading cast"
          movies={recs.data}
          loading={recs.isLoading}
        />
        {related.data && related.data.length > 0 && (
          <Rail
            title={directorIds.size ? `More from ${movie.directors.map((d) => d.name).join(' & ')}` : 'Related films'}
            description="Same director first, then the same production company"
            movies={related.data}
          />
        )}
      </div>
    </article>
  );
}

function CrewLine({ label, people }: { label: string; people: Credit[] }) {
  if (!people.length) return null;
  return (
    <div className={styles.crewLine}>
      <dt>{label}</dt>
      <dd>
        {people.map((p, i) => (
          <span key={p.personId}>
            {i > 0 && ', '}
            <Link to={`/person/${p.personId}`} className="link">{p.name}</Link>
          </span>
        ))}
      </dd>
    </div>
  );
}

function Cast({ cast }: { cast: Credit[] }) {
  const [all, setAll] = useState(false);
  if (!cast.length) return null;
  const shown = all ? cast : cast.slice(0, 10);
  return (
    <section aria-labelledby="cast">
      <div className={styles.sectionHead}>
        <h2 id="cast" className={styles.h2}>Cast</h2>
        {cast.length > 10 && (
          <button className={styles.textButton} onClick={() => setAll(!all)} aria-expanded={all}>
            {all ? 'Show less' : `Full cast (${cast.length})`}
          </button>
        )}
      </div>
      <ol className={styles.cast}>
        {shown.map((p) => (
          <li key={p.personId}>
            <Link to={`/person/${p.personId}`} className={styles.castCard}>
              <Avatar name={p.name} src={p.photoUrl} size={56} />
              <span className={styles.castName}>{p.name}</span>
              <span className={`${styles.castOrder} num`}>Billed #{p.order}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Facts({ movie }: { movie: MovieDetail }) {
  const rows: [string, React.ReactNode][] = [
    ['Original title', movie.originalTitle ?? movie.title],
    ['Released', formatDate(movie.datePublished)],
    ['Runtime', formatRuntime(movie.runtime)],
    ['Countries', join(movie.countries, (c) => <Link to={`/browse/popular?country=${encodeURIComponent(c.name)}`} className="link">{c.name}</Link>)],
    ['Languages', join(movie.languages, (l) => <Link to={`/browse/popular?language=${encodeURIComponent(l.name)}`} className="link">{l.name}</Link>)],
    ['Production', movie.company?.name ?? '—'],
    ['Budget', movie.budget ? formatMoney(movie.budget.amount, movie.budget.currency) : '—'],
    ['US gross', formatMoney(movie.usaGross)],
    ['Worldwide gross', formatMoney(movie.worldwideGross)],
    ['User reviews', formatNumber(movie.reviewsFromUsers)],
    ['Critic reviews', formatNumber(movie.reviewsFromCritics)],
  ];
  // Films added on Kinora carry their own "kn" id and have no IMDb page.
  if (movie.imdbTitleId.startsWith('tt')) rows.push(['IMDb ID', movie.imdbTitleId]);
  return (
    <dl className={styles.facts2}>
      {rows.map(([k, v]) => (
        <div key={k} className={styles.fact}>
          <dt>{k}</dt>
          <dd className="num">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function join<T>(items: T[], render: (t: T) => React.ReactNode): React.ReactNode {
  if (!items.length) return '—';
  return items.map((t, i) => (
    <span key={i}>
      {i > 0 && ', '}
      {render(t)}
    </span>
  ));
}

function MovieSkeleton() {
  return (
    <div className={styles.hero} aria-busy="true" aria-label="Loading film">
      <div className={`page ${styles.heroGrid}`}>
        <div className={styles.poster}><Skeleton className={styles.posterSkeleton} radius={20} /></div>
        <div className={styles.identity}>
          <Skeleton height={56} width="70%" />
          <Skeleton height={16} width="40%" />
          <Skeleton height={32} width="30%" />
          <Skeleton height={44} width="50%" />
        </div>
      </div>
    </div>
  );
}
