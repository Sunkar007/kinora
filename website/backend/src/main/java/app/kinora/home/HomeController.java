package app.kinora.home;

import app.kinora.browse.BrowseRepository;
import app.kinora.browse.MovieQuery;
import app.kinora.browse.MovieQuery.ListType;
import app.kinora.common.PageRequest;
import app.kinora.movie.ImageUrls;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** The home page in one request: hero picks, rails and top directors. */
@RestController
public class HomeController {

    private final JdbcTemplate jdbc;
    private final BrowseRepository browse;
    private final MovieCards cards;
    private final ImageUrls images;
    private final int directorMinFilms;

    public HomeController(JdbcTemplate jdbc, BrowseRepository browse, MovieCards cards, ImageUrls images,
                          @Value("${kinora.home.director-min-films}") int directorMinFilms) {
        this.jdbc = jdbc;
        this.browse = browse;
        this.cards = cards;
        this.images = images;
        this.directorMinFilms = directorMinFilms;
    }

    @GetMapping("/api/home")
    public Home home() {
        // Hero: the highest weighted ratings, preferring films that have a backdrop image.
        List<HeroMovie> hero = jdbc.query("SELECT " + MovieCards.COLUMNS + ", m.description" + MovieCards.FROM + """
                JOIN v_top_rated tr ON tr.movie_id = m.movie_id
                ORDER BY (mi.backdrop_path IS NULL), tr.weighted_rating DESC
                LIMIT 5
                """, (rs, n) -> new HeroMovie(cards.mapper.mapRow(rs, n), rs.getString("description")));

        return new Home(hero,
                rail(ListType.TRENDING), rail(ListType.POPULAR), rail(ListType.TOP_RATED), latest(),
                topDirectors());
    }

    private List<MovieCard> rail(ListType type) {
        MovieQuery q = new MovieQuery(type, null, null, null, null, null, null, null, null, null, null, false);
        return browse.find(q, new PageRequest(1, 18)).items();
    }

    private List<MovieCard> latest() {
        return jdbc.query("SELECT " + MovieCards.COLUMNS + MovieCards.FROM + """
                WHERE m.votes > 0 ORDER BY m.date_published DESC LIMIT 18
                """, cards.mapper);
    }

    /** Directors with at least N films, ranked by their average rating (research question 2). */
    private List<Director> topDirectors() {
        return jdbc.query("""
                SELECT p.person_id, p.full_name, pi.profile_path,
                       count(*) AS films, round(avg(m.avg_vote), 2) AS avg_rating,
                       (SELECT coalesce((SELECT title_en FROM movie_image WHERE movie_id = m2.movie_id), m2.title) FROM movie_person_role x JOIN movie m2 ON m2.movie_id = x.movie_id
                         WHERE x.person_id = p.person_id AND x.role_id = 1
                         ORDER BY m2.votes DESC LIMIT 1) AS best_known
                FROM movie_person_role mpr
                JOIN person p ON p.person_id = mpr.person_id
                JOIN movie m  ON m.movie_id = mpr.movie_id
                LEFT JOIN person_image pi ON pi.person_id = p.person_id
                WHERE mpr.role_id = 1 AND m.votes >= 1000
                GROUP BY p.person_id
                HAVING count(*) >= ?
                ORDER BY avg_rating DESC, films DESC
                LIMIT 12
                """, (rs, n) -> new Director(rs.getLong(1), rs.getString(2), images.profile(rs.getString(3)),
                rs.getInt(4), rs.getDouble(5), rs.getString(6)), directorMinFilms);
    }

    public record Home(List<HeroMovie> hero, List<MovieCard> trending, List<MovieCard> popular,
                       List<MovieCard> topRated, List<MovieCard> latest, List<Director> topDirectors) {
    }

    public record HeroMovie(MovieCard movie, String description) {
    }

    public record Director(long id, String name, String photoUrl, int films, double averageRating,
                           String bestKnown) {
    }
}
