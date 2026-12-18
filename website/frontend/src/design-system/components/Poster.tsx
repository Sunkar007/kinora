import { useState } from 'react';
import styles from './Poster.module.css';

interface Props {
  title: string;
  src?: string | null;
  size?: 'card' | 'hero';
  eager?: boolean;
}

/**
 * A 2:3 poster. When the movie has no TMDb image (or it fails to load) it renders a
 * typographic poster: only the title, in the Figtree display face, on ink lit by the one Ember
 * spotlight. Year, genre and rating live in the caption, never twice.
 */
export function Poster({ title, src, size = 'card', eager }: Props) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <div className={`${styles.poster} ${styles[size]}`}>
      {showImage ? (
        <img
          src={src}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className={styles.typographic} aria-hidden="true">
          <span className={styles.title}>{title}</span>
        </div>
      )}
    </div>
  );
}
