import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { BrowseParams } from '../../lib/queries';

export const FILTER_KEYS = ['genre', 'yearFrom', 'yearTo', 'ratingMin', 'votesMin', 'runtimeMin', 'runtimeMax', 'language', 'country'] as const;

/** Filters live in the URL query string, so every filtered view is a shareable link. */
export function useFilters() {
  const [params, setParams] = useSearchParams();

  const values = useMemo<BrowseParams>(
    () => ({
      genre: params.getAll('genre'),
      yearFrom: params.get('yearFrom') ?? undefined,
      yearTo: params.get('yearTo') ?? undefined,
      ratingMin: params.get('ratingMin') ?? undefined,
      votesMin: params.get('votesMin') ?? undefined,
      runtimeMin: params.get('runtimeMin') ?? undefined,
      runtimeMax: params.get('runtimeMax') ?? undefined,
      language: params.get('language') ?? undefined,
      country: params.get('country') ?? undefined,
      sort: params.get('sort') ?? undefined,
      dir: params.get('dir') ?? undefined,
      page: params.get('page') ?? undefined,
    }),
    [params],
  );

  /** Set or clear one value; any filter change returns to page 1. */
  const set = useCallback(
    (key: string, value: string | string[] | null) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete(key);
          if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
          else if (value) next.set(key, value);
          if (key !== 'page') next.delete('page');
          return next;
        },
        { replace: key !== 'page', preventScrollReset: true },
      );
    },
    [setParams],
  );

  /** Set several values in one navigation (sort + direction). */
  const setMany = useCallback(
    (entries: Record<string, string | null>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(entries)) {
            next.delete(k);
            if (v) next.set(k, v);
          }
          next.delete('page');
          return next;
        },
        { replace: true, preventScrollReset: true },
      );
    },
    [setParams],
  );

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const activeCount = FILTER_KEYS.reduce(
    (n, k) => n + (k === 'genre' ? (values.genre?.length ?? 0) : values[k] ? 1 : 0),
    0,
  );

  return { values, set, setMany, reset, activeCount };
}
