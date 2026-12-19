import { useId, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import styles from './TokenField.module.css';

/**
 * A list of names: type one, press Enter or pick a suggestion, remove with the × or Backspace.
 * With `strict`, only names from `options` are accepted (lookup tables such as countries).
 */
export function TokenField({ label, values, onChange, options, onType, strict = false, hint, error }: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  options: string[];
  onType?: (text: string) => void;
  strict?: boolean;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string>();

  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const typed = text.trim().replace(/\s+/g, ' ');
  const matches = typed
    ? options
        .filter((o) => (!strict || o.toLowerCase().includes(typed.toLowerCase())) && !values.some((v) => same(v, o)))
        .sort((a, b) => Number(b.toLowerCase().startsWith(typed.toLowerCase())) - Number(a.toLowerCase().startsWith(typed.toLowerCase())))
        .slice(0, 6)
    : [];
  const expanded = open && matches.length > 0;

  const type = (value: string) => {
    setText(value);
    setActive(-1);
    setOpen(true);
    setProblem(undefined);
    onType?.(value);
  };

  const add = (name: string) => {
    if (!name) return;
    const known = options.find((o) => same(o, name));
    if (strict && !known) {
      setProblem(`“${name}” isn’t in the list. Pick one of the suggestions.`);
      return;
    }
    if (!values.some((v) => same(v, name))) onChange([...values, known ?? name]);
    type('');
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && expanded) {
      e.preventDefault();
      setActive((active + 1) % matches.length);
    } else if (e.key === 'ArrowUp' && expanded) {
      e.preventDefault();
      setActive(active <= 0 ? matches.length - 1 : active - 1);
    } else if (e.key === 'Enter' && typed) {
      e.preventDefault(); // add the name instead of submitting the form
      add(active >= 0 ? matches[active] : strict && matches.length === 1 ? matches[0] : typed);
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Backspace' && !text && values.length) {
      onChange(values.slice(0, -1));
    }
  };

  const message = error ?? problem;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <div className={styles.box} data-invalid={message ? true : undefined}>
        {values.map((v) => (
          <span key={v} className={styles.token}>
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          id={id}
          className={styles.input}
          value={text}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={`${id}-list`}
          aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined}
          aria-invalid={message ? true : undefined}
          aria-describedby={message || hint ? `${id}-msg` : undefined}
          onChange={(e) => type(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            add(typed); // a name left in the box counts as entered
          }}
        />
      </div>
      {expanded && (
        <ul id={`${id}-list`} role="listbox" aria-label={`${label} suggestions`} className={styles.list}>
          {matches.map((m, i) => (
            <li
              key={m}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              className={styles.option}
              // mousedown keeps focus in the input, so blur doesn't add the half-typed text first
              onMouseDown={(e) => {
                e.preventDefault();
                add(m);
              }}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
      {(message || hint) && <p id={`${id}-msg`} className={message ? styles.error : styles.hint}>{message ?? hint}</p>}
    </div>
  );
}
