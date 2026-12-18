// Every server read and write goes through these hooks, so cache keys live in one place.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, query } from './api';
import type {
  Facets, ForYou, GenreSummary, Home, Library, ListKind, Me, MovieCard, MovieDetail, Page, PersonDetail,
  ProfileStats, RatedMovie, SavedMovie, SearchResults, Suggestions,
} from './types';

export interface BrowseParams {
  list?: string;
  genre?: string[];
  yearFrom?: string;
  yearTo?: string;
  ratingMin?: string;
  votesMin?: string;
  runtimeMin?: string;
  runtimeMax?: string;
  language?: string;
  country?: string;
  sort?: string;
  dir?: string;
  page?: string;
}

export const useHome = () => useQuery({ queryKey: ['home'], queryFn: () => api.get<Home>('/api/home') });

export const useMovie = (id: number) =>
  useQuery({ queryKey: ['movie', id], queryFn: () => api.get<MovieDetail>(`/api/movies/${id}`) });

export const useRecommendations = (id: number) =>
  useQuery({ queryKey: ['movie', id, 'recs'], queryFn: () => api.get<MovieCard[]>(`/api/movies/${id}/recommendations`) });

export const useRelated = (id: number) =>
  useQuery({ queryKey: ['movie', id, 'related'], queryFn: () => api.get<MovieCard[]>(`/api/movies/${id}/related`) });

export const useBrowse = (params: BrowseParams) =>
  useQuery({
    queryKey: ['browse', params],
    queryFn: () => api.get<Page<MovieCard>>(`/api/movies${query({ ...params, size: 24 } as never)}`),
    placeholderData: keepPreviousData,
  });

export const useFacets = () =>
  useQuery({ queryKey: ['facets'], queryFn: () => api.get<Facets>('/api/facets'), staleTime: Infinity });

export const useGenres = () =>
  useQuery({ queryKey: ['genres'], queryFn: () => api.get<GenreSummary[]>('/api/genres'), staleTime: Infinity });

export const usePerson = (id: number) =>
  useQuery({ queryKey: ['person', id], queryFn: () => api.get<PersonDetail>(`/api/people/${id}`) });

export const useSuggestions = (q: string) =>
  useQuery<Suggestions>({
    queryKey: ['suggest', q],
    queryFn: async ({ signal }) => {
      const res = await fetch(`/api/search/suggest${query({ q })}`, { signal });
      if (!res.ok) throw new Error(`Search failed (${res.status})`);
      return (await res.json()) as Suggestions;
    },
    enabled: q.trim().length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

export const useSearch = (q: string, type: string, page: string | undefined) =>
  useQuery({
    queryKey: ['search', q, type, page],
    queryFn: () => api.get<SearchResults>(`/api/search${query({ q, type, page })}`),
    enabled: q.trim().length > 0,
    placeholderData: keepPreviousData,
  });

// ---- Session ----

export const useMe = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api.get<Me | undefined>('/api/auth/me')) ?? null,
    staleTime: Infinity,
  });

export function useAuthActions() {
  const qc = useQueryClient();
  const done = (me: Me | null) => {
    qc.setQueryData(['me'], me);
    qc.invalidateQueries({ queryKey: ['lists'] });
  };
  return {
    login: useMutation({
      mutationFn: (body: { email: string; password: string }) => api.post<Me>('/api/auth/login', body),
      onSuccess: done,
    }),
    register: useMutation({
      mutationFn: (body: { email: string; displayName: string; password: string }) =>
        api.post<Me>('/api/auth/register', body),
      onSuccess: done,
    }),
    logout: useMutation({
      mutationFn: () => api.post<void>('/api/auth/logout'),
      onSuccess: () => {
        qc.setQueryData(['me'], null);
        qc.removeQueries({ queryKey: ['lists'] });
      },
    }),
  };
}

// ---- Favorites, watchlist and ratings ----
// Everything personal lives under the 'lists' key, so signing in or out refreshes or drops all of it at once.

const LIBRARY = ['lists', 'library'];
const EMPTY_LIBRARY: Library = { favorites: [], watchlist: [], ratings: {} };

/** One request for every saved and rated id; cards and buttons read their state from it. */
export const useLibrary = (enabled: boolean) =>
  useQuery({ queryKey: LIBRARY, queryFn: () => api.get<Library>('/api/me/library'), enabled, staleTime: 60_000 });

export const useSavedList = (kind: ListKind, sort: string, enabled: boolean) =>
  useQuery({
    queryKey: ['lists', kind, sort],
    queryFn: () => api.get<Page<SavedMovie>>(`/api/me/${kind}${query({ sort })}`),
    enabled,
  });

export const useRatedList = (sort: string, enabled: boolean) =>
  useQuery({
    queryKey: ['lists', 'ratings', sort],
    queryFn: () => api.get<Page<RatedMovie>>(`/api/me/ratings${query({ sort })}`),
    enabled,
  });

export const useStats = (enabled: boolean) =>
  useQuery({ queryKey: ['lists', 'stats'], queryFn: () => api.get<ProfileStats>('/api/me/stats'), enabled });

export const useForYou = (enabled: boolean, limit = 24) =>
  useQuery({
    queryKey: ['lists', 'for-you', limit],
    queryFn: () => api.get<ForYou>(`/api/me/for-you${query({ limit })}`),
    enabled,
  });

/** After any personal change: refresh the lists, numbers and suggestions that depend on it. */
const refreshPersonal = (qc: ReturnType<typeof useQueryClient>) =>
  qc.invalidateQueries({ queryKey: ['lists'], predicate: (q) => q.queryKey[1] !== 'library' });

export function useToggleList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, movieId, on }: { kind: ListKind; movieId: number; on: boolean }) =>
      on ? api.put<void>(`/api/me/${kind}/${movieId}`) : api.del<void>(`/api/me/${kind}/${movieId}`),
    onMutate: async ({ kind, movieId, on }) => {
      await qc.cancelQueries({ queryKey: LIBRARY });
      const prev = qc.getQueryData<Library>(LIBRARY);
      const base = prev ?? EMPTY_LIBRARY;
      const ids = base[kind].filter((id) => id !== movieId);
      qc.setQueryData<Library>(LIBRARY, { ...base, [kind]: on ? [movieId, ...ids] : ids });
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(LIBRARY, ctx.prev),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: LIBRARY });
      refreshPersonal(qc);
    },
  });
}

/** Set (1–10) or clear (null) the viewer's own score for a film. */
export function useRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ movieId, score }: { movieId: number; score: number | null }) =>
      score == null ? api.del<void>(`/api/me/ratings/${movieId}`) : api.put<void>(`/api/me/ratings/${movieId}`, { score }),
    onMutate: async ({ movieId, score }) => {
      await qc.cancelQueries({ queryKey: LIBRARY });
      const prev = qc.getQueryData<Library>(LIBRARY);
      const base = prev ?? EMPTY_LIBRARY;
      const ratings = { ...base.ratings };
      if (score == null) delete ratings[movieId];
      else ratings[movieId] = score;
      qc.setQueryData<Library>(LIBRARY, { ...base, ratings });
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(LIBRARY, ctx.prev),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: LIBRARY });
      refreshPersonal(qc);
    },
  });
}
