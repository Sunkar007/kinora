import { useLocation, useNavigate } from 'react-router';
import { useToast } from '../../design-system/components/Toast';
import { useLibrary, useMe, useRate, useToggleList } from '../../lib/queries';
import type { ListKind } from '../../lib/types';

/**
 * Favorites, watchlist and rating for any film, from any surface (movie page, card quick actions).
 * Signed-out visitors are sent to sign in and brought back to the page they were on.
 */
export function usePersonal() {
  const me = useMe();
  const signedIn = !!me.data;
  const library = useLibrary(signedIn);
  const toggle = useToggleList();
  const rateMutation = useRate();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const requireSignIn = () => {
    if (signedIn) return false;
    navigate(`/signin?next=${encodeURIComponent(location.pathname + location.search)}`);
    return true;
  };

  const flip = (kind: ListKind, movieId: number, title: string, on: boolean) => {
    if (requireSignIn()) return;
    const label = kind === 'favorites' ? 'Favorites' : 'your watchlist';
    toggle.mutate(
      { kind, movieId, on },
      {
        onSuccess: () =>
          toast({
            message: on ? `Added “${title}” to ${label}.` : `Removed “${title}” from ${label}.`,
            action: { label: 'Undo', onClick: () => toggle.mutate({ kind, movieId, on: !on }) },
          }),
        onError: () => toast({ message: 'That didn’t save. Check your connection and try again.' }),
      },
    );
  };

  const rate = (movieId: number, title: string, score: number | null) => {
    if (requireSignIn()) return;
    const before = library.data?.ratings[movieId] ?? null;
    rateMutation.mutate(
      { movieId, score },
      {
        onSuccess: () =>
          toast({
            key: `rate-${movieId}`,
            message: score == null ? `Removed your rating of “${title}”.` : `You rated “${title}” ${score}/10.`,
            action: { label: 'Undo', onClick: () => rateMutation.mutate({ movieId, score: before }) },
          }),
        onError: () => toast({ message: 'That rating didn’t save. Check your connection and try again.' }),
      },
    );
  };

  const data = library.data;
  return {
    signedIn,
    isFavorite: (id: number) => !!data?.favorites.includes(id),
    onWatchlist: (id: number) => !!data?.watchlist.includes(id),
    ratingOf: (id: number): number | null => data?.ratings[id] ?? null,
    flip,
    rate,
  };
}
