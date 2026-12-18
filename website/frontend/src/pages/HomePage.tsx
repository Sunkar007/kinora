import { Link } from 'react-router';
import { Avatar } from '../design-system/components/Avatar';
import { EmptyState } from '../design-system/components/EmptyState';
import { Button } from '../design-system/components/Button';
import { Hero } from '../features/movies/Hero';
import { Rail } from '../features/movies/Rail';
import { GenreTiles } from '../features/genres/GenreTiles';
import { useForYou, useHome, useMe } from '../lib/queries';
import { formatRating, plural } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './HomePage.module.css';

export function HomePage() {
  const { data, isLoading, isError, refetch } = useHome();
  const me = useMe();
  const forYou = useForYou(!!me.data, 18);
  usePageTitle(null);

  if (isError) {
    return (
      <div className={`page ${styles.error}`}>
        <EmptyState
          tone="error"
          title="The catalogue didn’t load"
          action={<Button variant="primary" onClick={() => refetch()}>Try again</Button>}
        >
          Something went wrong on our side. Try again in a moment.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className={styles.home}>
      <Hero items={data?.hero} />
      <div className={styles.rails}>
        {forYou.data && forYou.data.items.length > 0 && (
          <Rail
            title="For you"
            description="Picked from the films you loved"
            seeAll="/for-you"
            movies={forYou.data.items.map((i) => i.movie)}
          />
        )}
        <Rail
          title="Trending"
          description="Recent films people are watching and rating"
          seeAll="/browse/trending"
          movies={data?.trending}
          loading={isLoading}
        />
        <Rail title="Popular" description="The films the most people have rated" seeAll="/browse/popular" movies={data?.popular} loading={isLoading} />
        <Rail
          title="Top rated"
          description="The highest-rated films of all time"
          seeAll="/browse/top-rated"
          movies={data?.topRated.slice(0, 10)}
          loading={isLoading}
          ranked
        />

        <section className={`page ${styles.section}`} aria-labelledby="genres-title">
          <div className={styles.sectionHead}>
            <h2 id="genres-title" className={styles.sectionTitle}>Browse by genre</h2>
            <Link to="/genres" className="link">All genres</Link>
          </div>
          <GenreTiles limit={10} />
        </section>

        {data && data.topDirectors.length > 0 && (
          <Rail
            title="Directors with the highest average rating"
            description="Directors whose films audiences rate highest"
            wide
          >
            {data.topDirectors.map((d) => (
              <li key={d.id} className={styles.directorItem}>
                <Link to={`/person/${d.id}`} className={styles.director}>
                  <Avatar name={d.name} src={d.photoUrl} size={64} />
                  <span className={styles.directorText}>
                    <span className={styles.directorName}>{d.name}</span>
                    <span className={`${styles.directorMeta} num`}>
                      <span className={styles.dot} aria-hidden="true" />
                      {formatRating(d.averageRating)} avg · {plural(d.films, 'film')}
                    </span>
                    {d.bestKnown && <span className={styles.directorBest}>{d.bestKnown}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </Rail>
        )}

        <Rail title="New releases" description="The newest films that already have ratings" movies={data?.latest} loading={isLoading} />
      </div>
    </div>
  );
}
