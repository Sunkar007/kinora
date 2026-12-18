import { useState } from 'react';
import { initials } from '../../lib/format';
import styles from './Avatar.module.css';

/** A person photo, or their initials on a tinted tile when TMDb has no photo. */
export function Avatar({ name, src, size = 56 }: { name: string; src?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden="true"
    >
      {src && !failed ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} /> : initials(name)}
    </span>
  );
}
