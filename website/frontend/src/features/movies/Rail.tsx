import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CardSkeleton } from '../../design-system/components/Skeleton';
import type { MovieCard as Movie } from '../../lib/types';
import { MovieCard } from './MovieCard';
import styles from './Rail.module.css';

interface Props {
  title: string;
  description?: string;
  seeAll?: string;
  movies?: Movie[];
  loading?: boolean;
  /** Custom items (person cards); otherwise movie cards are rendered. */
  children?: ReactNode;
  wide?: boolean;
  /** Show rank numerals (Top rated): the order is the information. */
  ranked?: boolean;
}

/** A horizontal row that snaps to cards, with arrow buttons on pointer devices. */
export function Rail({ title, description, seeAll, movies, loading, children, wide, ranked }: Props) {
  const track = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false, scrolls: true });

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
      scrolls: el.scrollWidth > el.clientWidth + 8,
    });
  };

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [movies, children]);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const headingId = `rail-${title.replace(/\W+/g, '-').toLowerCase()}`;

  if (!loading && !children && movies && movies.length === 0) return null;

  return (
    <section className={styles.rail} aria-labelledby={headingId}>
      <div className={`page ${styles.head}`}>
        <div>
          <h2 id={headingId} className={styles.title}>{title}</h2>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        <div className={styles.controls}>
          {seeAll && (
            <Link to={seeAll} className={styles.seeAll}>
              See all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
          {edges.scrolls && (
            <>
              <button className={styles.arrow} onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Scroll ${title} back`}>
                <ChevronLeft size={18} />
              </button>
              <button className={styles.arrow} onClick={() => scroll(1)} disabled={edges.end} aria-label={`Scroll ${title} forward`}>
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>
      <ol ref={track} className={`${styles.track} ${wide ? styles.wide : ''} ${ranked ? styles.ranked : ''}`} onScroll={update}>
        {loading
          ? Array.from({ length: 8 }, (_, i) => (
              <li key={i} className={styles.item}><CardSkeleton /></li>
            ))
          : children ??
            movies?.map((m, i) => (
              <li key={m.id} className={styles.item}>
                {ranked && <span className={styles.rank} aria-hidden="true">{i + 1}</span>}
                <MovieCard movie={m} eager={i < 6} />
              </li>
            ))}
      </ol>
    </section>
  );
}
