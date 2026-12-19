import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import styles from './Field.module.css';

interface FieldProps {
  label: string;
  error?: string;
  hint?: ReactNode;
}

/** A labelled text input with inline error text wired up for screen readers. */
export function TextField({ label, error, hint, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? msgId : undefined}
        {...input}
      />
      {(error || hint) && (
        <p id={msgId} className={error ? styles.error : styles.hint}>{error ?? hint}</p>
      )}
    </div>
  );
}

/** A labelled native select (keeps native keyboard and mobile pickers). */
export function SelectField({ label, children, ...select }: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <select id={id} className={`${styles.input} ${styles.select}`} {...select}>
        {children}
      </select>
    </div>
  );
}

/** A labelled multi-line input, same look and error text as TextField. */
export function TextAreaField({ label, error, hint, ...input }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <textarea
        id={id}
        className={`${styles.input} ${styles.area}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? msgId : undefined}
        {...input}
      />
      {(error || hint) && <p id={msgId} className={error ? styles.error : styles.hint}>{error ?? hint}</p>}
    </div>
  );
}
