import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar } from '../design-system/components/Avatar';
import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { Skeleton } from '../design-system/components/Skeleton';
import { Rail } from '../features/movies/Rail';
import { usePerson } from '../lib/queries';
import { formatRating } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './PersonPage.module.css';

/** One page for actors, directors and writers: a person can hold several roles. */
export function PersonPage() {
  const id = Number(useParams().id);
  const { data: person, isLoading, isError, error } = usePerson(id);
  const [role, setRole] = useState<string | null>(null);
  usePageTitle(person?.name);

  const activeRole = role ?? person?.roles[0]?.role ?? null;
  const credits = useMemo(
    () => person?.credits.filter((c) => c.role === activeRole) ?? [],
    [person, activeRole],
  );

  if (isError) {
    const missing = (error as { status?: number }).status === 404;
    return (
      <div className="page">
        <EmptyState
          tone={missing ? 'empty' : 'error'}
          title={missing ? 'This person isn’t on Kinora' : 'This page didn’t load'}
          action={<Button to="/" variant="primary">Back to home</Button>}
        >
          {missing ? 'The link may be out of date.' : 'Something went wrong on our side. Try again in a moment.'}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={styles.person}>
      <header className={`page ${styles.header}`}>
        {isLoading || !person ? (
          <>
            <Skeleton width={128} height={128} radius="50%" />
            <div className={styles.identity}>
              <Skeleton height={48} width={320} />
              <Skeleton height={16} width={200} />
            </div>
          </>
        ) : (
          <>
            <Avatar name={person.name} src={person.photoUrl} size={128} />
            <div className={styles.identity}>
              <h1 className={styles.name}>{person.name}</h1>
              <ul className={styles.roles} aria-label="Roles">
                {person.roles.map((r) => (
                  <li key={r.role} className={styles.role}>{r.role} <span className="num">{r.count}</span></li>
                ))}
              </ul>
              <dl className={styles.stats}>
                <div><dt>Films on Kinora</dt><dd className="num">{person.films}</dd></div>
                <div>
                  <dt>Average rating</dt>
                  <dd className="num"><span className={styles.dot} aria-hidden="true" />{formatRating(person.averageRating)}</dd>
                </div>
                <div>
                  <dt>Active</dt>
                  <dd className="num">{person.firstYear === person.lastYear ? person.firstYear : `${person.firstYear}–${person.lastYear}`}</dd>
                </div>
              </dl>
            </div>
          </>
        )}
      </header>

      <div className={styles.sections}>
        <Rail title="Known for" description="Their most-voted films" movies={person?.knownFor} loading={isLoading} />

        {person && (
          <section className="page" aria-labelledby="filmography">
            <div className={styles.filmHead}>
              <h2 id="filmography" className={styles.h2}>Filmography</h2>
              {person.roles.length > 1 && (
                <div className={styles.segment} role="tablist" aria-label="Role">
                  {person.roles.map((r) => (
                    <button
                      key={r.role}
                      role="tab"
                      aria-selected={activeRole === r.role}
                      className={styles.segmentItem}
                      onClick={() => setRole(r.role)}
                    >
                      {r.role}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Title</th>
                  {activeRole === 'Actor' && <th scope="col" className={styles.hideSm}>Billing</th>}
                  <th scope="col" className={styles.right}>Rating</th>
                </tr>
              </thead>
              <tbody>
                {credits.map((c) => (
                  <tr key={`${c.movieId}-${c.role}`}>
                    <td className="num">{c.year ?? '—'}</td>
                    <td><Link to={`/movie/${c.movieId}`} className={styles.filmLink}>{c.title}</Link></td>
                    {activeRole === 'Actor' && <td className={`num ${styles.hideSm} ${styles.muted}`}>#{c.order}</td>}
                    <td className={`num ${styles.right}`}>
                      {c.rating != null ? <><span className={styles.dot} aria-hidden="true" />{formatRating(c.rating)}</> : <span className={styles.muted}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}
