import { useEffect, useRef, useState } from 'react';
import { NavLink, useParams, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '../design-system/components/Button';
import { RemovableChip } from '../design-system/components/Chip';
import { EmptyState } from '../design-system/components/EmptyState';
import { Pagination } from '../design-system/components/Pagination';
import { FilterPanel } from '../features/browse/FilterPanel';
import { LISTS, findList } from '../features/browse/lists';
import { FILTER_KEYS, useFilters } from '../features/browse/useFilters';
import { MovieGrid } from '../features/movies/MovieGrid';
import { useBrowse, useGenres } from '../lib/queries';
import { formatNumber } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './BrowsePage.module.css';

const SORTS = [
  { value: '', label: 'Default order' },
  { value: 'popularity', label: 'Most votes' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'release', label: 'Newest first' },
  { value: 'release:asc', label: 'Oldest first' },
  { value: 'title:asc', label: 'Title A–Z' },
  { value: 'runtime', label: 'Longest' },
];

/** Serves /browse/:list (trending, popular, top-rated, upcoming) and /genre/:slug. */
export function BrowsePage() {
  const { list: listSlug, slug: genreSlug } = useParams();
  const filters = useFilters();
  const genres = useGenres();
  const [sheet, setSheet] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  // Switching lists keeps the filters; sort and page belong to the list being left.
  const carried = new URLSearchParams();
  for (const key of FILTER_KEYS) searchParams.getAll(key).forEach((value) => carried.append(key, value));
  const carriedFilters = carried.size ? `?${carried}` : '';

  const list = findList(listSlug);
  const genre = genres.data?.find((g) => g.slug === genreSlug);
  const v = filters.values;
  const params = {
    ...v,
    list: genreSlug ? 'all' : (list?.slug ?? 'popular'),
    genre: genreSlug ? [genreSlug, ...(v.genre ?? [])] : v.genre,
  };
  const { data, isLoading, isError, isPlaceholderData, refetch } = useBrowse(params);

  const title = genreSlug ? (genre?.name ?? 'Genre') : (list?.title ?? 'Browse');
  usePageTitle(title);

  useEffect(() => setSheet(false), [listSlug, genreSlug]);

  const goToPage = (p: number) => {
    filters.set('page', p > 1 ? String(p) : null);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sortValue = v.sort ? (v.dir === 'asc' ? `${v.sort}:asc` : v.sort) : '';
  const applied = appliedChips(v, genres.data ?? [], filters.set);

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lede}>
          {genreSlug
            ? genre && `${formatNumber(genre.films)} films, rated ${genre.averageRating?.toFixed(1) ?? '—'} on average.`
            : list?.description}
        </p>
        {!genreSlug && (
          <nav className={styles.tabs} aria-label="Lists">
            {LISTS.map((l) => (
              <NavLink key={l.slug} to={{ pathname: `/browse/${l.slug}`, search: carriedFilters }} className={styles.tab}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <div className={styles.layout}>
        <aside className={styles.aside} aria-label="Filters">
          <FilterPanel filters={filters} lockedGenre={genreSlug} />
        </aside>

        <section className={styles.results} aria-labelledby="results-title" ref={top}>
          <div className={styles.toolbar}>
            <h2 id="results-title" className={`${styles.count} num`} aria-live="polite">
              {data ? `${formatNumber(data.total)} ${data.total === 1 ? 'film' : 'films'}` : 'Loading films'}
            </h2>
            <div className={styles.toolbarRight}>
              <Button
                className={styles.filterButton}
                size="sm"
                icon={<SlidersHorizontal size={16} />}
                onClick={() => setSheet(true)}
                aria-haspopup="dialog"
              >
                Filters{filters.activeCount > 0 && ` (${filters.activeCount})`}
              </Button>
              <label>
                <span className="visually-hidden">Sort by</span>
                <select
                  className="pill-select"
                  value={sortValue}
                  onChange={(e) => {
                    const [s, d] = e.target.value.split(':');
                    filters.setMany({ sort: s || null, dir: d ?? null });
                  }}
                >
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
            </div>
          </div>

          {applied.length > 0 && <div className={styles.applied}>{applied}</div>}

          {isError ? (
            <EmptyState tone="error" title="These films didn’t load" action={<Button variant="primary" onClick={() => refetch()}>Try again</Button>}>
              Something went wrong on our side. Try again in a moment.
            </EmptyState>
          ) : data && data.total === 0 ? (
            <EmptyState
              title="No films match these filters"
              action={filters.activeCount > 0 ? <Button variant="primary" onClick={filters.reset}>Clear filters</Button> : undefined}
            >
              {list?.slug === 'upcoming' && filters.activeCount === 0
                ? 'There are no upcoming films right now.'
                : 'Try a wider year range, a lower minimum rating, or fewer genres.'}
            </EmptyState>
          ) : (
            <div className={isPlaceholderData ? styles.stale : undefined}>
              <MovieGrid movies={data?.items} loading={isLoading} count={24} />
            </div>
          )}

          {data && (
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} size={data.size} onChange={goToPage} />
          )}
        </section>
      </div>

      <AnimatePresence>
        {sheet && (
          <div className={styles.sheetRoot} role="dialog" aria-modal="true" aria-label="Filters">
            <motion.div className={styles.scrim} onClick={() => setSheet(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              className={styles.sheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className={styles.sheetBar}>
                <Button variant="ghost" size="sm" icon={<X size={18} />} aria-label="Close filters" onClick={() => setSheet(false)} />
              </div>
              <FilterPanel filters={filters} lockedGenre={genreSlug} />
              <div className={styles.sheetFooter}>
                <Button variant="primary" onClick={() => setSheet(false)}>
                  Show {data ? formatNumber(data.total) : ''} films
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function appliedChips(
  v: ReturnType<typeof useFilters>['values'],
  genres: { slug: string; name: string }[],
  set: ReturnType<typeof useFilters>['set'],
) {
  const chips: React.ReactNode[] = [];
  (v.genre ?? []).forEach((slug) =>
    chips.push(
      <RemovableChip key={`g-${slug}`} onRemove={() => set('genre', (v.genre ?? []).filter((g) => g !== slug))}>
        {genres.find((g) => g.slug === slug)?.name ?? slug}
      </RemovableChip>,
    ),
  );
  const simple: [keyof typeof v, (x: string) => string][] = [
    ['yearFrom', (x) => `From ${x}`],
    ['yearTo', (x) => `Until ${x}`],
    ['ratingMin', (x) => `Rated ${Number(x).toFixed(1)}+`],
    ['votesMin', (x) => `${formatNumber(Number(x))}+ votes`],
    ['runtimeMin', (x) => `${x}+ min`],
    ['runtimeMax', (x) => `Up to ${x} min`],
    ['language', (x) => x],
    ['country', (x) => x],
  ];
  simple.forEach(([key, label]) => {
    const val = v[key];
    if (typeof val === 'string' && val) {
      chips.push(<RemovableChip key={key} onRemove={() => set(key, null)}>{label(val)}</RemovableChip>);
    }
  });
  return chips;
}
