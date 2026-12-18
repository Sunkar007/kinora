import { Link, useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import { Avatar } from '../design-system/components/Avatar';
import { Button } from '../design-system/components/Button';
import { EmptyState } from '../design-system/components/EmptyState';
import { Pagination } from '../design-system/components/Pagination';
import { MovieGrid } from '../features/movies/MovieGrid';
import { useSearchPalette } from '../features/search/SearchContext';
import { Highlight } from '../features/search/Highlight';
import { useSearch } from '../lib/queries';
import { formatNumber } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import simple from './SimplePage.module.css';
import styles from './SearchPage.module.css';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') === 'people' ? 'people' : 'movies';
  const page = params.get('page') ?? undefined;
  const { data, isLoading, isError } = useSearch(q, type, page);
  const { open } = useSearchPalette();
  usePageTitle(q ? `“${q}”` : 'Search');

  const setTab = (t: string) => setParams({ q, type: t });
  const setPage = (p: number) => {
    setParams({ q, type, page: String(p) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!q) {
    return (
      <div className={`page ${simple.page}`}>
        <EmptyState title="Search films and people" action={<Button variant="primary" icon={<Search size={18} />} onClick={open}>Open search</Button>}>
          Find any film by its title or original title, or anyone who directed, wrote or acted in one.
        </EmptyState>
      </div>
    );
  }

  const results = type === 'movies' ? data?.movies : data?.people;

  return (
    <div className={`page ${simple.page}`}>
      <header className={simple.header}>
        <h1 className={simple.title}>Results for “{q}”</h1>
        <div className={styles.tabs} role="tablist" aria-label="Result type">
          {(['movies', 'people'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={type === t} className={styles.tab} onClick={() => setTab(t)}>
              {t === 'movies' ? 'Films' : 'People'}
              <span className="num">{data ? formatNumber(t === 'movies' ? data.movies.total : data.people.total) : '…'}</span>
            </button>
          ))}
        </div>
      </header>

      {isError && <EmptyState tone="error" title="Search didn’t work">Something went wrong on our side. Try again in a moment.</EmptyState>}

      {data && results?.total === 0 && (
        <EmptyState title={`No ${type === 'movies' ? 'films' : 'people'} match “${q}”`} action={<Button onClick={open}>Search again</Button>}>
          {type === 'movies' && data.people.total > 0
            ? `But ${formatNumber(data.people.total)} ${data.people.total === 1 ? 'person matches' : 'people match'}. Switch to People to see them.`
            : 'Check the spelling, or try fewer words.'}
        </EmptyState>
      )}

      {type === 'movies' && (isLoading || (data && data.movies.total > 0)) && (
        <MovieGrid movies={data?.movies.items} loading={isLoading} />
      )}

      {type === 'people' && data && data.people.total > 0 && (
        <ul className={styles.people}>
          {data.people.items.map((p) => (
            <li key={p.id}>
              <Link to={`/person/${p.id}`} className={styles.personRow}>
                <Avatar name={p.name} src={p.photoUrl} size={56} />
                <span className={styles.personText}>
                  <span className={styles.personName}><Highlight text={p.name} query={q} /></span>
                  <span className={styles.personSub}>{p.knownForRole}{p.knownForTitle && ` · ${p.knownForTitle}`}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {results && results.total > 0 && (
        <Pagination page={results.page} totalPages={results.totalPages} total={results.total} size={results.size} onChange={setPage} />
      )}
    </div>
  );
}
