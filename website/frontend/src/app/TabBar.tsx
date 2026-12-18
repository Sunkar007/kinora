import { NavLink } from 'react-router';
import { Bookmark, Compass, Home, Search } from 'lucide-react';
import { useSearchPalette } from '../features/search/SearchContext';
import styles from './TabBar.module.css';

/** Bottom navigation on phones: the four destinations a visitor needs with one thumb. */
export function TabBar() {
  const { open } = useSearchPalette();
  return (
    <nav className={styles.bar} aria-label="Quick">
      <NavLink to="/" end className={styles.tab}>
        <Home size={22} aria-hidden="true" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/browse/popular" className={styles.tab}>
        <Compass size={22} aria-hidden="true" />
        <span>Browse</span>
      </NavLink>
      <button className={styles.tab} onClick={open}>
        <Search size={22} aria-hidden="true" />
        <span>Search</span>
      </button>
      <NavLink to="/watchlist" className={styles.tab}>
        <Bookmark size={22} aria-hidden="true" />
        <span>Lists</span>
      </NavLink>
    </nav>
  );
}
