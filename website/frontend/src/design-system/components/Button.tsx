import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'sm';

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined };
type AsLink = Common & { to: string; 'aria-label'?: string };

/** One button for every action; pass `to` to render a router link with the same look. */
export function Button(props: AsButton | AsLink) {
  const { variant = 'secondary', size = 'md', icon, children, className = '' } = props;
  const cls = `${styles.button} ${styles[variant]} ${styles[size]} ${children ? '' : styles.iconOnly} ${className}`;
  const content = (
    <>
      {icon}
      {children && <span>{children}</span>}
    </>
  );
  if ('to' in props && props.to !== undefined) {
    return (
      <Link to={props.to} className={cls} aria-label={props['aria-label']}>
        {content}
      </Link>
    );
  }
  const { variant: _v, size: _s, icon: _i, className: _c, children: _ch, ...rest } = props as AsButton;
  return (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  );
}
