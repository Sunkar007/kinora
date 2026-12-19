import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { HomePage } from '../pages/HomePage';

// Home ships in the main bundle; every other page loads on first visit.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    // Shown for the split second a directly-opened lazy page is loading its code.
    hydrateFallbackElement: <div style={{ minHeight: '100dvh', background: 'var(--bg)' }} aria-busy="true" />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'movie/:id', lazy: () => import('../pages/MoviePage').then((m) => ({ Component: m.MoviePage })) },
      { path: 'browse/:list', lazy: () => import('../pages/BrowsePage').then((m) => ({ Component: m.BrowsePage })) },
      { path: 'genre/:slug', lazy: () => import('../pages/BrowsePage').then((m) => ({ Component: m.BrowsePage })) },
      { path: 'genres', lazy: () => import('../pages/GenresPage').then((m) => ({ Component: m.GenresPage })) },
      { path: 'person/:id', lazy: () => import('../pages/PersonPage').then((m) => ({ Component: m.PersonPage })) },
      { path: 'search', lazy: () => import('../pages/SearchPage').then((m) => ({ Component: m.SearchPage })) },
      {
        path: 'favorites',
        lazy: () => import('../pages/ListPage').then((m) => ({ Component: () => <m.ListPage kind="favorites" /> })),
      },
      {
        path: 'watchlist',
        lazy: () => import('../pages/ListPage').then((m) => ({ Component: () => <m.ListPage kind="watchlist" /> })),
      },
      {
        path: 'ratings',
        lazy: () => import('../pages/ListPage').then((m) => ({ Component: () => <m.ListPage kind="ratings" /> })),
      },
      { path: 'profile', lazy: () => import('../pages/ProfilePage').then((m) => ({ Component: m.ProfilePage })) },
      { path: 'for-you', lazy: () => import('../pages/ForYouPage').then((m) => ({ Component: m.ForYouPage })) },
      { path: 'manage', lazy: () => import('../pages/ManageFilmsPage').then((m) => ({ Component: m.ManageFilmsPage })) },
      { path: 'signin', lazy: () => import('../pages/AuthPage').then((m) => ({ Component: () => <m.AuthPage mode="signin" /> })) },
      { path: 'register', lazy: () => import('../pages/AuthPage').then((m) => ({ Component: () => <m.AuthPage mode="register" /> })) },
      { path: 'about', lazy: () => import('../pages/AboutPage').then((m) => ({ Component: m.AboutPage })) },
      { path: '*', lazy: () => import('../pages/NotFoundPage').then((m) => ({ Component: m.NotFoundPage })) },
    ],
  },
]);
