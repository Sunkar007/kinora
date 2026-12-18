<h1 align="center">Kinora</h1>

<p align="center">
  <b>Find your next film among 85,000+ titles.</b><br>
  A movie discovery site with a Spring Boot API, a React interface<br>
  and a normalized SQLite database queried with hand-written SQL.
</p>

![Kinora home page with a featured film and the trending row](documentation/screenshots/home.jpg)

## Features

- **Browse and filter.** Trending, popular, top rated and upcoming lists, with filters that stay on as you switch between them.
- **Search.** Full-text search over films and people, with suggestions as you type. Films can be found by English, original or Italian title.
- **Film and person pages.** Cast, crew, facts, related films and filmographies, all linked to each other.
- **Your library.** Sign up to keep favorites and a watchlist, and rate films from 1 to 10.
- **For you.** Recommendations based on the directors, actors and genres of films you liked, each with the reason it was picked.
- **Profile.** Your rating distribution, favorite genres and the directors you come back to.
- **Responsive and accessible controls.** Layouts for desktop and phone, and a rating control that works from the keyboard.

## Screenshots

| Film page | Top rated |
|---|---|
| ![Interstellar film page with rating, cast and facts](documentation/screenshots/movie.jpg) | ![Top rated films with the filter panel](documentation/screenshots/browse.jpg) |
| **For you** | **Profile** |
| ![Personal recommendations, each with a reason](documentation/screenshots/for-you.jpg) | ![Profile with rating histogram and top genres](documentation/screenshots/profile.jpg) |

<p align="center">
  <img src="documentation/screenshots/mobile.jpg" alt="Kinora home page on a phone" width="260">
</p>

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Motion, CSS Modules |
| Backend | Java 21, Spring Boot 4, Spring Security, JdbcTemplate |
| Database | SQLite with FTS5 full-text search |
| Data | IMDb dataset from Kaggle; posters, photos and English titles from TMDB |

## The database

The source is one flat CSV file. SQL scripts in [`database/sql`](database/sql) split it into related tables:

```mermaid
erDiagram
    MOVIE ||--o{ MOVIE_PERSON_ROLE : credits
    PERSON ||--o{ MOVIE_PERSON_ROLE : "works on"
    ROLE ||--o{ MOVIE_PERSON_ROLE : as
    MOVIE ||--o{ MOVIE_GENRE : has
    GENRE ||--o{ MOVIE_GENRE : groups
    MOVIE ||--o{ MOVIE_COUNTRY : "made in"
    COUNTRY ||--o{ MOVIE_COUNTRY : produces
    MOVIE ||--o{ MOVIE_LANGUAGE : "spoken in"
    LANGUAGE ||--o{ MOVIE_LANGUAGE : "used in"
    PRODUCTION_COMPANY |o--o{ MOVIE : makes
    APP_USER ||--o{ RATING : gives
    MOVIE ||--o{ RATING : receives
    APP_USER ||--o{ FAVORITE : saves
    MOVIE ||--o{ FAVORITE : "saved as"
    APP_USER ||--o{ WATCHLIST : plans
    MOVIE ||--o{ WATCHLIST : "planned in"
```

- **Size:** 85,855 films, 472,904 people and 1,379,928 credits. The whole build takes about 8 seconds.
- **No ORM.** Every query is plain SQL, including the recommendations, which run in about 0.25 seconds on the full database.

## Run it locally

You need **Java 21**, **Node 20+** and the `sqlite3` command-line tool. Run everything from the project root.

**1. Build a database.** This one uses a small sample of 41 films, so there is nothing to download:

```bash
./database/build_db.sh --dev
```

**2. Build the site:**

```bash
(cd website/frontend && npm ci && npm run build)
(cd website/backend && ./mvnw -DskipTests package)
```

**3. Start it** and open http://localhost:8080:

```bash
(cd website/backend && KINORA_DB_PATH=../../database/sqlite/kinora_dev.db java -jar target/kinora-0.0.1-SNAPSHOT.jar)
```

### Use the full dataset

The CSV and the full database are too large for this repository.

1. Download the dataset from Kaggle (link in [References.md](documentation/References.md)) and put `IMDb movies.csv` in `dataset/`.
2. Run `./database/build_db.sh`.
3. Start the site as in step 3, without `KINORA_DB_PATH=…`.

Films show a text poster until you import images with your own free TMDB API key. See [website/README.md](website/README.md#3-posters-and-photos-tmdb).

## Project structure

| Folder | Contents |
|---|---|
| [`website/frontend`](website/frontend) | React app and design system |
| [`website/backend`](website/backend) | REST API; also serves the built frontend |
| [`database`](database) | Build script, SQL scripts and the sample data |
| [`branding`](branding) | Logo, icon and brand guide |
| [`documentation`](documentation) | Course reports, database design and the web app plan |

## Team

Murat Sungkar, Kenzhebek Abzal and Kultai Ali.

Kinora began as a group project for a database course. Its reports and plan are in [documentation](documentation/README.md).

## Credits

- Film data: IMDb dataset from Kaggle, listed in [References.md](documentation/References.md).
- Posters, backdrops and photos, including those in the screenshots, come from [TMDB](https://www.themoviedb.org) and belong to their owners.

This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
