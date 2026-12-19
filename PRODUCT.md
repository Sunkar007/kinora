# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Backend: Java, chosen by the brief; the exact Java stack was delegated. Choice: Spring Boot 3 (Java 21 LTS) with JdbcTemplate and hand-written SQL against SQLite (`org.xerial:sqlite-jdbc`). No ORM, so every query stays visible SQL for the DBMS course.
- Frontend: delegated. Choice: React + TypeScript on Vite, built into static files that Spring Boot serves from one runnable jar.
- Database: SQLite, edited and inspected with DB Browser for SQLite. MySQL, PostgreSQL and MongoDB are out of scope by requirement.

## Users

- **Primary: the course evaluators and the project team** (INF 202, Database Management Systems 1). They open the app during the final presentation and grading to see the normalized database working: search, browse, filter, inspect relationships (movie ↔ people ↔ genres ↔ countries), and add to personal lists.
- **Secondary: anyone who likes films.** They want to find a movie quickly, see who made it, and save it for later.

## Product Purpose

Kinora is the bonus web application of the "IMDb Movies Dataset" relational-database project. It turns the normalized SQLite database (about 85,000 movies from the Kaggle "IMDb movies extensive dataset", file `IMDb movies.csv`) into a browsable movie platform. Success means three things. Every screen is backed by real SQL against the project database. The relational design (people, roles, genres, countries, languages, companies) is visible through navigation. The experience holds up next to commercial movie platforms.

## Positioning

A movie platform where the database is the product: every list (popular, top rated, recommendations, filters) is a documented SQL query over the team's own normalized schema, not a third-party feed.

## Operating Context

- Demoed live on a laptop during a 10-minute presentation. Also run locally by teammates and graders.
- The data is historical. The Kaggle file ends around 2020, so "upcoming" and "trending" have to be defined relative to the dataset, not to today.
- The database file is also opened in DB Browser for SQLite to show tables, views and indexes.

## Capabilities and Constraints

- Pages: Home, Movie details, Search (live suggestions, keyboard navigation), Trending, Popular, Top Rated, Upcoming, Genres, Person pages (actors, directors), Recommendations, Favorites, Watchlist, Advanced filters, Pagination, About.
- Accounts: register and sign in. Users, favorites and watchlist live in SQLite (`app_user`, `favorite`, `watchlist`) and passwords are stored as BCrypt hashes. Accounts with `is_admin = 1` can add films and delete the ones they added.
- Images: the dataset has none. Posters, backdrops and people photos come **only** from the TMDb API, matched by `imdb_title_id` through an import step that stores image paths in SQLite. This needs a TMDb API key from the team (not yet provided) and TMDb attribution on the site. Movies without a TMDb match need a designed no-image state.
- The raw CSV is kept unchanged as `raw_data`. All other tables are filled from it by SQL transformation scripts, as the course requires.
- Interface language: English, matching the data and the project documentation.
- The dataset is in `dataset/archive/IMDb movies.csv` (85,855 movies; the original Kaggle page was removed, a mirror is in documentation/References.md). Its `title` column holds Italian release titles, so the site shows the original title and keeps the Italian one as `italian_title` for search. The small dev sample (`--dev`) stays for quick tests and is labelled on screen.

## Brand Commitments

- Name: **Kinora**. The identity is in `branding/` (README.md brand book, SVG logos and icons). The wordmark is Inter SemiBold. Icon C (Beam K) is the only icon in use, favicon included.
- Palette: Ink 950 `#0E0E14`, Paper 50 `#F6F5F1`, Ember 500 `#FF5A36` (the spotlight, at most about 5% of a screen), Lagoon `#1F8A85` (charts only).
- Type: Inter (UI), Figtree (titles), JetBrains Mono (data).
- Binding reference from the brief: TMDb's information architecture, combined with Apple TV-level visual quality, a dark theme, large posters, and restrained motion. Never copy TMDb's or anyone's logos, icons, copy, colors or exact layouts.

## Evidence on Hand

- Database design and research questions: `documentation/Database_Design.md`, `documentation/Research_Questions.md`, `documentation/Normalization.md`.
- Brand assets: `branding/`.
- Absent, and must not be invented: poster and people images (need the TMDb key), user reviews, any usage numbers or testimonials.

## Product Principles

1. **Every pixel answers a query.** Content comes from the project's SQLite database. Nothing on screen is invented or hard-coded.
2. **Show the relationships.** People, genres, countries, languages and companies are always links. Exploring the schema should feel like browsing.
3. **Honest about the data.** Labels match what the data can support ("New in the dataset", not "In cinemas now") and empty states say why something is missing.
4. **Fast to the film.** Search and navigation reach any movie in a few keystrokes.
5. **Explainable for grading.** The architecture and the SQL behind each feature stay simple enough for the team to present and defend.

## Accessibility & Inclusion

WCAG 2.1 AA contrast in the dark theme, full keyboard operation (search suggestions included), visible focus, `prefers-reduced-motion` respected, and layouts that work from 360 px phones to wide desktops.
