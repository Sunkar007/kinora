# Kinora: the web application (bonus)

A movie platform on top of the project's SQLite database. **Backend:** Java 21, Spring Boot, JdbcTemplate with hand-written SQL. **Frontend:** React and TypeScript, built with Vite. The design, architecture and API are described in [`documentation/Web_Application_Plan.md`](../documentation/Web_Application_Plan.md).

```
website/
├── backend/    Spring Boot app: REST API under /api, and it serves the built frontend
└── frontend/   React app (src/design-system, src/features, src/pages, src/lib)
```

## 1. Build the database

The app reads the database that `database/build_db.sh` produces from the Kaggle CSV.

```bash
# real data: "IMDb movies.csv" in dataset/ or dataset/archive/ (as Kaggle unpacks it)
./database/build_db.sh
```

```bash
# or, for quick tests: a small dev sample (41 films, approximate values)
./database/build_db.sh --dev
```

The script rebuilds the file from scratch. Accounts and lists stored in it are lost.

## 2. Run it

You need **Java 21** and **Node 20+**. Maven comes with the wrapper.

```bash
cd website/frontend && npm install && npm run build      # writes into backend/src/main/resources/static
cd ../backend && ./mvnw -DskipTests package
java -jar target/kinora-0.0.1-SNAPSHOT.jar               # http://localhost:8080
```

To run against the dev sample, set the database path:

```bash
KINORA_DB_PATH=../../database/sqlite/kinora_dev.db java -jar target/kinora-0.0.1-SNAPSHOT.jar
```

### While developing the frontend

Run the backend as above, then start Vite with hot reload on http://localhost:5173. Vite forwards `/api` requests to port 8080.

```bash
cd website/frontend && npm run dev
```

## 3. Posters and photos (TMDb)

The Kaggle file has no images. Until the import runs, films show typographic posters and people show initials.

1. Get a free API key at themoviedb.org → Settings → API. Never commit it.
2. Run the import once. It matches films by IMDb ID, stores image paths in `movie_image` and `person_image`, and then exits:

```bash
TMDB_API_KEY=your_key java -jar target/kinora-0.0.1-SNAPSHOT.jar --kinora.tmdb.import=true --server.port=0
```

By default it checks the 10,000 most-voted films. Change this with `--kinora.tmdb.import-limit=…`. The import can be stopped and started again: films it already checked are skipped.

## 4. Add films

Administrators get a **Manage films** page (`/manage`) in the account menu. It adds a film to the database and deletes films added this way. Films from the dataset can't be deleted.

New accounts are never administrators. Register on the site, then run this from the project root with your own email:

```bash
sqlite3 database/sqlite/imdb_movies.db "UPDATE app_user SET is_admin = 1 WHERE email = 'you@example.com';"
```

Sign out and back in for it to take effect. Rebuilding the database removes accounts and added films. For a database built before this feature, add the column first:

```bash
sqlite3 database/sqlite/imdb_movies.db "ALTER TABLE app_user ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0 CHECK (is_admin IN (0, 1));"
```

To show that a save reaches the database, open the same `.db` file in DB Browser for SQLite and run the query shown after saving. If the file was already open, run the query again to see the new row.

## Notes

- `sqlite3` on the command line has foreign keys **off** by default. Run `PRAGMA foreign_keys = ON;` before deleting rows by hand, so `ON DELETE CASCADE` applies. DB Browser for SQLite turns them on by default, and the app turns them on for every connection.
- Passwords are stored as BCrypt hashes in `app_user.password_hash`.
- Images are © their owners via TMDb. This product uses the TMDB API but is not endorsed or certified by TMDB.
