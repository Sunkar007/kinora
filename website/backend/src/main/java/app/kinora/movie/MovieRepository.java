package app.kinora.movie;

import app.kinora.movie.MovieDetail.Credit;
import app.kinora.movie.MovieDetail.Money;
import app.kinora.movie.MovieDetail.Named;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class MovieRepository {

    private final JdbcTemplate jdbc;
    private final MovieCards cards;
    private final ImageUrls images;

    public MovieRepository(JdbcTemplate jdbc, MovieCards cards, ImageUrls images) {
        this.jdbc = jdbc;
        this.cards = cards;
        this.images = images;
    }

    public Optional<MovieDetail> findDetail(long id) {
        List<MovieDetail> rows = jdbc.query("""
                SELECT m.*, coalesce(mi.title_en, m.title) AS display_title,
                       mi.poster_path, mi.backdrop_path, pc.company_id AS pc_id, pc.company_name
                FROM movie m
                LEFT JOIN movie_image mi        ON mi.movie_id  = m.movie_id
                LEFT JOIN production_company pc ON pc.company_id = m.company_id
                WHERE m.movie_id = ?
                """, (rs, n) -> {
            Long budget = Sql.longOrNull(rs, "budget_amount");
            Long companyId = Sql.longOrNull(rs, "pc_id");
            return new MovieDetail(
                    rs.getLong("movie_id"),
                    rs.getString("imdb_title_id"),
                    rs.getString("display_title"),
                    rs.getString("original_title"),
                    Sql.intOrNull(rs, "release_year"),
                    rs.getString("date_published"),
                    Sql.intOrNull(rs, "duration_min"),
                    rs.getString("description"),
                    Sql.doubleOrNull(rs, "avg_vote"),
                    Sql.longOrNull(rs, "votes"),
                    Sql.intOrNull(rs, "metascore"),
                    Sql.intOrNull(rs, "reviews_from_users"),
                    Sql.intOrNull(rs, "reviews_from_critics"),
                    budget == null ? null : new Money(budget, rs.getString("budget_currency")),
                    Sql.longOrNull(rs, "usa_gross_income"),
                    Sql.longOrNull(rs, "worldwide_gross_income"),
                    companyId == null ? null : new Named(companyId, rs.getString("company_name"), null),
                    genres(id), countries(id), languages(id),
                    credits(id, 1), credits(id, 2), credits(id, 3),
                    images.poster(rs.getString("poster_path")),
                    images.backdrop(rs.getString("backdrop_path")));
        }, id);
        return rows.stream().findFirst();
    }

    private List<Named> genres(long id) {
        return jdbc.query("""
                SELECT g.genre_id, g.genre_name FROM movie_genre mg
                JOIN genre g ON g.genre_id = mg.genre_id
                WHERE mg.movie_id = ? ORDER BY g.genre_name
                """, (rs, n) -> new Named(rs.getLong(1), rs.getString(2), Sql.slug(rs.getString(2))), id);
    }

    private List<Named> countries(long id) {
        return jdbc.query("""
                SELECT c.country_id, c.country_name FROM movie_country mc
                JOIN country c ON c.country_id = mc.country_id
                WHERE mc.movie_id = ? ORDER BY c.country_name
                """, (rs, n) -> new Named(rs.getLong(1), rs.getString(2), null), id);
    }

    private List<Named> languages(long id) {
        return jdbc.query("""
                SELECT l.language_id, l.language_name FROM movie_language ml
                JOIN language l ON l.language_id = ml.language_id
                WHERE ml.movie_id = ? ORDER BY l.language_name
                """, (rs, n) -> new Named(rs.getLong(1), rs.getString(2), null), id);
    }

    /** roleId: 1 Director, 2 Writer, 3 Actor (see 02_schema.sql). */
    private List<Credit> credits(long id, int roleId) {
        return jdbc.query("""
                SELECT p.person_id, p.full_name, mpr.credit_order, pi.profile_path
                FROM movie_person_role mpr
                JOIN person p             ON p.person_id  = mpr.person_id
                LEFT JOIN person_image pi ON pi.person_id = p.person_id
                WHERE mpr.movie_id = ? AND mpr.role_id = ?
                ORDER BY mpr.credit_order
                """, (rs, n) -> new Credit(rs.getLong(1), rs.getString(2), rs.getInt(3),
                images.profile(rs.getString(4))), id, roleId);
    }

    /**
     * Recommendations: movies that share the director (3 points), genres (2 points each)
     * and top-billed actors (1 point each, first five billed) with the given movie.
     */
    public List<MovieCard> recommendations(long id, int limit) {
        return jdbc.query("""
                WITH target_genre AS (SELECT genre_id FROM movie_genre WHERE movie_id = ?1),
                     target_people AS (
                         SELECT person_id, role_id FROM movie_person_role
                         WHERE movie_id = ?1 AND (role_id = 1 OR (role_id = 3 AND credit_order <= 5))),
                     score AS (
                         SELECT mg.movie_id, 2 * count(*) AS points
                         FROM movie_genre mg JOIN target_genre tg ON tg.genre_id = mg.genre_id
                         GROUP BY mg.movie_id
                         UNION ALL
                         SELECT mpr.movie_id, sum(CASE tp.role_id WHEN 1 THEN 3 ELSE 1 END)
                         FROM movie_person_role mpr
                         JOIN target_people tp ON tp.person_id = mpr.person_id AND tp.role_id = mpr.role_id
                         WHERE mpr.role_id = 1 OR mpr.credit_order <= 5
                         GROUP BY mpr.movie_id),
                     ranked AS (SELECT movie_id, sum(points) AS points FROM score
                                WHERE movie_id <> ?1 GROUP BY movie_id)
                SELECT %s %s
                JOIN ranked r ON r.movie_id = m.movie_id
                WHERE m.votes > 0
                ORDER BY r.points DESC, m.avg_vote DESC, m.votes DESC
                LIMIT ?2
                """.formatted(MovieCards.COLUMNS, MovieCards.FROM), cards.mapper, id, limit);
    }

    /** Related: other films by the same director(s), then by the same production company. */
    public List<MovieCard> related(long id, int limit) {
        return jdbc.query("""
                WITH same_director AS (
                         SELECT DISTINCT o.movie_id, 1 AS tier
                         FROM movie_person_role t
                         JOIN movie_person_role o ON o.person_id = t.person_id AND o.role_id = 1
                         WHERE t.movie_id = ?1 AND t.role_id = 1),
                     same_company AS (
                         SELECT o.movie_id, 2 AS tier
                         FROM movie t JOIN movie o ON o.company_id = t.company_id
                         WHERE t.movie_id = ?1),
                     candidates AS (
                         SELECT movie_id, min(tier) AS tier
                         FROM (SELECT * FROM same_director UNION ALL SELECT * FROM same_company)
                         WHERE movie_id <> ?1 GROUP BY movie_id)
                SELECT %s %s
                JOIN candidates c ON c.movie_id = m.movie_id
                ORDER BY c.tier, m.votes DESC
                LIMIT ?2
                """.formatted(MovieCards.COLUMNS, MovieCards.FROM), cards.mapper, id, limit);
    }
}
