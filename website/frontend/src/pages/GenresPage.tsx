import { GenreTiles } from '../features/genres/GenreTiles';
import { useGenres } from '../lib/queries';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './SimplePage.module.css';

export function GenresPage() {
  const { data } = useGenres();
  usePageTitle('Genres');
  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>Genres</h1>
        <p className={styles.lede}>
          {data ? `${data.length} genres, from the largest to the smallest.` : 'Every genre on Kinora.'} A film can
          belong to several.
        </p>
      </header>
      <GenreTiles />
    </div>
  );
}
