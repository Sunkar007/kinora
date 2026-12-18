package app.kinora.user;

import app.kinora.movie.ImageUrls;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * The signed-in viewer's own numbers and suggestions, computed from their favorites, watchlist and ratings.
 * "Your films" means every film the user has rated or added to favorites.
 */
@Repository
public class ProfileRepository {

    /** Films the user rated or favorited, each once. Parameter ?1 is the user id. */
    private static final String YOUR_FILMS = """
            your_films AS (
                SELECT movie_id FROM rating   WHERE user_id = ?1
                UNION
                SELECT movie_id FROM favorite WHERE user_id = ?1)
            """;

    private final JdbcTemplate jdbc;
    private final MovieCards cards;
    private final ImageUrls images;

    public ProfileRepository(JdbcTemplate jdbc, MovieCards cards, ImageUrls images) {
        this.jdbc = jdbc;
        this.cards = cards;
        this.images = images;
    }

    public Stats stats(long userId) {
        Totals totals = jdbc.queryForObject("""
                SELECT u.created_at,
                       (SELECT count(*) FROM favorite  WHERE user_id = ?1) AS favorites,
                       (SELECT count(*) FROM watchlist WHERE user_id = ?1) AS watchlist,
                       (SELECT count(*) FROM rating    WHERE user_id = ?1) AS ratings,
                       (SELECT round(avg(score), 1) FROM rating WHERE user_id = ?1) AS average,
                       (SELECT coalesce(sum(m.duration_min), 0)
                          FROM rating r JOIN movie m ON m.movie_id = r.movie_id WHERE r.user_id = ?1) AS minutes
                FROM app_user u WHERE u.user_id = ?1
                """, (rs, n) -> new Totals(rs.getString("created_at"), rs.getInt("favorites"), rs.getInt("watchlist"),
                rs.getInt("ratings"), Sql.doubleOrNull(rs, "average"), rs.getLong("minutes")), userId);

        // Ten buckets, 1 to 10, zero-filled so the chart always has every score.
        int[] histogram = new int[10];
        jdbc.query("SELECT score, count(*) FROM rating WHERE user_id = ? GROUP BY score",
                rs -> { histogram[rs.getInt(1) - 1] = rs.getInt(2); }, userId);

        List<GenreStat> genres = jdbc.query("WITH " + YOUR_FILMS + """
                SELECT g.genre_name, %s AS slug, count(*) AS films, round(avg(r.score), 1) AS your_average
                FROM your_films y
                JOIN movie_genre mg ON mg.movie_id = y.movie_id
                JOIN genre g        ON g.genre_id = mg.genre_id
                LEFT JOIN rating r  ON r.movie_id = y.movie_id AND r.user_id = ?1
                GROUP BY g.genre_id
                ORDER BY films DESC, your_average DESC, g.genre_name
                LIMIT 6
                """.formatted(Sql.SLUG_SQL), (rs, n) -> new GenreStat(rs.getString(1), rs.getString(2), rs.getInt(3),
                Sql.doubleOrNull(rs, "your_average")), userId);

        List<PersonStat> directors = jdbc.query("WITH " + YOUR_FILMS + """
                SELECT p.person_id, p.full_name, pi.profile_path, count(*) AS films, round(avg(r.score), 1) AS your_average
                FROM your_films y
                JOIN movie_person_role mpr ON mpr.movie_id = y.movie_id AND mpr.role_id = 1
                JOIN person p              ON p.person_id = mpr.person_id
                LEFT JOIN person_image pi  ON pi.person_id = p.person_id
                LEFT JOIN rating r         ON r.movie_id = y.movie_id AND r.user_id = ?1
                GROUP BY p.person_id
                ORDER BY films DESC, your_average DESC, p.full_name
                LIMIT 6
                """, (rs, n) -> new PersonStat(rs.getLong(1), rs.getString(2), images.profile(rs.getString(3)),
                rs.getInt(4), Sql.doubleOrNull(rs, "your_average")), userId);

        return new Stats(totals, histogram, genres, directors);
    }

    /**
     * Suggestions from everything the user liked: favorites weigh 3, ratings of 7 to 10 weigh 1 to 4.
     * A candidate earns, per liked film, 3 points for a shared director and 1 for a shared top-five actor, multiplied by
     * that film's weight, plus up to 6 points per genre by how much of what the user liked sits in that genre. Films the user already rated, saved or put on the watchlist are left out.
     * Each suggestion names the liked film that contributed most, for the "Because you liked" line.
     */
    public ForYou forYou(long userId, int limit) {
        int seeds = jdbc.queryForObject("""
                SELECT count(*) FROM (SELECT movie_id FROM favorite WHERE user_id = ?1
                                      UNION SELECT movie_id FROM rating WHERE user_id = ?1 AND score >= 7)
                """, Integer.class, userId);
        if (seeds == 0) return new ForYou(0, List.of());

        List<Suggestion> items = jdbc.query("""
                -- MATERIALIZED keeps the small seed sets as tables, so SQLite starts from the user's ~20 liked films
                -- and looks people up by index, instead of scanning all 1.4M credits (5.7 s -> 0.27 s on the full data).
                WITH seed AS MATERIALIZED (
                         SELECT movie_id, sum(w) AS w FROM (
                             SELECT movie_id, 3 AS w FROM favorite WHERE user_id = ?1
                             UNION ALL
                             SELECT movie_id, score - 6 FROM rating WHERE user_id = ?1 AND score >= 7)
                         GROUP BY movie_id),
                     seen AS (
                         SELECT movie_id FROM favorite  WHERE user_id = ?1 UNION
                         SELECT movie_id FROM watchlist WHERE user_id = ?1 UNION
                         SELECT movie_id FROM rating    WHERE user_id = ?1),
                     total_w AS (SELECT sum(w) AS w FROM seed),
                     -- genres: one weight per genre, as a share of everything liked, so genres cannot drown out people
                     genre_w AS (
                         SELECT mg.genre_id, 1.0 * sum(s.w) / (SELECT w FROM total_w) AS share
                         FROM seed s JOIN movie_genre mg ON mg.movie_id = s.movie_id
                         GROUP BY mg.genre_id),
                     genre_pts AS (
                         SELECT mg.movie_id, 6 * sum(gw.share) AS pts
                         FROM movie_genre mg JOIN genre_w gw ON gw.genre_id = mg.genre_id
                         GROUP BY mg.movie_id),
                     -- people: kept per liked film so the strongest link can be named
                     seed_people AS MATERIALIZED (
                         SELECT s.movie_id AS seed_id, s.w, mpr.person_id, mpr.role_id
                         FROM seed s JOIN movie_person_role mpr ON mpr.movie_id = s.movie_id
                         WHERE mpr.role_id = 1 OR (mpr.role_id = 3 AND mpr.credit_order <= 5)),
                     people_pts AS (
                         SELECT mpr.movie_id, sp.seed_id,
                                sum(sp.w * CASE sp.role_id WHEN 1 THEN 3 ELSE 1 END) AS pts
                         FROM movie_person_role mpr
                         JOIN seed_people sp ON sp.person_id = mpr.person_id AND sp.role_id = mpr.role_id
                         WHERE mpr.role_id = 1 OR mpr.credit_order <= 5
                         GROUP BY mpr.movie_id, sp.seed_id),
                     people_total AS (SELECT movie_id, sum(pts) AS pts FROM people_pts GROUP BY movie_id),
                     top AS (
                         SELECT g.movie_id, g.pts + coalesce(p.pts, 0) AS total
                         FROM genre_pts g
                         JOIN movie m ON m.movie_id = g.movie_id
                         LEFT JOIN people_total p ON p.movie_id = g.movie_id
                         WHERE m.votes >= 500 AND g.movie_id NOT IN (SELECT movie_id FROM seen)
                         ORDER BY total DESC, m.avg_vote DESC, m.votes DESC
                         LIMIT ?2)
                -- the "because" lookups run only for the few rows in top
                SELECT %s, t.total,
                       (SELECT coalesce((SELECT title_en FROM movie_image WHERE movie_id = bm.movie_id), bm.title) FROM people_pts pp JOIN movie bm ON bm.movie_id = pp.seed_id
                         WHERE pp.movie_id = m.movie_id ORDER BY pp.pts DESC, bm.votes DESC LIMIT 1) AS by_people,
                       (SELECT coalesce((SELECT title_en FROM movie_image WHERE movie_id = bm.movie_id), bm.title) FROM seed s JOIN movie bm ON bm.movie_id = s.movie_id
                         WHERE EXISTS (SELECT 1 FROM movie_genre a JOIN movie_genre b ON a.genre_id = b.genre_id
                                        WHERE a.movie_id = s.movie_id AND b.movie_id = m.movie_id)
                         ORDER BY s.w DESC, bm.votes DESC LIMIT 1) AS by_genre
                %s
                JOIN top t ON t.movie_id = m.movie_id
                ORDER BY t.total DESC, m.avg_vote DESC, m.votes DESC
                """.formatted(MovieCards.COLUMNS, MovieCards.FROM),
                (rs, n) -> {
                    String because = rs.getString("by_people");
                    return new Suggestion(cards.mapper.mapRow(rs, n), because != null ? because : rs.getString("by_genre"));
                }, userId, limit);
        return new ForYou(seeds, items);
    }

    public record Totals(String memberSince, int favorites, int watchlist, int ratings, Double averageScore,
                         long minutesRated) {
    }

    public record Stats(Totals totals, int[] histogram, List<GenreStat> genres, List<PersonStat> directors) {
    }

    public record GenreStat(String name, String slug, int films, Double yourAverage) {
    }

    public record PersonStat(long id, String name, String photoUrl, int films, Double yourAverage) {
    }

    public record ForYou(int basedOn, List<Suggestion> items) {
    }

    public record Suggestion(MovieCard movie, String because) {
    }
}
