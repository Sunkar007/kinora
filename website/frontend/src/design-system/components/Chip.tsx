import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import styles from './Chip.module.css';

/** A link chip (genres, countries on the movie page). */
export function ChipLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={styles.chip}>
      {children}
    </Link>
  );
}

/** A toggle chip for multi-select filters. */
export function ToggleChip({ selected, onToggle, children }: { selected: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <button type="button" className={styles.chip} aria-pressed={selected} onClick={onToggle}>
      {children}
    </button>
  );
}

/** An applied filter that can be removed. */
export function RemovableChip({ onRemove, children }: { onRemove: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`${styles.chip} ${styles.removable}`} onClick={onRemove}>
      {children}
      <X size={14} aria-hidden="true" />
      <span className="visually-hidden">Remove filter</span>
    </button>
  );
}
