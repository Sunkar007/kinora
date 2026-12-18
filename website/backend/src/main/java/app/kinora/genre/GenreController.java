package app.kinora.genre;

import app.kinora.common.NotFoundException;
import app.kinora.movie.ImageUrls;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/genres")
public class GenreController {

    private final JdbcTemplate jdbc;
    private final ImageUrls images;

    public GenreController(JdbcTemplate jdbc, ImageUrls images) {
        this.jdbc = jdbc;
        this.images = images;
    }

    /** Every genre with its film count, average rating and the posters of its three most-voted films. */
    @GetMapping
    public List<GenreSummary> genres() {
        return jdbc.query("""
                SELECT g.genre_id, g.genre_name,
                       count(*)                    AS films,
                       round(avg(m.avg_vote), 2)   AS avg_rating,
                       (SELECT group_concat(coalesce(poster_path, ''), '|') FROM (
                            SELECT mi.poster_path FROM movie_genre x
                            JOIN movie m2 ON m2.movie_id = x.movie_id
                            LEFT JOIN movie_image mi ON mi.movie_id = m2.movie_id
                            WHERE x.genre_id = g.genre_id
                            ORDER BY m2.votes DESC LIMIT 3)) AS posters
                FROM genre g
                JOIN movie_genre mg ON mg.genre_id = g.genre_id
                JOIN movie m        ON m.movie_id = mg.movie_id
                GROUP BY g.genre_id
                ORDER BY films DESC
                """, (rs, n) -> {
            String posters = rs.getString("posters");
            List<String> urls = posters == null ? List.of() : Arrays.stream(posters.split("\\|", -1))
                    .map(images::poster).filter(u -> u != null).toList();
            String name = rs.getString("genre_name");
            return new GenreSummary(rs.getLong("genre_id"), name, Sql.slug(name), rs.getInt("films"),
                    Sql.doubleOrNull(rs, "avg_rating"), urls);
        });
    }

    @GetMapping("/{slug}")
    public GenreSummary genre(@PathVariable String slug) {
        return genres().stream().filter(g -> g.slug().equals(slug)).findFirst()
                .orElseThrow(() -> new NotFoundException("Genre " + slug));
    }

    public record GenreSummary(long id, String name, String slug, int films, Double averageRating,
                               List<String> posterUrls) {
    }
}
