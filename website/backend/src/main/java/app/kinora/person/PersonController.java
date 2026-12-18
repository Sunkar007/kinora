package app.kinora.person;

import app.kinora.common.NotFoundException;
import app.kinora.movie.ImageUrls;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Actor, director and writer pages. One person can hold several roles. */
@RestController
@RequestMapping("/api/people")
public class PersonController {

    private final JdbcTemplate jdbc;
    private final MovieCards cards;
    private final ImageUrls images;

    public PersonController(JdbcTemplate jdbc, MovieCards cards, ImageUrls images) {
        this.jdbc = jdbc;
        this.cards = cards;
        this.images = images;
    }

    @GetMapping("/{id}")
    public PersonDetail person(@PathVariable long id) {
        List<PersonDetail> found = jdbc.query("""
                SELECT p.person_id, p.full_name, pi.profile_path,
                       count(DISTINCT mpr.movie_id)  AS films,
                       round(avg(m.avg_vote), 2)     AS avg_rating,
                       min(m.release_year)           AS first_year,
                       max(m.release_year)           AS last_year
                FROM person p
                LEFT JOIN person_image pi       ON pi.person_id = p.person_id
                LEFT JOIN movie_person_role mpr ON mpr.person_id = p.person_id
                LEFT JOIN movie m               ON m.movie_id = mpr.movie_id
                WHERE p.person_id = ?
                GROUP BY p.person_id
                """, (rs, n) -> new PersonDetail(
                rs.getLong("person_id"), rs.getString("full_name"),
                images.profile(rs.getString("profile_path")),
                rs.getInt("films"), Sql.doubleOrNull(rs, "avg_rating"),
                Sql.intOrNull(rs, "first_year"), Sql.intOrNull(rs, "last_year"),
                roles(id), knownFor(id), credits(id)), id);
        return found.stream().findFirst().orElseThrow(() -> new NotFoundException("Person " + id));
    }

    private List<RoleCount> roles(long id) {
        return jdbc.query("""
                SELECT r.role_name, count(*) FROM movie_person_role mpr
                JOIN role r ON r.role_id = mpr.role_id
                WHERE mpr.person_id = ? GROUP BY r.role_id ORDER BY count(*) DESC, r.role_id
                """, (rs, n) -> new RoleCount(rs.getString(1), rs.getInt(2)), id);
    }

    private List<MovieCard> knownFor(long id) {
        return jdbc.query("SELECT " + MovieCards.COLUMNS + MovieCards.FROM + """
                WHERE m.movie_id IN (SELECT movie_id FROM movie_person_role WHERE person_id = ?)
                ORDER BY m.votes DESC NULLS LAST LIMIT 8
                """, cards.mapper, id);
    }

    private List<Credit> credits(long id) {
        return jdbc.query("""
                SELECT c.role_name, c.movie_id, c.title, c.release_year, c.avg_vote, c.credit_order
                FROM v_person_credits c
                WHERE c.person_id = ?
                ORDER BY c.role_name, c.release_year DESC, c.title
                """, (rs, n) -> new Credit(rs.getString(1), rs.getLong(2), rs.getString(3),
                Sql.intOrNull(rs, "release_year"), Sql.doubleOrNull(rs, "avg_vote"), rs.getInt(6)), id);
    }

    public record PersonDetail(long id, String name, String photoUrl, int films, Double averageRating,
                               Integer firstYear, Integer lastYear, List<RoleCount> roles,
                               List<MovieCard> knownFor, List<Credit> credits) {
    }

    public record RoleCount(String role, int count) {
    }

    public record Credit(String role, long movieId, String title, Integer year, Double rating, int order) {
    }
}
