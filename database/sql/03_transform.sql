-- 03_transform.sql
-- Fills the normalized tables from raw_data with INSERT ... SELECT.
-- Multi-valued columns (genre, country, language, director, writer, actors) violate 1NF;
-- a recursive CTE splits each comma-separated list into one row per value.

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- 1. Production companies (single-valued, but repeated across rows)
INSERT OR IGNORE INTO production_company (company_name)
SELECT DISTINCT trim(production_company)
FROM raw_data
WHERE trim(coalesce(production_company, '')) <> '';

-- 2. Movies: type conversion and cleaning
--    year:   usually "2010", sometimes "TV Movie 2019" -> last four characters
--    date:   kept only when it is a full YYYY-MM-DD date
--    budget: "$ 160000000" or "EUR 1500000" -> currency + amount
--    gross:  "$ 292576195" -> amount in USD
INSERT INTO movie (
    imdb_title_id, title, original_title, italian_title, release_year, date_published, duration_min,
    description, avg_vote, votes, metascore, reviews_from_users, reviews_from_critics,
    budget_amount, budget_currency, usa_gross_income, worldwide_gross_income, company_id)
SELECT
    trim(r.imdb_title_id),
    -- The CSV was collected from IMDb's Italian site: its "title" column holds the Italian release title
    -- ("Le ali della libertà"). The site shows the original title ("The Shawshank Redemption") instead.
    coalesce(nullif(trim(r.original_title), ''), trim(r.title)),
    nullif(trim(r.original_title), ''),
    CASE WHEN trim(r.title) <> trim(coalesce(r.original_title, '')) THEN trim(r.title) END,
    CAST(substr(trim(r.year), -4) AS INTEGER),
    -- only real ISO dates; 4,562 rows hold just a year and one holds "TV Movie 2019" (the year stays in release_year)
    CASE WHEN trim(r.date_published) GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
         THEN trim(r.date_published) END,
    nullif(CAST(r.duration AS INTEGER), 0),
    nullif(trim(r.description), ''),
    CASE WHEN CAST(r.votes AS INTEGER) > 0 THEN CAST(r.avg_vote AS REAL) END,
    CAST(r.votes AS INTEGER),
    CASE WHEN trim(coalesce(r.metascore, '')) = '' THEN NULL
         ELSE CAST(CAST(r.metascore AS REAL) AS INTEGER) END,
    CASE WHEN trim(coalesce(r.reviews_from_users, '')) = '' THEN NULL
         ELSE CAST(CAST(r.reviews_from_users AS REAL) AS INTEGER) END,
    CASE WHEN trim(coalesce(r.reviews_from_critics, '')) = '' THEN NULL
         ELSE CAST(CAST(r.reviews_from_critics AS REAL) AS INTEGER) END,
    CASE WHEN instr(trim(coalesce(r.budget, '')), ' ') > 0
         THEN CAST(substr(trim(r.budget), instr(trim(r.budget), ' ') + 1) AS INTEGER) END,
    CASE WHEN instr(trim(coalesce(r.budget, '')), ' ') > 0
         THEN substr(trim(r.budget), 1, instr(trim(r.budget), ' ') - 1) END,
    CASE WHEN instr(trim(coalesce(r.usa_gross_income, '')), ' ') > 0
         THEN CAST(substr(trim(r.usa_gross_income), instr(trim(r.usa_gross_income), ' ') + 1) AS INTEGER) END,
    CASE WHEN instr(trim(coalesce(r.worlwide_gross_income, '')), ' ') > 0
         THEN CAST(substr(trim(r.worlwide_gross_income), instr(trim(r.worlwide_gross_income), ' ') + 1) AS INTEGER) END,
    pc.company_id
FROM raw_data AS r
LEFT JOIN production_company AS pc ON pc.company_name = trim(r.production_company)
WHERE trim(coalesce(r.imdb_title_id, '')) <> '';

-- 3. Split every multi-valued column into (imdb_title_id, source, item, position)
DROP TABLE IF EXISTS temp.split_value;
CREATE TEMP TABLE split_value (
    imdb_title_id TEXT,
    source        TEXT,
    item          TEXT,
    position      INTEGER
);

WITH RECURSIVE
src (imdb_title_id, source, list) AS (
              SELECT imdb_title_id, 'genre',    genre    FROM raw_data
    UNION ALL SELECT imdb_title_id, 'country',  country  FROM raw_data
    UNION ALL SELECT imdb_title_id, 'language', language FROM raw_data
    UNION ALL SELECT imdb_title_id, 'director', director FROM raw_data
    UNION ALL SELECT imdb_title_id, 'writer',   writer   FROM raw_data
    UNION ALL SELECT imdb_title_id, 'actors',   actors   FROM raw_data
),
split (imdb_title_id, source, item, rest, position) AS (
    SELECT imdb_title_id, source, NULL, list || ',', 0
    FROM src
    WHERE trim(coalesce(list, '')) <> ''
    UNION ALL
    SELECT imdb_title_id, source,
           trim(substr(rest, 1, instr(rest, ',') - 1)),
           substr(rest, instr(rest, ',') + 1),
           position + 1
    FROM split
    WHERE rest <> ''
)
INSERT INTO split_value (imdb_title_id, source, item, position)
SELECT trim(imdb_title_id), source, item, position
FROM split
WHERE item IS NOT NULL AND item <> '';

-- 4. Lookup tables
INSERT OR IGNORE INTO genre (genre_name)       SELECT DISTINCT item FROM split_value WHERE source = 'genre';
INSERT OR IGNORE INTO country (country_name)   SELECT DISTINCT item FROM split_value WHERE source = 'country';
INSERT OR IGNORE INTO language (language_name) SELECT DISTINCT item FROM split_value WHERE source = 'language';
INSERT OR IGNORE INTO person (full_name)
    SELECT DISTINCT item FROM split_value WHERE source IN ('director', 'writer', 'actors');

-- 5. Associative tables
INSERT OR IGNORE INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM split_value s
JOIN movie m ON m.imdb_title_id = s.imdb_title_id
JOIN genre g ON g.genre_name = s.item
WHERE s.source = 'genre';

INSERT OR IGNORE INTO movie_country (movie_id, country_id)
SELECT m.movie_id, c.country_id
FROM split_value s
JOIN movie m   ON m.imdb_title_id = s.imdb_title_id
JOIN country c ON c.country_name = s.item
WHERE s.source = 'country';

INSERT OR IGNORE INTO movie_language (movie_id, language_id)
SELECT m.movie_id, l.language_id
FROM split_value s
JOIN movie m    ON m.imdb_title_id = s.imdb_title_id
JOIN language l ON l.language_name = s.item
WHERE s.source = 'language';

INSERT OR IGNORE INTO movie_person_role (movie_id, person_id, role_id, credit_order)
SELECT m.movie_id, p.person_id,
       CASE s.source WHEN 'director' THEN 1 WHEN 'writer' THEN 2 ELSE 3 END,
       s.position
FROM split_value s
JOIN movie m  ON m.imdb_title_id = s.imdb_title_id
JOIN person p ON p.full_name = s.item
WHERE s.source IN ('director', 'writer', 'actors');

DROP TABLE temp.split_value;

COMMIT;
