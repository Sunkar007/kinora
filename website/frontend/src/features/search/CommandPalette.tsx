import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Clock, CornerDownLeft, Search, X } from 'lucide-react';
import { Avatar } from '../../design-system/components/Avatar';
import { Poster } from '../../design-system/components/Poster';
import { Skeleton } from '../../design-system/components/Skeleton';
import { useGenres, useSuggestions } from '../../lib/queries';
import { formatRating } from '../../lib/format';
import { Highlight } from './Highlight';
import { useDebounced, useRecentSearches } from './hooks';
import styles from './CommandPalette.module.css';

type Option =
  | { kind: 'movie'; id: number; href: string; label: string }
  | { kind: 'person'; id: number; href: string; label: string }
  | { kind: 'all'; href: string; label: string }
  | { kind: 'recent'; href: string; label: string };

/**
 * The search palette: an ARIA combobox with live, grouped suggestions.
 * ↑/↓ move, Enter opens, ⌘/Ctrl+Enter opens all results, Esc closes.
 */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const q = useDebounced(text.trim(), 150);
  const { data, isFetching, isError } = useSuggestions(q);
  const genres = useGenres();
  const recent = useRecentSearches();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const searching = q.length >= 2;
  const fresh = data && searching; // results that belong to a real query

  // Focus the input on open, lock page scroll, and give focus back to the opener on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setText('');
    setActive(0);
    requestAnimationFrame(() => input.current?.focus());
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
      opener?.focus?.();
    };
  }, [open]);

  // Keep Tab inside the dialog.
  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const nodes = e.currentTarget.querySelectorAll<HTMLElement>('input, button:not(:disabled)');
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const options = useMemo<Option[]>(() => {
    if (!searching) {
      return recent.items.map((r) => ({ kind: 'recent' as const, href: `/search?q=${encodeURIComponent(r)}`, label: r }));
    }
    if (!fresh) return [];
    return [
      ...data.movies.map((m) => ({ kind: 'movie' as const, id: m.id, href: `/movie/${m.id}`, label: m.title })),
      ...data.people.map((p) => ({ kind: 'person' as const, id: p.id, href: `/person/${p.id}`, label: p.name })),
      { kind: 'all' as const, href: `/search?q=${encodeURIComponent(q)}`, label: `All results for “${q}”` },
    ];
  }, [searching, fresh, data, q, recent.items]);

  useEffect(() => setActive(0), [q]);

  const go = (opt: Option | undefined) => {
    if (!opt) return;
    if (opt.kind !== 'recent') recent.add(q || opt.label);
    else recent.add(opt.label);
    onClose();
    navigate(opt.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    trapTab(e);
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.target !== input.current) return; // buttons inside the panel keep their own Enter
    if (e.key === 'ArrowDown' && options.length) {
      e.preventDefault();
      setActive((a) => (a + 1) % options.length);
    } else if (e.key === 'ArrowUp' && options.length) {
      e.preventDefault();
      setActive((a) => (a - 1 + options.length) % options.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if ((e.metaKey || e.ctrlKey) && text.trim()) {
        go({ kind: 'all', href: `/search?q=${encodeURIComponent(text.trim())}`, label: text.trim() });
      } else if (options[active]) {
        go(options[active]);
      } else if (text.trim()) {
        go({ kind: 'all', href: `/search?q=${encodeURIComponent(text.trim())}`, label: text.trim() });
      }
    }
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;
  const indexOf = (pred: (o: Option) => boolean) => options.findIndex(pred);

  return (
    <AnimatePresence>
      {open && (
        <div className={styles.root}>
          <motion.div
            className={styles.scrim}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search films and people"
            className={styles.panel}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.14 } }}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            onKeyDown={onKeyDown}
          >
            <div className={styles.inputRow}>
              <Search size={20} aria-hidden="true" className={styles.searchIcon} />
              <input
                ref={input}
                className={styles.input}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search films and people"
                role="combobox"
                aria-expanded={options.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={options[active] ? optionId(active) : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              {text && (
                <button className={styles.clear} onClick={() => { setText(''); input.current?.focus(); }} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
              <kbd className={styles.esc}>Esc</kbd>
            </div>

            <div className={styles.body} id={listId} role="listbox" aria-label="Suggestions">
              {!searching && (
                <>
                  {recent.items.length > 0 && (
                    <div role="group" aria-labelledby={`${listId}-recent`}>
                      <div className={styles.groupHead}>
                        <p id={`${listId}-recent`} className={styles.groupLabel}>Recent</p>
                        <button className={styles.textButton} onClick={recent.clear}>Clear</button>
                      </div>
                      {recent.items.map((r, i) => (
                        <div
                          key={r}
                          id={optionId(i)}
                          role="option"
                          aria-selected={active === i}
                          className={styles.option}
                          onMouseMove={() => setActive(i)}
                          onClick={() => go(options[i])}
                        >
                          <Clock size={16} className={styles.optIcon} aria-hidden="true" />
                          <span className={styles.optTitle}>{r}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className={styles.browse}>
                    <p className={styles.groupLabel}>Browse by genre</p>
                    <div className={styles.genreRow}>
                      {genres.data?.slice(0, 10).map((g) => (
                        <button
                          key={g.slug}
                          className={styles.genre}
                          onClick={() => { onClose(); navigate(`/genre/${g.slug}`); }}
                        >
                          {g.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {searching && !fresh && isFetching && <LoadingRows />}

              {searching && isError && (
                <p className={styles.message}>Search is unavailable right now. Check that the server is running and try again.</p>
              )}

              {fresh && data.movies.length === 0 && data.people.length === 0 && (
                <div className={styles.message}>
                  <p className={styles.messageTitle}>No films or people match “{q}”</p>
                  <p>Check the spelling, try the original title, or search for someone who worked on it.</p>
                </div>
              )}

              {fresh && data.movies.length > 0 && (
                <div role="group" aria-label="Films">
                  <p className={styles.groupLabel}>Films</p>
                  {data.movies.map((m) => {
                    const i = indexOf((o) => o.kind === 'movie' && o.id === m.id);
                    return (
                      <div
                        key={m.id}
                        id={optionId(i)}
                        role="option"
                        aria-selected={active === i}
                        className={styles.option}
                        onMouseMove={() => setActive(i)}
                        onClick={() => go(options[i])}
                      >
                        <span className={styles.thumb}><Poster title={m.title} src={m.posterUrl} /></span>
                        <span className={styles.optText}>
                          <span className={styles.optTitle}><Highlight text={m.title} query={q} /></span>
                          <span className={`${styles.optSub} num`}>
                            {m.year ?? '—'}
                            {m.rating != null && <> · <span className={styles.dot} aria-hidden="true" />{formatRating(m.rating)}</>}
                            {m.genres.length > 0 && <span className={styles.genres}> · {m.genres.slice(0, 2).join(', ')}</span>}
                          </span>
                        </span>
                        <CornerDownLeft size={16} className={styles.enter} aria-hidden="true" />
                      </div>
                    );
                  })}
                </div>
              )}

              {fresh && data.people.length > 0 && (
                <div role="group" aria-label="People">
                  <p className={styles.groupLabel}>People</p>
                  {data.people.map((p) => {
                    const i = indexOf((o) => o.kind === 'person' && o.id === p.id);
                    return (
                      <div
                        key={p.id}
                        id={optionId(i)}
                        role="option"
                        aria-selected={active === i}
                        className={styles.option}
                        onMouseMove={() => setActive(i)}
                        onClick={() => go(options[i])}
                      >
                        <Avatar name={p.name} src={p.photoUrl} size={36} />
                        <span className={styles.optText}>
                          <span className={styles.optTitle}><Highlight text={p.name} query={q} /></span>
                          <span className={styles.optSub}>
                            {p.knownForRole}{p.knownForTitle && <> · {p.knownForTitle}</>}
                          </span>
                        </span>
                        <CornerDownLeft size={16} className={styles.enter} aria-hidden="true" />
                      </div>
                    );
                  })}
                </div>
              )}

              {fresh && (data.movies.length > 0 || data.people.length > 0) && (() => {
                const i = options.length - 1;
                return (
                  <div
                    id={optionId(i)}
                    role="option"
                    aria-selected={active === i}
                    className={`${styles.option} ${styles.all}`}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(options[i])}
                  >
                    <Search size={16} className={styles.optIcon} aria-hidden="true" />
                    <span className={styles.optTitle}>{options[i]?.label}</span>
                    <ArrowRight size={16} className={styles.enter} aria-hidden="true" />
                  </div>
                );
              })()}
            </div>

            <footer className={styles.footer} aria-hidden="true">
              <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
              <span><kbd>↵</kbd> to open</span>
              <span><kbd>⌘</kbd><kbd>↵</kbd> all results</span>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function LoadingRows() {
  return (
    <div className={styles.loading} aria-label="Loading suggestions">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={styles.loadingRow}>
          <Skeleton width={32} height={48} radius={6} />
          <span className={styles.loadingText}>
            <Skeleton height={13} width={`${60 - i * 8}%`} />
            <Skeleton height={11} width="30%" />
          </span>
        </div>
      ))}
    </div>
  );
}
