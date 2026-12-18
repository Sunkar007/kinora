import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ToggleChip } from '../../design-system/components/Chip';
import { SelectField, TextField } from '../../design-system/components/Field';
import { useFacets, useGenres } from '../../lib/queries';
import type { useFilters } from './useFilters';
import styles from './FilterPanel.module.css';

type Filters = ReturnType<typeof useFilters>;

/**
 * All browse filters. Number inputs commit on blur or Enter so typing "1990" doesn't
 * run four queries; chips and selects commit immediately.
 */
export function FilterPanel({ filters, lockedGenre }: { filters: Filters; lockedGenre?: string }) {
  const { values, set, reset, activeCount } = filters;
  const genres = useGenres();
  const facets = useFacets();
  const selected = new Set(values.genre ?? []);

  const toggleGenre = (slug: string) => {
    const next = new Set(selected);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    set('genre', [...next]);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.head}>
        <h2 className={styles.title}>Filters</h2>
        {activeCount > 0 && (
          <button className={styles.reset} onClick={reset}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        )}
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Genres</legend>
        <div className={styles.chips}>
          {genres.data
            ?.filter((g) => g.slug !== lockedGenre)
            .map((g) => (
              <ToggleChip key={g.slug} selected={selected.has(g.slug)} onToggle={() => toggleGenre(g.slug)}>
                {g.name}
              </ToggleChip>
            ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Release year</legend>
        <div className={styles.pair}>
          <CommitNumber label="From" value={values.yearFrom} placeholder={String(facets.data?.yearMin ?? 1900)} onCommit={(v) => set('yearFrom', v)} min={1880} max={2100} />
          <CommitNumber label="To" value={values.yearTo} placeholder={String(facets.data?.yearMax ?? 2020)} onCommit={(v) => set('yearTo', v)} min={1880} max={2100} />
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>
          Minimum rating <span className={`${styles.value} num`}>{values.ratingMin ? `${Number(values.ratingMin).toFixed(1)}+` : 'Any'}</span>
        </legend>
        <RatingSlider value={values.ratingMin} onCommit={(v) => set('ratingMin', v)} />
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Runtime (minutes)</legend>
        <div className={styles.pair}>
          <CommitNumber label="Shortest" value={values.runtimeMin} placeholder="0" onCommit={(v) => set('runtimeMin', v)} min={1} max={1000} />
          <CommitNumber label="Longest" value={values.runtimeMax} placeholder={String(facets.data?.runtimeMax ?? 300)} onCommit={(v) => set('runtimeMax', v)} min={1} max={1000} />
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Audience</legend>
        <SelectField label="Minimum votes" value={values.votesMin ?? ''} onChange={(e) => set('votesMin', e.target.value || null)}>
          <option value="">Any number</option>
          <option value="1000">1,000+</option>
          <option value="10000">10,000+</option>
          <option value="100000">100,000+</option>
          <option value="500000">500,000+</option>
        </SelectField>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Origin</legend>
        <SelectField label="Language" value={values.language ?? ''} onChange={(e) => set('language', e.target.value || null)}>
          <option value="">Any language</option>
          {facets.data?.languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </SelectField>
        <SelectField label="Country" value={values.country ?? ''} onChange={(e) => set('country', e.target.value || null)}>
          <option value="">Any country</option>
          {facets.data?.countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </SelectField>
      </fieldset>

      {activeCount > 0 && <p className={styles.count}>{activeCount} {activeCount === 1 ? 'filter' : 'filters'} applied</p>}
    </div>
  );
}

function CommitNumber({ label, value, placeholder, onCommit, min, max }: {
  label: string;
  value: string | undefined;
  placeholder: string;
  onCommit: (v: string | null) => void;
  min: number;
  max: number;
}) {
  const [draft, setDraft] = useState(value ?? '');
  useEffect(() => setDraft(value ?? ''), [value]);
  const commit = () => {
    const n = Number(draft);
    if (draft === '' || Number.isNaN(n)) onCommit(null);
    else onCommit(String(Math.min(max, Math.max(min, Math.round(n)))));
  };
  return (
    <TextField
      label={label}
      inputMode="numeric"
      value={draft}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ''))}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
    />
  );
}

function RatingSlider({ value, onCommit }: { value: string | undefined; onCommit: (v: string | null) => void }) {
  const [draft, setDraft] = useState(Number(value ?? 0));
  useEffect(() => setDraft(Number(value ?? 0)), [value]);
  const commit = () => onCommit(draft > 0 ? String(draft) : null);
  return (
    <input
      type="range"
      className={styles.range}
      min={0}
      max={9.5}
      step={0.5}
      value={draft}
      aria-label="Minimum rating"
      aria-valuetext={draft > 0 ? `${draft} or higher` : 'Any rating'}
      style={{ '--pct': `${(draft / 9.5) * 100}%` } as React.CSSProperties}
      onChange={(e) => setDraft(Number(e.target.value))}
      onPointerUp={commit}
      onKeyUp={commit}
    />
  );
}
