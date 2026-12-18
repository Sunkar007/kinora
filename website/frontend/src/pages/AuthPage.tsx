import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Button } from '../design-system/components/Button';
import { TextField } from '../design-system/components/Field';
import { useToast } from '../design-system/components/Toast';
import { ApiError } from '../lib/api';
import { useAuthActions, useMe } from '../lib/queries';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './AuthPage.module.css';

/** Sign in and register share one focused card; `next` returns the visitor where they were. */
export function AuthPage({ mode }: { mode: 'signin' | 'register' }) {
  const [params] = useSearchParams();
  const raw = params.get('next') ?? '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'; // only local paths
  const me = useMe();
  const { login, register } = useAuthActions();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', displayName: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const isRegister = mode === 'register';
  const busy = login.isPending || register.isPending;
  usePageTitle(isRegister ? 'Create an account' : 'Sign in');

  if (me.data && !busy) return <Navigate to={next} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setMessage(null);
    const local: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) local.email = 'Enter an email address like name@example.com.';
    if (isRegister && form.displayName.trim().length < 2) local.displayName = 'Use at least 2 characters.';
    if (isRegister ? form.password.length < 8 : !form.password) {
      local.password = isRegister ? 'Use at least 8 characters.' : 'Enter your password.';
    }
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }
    const onError = (err: Error) => {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setMessage(Object.keys(err.fields).length ? null : err.message);
      } else {
        setMessage('Something went wrong. Check your connection and try again.');
      }
    };
    const onSuccess = (user: { displayName: string }) => {
      toast({ message: isRegister ? `Welcome to Kinora, ${user.displayName}.` : `Welcome back, ${user.displayName}.` });
      navigate(next, { replace: true });
    };
    if (isRegister) register.mutate(form, { onSuccess, onError });
    else login.mutate({ email: form.email, password: form.password }, { onSuccess, onError });
  };

  const field = (key: keyof typeof form) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.light} aria-hidden="true" />
      <form className={styles.card} onSubmit={submit} noValidate>
        <img src="/brand/kinora-icon-c-black.svg" alt="" width="48" height="48" className={styles.icon} />
        <h1 className={styles.title}>{isRegister ? 'Create your account' : 'Sign in to Kinora'}</h1>
        <p className={styles.lede}>
          {isRegister ? 'Save favorites and build a watchlist.' : 'Your favorites and watchlist are waiting.'}
        </p>

        {message && <p className={styles.alert} role="alert">{message}</p>}

        <div className={styles.fields}>
          {isRegister && <TextField label="Name" autoComplete="nickname" {...field('displayName')} />}
          <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
          <TextField
            label="Password"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            hint={isRegister ? 'At least 8 characters.' : undefined}
            {...field('password')}
          />
        </div>

        <Button type="submit" variant="primary" disabled={busy} className={styles.submit}>
          {busy ? (isRegister ? 'Creating account…' : 'Signing in…') : isRegister ? 'Create account' : 'Sign in'}
        </Button>

        <p className={styles.switch}>
          {isRegister ? 'Already have an account? ' : 'New to Kinora? '}
          <Link to={`/${isRegister ? 'signin' : 'register'}?next=${encodeURIComponent(next)}`} className="link">
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
