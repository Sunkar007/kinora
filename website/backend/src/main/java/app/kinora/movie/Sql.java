package app.kinora.movie;

import java.sql.ResultSet;
import java.sql.SQLException;

/** Null-safe column readers: JDBC returns 0 for SQL NULL numbers, which would hide missing data. */
public final class Sql {

    private Sql() {
    }

    public static Integer intOrNull(ResultSet rs, String column) throws SQLException {
        int v = rs.getInt(column);
        return rs.wasNull() ? null : v;
    }

    public static Long longOrNull(ResultSet rs, String column) throws SQLException {
        long v = rs.getLong(column);
        return rs.wasNull() ? null : v;
    }

    public static Double doubleOrNull(ResultSet rs, String column) throws SQLException {
        double v = rs.getDouble(column);
        return rs.wasNull() ? null : v;
    }

    /**
     * The title shown on the site for movie alias {@code m}: TMDb's English title when the import found one,
     * otherwise the dataset's (original) title.
     */
    public static String title(String alias) {
        return "coalesce((SELECT title_en FROM movie_image WHERE movie_id = " + alias + ".movie_id), " + alias + ".title)";
    }

    /** "Science Fiction" -> "science-fiction"; must match slug() in SQL below. */
    public static final String SLUG_SQL = "lower(replace(g.genre_name, ' ', '-'))";

    public static String slug(String name) {
        return name.toLowerCase().replace(' ', '-');
    }
}
