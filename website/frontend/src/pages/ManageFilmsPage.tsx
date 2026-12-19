import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../design-system/components/Button';
import { ToggleChip } from '../design-system/components/Chip';
import { EmptyState } from '../design-system/components/EmptyState';
import { TextAreaField, TextField } from '../design-system/components/Field';
import { useToast } from '../design-system/components/Toast';
import { TokenField } from '../features/manage/TokenField';
import { useDebounced } from '../features/search/hooks';
import { ApiError } from '../lib/api';
import { plural } from '../lib/format';
import { useAddedFilms, useAddFilm, useDeleteFilm, useFilmOptions, useMe, useSuggestions } from '../lib/queries';
import type { AddedFilm, SavedFilm } from '../lib/types';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './ManageFilmsPage.module.css';

const EMPTY = {
  title: '', year: '', releaseDate: '', runtime: '', description: '', company: '',
  genres: [] as string[], countries: [] as string[], languages: [] as string[],
  directors: [] as string[], writers: [] as string[], cast: [] as string[],
};
type Form = typeof EMPTY;

/** Administrators add films here and remove the ones they added. The server checks the role on every request. */
export function ManageFilmsPage() {
  const me = useMe();
  usePageTitle('Manage films');

  if (!me.isSuccess) return <div className={`page ${styles.page}`} aria-busy="true" />;
  if (!me.data?.admin) {
    return (
      <div className={`page ${styles.page}`}>
        <EmptyState
          title="This page is for administrators"
          action={me.data
            ? <Button to="/" variant="primary">Go to the home page</Button>
            : <Button to="/signin?next=%2Fmanage" variant="primary">Sign in</Button>}
        >
          {me.data ? 'Your account can’t add or remove films.' : 'Sign in with an administrator account to add films.'}
        </EmptyState>
      </div>
    );
  }
  return <Manage />;
}

function Manage() {
  const [saved, setSaved] = useState<SavedFilm | null>(null);
  return (
    <div className={`page ${styles.page}`}>
      <header>
        <h1 className={styles.title}>Manage films</h1>
        <p className={styles.lede}>Add a film to Kinora. It shows up in search and lists right away.</p>
      </header>
      <div className={styles.columns}>
        {saved ? <SavedPanel film={saved} onAnother={() => setSaved(null)} /> : <FilmForm onSaved={setSaved} />}
        <AddedList onDeleted={(id) => saved?.id === id && setSaved(null)} />
      </div>
    </div>
  );
}

function FilmForm({ onSaved }: { onSaved: (film: SavedFilm) => void }) {
  const options = useFilmOptions(true);
  const add = useAddFilm();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [failures, setFailures] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed save, take the keyboard to the first field that needs attention.
  useEffect(() => {
    if (failures) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error] button')?.focus();
  }, [failures]);

  const fail = (fields: Record<string, string>) => {
    setErrors(fields);
    setFailures((n) => n + 1);
  };

  // Editing a field clears its error; the rest stay until they are fixed.
  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors(({ [key]: _fixed, ...rest }) => rest);
  };
  const text = (key: 'title' | 'releaseDate' | 'description' | 'company') => ({
    value: form[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  });
  const digits = (key: 'year' | 'runtime') => ({
    value: form[key],
    error: errors[key],
    inputMode: 'numeric' as const,
    onChange: (e: { target: { value: string } }) => set(key, e.target.value.replace(/\D/g, '').slice(0, 4)),
  });
  const list = (key: 'countries' | 'languages' | 'directors' | 'writers' | 'cast') => ({
    values: form[key],
    error: errors[key],
    onChange: (v: string[]) => set(key, v),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const year = Number(form.year);
    const local: Record<string, string> = {};
    if (!form.title.trim()) local.title = 'Enter a title.';
    if (!form.year || year < 1880 || year > 2100) local.year = 'Enter a year from 1880 to 2100.';
    if (!form.genres.length) local.genres = 'Choose at least one genre.';
    if (Object.keys(local).length) {
      fail(local);
      return;
    }
    setErrors({});

    add.mutate(
      { ...form, year, releaseDate: form.releaseDate || null, runtime: form.runtime ? Number(form.runtime) : null },
      {
        onSuccess: (film) => {
          onSaved(film);
          window.scrollTo({ top: 0 });
        },
        onError: (err) => {
          // "cast[2]" → "cast": list errors belong to the whole field.
          const fields = err instanceof ApiError
            ? Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k.replace(/\[.*$/, ''), v]))
            : {};
          fail(fields);
          if (!Object.keys(fields).length) {
            setMessage(err instanceof ApiError && err.status < 500 && err.status !== 403
              ? `The film wasn’t saved. ${err.message}`
              : 'The film wasn’t saved. Try again in a moment.');
          }
        },
      },
    );
  };

  return (
    <form ref={formRef} className={styles.form} onSubmit={submit} noValidate>
      {message && <p className={styles.alert} role="alert">{message}</p>}
      <p className={styles.note}>Title, year and at least one genre are required. Everything else is optional.</p>

      <TextField label="Title" maxLength={300} {...text('title')} />
      <div className={styles.row}>
        <TextField label="Year" {...digits('year')} />
        <TextField label="Release date" type="date" {...text('releaseDate')} />
        <TextField label="Runtime in minutes" {...digits('runtime')} />
      </div>

      <fieldset className={styles.group} data-error={errors.genres ? true : undefined} aria-describedby={errors.genres ? 'genres-error' : undefined}>
        <legend className={styles.legend}>Genres</legend>
        <div className={styles.chips}>
          {options.data?.genres.map((g) => {
            const on = form.genres.includes(g);
            return (
              <ToggleChip key={g} selected={on} onToggle={() => set('genres', on ? form.genres.filter((x) => x !== g) : [...form.genres, g])}>
                {g}
              </ToggleChip>
            );
          })}
        </div>
        {options.isError && <p className={styles.error}>The genres didn’t load. Reload the page.</p>}
        {errors.genres && <p id="genres-error" className={styles.error}>{errors.genres}</p>}
      </fieldset>

      <TextAreaField label="Description" maxLength={2000} {...text('description')} />

      <div className={styles.pair}>
        <PeopleField label="Directors" {...list('directors')} />
        <PeopleField label="Writers" {...list('writers')} />
      </div>
      <PeopleField label="Cast" hint="In billing order. Press Enter after each name." {...list('cast')} />

      <div className={styles.pair}>
        <TokenField label="Countries" strict options={options.data?.countries ?? []} {...list('countries')} />
        <TokenField label="Languages" strict options={options.data?.languages ?? []} {...list('languages')} />
      </div>
      <TextField label="Production company" maxLength={200} {...text('company')} />

      <Button type="submit" variant="primary" disabled={add.isPending} className={styles.submit}>
        {add.isPending ? 'Adding film…' : 'Add film'}
      </Button>
    </form>
  );
}

/** Suggests people Kinora already knows, so the same actor isn't added twice; new names are fine too. */
function PeopleField(props: { label: string; hint?: string; values: string[]; error?: string; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('');
  const suggestions = useSuggestions(useDebounced(text, 180));
  return <TokenField {...props} onType={setText} options={text.trim().length >= 2 ? suggestions.data?.people.map((p) => p.name) ?? [] : []} />;
}

function SavedPanel({ film, onAnother }: { film: SavedFilm; onAnother: () => void }) {
  const toast = useToast();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const sql = `SELECT * FROM movie WHERE movie_id = ${film.id};`;
  const total = film.written.reduce((n, t) => n + t.rows, 0);

  return (
    <section className={styles.form} aria-labelledby="saved">
      <div>
        <h2 id="saved" ref={heading} tabIndex={-1} className={styles.savedTitle}>{film.title} is on Kinora</h2>
        <p className={styles.lede}>Saved in one transaction: {plural(total, 'row')} in {plural(film.written.length, 'table')}.</p>
      </div>
      <table className={styles.table}>
        <thead><tr><th scope="col">Table</th><th scope="col">New rows</th></tr></thead>
        <tbody>
          {film.written.map((t) => (
            <tr key={t.table}><td className="num">{t.table}</td><td className="num">{t.rows}</td></tr>
          ))}
        </tbody>
      </table>
      <div className={styles.sql}>
        <p>See it in the database file:</p>
        <code className="num">{sql}</code>
        <Button
          size="sm"
          onClick={() => navigator.clipboard.writeText(sql).then(
            () => toast({ message: 'Query copied.', key: 'copy' }),
            () => toast({ message: 'Couldn’t copy. Select the query and copy it by hand.', key: 'copy' }),
          )}
        >
          Copy query
        </Button>
      </div>
      <div className={styles.actions}>
        <Button to={`/movie/${film.id}`} variant="primary">View film</Button>
        <Button onClick={onAnother}>Add another</Button>
      </div>
    </section>
  );
}

function AddedList({ onDeleted }: { onDeleted: (id: number) => void }) {
  const films = useAddedFilms(true);
  return (
    <section className={styles.added} aria-labelledby="added">
      <h2 id="added" className={styles.h2}>Added on Kinora</h2>
      {films.isError && <p className={styles.note}>This list didn’t load. Reload the page.</p>}
      {films.data?.length === 0 && <p className={styles.note}>Films you add appear here. You can delete them at any time.</p>}
      <ul>
        {films.data?.map((f) => <AddedRow key={f.id} film={f} onDeleted={onDeleted} />)}
      </ul>
    </section>
  );
}

/** Delete asks once more in place: the film also leaves everyone's lists and ratings. */
function AddedRow({ film, onDeleted }: { film: AddedFilm; onDeleted: (id: number) => void }) {
  const [confirming, setConfirming] = useState(false);
  const del = useDeleteFilm();
  const toast = useToast();
  return (
    <li className={styles.item}>
      <Link to={`/movie/${film.id}`} className={styles.itemTitle}>
        {film.title} {film.year && <span className="num">{film.year}</span>}
      </Link>
      {confirming ? (
        <div className={styles.confirm}>
          <p>Delete this film, with its ratings and list entries? You can’t undo this.</p>
          <div className={styles.actions}>
            <Button
              size="sm"
              variant="primary"
              disabled={del.isPending}
              onClick={() => del.mutate(film.id, {
                onSuccess: () => {
                  toast({ message: `${film.title} was deleted.` });
                  onDeleted(film.id);
                },
                onError: () => toast({ message: `${film.title} wasn’t deleted. Try again in a moment.` }),
              })}
            >
              {del.isPending ? 'Deleting…' : 'Delete film'}
            </Button>
            <Button size="sm" autoFocus onClick={() => setConfirming(false)}>Keep it</Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="ghost" aria-label={`Delete ${film.title}`} onClick={() => setConfirming(true)}>Delete</Button>
      )}
    </li>
  );
}
