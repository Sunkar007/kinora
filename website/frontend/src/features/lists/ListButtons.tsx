import { Bookmark, BookmarkCheck, Heart } from 'lucide-react';
import { Button } from '../../design-system/components/Button';
import { usePersonal } from './usePersonal';

/** Favorite and Watchlist toggles on the movie page. */
export function ListButtons({ movieId, title, compact }: { movieId: number; title: string; compact?: boolean }) {
  const personal = usePersonal();
  const fav = personal.isFavorite(movieId);
  const watch = personal.onWatchlist(movieId);

  return (
    <>
      <Button
        variant="secondary"
        size={compact ? 'sm' : 'md'}
        aria-pressed={watch}
        icon={watch ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        onClick={() => personal.flip('watchlist', movieId, title, !watch)}
      >
        {watch ? 'On watchlist' : 'Watchlist'}
      </Button>
      <Button
        variant="secondary"
        size={compact ? 'sm' : 'md'}
        aria-pressed={fav}
        aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
        icon={<Heart size={18} fill={fav ? 'currentColor' : 'none'} />}
        onClick={() => personal.flip('favorites', movieId, title, !fav)}
      />
    </>
  );
}
