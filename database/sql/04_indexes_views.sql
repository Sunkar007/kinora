-- 04_indexes_views.sql
-- Indexes for the access paths the application uses, and reusable views.

CREATE INDEX IF NOT EXISTS idx_movie_votes        ON movie (votes DESC);
CREATE INDEX IF NOT EXISTS idx_movie_avg_vote     ON movie (avg_vote DESC);
CREATE INDEX IF NOT EXISTS idx_movie_year         ON movie (release_year);
CREATE INDEX IF NOT EXISTS idx_movie_published    ON movie (date_published);
CREATE INDEX IF NOT EXISTS idx_movie_company      ON movie (company_id);
CREATE INDEX IF NOT EXISTS idx_movie_genre_genre  ON movie_genre (genre_id, movie_id);
CREATE INDEX IF NOT EXISTS idx_movie_country_c    ON movie_country (country_id, movie_id);
CREATE INDEX IF NOT EXISTS idx_movie_language_l   ON movie_language (language_id, movie_id);
CREATE INDEX IF NOT EXISTS idx_mpr_person         ON movie_person_role (person_id, role_id);
CREATE INDEX IF NOT EXISTS idx_mpr_movie_role     ON movie_person_role (movie_id, role_id, credit_order);

-- Weighted rating (IMDb-style Bayesian average):
--   WR = v / (v + m) * R + m / (v + m) * C
-- m = minimum votes to be listed (25,000), C = mean rating over all movies.
DROP VIEW IF EXISTS v_top_rated;
CREATE VIEW v_top_rated AS
WITH stats AS (SELECT avg(avg_vote) AS c FROM movie),
     params AS (SELECT 25000.0 AS m)
SELECT mv.movie_id,
       mv.votes * 1.0 / (mv.votes + p.m) * mv.avg_vote
       + p.m / (mv.votes + p.m) * s.c AS weighted_rating
FROM movie mv, stats s, params p
WHERE mv.votes >= p.m;

-- One row per movie with the credits most screens need.
DROP VIEW IF EXISTS v_person_credits;
CREATE VIEW v_person_credits AS
SELECT mpr.person_id, r.role_name, mpr.credit_order,
       m.movie_id, coalesce(mi.title_en, m.title) AS title, m.release_year, m.avg_vote, m.votes
FROM movie_person_role mpr
JOIN role  r ON r.role_id  = mpr.role_id
JOIN movie m ON m.movie_id = mpr.movie_id
LEFT JOIN movie_image mi ON mi.movie_id = m.movie_id;   -- English title from TMDb when imported
