-- 02_schema.sql
-- Normalized schema (3NF/BCNF), following documentation/Database_Design.md.
-- Surrogate INTEGER keys are used for every entity; natural keys stay UNIQUE (alternate keys).
-- Final key and type decisions are documented in Progress Report 2.

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS movie_person_role;
DROP TABLE IF EXISTS movie_language;
DROP TABLE IF EXISTS movie_country;
DROP TABLE IF EXISTS movie_genre;
DROP TABLE IF EXISTS movie;
DROP TABLE IF EXISTS production_company;
DROP TABLE IF EXISTS language;
DROP TABLE IF EXISTS country;
DROP TABLE IF EXISTS genre;
DROP TABLE IF EXISTS role;
DROP TABLE IF EXISTS person;

CREATE TABLE person (
    person_id  INTEGER PRIMARY KEY,
    full_name  TEXT NOT NULL UNIQUE          -- source data has no person IDs (see limitations)
);

CREATE TABLE role (
    role_id    INTEGER PRIMARY KEY,
    role_name  TEXT NOT NULL UNIQUE CHECK (role_name IN ('Director', 'Writer', 'Actor'))
);

CREATE TABLE genre (
    genre_id   INTEGER PRIMARY KEY,
    genre_name TEXT NOT NULL UNIQUE
);

CREATE TABLE country (
    country_id   INTEGER PRIMARY KEY,
    country_name TEXT NOT NULL UNIQUE
);

CREATE TABLE language (
    language_id   INTEGER PRIMARY KEY,
    language_name TEXT NOT NULL UNIQUE
);

CREATE TABLE production_company (
    company_id   INTEGER PRIMARY KEY,
    company_name TEXT NOT NULL UNIQUE
);

CREATE TABLE movie (
    movie_id               INTEGER PRIMARY KEY,
    imdb_title_id          TEXT    NOT NULL UNIQUE,
    title                  TEXT    NOT NULL,           -- display title (the film's original title)
    original_title         TEXT,                       -- title in the film's own language
    italian_title          TEXT,                       -- the CSV's "title" column: the Italian release title, when different
    release_year           INTEGER CHECK (release_year BETWEEN 1880 AND 2100),
    date_published         TEXT                        -- ISO 8601 date (YYYY-MM-DD)
                           CHECK (date_published IS NULL OR date_published GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    duration_min           INTEGER CHECK (duration_min > 0),
    description            TEXT,
    avg_vote               REAL    CHECK (avg_vote BETWEEN 0 AND 10),
    votes                  INTEGER CHECK (votes >= 0),
    metascore              INTEGER CHECK (metascore BETWEEN 0 AND 100),
    reviews_from_users     INTEGER,
    reviews_from_critics   INTEGER,
    budget_amount          INTEGER,
    budget_currency        TEXT,                       -- '$', 'EUR', 'INR', ... as in the source
    usa_gross_income       INTEGER,                    -- USD
    worldwide_gross_income INTEGER,                    -- USD
    company_id             INTEGER REFERENCES production_company (company_id)
);

CREATE TABLE movie_genre (
    movie_id INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    genre_id INTEGER NOT NULL REFERENCES genre (genre_id),
    PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE movie_country (
    movie_id   INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    country_id INTEGER NOT NULL REFERENCES country (country_id),
    PRIMARY KEY (movie_id, country_id)
);

CREATE TABLE movie_language (
    movie_id    INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    language_id INTEGER NOT NULL REFERENCES language (language_id),
    PRIMARY KEY (movie_id, language_id)
);

CREATE TABLE movie_person_role (
    movie_id     INTEGER NOT NULL REFERENCES movie (movie_id) ON DELETE CASCADE,
    person_id    INTEGER NOT NULL REFERENCES person (person_id),
    role_id      INTEGER NOT NULL REFERENCES role (role_id),
    credit_order INTEGER NOT NULL,                     -- position in the source list (1 = first billed)
    PRIMARY KEY (movie_id, person_id, role_id)
);

INSERT INTO role (role_id, role_name) VALUES (1, 'Director'), (2, 'Writer'), (3, 'Actor');
