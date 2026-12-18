import { useState } from 'react';
import { useLocation } from 'react-router';
import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { MovieGrid } from '../features/movies/MovieGrid';
import { useMe, useRatedList, useSavedList } from '../lib/queries';
import { plural } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import type { ListKind } from '../lib/types';
import styles from './SimplePage.module.css';

type PageKind = ListKind | 'ratings';

const SORTS: Record<PageKind, [string, string][]> = {
  favorites: [['added', 'Recently added'], ['rating', 'Highest rated'], ['year', 'Newest'], ['title', 'Title A–Z']],
  watchlist: [['added', 'Recently added'], ['rating', 'Highest rated'], ['year', 'Newest'], ['title', 'Title A–Z']],
  ratings: [['recent', 'Recently rated'], ['score', 'Your highest scores'], ['title', 'Title A–Z']],
};

const COPY: Record<PageKind, { title: string; lede: string; empty: string }> = {
  favorites: {
    title: 'Favorites',
    lede: 'The films you love, saved to your account.',
    empty: 'Use the heart on any poster or film page to keep it here.',
  },
  watchlist: {
    title: 'Watchlist',
    lede: 'Films you want to see next.',
    empty: 'Use the bookmark on any poster to add a film here.',
  },
  ratings: {
    title: 'Your ratings',
    lede: 'Every film you’ve scored, out of 10.',
    empty: 'Open any film and give it a score from 1 to 10.',
  },
};

export function ListPage({ kind }: { kind: PageKind }) {
  const me = useMe();
  const [sort, setSort] = useState(SORTS[kind][0][0]);
  const signedIn = !!me.data;
  const saved = useSavedList(kind === 'ratings' ? 'favorites' : kind, sort, signedIn && kind !== 'ratings');
  const rated = useRatedList(sort, signedIn && kind === 'ratings');
  const list = kind === 'ratings' ? rated : saved;
  const location = useLocation();
  const copy = COPY[kind];
  usePageTitle(copy.title);

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.lede}>{copy.lede}</p>
      </header>

      {me.isSuccess && !signedIn && (
        <EmptyState
          title={`Sign in to see ${copy.title === 'Your ratings' ? 'your ratings' : `your ${copy.title.toLowerCase()}`}`}
          action={<Button to={`/signin?next=${encodeURIComponent(location.pathname)}`} variant="primary">Sign in</Button>}
        >
          Lists are saved to your account, so they follow you to any device.
        </EmptyState>
      )}

      {signedIn && list.data && list.data.total === 0 && (
        <EmptyState title="Nothing here yet" action={<Button to="/browse/popular" variant="primary">Browse popular films</Button>}>
          {copy.empty}
        </EmptyState>
      )}

      {signedIn && (list.isLoading || (list.data && list.data.total > 0)) && (
        <>
          <div className={styles.toolbar}>
            <p className={`${styles.count} num`}>{list.data ? plural(list.data.total, 'film') : 'Loading'}</p>
            <label>
              <span className="visually-hidden">Sort by</span>
              <select className="pill-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS[kind].map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          <MovieGrid movies={list.data?.items.map((i) => i.movie)} loading={list.isLoading} count={12} />
        </>
      )}
    </div>
  );
}
