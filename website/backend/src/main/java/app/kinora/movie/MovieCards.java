package app.kinora.movie;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;

/**
 * The one SELECT list and row mapper behind every movie card, so the card shape is
 * defined in exactly one place. Queries append their own FROM-joins, WHERE and ORDER BY.
 */
@Component
public class MovieCards {

    /** Columns for a card; the query must alias the movie table as m and join movie_image as mi. */
    public static final String COLUMNS = """
            m.movie_id, coalesce(mi.title_en, m.title) AS title, m.release_year, m.avg_vote, m.votes, m.duration_min,
            mi.poster_path, mi.backdrop_path,
            (SELECT group_concat(g.genre_name, '|')
               FROM movie_genre mg JOIN genre g ON g.genre_id = mg.genre_id
              WHERE mg.movie_id = m.movie_id) AS genres
            """;

    /** FROM clause shared by card queries. */
    public static final String FROM = " FROM movie m LEFT JOIN movie_image mi ON mi.movie_id = m.movie_id ";

    private final ImageUrls images;

    public MovieCards(ImageUrls images) {
        this.images = images;
    }

    public final RowMapper<MovieCard> mapper = this::map;

    private MovieCard map(ResultSet rs, int row) throws SQLException {
        String genres = rs.getString("genres");
        return new MovieCard(
                rs.getLong("movie_id"),
                rs.getString("title"),
                Sql.intOrNull(rs, "release_year"),
                Sql.doubleOrNull(rs, "avg_vote"),
                Sql.longOrNull(rs, "votes"),
                Sql.intOrNull(rs, "duration_min"),
                genres == null ? List.of() : Arrays.stream(genres.split("\\|")).sorted().toList(),
                images.poster(rs.getString("poster_path")),
                images.backdrop(rs.getString("backdrop_path")));
    }
}
