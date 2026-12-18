package app.kinora.browse;

import java.util.List;

/**
 * Every filter the browse pages accept. All fields are optional; null means "no filter".
 * Values arrive from the URL query string, so the frontend can share filtered views as links.
 */
public record MovieQuery(
        ListType list,
        List<String> genres,     // genre slugs; a movie must have all of them
        Integer yearFrom,
        Integer yearTo,
        Double ratingMin,
        Long votesMin,
        Integer runtimeMin,
        Integer runtimeMax,
        String language,
        String country,
        Sort sort,
        boolean ascending) {

    public MovieQuery {
        list = list == null ? ListType.POPULAR : list;
        genres = genres == null ? List.of() : genres.stream().filter(g -> !g.isBlank()).toList();
    }

    public enum ListType {
        POPULAR, TOP_RATED, TRENDING, UPCOMING, ALL;

        public static ListType parse(String value) {
            if (value == null || value.isBlank()) return null;
            return valueOf(value.trim().toUpperCase().replace('-', '_'));
        }
    }

    /** Whitelisted sort keys; the SQL expression is never taken from user input. */
    public enum Sort {
        POPULARITY("m.votes"),
        RATING("m.avg_vote"),
        RELEASE("m.date_published"),
        TITLE(app.kinora.movie.Sql.title("m") + " COLLATE NOCASE"),
        RUNTIME("m.duration_min");

        final String sql;

        Sort(String sql) {
            this.sql = sql;
        }

        public static Sort parse(String value) {
            if (value == null || value.isBlank()) return null;
            return valueOf(value.trim().toUpperCase());
        }
    }
}
