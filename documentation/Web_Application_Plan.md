# Kinora: Web Application Plan

**Project:** INF 202 Final Group Project, bonus web application
**Database:** SQLite (`database/sqlite/imdb_movies.db`), built from the Kaggle file `IMDb movies.csv`
**Status:** Plan approved for implementation. Sections 1 to 7 come before any code, as the brief requires.

---

## 1. TMDb analysis (Playwright, 8 December 2026)

Pages studied at 1440 × 900 and 390 × 844: home, movie details (*Inception*), Top Rated with filters, search results for "nolan", and the mobile movie page.

### What TMDb measures

| Element | Measured value |
|---|---|
| Content width | 1300 px max, 40 px side padding |
| Header | 64 px, solid dark blue, five menu groups and a search icon |
| Section titles | 24–32 px, weight 600; hero title 48 px, weight 700 |
| Body text | Source Sans Pro, 16/24 |
| Poster card (lists) | 150 × 225 poster, 2:3, 8 px radius; title bold, date muted |
| Detail poster | 300 × 450 |
| Detail title | 35 px, weight 600, with the year in a lighter weight |
| Filter sidebar | 260 px: Sort, then Filters (release dates, genre pills, language, user score range, minimum votes, runtime, keywords) |
| Search results | Left list of categories with counts; rows with a small poster, title, date and a two-line overview |

### Why it works (we keep these ideas)

1. **The navigation is organised by entity.** Movies, TV and People each open a short menu of list types (Popular, Now Playing, Upcoming, Top Rated). Users think in "what kind of thing" first, then "which list".
2. **Search is always one step away.** A search bar sits under the header on the home page and is one click away everywhere else.
3. **The home page is a set of horizontal rails.** Each rail is one question ("what's trending", "what's popular"). A segmented toggle (Today / This week) changes the rail in place without leaving the page.
4. **The movie page answers questions in order of importance.** Identity (poster, title, year), then a facts line (certificate, date, genres, runtime), then quality (score), then actions (list, favourite, watchlist), then the story (tagline, overview), then the people (key crew, cast), then more to explore (media, recommendations). Secondary facts (original title, language, budget, revenue, keywords) sit in a side column.
5. **Lists and filters work together.** The filter panel sits beside the grid, so results update in context.
6. **Everything links.** Cast cards lead to people, people lead to their films. Browsing becomes exploration.

### Where TMDb falls short (we do better)

1. **Visual noise.** Saturated blues, gradient pills, emoji, cookie and ad layers all compete. The posters should be the only loud thing on the page.
2. **Weak hierarchy on the movie page.** The overview runs as one long paragraph under the score. The right sidebar mixes facts with community widgets.
3. **Mobile layout breaks.** At 390 px the movie page overflows sideways: the title and overview are pushed off-screen to the right of the poster.
4. **Low-contrast secondary text** and grey image placeholders that look broken rather than intentional.
5. **"Load more" without a position.** You can't tell how far into a list you are or share a link to page 12.
6. **The search page is a results page, not an experience.** There is no live suggestion list and no keyboard flow.

---

## 2. Design direction: "Projection room"

**Thesis.** The site is a dark screening room. The films are the light. The interface is the room around them: quiet, precise, and almost invisible until you need it. Kinora's Ember colour plays the projector beam. It appears only where attention should go: the focused card, the active filter, the primary action, the rating marker.

**What we refuse.** The category default: blue-black gradients, neon glows, rating doughnuts, glass on every panel, and posters floating in heavy drop shadows.

| Decision | Choice | Reason |
|---|---|---|
| Theme | Dark, Ink 950 `#0E0E14` ground with Ink 900 / 800 layers | Films are watched in the dark, and posters glow against near-black |
| Colour strategy | Restrained: neutrals plus one accent | Posters and backdrops supply all the colour |
| Accent | Ember `#FF5A36`, at most about 5% of a screen | The spotlight from the brand |
| Display type | Figtree SemiBold for film, person and page titles | A soft, warm voice for titles that stays distinct from the Inter UI |
| UI type | Inter (400/500/600) | Matches the Kinora wordmark and suits dense UI |
| Data type | JetBrains Mono with tabular figures | Ratings, years, runtimes and votes line up |
| Corners | 6 (inputs), 12 (posters, cards), 20 (panels) | From the Kinora tokens |
| Depth | Borders and tonal layers first; one soft shadow for floating layers | Less noise than shadows everywhere |
| Glass | Only two places: the header after you scroll, and the search palette | Glass is for things that float above content |
| Signature moment | **The spotlight.** The hero backdrop falls off into darkness from a single light source. Focusing or hovering a poster lifts it 4 px and raises a soft Ember glow behind it | One idea, used everywhere, so it becomes recognisable |
| Rating display | Mono number with an Ember dot, plus a thin 0–10 bar on the movie page | Original, and readable at a glance, unlike TMDb's ring |

**Motion system.** It is short and purposeful, and all of it respects `prefers-reduced-motion`.

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | Entrances, hover lifts |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | Hero crossfade, page transitions |
| `--dur-1` | 120 ms | Press states, colour changes |
| `--dur-2` | 200 ms | Hover lift, menus, focus |
| `--dur-3` | 320 ms | Page fade and slide, dialogs |
| `--dur-hero` | 900 ms | Hero backdrop crossfade |

- **Pages:** fade plus an 8 px rise on enter, and a quick fade on exit.
- **Rails:** cards stagger in by 30 ms each, first view only.
- **Skeletons:** a slow (1.6 s) shimmer, in the exact shape of the content they replace.
- **Buttons:** scale to 0.97 while pressed.

---

## 3. Architecture

```
┌──────────────── Browser ────────────────┐
│ React + TypeScript (Vite build)         │
│ React Router · TanStack Query · Motion  │
└───────────────┬─────────────────────────┘
                │  JSON over HTTP (/api/**), session cookie
┌───────────────▼─────────────────────────┐
│ Spring Boot 3 (Java 21)                 │
│ controller → service → repository       │
│ Spring Security (sessions, BCrypt)      │
│ JdbcTemplate + hand-written SQL         │
└───────────────┬─────────────────────────┘
                │  JDBC (xerial sqlite-jdbc)
┌───────────────▼─────────────────────────┐
│ SQLite: database/sqlite/imdb_movies.db  │
│ raw_data · normalized tables · views    │
│ indexes · FTS5 search · app tables      │
└─────────────────────────────────────────┘
        ▲ built by database/sql/*.sql (sqlite3 CLI)
        ▲ poster paths imported once from the TMDb API
```

### Why these technologies

| Choice | Why | Alternatives considered |
|---|---|---|
| **Spring Boot 3 on Java 21 LTS** | The brief requires Java. Spring Boot gives a production-grade web server, JSON, validation and security with very little code, and is the most widely taught Java web stack. Java 21 is the current LTS that Spring Boot supports, and it is installed on this machine (Temurin 21). | Plain servlets: more boilerplate for routing, JSON and security, with no benefit for a project this size. |
| **JdbcTemplate, no ORM** | This is a database course. Every query should be readable SQL that the team can show and explain: joins, subqueries, CTEs, views. JPA/Hibernate would hide the SQL and has weak SQLite support. | Spring Data JPA, jOOQ. |
| **SQLite via `org.xerial:sqlite-jdbc`** | Required by the course. One file, opened in DB Browser for SQLite during grading. FTS5 gives fast full-text search. | None: MySQL, PostgreSQL and MongoDB are excluded by requirement. |
| **React + TypeScript + Vite** | A component model fits a design system of reusable cards, rails and filters. TypeScript keeps API contracts honest. Vite builds static files that Spring Boot serves, so the finished app is **one runnable jar**. | Next.js: its server runtime duplicates the Java backend. Plain HTML/JS: too much duplicated markup for 15 pages. Vue: equally good, but React has the larger ecosystem for motion and data fetching. |
| **React Router** | Client-side routes with shareable URLs (filters and page numbers live in the query string). | — |
| **TanStack Query** | Caching, loading and error states, and prefetching on hover, without hand-written state machines. | Redux, SWR. |
| **Motion (`motion/react`)** | Page transitions and layout animations with reduced-motion support built in. | CSS only: not enough for shared-element and exit animations. |
| **CSS Modules + CSS custom properties** | The design tokens become CSS variables (generated from the Kinora tokens), and component styles stay scoped. No utility-class soup in a codebase that graders will read. | Tailwind. |
| **Lucide icons** | An open-source (ISC) line icon set with a neutral style, drawn independently of TMDb's icons. | — |

### Key backend decisions

- **The database is built by SQL scripts, not by Java.** `database/build_db.sh` runs the numbered scripts in `database/sql/` with the `sqlite3` CLI. It imports the CSV unchanged into `raw_data` and then fills every normalized table with `INSERT … SELECT`. A recursive CTE splits the comma-separated columns. These scripts are a course deliverable in their own right. The Java app only reads the database, and writes only the user tables.
- **Connection settings:** `PRAGMA foreign_keys = ON` on every connection, WAL journal mode, and a small connection pool (SQLite allows one writer at a time).
- **Security:** session cookie authentication. Passwords are hashed with BCrypt. CSRF is protected with a cookie-to-header token, and the API returns JSON errors (RFC 7807 problem details).
- **Images come from TMDb only.** A one-off import command (`ImageImportRunner`, enabled with `--kinora.tmdb.import=true` and a `TMDB_API_KEY` environment variable) calls `GET /find/{imdb_title_id}?external_source=imdb_id` and stores the results in `movie_image (movie_id, tmdb_id, poster_path, backdrop_path)`. A second step matches each movie's TMDb credits to our `person` rows by name, filling `person_image`. Images are loaded straight from TMDb's image CDN. The footer and About page carry the attribution TMDb requires ("This product uses the TMDB API but is not endorsed or certified by TMDB"). Movies without a match get a designed no-image state: the title set in Instrument Serif on a dark tile.

### What "Trending", "Upcoming" and the other lists mean

The data stops around 2020, so every list is defined relative to the dataset, and the UI labels say so.

| List | SQL definition |
|---|---|
| **Popular** | `ORDER BY votes DESC` |
| **Top Rated** | Weighted rating `WR = v/(v+m)·R + m/(v+m)·C`, with `m` = 25,000 votes and `C` = the mean rating. Stored as view `v_top_rated` |
| **Trending** | Released in the last three years of the dataset, ranked by votes per year since release |
| **Upcoming** | `date_published` later than the dataset's snapshot date (stored in `app_meta`). If there are none, the newest releases, labelled "Latest in the dataset" |
| **Recommendations** | Score = 3 × same director + 2 × each shared genre + 1 × each shared top-billed actor, then by rating. One CTE query |
| **Related** | Other films by the same director and the same production company |
| **Genres** | `genre` ⋈ `movie_genre`, with a count and the average rating per genre |

---

## 4. Database additions for the application

The normalized core follows `documentation/Database_Design.md`. The final key and type decisions belong to Progress Report 2 (schema lead: Kenzhebek Abzal). The application adds:

| Object | Purpose |
|---|---|
| `movie_fts`, `person_fts` (FTS5) | Live search over title, original title, description and names |
| `movie_image`, `person_image` | TMDb image paths, filled by the import step |
| `app_user (user_id, email UNIQUE, display_name, password_hash, created_at, is_admin)` | Accounts; `is_admin = 1` may add and remove films |
| `favorite (user_id, movie_id, added_at)`, `watchlist (…)` | Composite primary keys, foreign keys with `ON DELETE CASCADE` |
| `app_meta (key, value)` | Dataset snapshot date and similar settings |
| Views `v_movie_card`, `v_top_rated`, `v_person_credits` | Reusable query blocks, which also count toward the course's "views" requirement |
| Indexes on `movie(votes)`, `movie(avg_vote)`, `movie(release_year)`, `movie_person_role(person_id)`, the genre link table and more | Fast list pages; `EXPLAIN QUERY PLAN` results can go in the report |

---

## 5. Project structure

```
website/
├── README.md                     how to build the database, then run the app
├── backend/                      Spring Boot (Maven wrapper, Java 21)
│   ├── pom.xml
│   └── src/main/java/app/kinora/
│       ├── KinoraApplication.java
│       ├── config/               SQLite datasource, security, CORS (dev), JSON
│       ├── common/               Page<T>, problem-details error handler
│       ├── movie/                MovieController, MovieService, MovieRepository, DTOs
│       ├── browse/               list endpoints and the filter query builder
│       ├── search/               SearchController (suggest, full search) on FTS5
│       ├── person/               actor and director pages
│       ├── genre/
│       ├── user/                 auth, favorites, watchlist
│       └── tmdb/                 ImageImportRunner (one-off import)
│   └── src/main/resources/
│       ├── application.yml
│       └── static/               ← the Vite build is copied here for production
└── frontend/                     React + TypeScript (Vite)
    └── src/
        ├── app/                  router, providers, layout shell, page transitions
        ├── design-system/
        │   ├── tokens.css        colour, type, spacing, radius, shadow, motion
        │   ├── global.css
        │   └── components/       Button, IconButton, Badge, Chip, Input, Select,
        │                         RangeField, Tabs, Pagination, Skeleton, Dialog,
        │                         Toast, EmptyState, Rating, Poster, Avatar
        ├── features/
        │   ├── movies/           MovieCard, Rail, Hero, MovieFacts, CastRail
        │   ├── search/           CommandPalette, SearchResults, useSearch
        │   ├── browse/           FilterPanel, ResultsGrid, useFilters (URL state)
        │   ├── people/           PersonHeader, CreditsList
        │   ├── lists/            FavoriteButton, WatchlistButton
        │   └── auth/             SignIn, Register, session hook
        ├── pages/                Home, Movie, Browse, Genres, Genre, Person,
        │                         Search, Favorites, Watchlist, About, NotFound
        └── lib/                  api client, query keys, formatters
database/
├── build_db.sh                   runs the scripts below with sqlite3
└── sql/
    ├── 01_raw_data.sql           CREATE TABLE raw_data + .import of the CSV
    ├── 02_schema.sql             normalized tables, keys, constraints
    ├── 03_transform.sql          INSERT … SELECT, recursive CTE list splitting
    ├── 04_indexes_views.sql
    ├── 05_search.sql             FTS5 tables
    └── 06_app_tables.sql         users, favorites, watchlist, images, meta
```

---

## 6. API (REST, JSON)

| Method and path | Returns |
|---|---|
| `GET /api/home` | Hero picks and the home rails in one request |
| `GET /api/movies?list=popular\|top-rated\|trending\|upcoming&genre=&yearFrom=&yearTo=&ratingMin=&votesMin=&runtimeMin=&runtimeMax=&language=&country=&sort=&page=&size=` | A page of movie cards plus `total` |
| `GET /api/movies/{id}` | Full details: genres, countries, languages, company, director(s), writers, cast |
| `GET /api/movies/{id}/recommendations`, `/related` | Card lists |
| `GET /api/search/suggest?q=` | Up to 6 movies and 4 people, for the palette |
| `GET /api/search?q=&type=movies\|people&page=` | Full results with counts per type |
| `GET /api/people/{id}` | A person, their roles and filmography grouped by role |
| `GET /api/genres`, `GET /api/genres/{slug}` | Genres with counts and average rating |
| `GET /api/facets` | Languages, countries and year range for the filter panel |
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Session auth |
| `GET/PUT/DELETE /api/me/favorites/{movieId}`, `…/watchlist/{movieId}` | Personal lists (PUT adds, DELETE removes) |
| `GET /api/me/library` | Every favorite, watchlist and rated movie id in one response, for card quick actions |
| `GET /api/me/ratings`, `PUT/DELETE /api/me/ratings/{movieId}` | The viewer's own 1–10 scores (`rating` table; PUT body `{"score": 8}`) |
| `GET/POST /api/admin/movies`, `DELETE /api/admin/movies/{id}` | Administrators only. POST adds a film in one transaction across `movie`, its link tables, `person`, `production_company` and the search tables, and returns the rows written to each. Only films added this way (`imdb_title_id` starting with `kn`) can be deleted |
| `GET /api/admin/movies/options` | Genre, country and language names for the form |
| `GET /api/me/stats` | Profile numbers: totals, score histogram, top genres and directors of the viewer's films |
| `GET /api/me/for-you?limit=` | Personal suggestions from favorites and ratings of 7+, each with the liked film it came from |

---

## 7. UI/UX plan

### Global

- **Header (64 px).** Wordmark, then Movies ▾ (Trending, Popular, Top Rated, Upcoming), Genres, People. On the right: a search field showing "Search films and people", or the ⌘K shortcut, then the account menu. Over the hero the header is transparent. After 80 px of scrolling it becomes Ink 950 at 72% with a 16 px backdrop blur and a hairline border underneath.
- **Mobile (< 768 px).** The header shrinks to the wordmark, a search button and a menu button that opens a full-height sheet. A bottom bar shows Home · Browse · Search · Lists.
- **Content width.** 1320 px max. Side padding is 48 px on desktop, 32 px on tablet and 20 px on mobile. Sections are 64 px apart.
- **Footer.** Wordmark, navigation columns, the course credit and team, the TMDb attribution, and a dataset note ("Data: IMDb movies extensive dataset, Kaggle").

### Home

1. **Hero (72 vh, at most 760 px).** The backdrop of one of the five highest-weighted films, with the spotlight falloff from the upper right into Ink at the bottom left. On the left: a "Top rated in the dataset" kicker, the title in Figtree SemiBold (64 px), a facts line in mono (year · runtime · genres), the rating, two lines of overview, and the actions [View film] (Ember, primary) and [+ Watchlist] (ghost). Thin progress ticks along the bottom switch the film every 8 seconds; hovering pauses them.
2. **Rails:** Trending in the dataset · Popular · Top rated (with a toggle for All time / This decade) · Latest releases. Each has a title, a "See all" link and arrow buttons. Scrolling snaps to cards, and keyboard focus scrolls the focused card into view.
3. **Browse by genre:** a grid of large tiles, each showing three overlapping posters, the genre name and the film count.
4. **Directors with the highest average rating** (RQ2 brought to life): a rail of person cards.

### Movie page

- **Hero band.** A full-bleed backdrop with the spotlight falloff. On desktop, a 300 px poster on the left and the identity column on the right: title in Figtree SemiBold (56 px) with the year in mono, then a facts row (release date · runtime · genres as chips · original language). Below that the rating block (a large mono number, a 0–10 bar, vote count, Metascore when present), the actions (Favorite ♥, Watchlist, Share), and the director(s) and writer(s) as links.
- **Body, in two columns (8 / 4).**
  - Main column: Overview with a comfortable line length (max 68 characters); Cast as a rail of person cards in credit order, with "Full cast" expanding in place; Recommendations; More from this director.
  - Side column: Facts (original title, release date, countries, languages, production company, budget, US gross, worldwide gross, user and critic review counts) as a definition list with mono values.
- **Mobile:** the poster sits on top at 160 px, overlapping the backdrop, with the title block below it. Everything stacks into one column and the facts become a two-column grid. Nothing ever scrolls sideways except the rails.

### Browse (Trending, Popular, Top Rated, Upcoming, a genre)

- A page title and description, then a list-type segmented control.
- **Filter panel** (280 px on the left on desktop; a bottom sheet on mobile, opened by a "Filters (n)" button):
  - Sort: popularity, rating, release date, title, runtime
  - Genres: multi-select chips
  - Year: a range with two inputs
  - Rating: a minimum, as a range slider
  - Minimum votes
  - Runtime: a range
  - Language and country: searchable selects
  - Reset
- Applied filters appear as removable chips above the grid. **Every filter lives in the URL**, so a filtered view is shareable.
- **Grid:** 6 columns at 1320 px down to 2 on mobile, 2:3 posters, 20 px gap.
- **Pagination:** numbered pages with Previous and Next, plus "Showing 41–60 of 3,214". The page scrolls back to the top of the grid when the page changes.

### Search

- **Command palette** (⌘K, `/`, or a click on the search field). A centred glass panel, 640 px wide.
  - Live suggestions appear after 2 characters, with a 150 ms debounce. They are grouped into Films (poster, title, year, rating) and People (photo, name, best-known role and film).
  - Keyboard: ↑/↓ moves (with wrap-around), Enter opens, ⌘Enter opens the full results, Esc closes.
  - The matched part of each title is highlighted.
  - When empty, the palette shows recent searches from local storage and popular genres. While loading, it shows skeleton rows.
  - No results: "No films or people match 'xyz'". It suggests checking the spelling or searching for a person or the original title instead.
- **Results page (`/search?q=`).** Tabs for Films (n) and People (n), the result rows, and pagination.

### Person page

- A header with the photo (or initials on a tonal tile) and the name. Role badges (Director, Writer, Actor) carry counts. Summary stats come from SQL: number of films, average rating, active years.
- "Known for": a rail of the four films with the most votes.
- The filmography, grouped by role, shown as a year-sorted table with the year, title, rating and genres.

### Favorites and Watchlist

- These need an account. Signed-out visitors see an empty state with a sign-in prompt, not a blank page.
- A grid of cards, sortable by date added, rating or year. Cards can be removed with an undo toast.

### Sign in and register

- A focused card on the spotlight backdrop. It contains email, password and display name (register only), shows inline validation, and confirms success with a toast.

### About

- What Kinora is, and the course, team and dataset.
- A simplified ER diagram of the schema.
- "How each page is built": the SQL behind Popular, Top Rated and Recommendations, rendered as code blocks. This turns the course work into part of the product.

### States, for every data view

- **Loading:** skeletons in the shape of the content.
- **Empty:** an explanation plus one helpful action.
- **Error:** a plain-language message and Retry.
- **No image:** a typographic poster.

### Accessibility

- Text contrast: Paper on Ink is 17:1, and muted text is at least 5.9:1.
- Visible 2 px Ember focus rings with a 2 px offset.
- Landmarks and skip-to-content.
- Rails can be scrolled by keyboard and announce their position.
- The palette follows the ARIA combobox pattern.
- Motion turns off under `prefers-reduced-motion`.
- Touch targets are at least 44 px on mobile.

---

## 8. Build order

1. Database scripts and `build_db.sh`, tested with the dev sample, then with the real CSV once it is in `dataset/`.
2. Backend: datasource, movies, browse, search, people, genres, then auth and lists.
3. Frontend: tokens and base components, then the layout shell, Home, Movie, Browse, Search, Person, then lists, auth and About.
4. The TMDb image import, once an API key is available.
5. A verification pass in the browser at 1440, 1024, 768 and 390 px, plus an accessibility check.

## 9. What the team needs to provide

- `dataset/IMDb movies.csv`, downloaded from the Kaggle page listed in `documentation/References.md`.
- A free TMDb API key (themoviedb.org → Settings → API), set as the environment variable `TMDB_API_KEY`. Never commit it.
