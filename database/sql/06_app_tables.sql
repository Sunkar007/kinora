-- 06_app_tables.sql
-- Tables used only by the Kinora web application (accounts, personal lists, images, settings).
-- Times are stored in the local time zone of the computer that runs the site.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS app_user (
    user_id       INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    display_name  TEXT NOT NULL,
    password_hash TEXT NOT NULL,                        -- BCrypt hash, never the password
    created_at    TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    is_admin      INTEGER NOT NULL DEFAULT 0 CHECK (is_admin IN (0, 1))   -- 1 = may add and remove films
);

CREATE TABLE IF NOT EXISTS favorite (
    user_id  INTEGER NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    added_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    PRIMARY KEY (user_id, movie_id)
);

CREATE TABLE IF NOT EXISTS watchlist (
    user_id  INTEGER NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    added_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    PRIMARY KEY (user_id, movie_id)
);

-- A viewer's own score for a film, 1 to 10. One score per user and film; rating again replaces it.
CREATE TABLE IF NOT EXISTS rating (
    user_id  INTEGER NOT NULL REFERENCES app_user (user_id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    score    INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10),
    rated_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    PRIMARY KEY (user_id, movie_id)
);
CREATE INDEX IF NOT EXISTS idx_rating_user_time ON rating (user_id, rated_at DESC);

-- Image paths from the TMDb API (filled by the application's one-off import).
CREATE TABLE IF NOT EXISTS movie_image (
    movie_id      INTEGER PRIMARY KEY REFERENCES movie (movie_id) ON DELETE CASCADE,
    tmdb_id       INTEGER,
    poster_path   TEXT,
    backdrop_path TEXT,
    title_en      TEXT,                                     -- TMDb's English title ("Parasite" for "Gisaengchung")
    checked_at    TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))   -- also set when TMDb had no match
);

CREATE TABLE IF NOT EXISTS person_image (
    person_id    INTEGER PRIMARY KEY REFERENCES person (person_id) ON DELETE CASCADE,
    tmdb_id      INTEGER,
    profile_path TEXT
);

CREATE TABLE IF NOT EXISTS app_meta (
    key   TEXT PRIMARY KEY,
    value TEXT
);

-- The dataset is a snapshot: "upcoming" means published after the latest
-- date that already has votes, so the app never pretends the data is live.
INSERT OR REPLACE INTO app_meta (key, value)
SELECT 'dataset_as_of', max(date_published) FROM movie WHERE votes >= 1000;
