package app.kinora.search;

import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.movie.ImageUrls;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/** Full-text search over the FTS5 tables built by database/sql/05_search.sql. */
@Repository
public class SearchRepository {

    private final JdbcTemplate jdbc;
    private final MovieCards cards;
    private final ImageUrls images;

    public SearchRepository(JdbcTemplate jdbc, MovieCards cards, ImageUrls images) {
        this.jdbc = jdbc;
        this.cards = cards;
        this.images = images;
    }

    /**
     * Turns free text into a safe FTS5 query: every word becomes a quoted prefix term,
     * so "dark kni" matches "The Dark Knight". Returns null when nothing searchable is left.
     */
    static String toFtsQuery(String text) {
        if (text == null) return null;
        String plain = Normalizer.normalize(text, Normalizer.Form.NFKC);
        String query = Arrays.stream(plain.split("[^\\p{L}\\p{N}]+"))
                .filter(w -> !w.isBlank())
                .limit(8)
                .map(w -> "\"" + w + "\"*")
                .collect(Collectors.joining(" "));
        return query.isEmpty() ? null : query;
    }

    public PageResult<MovieCard> movies(String fts, PageRequest page) {
        long total = jdbc.queryForObject(
                "SELECT count(*) FROM movie_fts WHERE movie_fts MATCH ?", Long.class, fts);
        // Best text match first, then the most-voted among equally good matches.
        List<MovieCard> items = jdbc.query("SELECT " + MovieCards.COLUMNS + MovieCards.FROM + """
                JOIN movie_fts f ON f.rowid = m.movie_id
                WHERE movie_fts MATCH ?
                ORDER BY f.rank + 0.0 - (ln(coalesce(m.votes, 0) + 1) / 4.0), m.votes DESC
                LIMIT ? OFFSET ?
                """, cards.mapper, fts, page.size(), page.offset());
        return PageResult.of(items, page, total);
    }

    public PageResult<PersonHit> people(String fts, PageRequest page) {
        long total = jdbc.queryForObject(
                "SELECT count(*) FROM person_fts WHERE person_fts MATCH ?", Long.class, fts);
        List<PersonHit> items = jdbc.query("""
                WITH hits AS (SELECT rowid AS person_id, rank FROM person_fts WHERE person_fts MATCH ?),
                     fame AS (
                         SELECT h.person_id, h.rank, sum(m.votes) AS total_votes,
                                (SELECT r.role_name FROM movie_person_role x JOIN role r ON r.role_id = x.role_id
                                  WHERE x.person_id = h.person_id
                                  GROUP BY x.role_id ORDER BY count(*) DESC, x.role_id LIMIT 1) AS main_role,
                                (SELECT coalesce((SELECT title_en FROM movie_image WHERE movie_id = m2.movie_id), m2.title) FROM movie_person_role y JOIN movie m2 ON m2.movie_id = y.movie_id
                                  WHERE y.person_id = h.person_id ORDER BY m2.votes DESC LIMIT 1) AS known_for
                         FROM hits h
                         JOIN movie_person_role mpr ON mpr.person_id = h.person_id
                         JOIN movie m ON m.movie_id = mpr.movie_id
                         GROUP BY h.person_id)
                SELECT p.person_id, p.full_name, f.main_role, f.known_for, pi.profile_path
                FROM fame f
                JOIN person p ON p.person_id = f.person_id
                LEFT JOIN person_image pi ON pi.person_id = p.person_id
                ORDER BY f.rank - (ln(coalesce(f.total_votes, 0) + 1) / 4.0), f.total_votes DESC
                LIMIT ? OFFSET ?
                """, (rs, n) -> new PersonHit(rs.getLong(1), rs.getString(2), rs.getString(3),
                rs.getString(4), images.profile(rs.getString(5))), fts, page.size(), page.offset());
        return PageResult.of(items, page, total);
    }

    public record PersonHit(long id, String name, String knownForRole, String knownForTitle, String photoUrl) {
    }
}
