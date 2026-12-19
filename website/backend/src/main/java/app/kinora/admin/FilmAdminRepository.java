package app.kinora.admin;

import app.kinora.common.NotFoundException;
import app.kinora.movie.Sql;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Adds and removes films. One film is spread over several tables, so each operation is one transaction:
 * if any statement fails, none of the rows stay.
 *
 * Films added here get an id like "kn0085856" in imdb_title_id. IMDb ids start with "tt", so manual entries
 * are always distinguishable from the dataset, and only they can be deleted.
 */
@Repository
public class FilmAdminRepository {

    private static final int DIRECTOR = 1, WRITER = 2, ACTOR = 3;   // role ids from 02_schema.sql
    private static final String ADDED = "imdb_title_id LIKE 'kn%'";

    private final JdbcTemplate jdbc;

    public FilmAdminRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public Saved add(NewFilm film) {
        List<TableRows> written = new ArrayList<>();

        Long companyId = null;
        String company = clean(film.company());
        if (company != null) {
            companyId = idByName("production_company", "company_id", "company_name", company);
            if (companyId == null) {
                companyId = jdbc.queryForObject(
                        "INSERT INTO production_company (company_name) VALUES (?) RETURNING company_id", Long.class, company);
                written.add(new TableRows("production_company", 1));
            }
        }

        String title = clean(film.title());
        long movieId = jdbc.queryForObject("""
                INSERT INTO movie (movie_id, imdb_title_id, title, original_title, release_year, date_published,
                                   duration_min, description, company_id)
                SELECT next.id, printf('kn%07d', next.id), ?, ?, ?, ?, ?, ?, ?
                FROM (SELECT coalesce(max(movie_id), 0) + 1 AS id FROM movie) AS next
                RETURNING movie_id
                """, Long.class, title, title, film.year(), film.releaseDate() == null ? null : film.releaseDate().toString(),
                film.runtime(), clean(film.description()), companyId);
        written.add(new TableRows("movie", 1));

        link(written, movieId, "movie_genre", "genre", "genre_id", "genre_name", film.genres(), "genres");
        link(written, movieId, "movie_country", "country", "country_id", "country_name", film.countries(), "countries");
        link(written, movieId, "movie_language", "language", "language_id", "language_name", film.languages(), "languages");

        int[] newPeople = {0};
        int credits = credit(movieId, DIRECTOR, film.directors(), newPeople)
                + credit(movieId, WRITER, film.writers(), newPeople)
                + credit(movieId, ACTOR, film.cast(), newPeople);
        if (newPeople[0] > 0) written.add(new TableRows("person", newPeople[0]));
        if (credits > 0) written.add(new TableRows("movie_person_role", credits));

        // Keep full-text search in step, inside the same transaction.
        jdbc.update("INSERT INTO movie_fts (rowid, title, original_title, italian_title) VALUES (?, ?, ?, '')",
                movieId, title, title);
        written.add(new TableRows("movie_fts", 1));
        if (newPeople[0] > 0) written.add(new TableRows("person_fts", newPeople[0]));
        return new Saved(movieId, title, written);
    }

    /** Links, search rows and personal lists go with the film; so do people and companies no other film uses. */
    @Transactional
    public void delete(long movieId) {
        int added = count("SELECT count(*) FROM movie WHERE movie_id = ? AND " + ADDED, movieId);
        if (added == 0) {
            if (count("SELECT count(*) FROM movie WHERE movie_id = ?", movieId) == 0) {
                throw new NotFoundException("Movie " + movieId);
            }
            throw new IllegalArgumentException("Only films added on Kinora can be deleted.");
        }
        List<Long> people = jdbc.queryForList(
                "SELECT DISTINCT person_id FROM movie_person_role WHERE movie_id = ?", Long.class, movieId);
        List<Long> companies = jdbc.queryForList(
                "SELECT company_id FROM movie WHERE movie_id = ? AND company_id IS NOT NULL", Long.class, movieId);

        jdbc.update("DELETE FROM movie_fts WHERE rowid = ?", movieId);
        jdbc.update("DELETE FROM movie WHERE movie_id = ?", movieId);   // ON DELETE CASCADE clears every link table
        for (long person : people) {
            int gone = jdbc.update("""
                    DELETE FROM person WHERE person_id = ?1
                    AND NOT EXISTS (SELECT 1 FROM movie_person_role WHERE person_id = ?1)
                    """, person);
            if (gone > 0) jdbc.update("DELETE FROM person_fts WHERE rowid = ?", person);
        }
        for (long company : companies) {
            jdbc.update("""
                    DELETE FROM production_company WHERE company_id = ?1
                    AND NOT EXISTS (SELECT 1 FROM movie WHERE company_id = ?1)
                    """, company);
        }
    }

    public List<AddedFilm> added() {
        return jdbc.query("SELECT movie_id, title, release_year FROM movie WHERE " + ADDED + " ORDER BY movie_id DESC",
                (rs, n) -> new AddedFilm(rs.getLong(1), rs.getString(2), Sql.intOrNull(rs, "release_year")));
    }

    public Options options() {
        return new Options(
                jdbc.queryForList("SELECT genre_name FROM genre ORDER BY genre_name", String.class),
                jdbc.queryForList("SELECT country_name FROM country ORDER BY country_name", String.class),
                jdbc.queryForList("SELECT language_name FROM language ORDER BY language_name", String.class));
    }

    // Table and column names below are constants from this class, never request values.

    private void link(List<TableRows> written, long movieId, String linkTable, String table, String idColumn,
                      String nameColumn, List<String> names, String field) {
        Set<String> unique = distinct(names);
        for (String name : unique) {
            Long id = idByName(table, idColumn, nameColumn, name);
            if (id == null) throw new UnknownValueException(field, "“" + name + "” isn’t in the list.");
            jdbc.update("INSERT INTO " + linkTable + " (movie_id, " + idColumn + ") VALUES (?, ?)", movieId, id);
        }
        if (!unique.isEmpty()) written.add(new TableRows(linkTable, unique.size()));
    }

    private int credit(long movieId, int roleId, List<String> names, int[] newPeople) {
        int order = 0;
        for (String name : distinct(names)) {
            Long personId = idByName("person", "person_id", "full_name", name);
            if (personId == null) {
                personId = jdbc.queryForObject(
                        "INSERT INTO person (full_name) VALUES (?) RETURNING person_id", Long.class, name);
                jdbc.update("INSERT INTO person_fts (rowid, full_name) VALUES (?, ?)", personId, name);
                newPeople[0]++;
            }
            jdbc.update("INSERT INTO movie_person_role (movie_id, person_id, role_id, credit_order) VALUES (?, ?, ?, ?)",
                    movieId, personId, roleId, ++order);
        }
        return order;
    }

    /** Exact match through the UNIQUE index first; then ignoring case, so "christopher nolan" isn't a new person. */
    private Long idByName(String table, String idColumn, String nameColumn, String name) {
        String sql = "SELECT " + idColumn + " FROM " + table + " WHERE " + nameColumn + " = ?";
        List<Long> ids = jdbc.queryForList(sql, Long.class, name);
        if (ids.isEmpty()) ids = jdbc.queryForList(sql + " COLLATE NOCASE LIMIT 1", Long.class, name);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    private int count(String sql, long id) {
        return jdbc.queryForObject(sql, Integer.class, id);
    }

    private static String clean(String text) {
        if (text == null) return null;
        String t = text.strip().replaceAll("\\s+", " ");
        return t.isEmpty() ? null : t;
    }

    /** Trimmed names without repeats ("Tom Hanks", "tom hanks"), in the order they were entered. */
    private static Set<String> distinct(List<String> names) {
        Set<String> seen = new LinkedHashSet<>(), result = new LinkedHashSet<>();
        if (names != null) {
            for (String raw : names) {
                String name = clean(raw);
                if (name != null && seen.add(name.toLowerCase(java.util.Locale.ROOT))) result.add(name);
            }
        }
        return result;
    }

    /** How many rows one table received. */
    public record TableRows(String table, int rows) {
    }

    public record Saved(long id, String title, List<TableRows> written) {
    }

    public record AddedFilm(long id, String title, Integer year) {
    }

    public record Options(List<String> genres, List<String> countries, List<String> languages) {
    }

    /** A genre, country or language that isn't in its lookup table. Thrown mid-transaction, so it rolls back. */
    public static class UnknownValueException extends RuntimeException {
        final String field;

        UnknownValueException(String field, String message) {
            super(message);
            this.field = field;
        }
    }
}
