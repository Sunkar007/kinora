package app.kinora.browse;

import app.kinora.browse.MovieQuery.ListType;
import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

/**
 * Builds one parameterized SELECT from a {@link MovieQuery}. Only fixed SQL fragments are
 * concatenated; every user value is bound as a parameter.
 */
@Repository
public class BrowseRepository {

    /** Last year that has rated movies: the "present" of a historical dataset. */
    private static final String LAST_YEAR = "(SELECT max(release_year) FROM movie WHERE votes > 0)";
    private static final String AS_OF = "(SELECT value FROM app_meta WHERE key = 'dataset_as_of')";

    private final JdbcTemplate jdbc;
    private final MovieCards cards;

    public BrowseRepository(JdbcTemplate jdbc, MovieCards cards) {
        this.jdbc = jdbc;
        this.cards = cards;
    }

    public PageResult<MovieCard> find(MovieQuery q, PageRequest page) {
        List<Object> args = new ArrayList<>();
        StringBuilder from = new StringBuilder(MovieCards.FROM);
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        String defaultOrder;

        switch (q.list()) {
            case TOP_RATED -> {
                from.append(" JOIN v_top_rated tr ON tr.movie_id = m.movie_id");
                defaultOrder = "tr.weighted_rating DESC";
            }
            case TRENDING -> {
                // Released in the last three years of the dataset, ranked by votes per year on release.
                where.append(" AND m.votes > 0 AND m.release_year >= ").append(LAST_YEAR).append(" - 2");
                defaultOrder = "m.votes * 1.0 / (" + LAST_YEAR + " - m.release_year + 1) DESC";
            }
            case UPCOMING -> {
                where.append(" AND m.date_published > ").append(AS_OF);
                defaultOrder = "m.date_published ASC";
            }
            case POPULAR -> {
                where.append(" AND m.votes > 0");
                defaultOrder = "m.votes DESC";
            }
            default -> defaultOrder = "m.votes DESC";
        }

        for (String slug : q.genres()) {
            where.append(" ").append("""
                     AND EXISTS (SELECT 1 FROM movie_genre mg JOIN genre g ON g.genre_id = mg.genre_id
                                 WHERE mg.movie_id = m.movie_id AND %s = ?)""".formatted(Sql.SLUG_SQL));
            args.add(slug);
        }
        if (q.yearFrom() != null) { where.append(" AND m.release_year >= ?"); args.add(q.yearFrom()); }
        if (q.yearTo() != null) { where.append(" AND m.release_year <= ?"); args.add(q.yearTo()); }
        if (q.ratingMin() != null) { where.append(" AND m.avg_vote >= ?"); args.add(q.ratingMin()); }
        if (q.votesMin() != null) { where.append(" AND m.votes >= ?"); args.add(q.votesMin()); }
        if (q.runtimeMin() != null) { where.append(" AND m.duration_min >= ?"); args.add(q.runtimeMin()); }
        if (q.runtimeMax() != null) { where.append(" AND m.duration_min <= ?"); args.add(q.runtimeMax()); }
        if (q.language() != null && !q.language().isBlank()) {
            where.append(" ").append("""
                     AND EXISTS (SELECT 1 FROM movie_language ml JOIN language l ON l.language_id = ml.language_id
                                 WHERE ml.movie_id = m.movie_id AND l.language_name = ?)""");
            args.add(q.language());
        }
        if (q.country() != null && !q.country().isBlank()) {
            where.append(" ").append("""
                     AND EXISTS (SELECT 1 FROM movie_country mc JOIN country c ON c.country_id = mc.country_id
                                 WHERE mc.movie_id = m.movie_id AND c.country_name = ?)""");
            args.add(q.country());
        }

        String order = q.sort() == null
                ? defaultOrder
                : q.sort().sql + (q.ascending() ? " ASC" : " DESC") + " NULLS LAST";

        long total = jdbc.queryForObject("SELECT count(*)" + from + where, Long.class, args.toArray());

        List<Object> pageArgs = new ArrayList<>(args);
        pageArgs.add(page.size());
        pageArgs.add(page.offset());
        List<MovieCard> items = jdbc.query(
                "SELECT " + MovieCards.COLUMNS + from + where
                        + " ORDER BY " + order + ", m.movie_id LIMIT ? OFFSET ?",
                cards.mapper, pageArgs.toArray());
        return PageResult.of(items, page, total);
    }

    /** Values for the filter panel. */
    public Facets facets() {
        List<String> languages = jdbc.queryForList("""
                SELECT l.language_name FROM language l
                JOIN movie_language ml ON ml.language_id = l.language_id
                GROUP BY l.language_id ORDER BY count(*) DESC LIMIT 60
                """, String.class);
        List<String> countries = jdbc.queryForList("""
                SELECT c.country_name FROM country c
                JOIN movie_country mc ON mc.country_id = c.country_id
                GROUP BY c.country_id ORDER BY count(*) DESC LIMIT 80
                """, String.class);
        return jdbc.queryForObject("""
                SELECT min(release_year), max(release_year), max(duration_min),
                       (SELECT value FROM app_meta WHERE key = 'dataset_as_of'),
                       count(*),
                       (SELECT value FROM app_meta WHERE key = 'dataset_label')
                FROM movie
                """, (rs, n) -> new Facets(languages, countries,
                rs.getInt(1), rs.getInt(2), rs.getInt(3), rs.getString(4), rs.getLong(5), rs.getString(6)));
    }

    public record Facets(List<String> languages, List<String> countries,
                         int yearMin, int yearMax, int runtimeMax, String datasetAsOf,
                         long movieCount, String datasetLabel) {
    }

    public static ListType listOrDefault(String raw) {
        ListType t = ListType.parse(raw);
        return t == null ? ListType.POPULAR : t;
    }
}
