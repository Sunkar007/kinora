import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../design-system/components/Button';
import { Poster } from '../../design-system/components/Poster';
import { Rating } from '../../design-system/components/Rating';
import { Skeleton } from '../../design-system/components/Skeleton';
import { ListButtons } from '../lists/ListButtons';
import { formatRuntime } from '../../lib/format';
import type { Home } from '../../lib/types';
import styles from './Hero.module.css';

const INTERVAL = 8000;

/** The home hero: the highest-rated films, one at a time, in a single spotlight. */
export function Hero({ items }: { items: Home['hero'] | undefined }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const count = items?.length ?? 0;

  useEffect(() => {
    if (count < 2 || paused || reduce) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, count, paused, reduce]);

  if (!items) {
    return (
      <section className={styles.hero} aria-busy="true">
        <div className={`page ${styles.content}`}>
          <div className={styles.copy}>
            <Skeleton height={64} width="70%" />
            <Skeleton height={16} width="40%" />
            <Skeleton height={16} width="85%" />
          </div>
        </div>
      </section>
    );
  }
  if (count === 0) return null;

  const { movie, description } = items[index];

  return (
    <section
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="Top rated films"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={movie.id}
          className={styles.backdrop}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          {movie.backdropUrl && <img src={movie.backdropUrl} alt="" />}
        </motion.div>
      </AnimatePresence>
      <div className={styles.light} aria-hidden="true" />

      <div className={`page ${styles.content}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={movie.id}
            className={styles.copy}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
            transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
            aria-live={paused ? 'off' : 'polite'}
          >
            <h1 className={styles.title}>{movie.title}</h1>
            <p className={`${styles.facts} num`}>
              <span>{movie.year}</span>
              {movie.runtime && <span>{formatRuntime(movie.runtime)}</span>}
              {movie.genres.length > 0 && <span className={styles.genres}>{movie.genres.join(', ')}</span>}
            </p>
            <Rating value={movie.rating} votes={movie.votes} size="lg" />
            {description && <p className={styles.description}>{description}</p>}
            <div className={styles.actions}>
              <Button to={`/movie/${movie.id}`} variant="primary" icon={<ArrowRight size={18} />}>
                View film
              </Button>
              <ListButtons movieId={movie.id} title={movie.title} />
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={movie.id}
            className={styles.poster}
            initial={{ opacity: 0, y: 16, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            aria-hidden="true"
          >
            <Poster title={movie.title} src={movie.posterUrl} size="hero" eager />
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className={`page ${styles.ticks}`}>
          {items.map((h, i) => (
            <button
              key={h.movie.id}
              className={styles.tick}
              aria-label={`Show ${h.movie.title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => setIndex(i)}
            >
              <span
                className={styles.fill}
                data-state={i < index ? 'done' : i === index ? (paused || reduce ? 'held' : 'run') : 'idle'}
                style={{ animationDuration: `${INTERVAL}ms` }}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
