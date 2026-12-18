-- 01_raw_data.sql
-- The original Kaggle file "IMDb movies.csv", kept unchanged as required by the project.
-- Every column is TEXT: the values are imported exactly as they appear in the CSV,
-- and typing and cleaning happen later in 03_transform.sql.
-- The rows themselves are loaded by build_db.sh with the sqlite3 command
--   .import --csv --skip 1 "<file>" raw_data
-- (the column "worlwide_gross_income" keeps the dataset's own spelling).

DROP TABLE IF EXISTS raw_data;

CREATE TABLE raw_data (
    imdb_title_id         TEXT,
    title                 TEXT,
    original_title        TEXT,
    year                  TEXT,
    date_published        TEXT,
    genre                 TEXT,
    duration              TEXT,
    country               TEXT,
    language              TEXT,
    director              TEXT,
    writer                TEXT,
    production_company    TEXT,
    actors                TEXT,
    description           TEXT,
    avg_vote              TEXT,
    votes                 TEXT,
    budget                TEXT,
    usa_gross_income      TEXT,
    worlwide_gross_income TEXT,
    metascore             TEXT,
    reviews_from_users    TEXT,
    reviews_from_critics  TEXT
);
