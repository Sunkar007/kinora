import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { TabBar } from './TabBar';
import { SearchProvider } from '../features/search/SearchContext';

/** The app frame. Each route fades in with a short rise; reduced motion gets a plain swap. */
export function Layout() {
  const location = useLocation();
  const reduce = useReducedMotion();
  return (
    <SearchProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <motion.main
        id="main"
        key={location.pathname}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <Outlet />
      </motion.main>
      <Footer />
      <TabBar />
      <ScrollRestoration getKey={(loc) => loc.pathname} />
    </SearchProvider>
  );
}
