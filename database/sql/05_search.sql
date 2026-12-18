-- 05_search.sql
-- Full-text search with SQLite FTS5. rowid = movie_id / person_id, so a match joins straight back.
-- remove_diacritics lets "amelie" find "Amélie".

DROP TABLE IF EXISTS movie_fts;
CREATE VIRTUAL TABLE movie_fts USING fts5(
    title, original_title, italian_title,
    tokenize = 'unicode61 remove_diacritics 2'
);
INSERT INTO movie_fts (rowid, title, original_title, italian_title)
SELECT movie_id, title, coalesce(original_title, ''), coalesce(italian_title, '') FROM movie;

DROP TABLE IF EXISTS person_fts;
CREATE VIRTUAL TABLE person_fts USING fts5(
    full_name,
    tokenize = 'unicode61 remove_diacritics 2'
);
INSERT INTO person_fts (rowid, full_name)
SELECT person_id, full_name FROM person;
