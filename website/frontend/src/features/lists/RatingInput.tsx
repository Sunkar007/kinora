import { useRef, useState, type KeyboardEvent } from 'react';
import { usePersonal } from './usePersonal';
import styles from './RatingInput.module.css';

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * The viewer's own 1–10 score: ten segments that fill up to the chosen value.
 * A radio group for assistive tech; arrow keys move and set the score, Delete clears it.
 */
export function RatingInput({ movieId, title }: { movieId: number; title: string }) {
  const personal = usePersonal();
  const value = personal.ratingOf(movieId);
  const [preview, setPreview] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = preview ?? value ?? 0;

  const choose = (score: number | null) => {
    if (score === value) return;
    personal.rate(movieId, title, score);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const current = value ?? 0;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(10, current + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, current - 1);
    else if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = 10;
    else if ((e.key === 'Delete' || e.key === 'Backspace') && value != null) {
      e.preventDefault();
      choose(null);
      return;
    } else return;
    e.preventDefault();
    choose(next);
    refs.current[next - 1]?.focus();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span id={`rate-${movieId}`} className={styles.label}>Your rating</span>
        <span className={`${styles.value} num`} aria-hidden="true">
          {shown ? <>{shown}<small>/10</small></> : <span className={styles.none}>Not rated</span>}
        </span>
        {value != null && (
          <button type="button" className={styles.clear} onClick={() => choose(null)}>Clear</button>
        )}
      </div>
      <div
        className={styles.scale}
        role="radiogroup"
        aria-labelledby={`rate-${movieId}`}
        onKeyDown={onKey}
        onPointerLeave={() => setPreview(null)}
      >
        {SCORES.map((s) => {
          const checked = value === s;
          // Roving tab stop: the chosen score, or 1 when nothing is chosen yet.
          const tabbable = value == null ? s === 1 : checked;
          return (
            <button
              key={s}
              ref={(el) => { refs.current[s - 1] = el; }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${s} out of 10`}
              tabIndex={tabbable ? 0 : -1}
              className={`${styles.segment} ${s <= shown ? styles.on : ''} ${preview != null ? styles.previewing : ''}`}
              onPointerEnter={() => setPreview(s)}
              onClick={() => choose(s)}
            />
          );
        })}
      </div>
    </div>
  );
}
