import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LogOut, Menu, Search, User, X } from 'lucide-react';
import { useSearchPalette } from '../features/search/SearchContext';
import { useAuthActions, useMe } from '../lib/queries';
import { useToast } from '../design-system/components/Toast';
import { LISTS } from '../features/browse/lists';
import styles from './Header.module.css';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<null | 'movies' | 'account' | 'mobile'>(null);
  const { open } = useSearchPalette();
  const location = useLocation();
  const me = useMe();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenu(null), [location.pathname, location.search]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <header className={`${styles.header} ${scrolled || menu === 'mobile' ? styles.solid : ''}`}>
      <div className={`page ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label="Kinora home">
          <img src="/brand/kinora-wordmark-paper.svg" alt="" width="92" height="27" />
        </Link>

        <nav className={styles.nav} aria-label="Main">
          <div className={styles.dropdown} onMouseLeave={() => menu === 'movies' && setMenu(null)}>
            <button
              className={styles.navLink}
              aria-expanded={menu === 'movies'}
              aria-controls="menu-movies"
              onClick={() => setMenu(menu === 'movies' ? null : 'movies')}
              onMouseEnter={() => setMenu('movies')}
            >
              Movies <ChevronDown size={14} aria-hidden="true" />
            </button>
            <AnimatePresence>
              {menu === 'movies' && (
                <motion.ul
                  id="menu-movies"
                  className={styles.menu}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {LISTS.map((l) => (
                    <li key={l.slug}>
                      <Link to={`/browse/${l.slug}`} className={styles.menuItem}>
                        <span>{l.label}</span>
                        <small>{l.short}</small>
                      </Link>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
          <NavLink to="/genres" className={styles.navLink}>Genres</NavLink>
          <NavLink to="/watchlist" className={styles.navLink}>Watchlist</NavLink>
          <NavLink to="/about" className={styles.navLink}>About</NavLink>
        </nav>

        <div className={styles.right}>
          <button className={styles.search} onClick={open} aria-label="Search films and people" aria-keyshortcuts="Meta+K Control+K /">
            <Search size={16} aria-hidden="true" />
            <span className={styles.searchText}>Search films and people</span>
            <kbd className={styles.kbd} aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>

          {me.data ? (
            <AccountMenu name={me.data.displayName} admin={me.data.admin} open={menu === 'account'} onToggle={() => setMenu(menu === 'account' ? null : 'account')} />
          ) : (
            <Link to={`/signin?next=${encodeURIComponent(location.pathname + location.search)}`} className={styles.signIn}>
              Sign in
            </Link>
          )}

          <button
            className={styles.burger}
            aria-label={menu === 'mobile' ? 'Close menu' : 'Open menu'}
            aria-expanded={menu === 'mobile'}
            aria-controls="mobile-menu"
            onClick={() => setMenu(menu === 'mobile' ? null : 'mobile')}
          >
            {menu === 'mobile' ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu === 'mobile' && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            className={styles.sheet}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p className={styles.sheetLabel}>Movies</p>
            {LISTS.map((l) => (
              <Link key={l.slug} to={`/browse/${l.slug}`} className={styles.sheetLink}>{l.label}</Link>
            ))}
            <p className={styles.sheetLabel}>Explore</p>
            <Link to="/genres" className={styles.sheetLink}>Genres</Link>
            <Link to="/about" className={styles.sheetLink}>About Kinora</Link>
            <p className={styles.sheetLabel}>You</p>
            <Link to="/profile" className={styles.sheetLink}>Profile</Link>
            <Link to="/for-you" className={styles.sheetLink}>For you</Link>
            <Link to="/favorites" className={styles.sheetLink}>Favorites</Link>
            <Link to="/ratings" className={styles.sheetLink}>Your ratings</Link>
            {me.data?.admin && <Link to="/manage" className={styles.sheetLink}>Manage films</Link>}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function AccountMenu({ name, admin, open, onToggle }: { name: string; admin: boolean; open: boolean; onToggle: () => void }) {
  const { logout } = useAuthActions();
  const toast = useToast();
  const navigate = useNavigate();
  return (
    <div className={styles.dropdown}>
      <button className={styles.account} aria-expanded={open} aria-controls="menu-account" onClick={onToggle}>
        <User size={16} aria-hidden="true" />
        <span className={styles.accountName}>{name}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id="menu-account"
            className={`${styles.menu} ${styles.menuRight}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <li><Link to="/profile" className={styles.menuItem}><span>Profile</span></Link></li>
            <li><Link to="/for-you" className={styles.menuItem}><span>For you</span></Link></li>
            <li><Link to="/favorites" className={styles.menuItem}><span>Favorites</span></Link></li>
            <li><Link to="/watchlist" className={styles.menuItem}><span>Watchlist</span></Link></li>
            <li><Link to="/ratings" className={styles.menuItem}><span>Your ratings</span></Link></li>
            {admin && <li><Link to="/manage" className={styles.menuItem}><span>Manage films</span></Link></li>}
            <li>
              <button
                className={styles.menuItem}
                onClick={() =>
                  logout.mutate(undefined, {
                    onSuccess: () => {
                      toast({ message: 'Signed out.' });
                      navigate('/');
                    },
                  })
                }
              >
                <span>Sign out</span>
                <LogOut size={14} aria-hidden="true" />
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
