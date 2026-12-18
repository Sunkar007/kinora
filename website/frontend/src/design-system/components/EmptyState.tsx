import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

/** Explains why a view is empty and offers one way forward. */
export function EmptyState({ title, children, action, tone = 'empty' }: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: 'empty' | 'error';
}) {
  return (
    <div className={`${styles.empty} ${styles[tone]}`} role={tone === 'error' ? 'alert' : undefined}>
      <span className={styles.spot} aria-hidden="true" />
      <h2 className={styles.title}>{title}</h2>
      {children && <p className={styles.body}>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
