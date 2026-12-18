import { useLocation } from 'react-router';
import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { MovieGrid } from '../features/movies/MovieGrid';
import { plural } from '../lib/format';
import { useForYou, useMe } from '../lib/queries';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './SimplePage.module.css';

/** Suggestions built from the viewer's favorites and high ratings, each with the film it came from. */
export function ForYouPage() {
  const me = useMe();
  const signedIn = !!me.data;
  const forYou = useForYou(signedIn, 48);
  const location = useLocation();
  usePageTitle('For you');

  const data = forYou.data;
  const notes = Object.fromEntries((data?.items ?? []).map((i) => [i.movie.id, i.because ? `Because you liked ${i.because}` : null]));

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>For you</h1>
        <p className={styles.lede}>
          {data && data.basedOn > 0
            ? `Picked from the ${plural(data.basedOn, 'film')} you loved or rated 7 and above: the same directors, actors and genres.`
            : 'Films picked from what you love: the same directors, actors and genres.'}
        </p>
      </header>

      {me.isSuccess && !signedIn && (
        <EmptyState
          title="Sign in to get suggestions"
          action={<Button to={`/signin?next=${encodeURIComponent(location.pathname)}`} variant="primary">Sign in</Button>}
        >
          Rate films or add them to favorites, and Kinora will suggest what to watch next.
        </EmptyState>
      )}

      {forYou.isError && (
        <EmptyState tone="error" title="Suggestions didn’t load" action={<Button variant="primary" onClick={() => forYou.refetch()}>Try again</Button>}>
          Something went wrong on our side. Try again in a moment.
        </EmptyState>
      )}

      {data && data.basedOn === 0 && (
        <EmptyState title="Nothing to go on yet" action={<Button to="/browse/top-rated" variant="primary">Rate a few films</Button>}>
          Add a few films to favorites or rate them 7 or higher. Suggestions appear here straight away.
        </EmptyState>
      )}

      {data && data.basedOn > 0 && data.items.length === 0 && (
        <EmptyState title="You’ve seen it all" action={<Button to="/browse/popular" variant="primary">Browse popular films</Button>}>
          Every film that matches your taste is already rated, saved or on your watchlist.
        </EmptyState>
      )}

      {signedIn && (forYou.isLoading || (data && data.items.length > 0)) && (
        <MovieGrid movies={data?.items.map((i) => i.movie)} loading={forYou.isLoading} count={12} notes={notes} />
      )}
    </div>
  );
}
