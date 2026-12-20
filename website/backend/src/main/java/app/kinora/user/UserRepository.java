package app.kinora.user;

import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.movie.MovieCard;
import app.kinora.movie.MovieCards;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbc;
    private final MovieCards cards;

    public UserRepository(JdbcTemplate jdbc, MovieCards cards) {
        this.jdbc = jdbc;
        this.cards = cards;
    }

    public Optional<KinoraUser> findByEmail(String email) {
        return jdbc.query("""
                SELECT user_id, email, display_name, password_hash, is_admin FROM app_user WHERE email = ?
                """, (rs, n) -> new KinoraUser(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getString(4),
                        rs.getBoolean(5)),
                email).stream().findFirst();
    }

    public boolean emailExists(String email) {
        Integer n = jdbc.queryForObject("SELECT count(*) FROM app_user WHERE email = ?", Integer.class, email);
        return n != null && n > 0;
    }

    public long create(String email, String displayName, String passwordHash) {
        GeneratedKeyHolder keys = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO app_user (email, display_name, password_hash) VALUES (?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, email);
            ps.setString(2, displayName);
            ps.setString(3, passwordHash);
            return ps;
        }, keys);
        return keys.getKey().longValue();
    }

    // ---- Personal lists. The table name comes from the ListKind enum, never from the request. ----

    public PageResult<SavedMovie> list(ListKind kind, long userId, String sort, PageRequest page) {
        String order = switch (sort == null ? "added" : sort) {
            case "rating" -> "m.avg_vote DESC NULLS LAST";
            case "year" -> "m.release_year DESC";
            case "title" -> Sql.title("m") + " COLLATE NOCASE";
            default -> "l.added_at DESC";
        };
        long total = jdbc.queryForObject(
                "SELECT count(*) FROM " + kind.table + " WHERE user_id = ?", Long.class, userId);
        List<SavedMovie> items = jdbc.query("SELECT " + MovieCards.COLUMNS + ", l.added_at" + MovieCards.FROM
                + " JOIN " + kind.table + " l ON l.movie_id = m.movie_id WHERE l.user_id = ?"
                + " ORDER BY " + order + ", m.movie_id LIMIT ? OFFSET ?",
                (rs, n) -> new SavedMovie(cards.mapper.mapRow(rs, n), rs.getString("added_at")),
                userId, page.size(), page.offset());
        return PageResult.of(items, page, total);
    }

    /** Idempotent add: adding a movie twice keeps the first date. */
    public boolean add(ListKind kind, long userId, long movieId) {
        Integer exists = jdbc.queryForObject("SELECT count(*) FROM movie WHERE movie_id = ?", Integer.class, movieId);
        if (exists == null || exists == 0) return false;
        jdbc.update("INSERT OR IGNORE INTO " + kind.table + " (user_id, movie_id) VALUES (?, ?)", userId, movieId);
        return true;
    }

    public void remove(ListKind kind, long userId, long movieId) {
        jdbc.update("DELETE FROM " + kind.table + " WHERE user_id = ? AND movie_id = ?", userId, movieId);
    }

    public ListState state(long userId, long movieId) {
        return jdbc.queryForObject("""
                SELECT EXISTS (SELECT 1 FROM favorite  WHERE user_id = ?1 AND movie_id = ?2),
                       EXISTS (SELECT 1 FROM watchlist WHERE user_id = ?1 AND movie_id = ?2),
                       (SELECT score FROM rating WHERE user_id = ?1 AND movie_id = ?2) AS rating
                """, (rs, n) -> new ListState(rs.getBoolean(1), rs.getBoolean(2), Sql.intOrNull(rs, "rating")),
                userId, movieId);
    }

    /** Every movie id the user has saved or rated, so cards can show their state without one request each. */
    public Library library(long userId) {
        List<Long> favorites = jdbc.queryForList(
                "SELECT movie_id FROM favorite WHERE user_id = ? ORDER BY added_at DESC", Long.class, userId);
        List<Long> watchlist = jdbc.queryForList(
                "SELECT movie_id FROM watchlist WHERE user_id = ? ORDER BY added_at DESC", Long.class, userId);
        Map<Long, Integer> ratings = new LinkedHashMap<>();
        jdbc.query("SELECT movie_id, score FROM rating WHERE user_id = ? ORDER BY rated_at DESC",
                rs -> { ratings.put(rs.getLong(1), rs.getInt(2)); }, userId);
        return new Library(favorites, watchlist, ratings);
    }

    // ---- Ratings ----

    /** Insert or replace the user's score; rating again moves the film to the top of "recently rated". */
    public boolean rate(long userId, long movieId, int score) {
        Integer exists = jdbc.queryForObject("SELECT count(*) FROM movie WHERE movie_id = ?", Integer.class, movieId);
        if (exists == null || exists == 0) return false;
        jdbc.update("""
                INSERT INTO rating (user_id, movie_id, score) VALUES (?, ?, ?)
                ON CONFLICT (user_id, movie_id) DO UPDATE SET score = excluded.score, rated_at = datetime('now', 'localtime')
                """, userId, movieId, score);
        return true;
    }

    public void unrate(long userId, long movieId) {
        jdbc.update("DELETE FROM rating WHERE user_id = ? AND movie_id = ?", userId, movieId);
    }

    public PageResult<RatedMovie> ratings(long userId, String sort, PageRequest page) {
        String order = switch (sort == null ? "recent" : sort) {
            case "score" -> "r.score DESC, r.rated_at DESC";
            case "title" -> Sql.title("m") + " COLLATE NOCASE";
            default -> "r.rated_at DESC";
        };
        long total = jdbc.queryForObject("SELECT count(*) FROM rating WHERE user_id = ?", Long.class, userId);
        List<RatedMovie> items = jdbc.query("SELECT " + MovieCards.COLUMNS + ", r.score, r.rated_at" + MovieCards.FROM
                + " JOIN rating r ON r.movie_id = m.movie_id WHERE r.user_id = ?"
                + " ORDER BY " + order + ", m.movie_id LIMIT ? OFFSET ?",
                (rs, n) -> new RatedMovie(cards.mapper.mapRow(rs, n), rs.getInt("score"), rs.getString("rated_at")),
                userId, page.size(), page.offset());
        return PageResult.of(items, page, total);
    }

    public enum ListKind {
        FAVORITES("favorite"), WATCHLIST("watchlist");

        final String table;

        ListKind(String table) {
            this.table = table;
        }

        public static ListKind parse(String path) {
            return switch (path) {
                case "favorites" -> FAVORITES;
                case "watchlist" -> WATCHLIST;
                default -> throw new IllegalArgumentException("Unknown list: " + path);
            };
        }
    }

    public record SavedMovie(MovieCard movie, String addedAt) {
    }

    public record ListState(boolean favorite, boolean watchlist, Integer rating) {
    }

    public record Library(List<Long> favorites, List<Long> watchlist, Map<Long, Integer> ratings) {
    }

    public record RatedMovie(MovieCard movie, int score, String ratedAt) {
    }
}
