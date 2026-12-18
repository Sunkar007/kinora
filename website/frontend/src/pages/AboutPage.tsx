import { Link } from 'react-router';
import { useFacets } from '../lib/queries';
import { formatDate, formatNumber } from '../lib/format';
import { usePageTitle } from '../lib/usePageTitle';
import styles from './AboutPage.module.css';

const FEATURES: { title: string; body: string; to: string; cta: string }[] = [
  {
    title: 'Search anything',
    body: 'Type a film, an actor or a director and jump straight to it. Press ⌘K or / from any page.',
    to: '/search',
    cta: 'Open search',
  },
  {
    title: 'Browse your way',
    body: 'Trending, popular, top rated and every genre, narrowed down by year, rating, length, language or country.',
    to: '/browse/popular',
    cta: 'Start browsing',
  },
  {
    title: 'Find what’s next',
    body: 'Every film page suggests more to watch: the same director, the same genres, the same cast.',
    to: '/browse/top-rated',
    cta: 'See top rated',
  },
  {
    title: 'Keep your lists',
    body: 'Save favorites and build a watchlist. They’re tied to your account and follow you to any device.',
    to: '/watchlist',
    cta: 'Your watchlist',
  },
];

export function AboutPage() {
  const facets = useFacets();
  const f = facets.data;
  usePageTitle('About');
  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={styles.title}>Find your next film</h1>
        <p className={styles.lede}>
          Kinora is a place to explore films: what they’re about, who made them and how audiences rated them. Save the
          ones you love, keep a list of what to watch, and let Kinora point you to the next one.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="features-title">
        <h2 id="features-title" className={styles.h2}>What you can do</h2>
        <ul className={styles.features}>
          {FEATURES.map((item) => (
            <li key={item.title} className={styles.feature}>
              <h3 className={styles.h3}>{item.title}</h3>
              <p className={styles.body}>{item.body}</p>
              <Link to={item.to} className="link">{item.cta}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="numbers-title">
        <h2 id="numbers-title" className={styles.h2}>Kinora in numbers</h2>
        <dl className={styles.facts}>
          <div><dt>Films</dt><dd className="num">{f ? formatNumber(f.movieCount) : '—'}</dd></div>
          <div><dt>Release years</dt><dd className="num">{f ? `${f.yearMin}–${f.yearMax}` : '—'}</dd></div>
          <div><dt>Ratings as of</dt><dd className="num">{formatDate(f?.datasetAsOf)}</dd></div>
        </dl>
        <p className={styles.note}>
          Film details, ratings and credits come from IMDb. Posters and photos come from TMDb; a film without a poster
          gets a simple title card instead.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="team-title">
        <h2 id="team-title" className={styles.h2}>Made by</h2>
        <p className={styles.body}>Murat Sungkar, Kenzhebek Abzal and Kultai Ali.</p>
        <p className={styles.note}>
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className={styles.tmdb}>
            <img src="/brand/tmdb-logo.svg" alt="TMDB" width="92" height="12" />
          </a>
          This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
        </p>
      </section>
    </div>
  );
}
