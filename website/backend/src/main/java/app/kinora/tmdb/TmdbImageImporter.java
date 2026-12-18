package app.kinora.tmdb;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * One-off import from the TMDb API: poster, backdrop and profile image paths, plus each movie's English title.
 * The Kaggle dataset has no images, and its titles are Italian or original-language; TMDb matches by IMDb id.
 *
 * Run once (it exits when done; server.port=0 picks a free port, so the site on 8080 can keep running):
 *   TMDB_API_KEY=... java -jar kinora.jar --kinora.tmdb.import=true --server.port=0
 *
 * Only paths and titles are stored (movie_image, person_image); images load from TMDb's CDN.
 * TMDb's terms allow caching for at most 6 months, so re-run it (after clearing movie_image) twice a year.
 * Movies already checked are skipped, so the import can be stopped and resumed.
 */
@Component
@ConditionalOnProperty(name = "kinora.tmdb.import", havingValue = "true")
public class TmdbImageImporter implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(TmdbImageImporter.class);
    private static final String API = "https://api.themoviedb.org/3";
    private static final Duration PAUSE = Duration.ofMillis(60); // stays well under TMDb's rate limit

    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final ApplicationContext context;
    private final String apiKey;
    private final int limit;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public TmdbImageImporter(JdbcTemplate jdbc, ObjectMapper json, ApplicationContext context,
                             @Value("${kinora.tmdb.api-key}") String apiKey,
                             @Value("${kinora.tmdb.import-limit}") int limit) {
        this.jdbc = jdbc;
        this.json = json;
        this.context = context;
        this.apiKey = apiKey;
        this.limit = limit;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (apiKey == null || apiKey.isBlank()) {
            log.error("Set TMDB_API_KEY to run the image import.");
            System.exit(SpringApplication.exit(context, () -> 1));
        }
        List<Map<String, Object>> todo = jdbc.queryForList("""
                SELECT m.movie_id, m.imdb_title_id FROM movie m
                WHERE NOT EXISTS (SELECT 1 FROM movie_image mi WHERE mi.movie_id = m.movie_id)
                ORDER BY m.votes DESC NULLS LAST LIMIT ?
                """, limit);
        log.info("TMDb import: {} movies to check", todo.size());

        int matched = 0;
        for (int i = 0; i < todo.size(); i++) {
            long movieId = ((Number) todo.get(i).get("movie_id")).longValue();
            String imdbId = (String) todo.get(i).get("imdb_title_id");
            try {
                if (importMovie(movieId, imdbId)) matched++;
            } catch (Exception e) {
                log.warn("Skipped {} ({}): {}", imdbId, movieId, e.getMessage());
            }
            if ((i + 1) % 100 == 0) log.info("Checked {}/{} ({} matched)", i + 1, todo.size(), matched);
        }
        log.info("TMDb import finished: {} of {} movies matched", matched, todo.size());
        System.exit(SpringApplication.exit(context, () -> 0));
    }

    private boolean importMovie(long movieId, String imdbId) throws Exception {
        JsonNode found = get("/find/" + imdbId + "?external_source=imdb_id").path("movie_results");
        if (!found.isArray() || found.isEmpty()) {
            jdbc.update("INSERT OR REPLACE INTO movie_image (movie_id) VALUES (?)", movieId);
            return false;
        }
        JsonNode m = found.get(0);
        long tmdbId = m.path("id").asLong();
        String english = text(m, "title"); // /find answers in en-US by default
        jdbc.update("""
                INSERT OR REPLACE INTO movie_image (movie_id, tmdb_id, poster_path, backdrop_path, title_en)
                VALUES (?, ?, ?, ?, ?)
                """, movieId, tmdbId, text(m, "poster_path"), text(m, "backdrop_path"), english);
        // Make the English title searchable; the dataset's original and Italian titles stay in the other columns.
        if (english != null) jdbc.update("UPDATE movie_fts SET title = ? WHERE rowid = ?", english, movieId);
        importPeople(movieId, tmdbId);
        return true;
    }

    /** Match TMDb credits to the people already credited on this movie, by exact name. */
    private void importPeople(long movieId, long tmdbId) throws Exception {
        Map<String, Long> ours = new HashMap<>();
        jdbc.query("""
                SELECT p.person_id, p.full_name FROM movie_person_role mpr
                JOIN person p ON p.person_id = mpr.person_id
                WHERE mpr.movie_id = ?
                  AND NOT EXISTS (SELECT 1 FROM person_image pi WHERE pi.person_id = p.person_id)
                """, rs -> {
            ours.put(rs.getString(2).toLowerCase(Locale.ROOT), rs.getLong(1));
        }, movieId);
        if (ours.isEmpty()) return;

        JsonNode credits = get("/movie/" + tmdbId + "/credits");
        for (String group : List.of("cast", "crew")) {
            for (JsonNode c : credits.path(group)) {
                Long personId = ours.remove(c.path("name").asString("").toLowerCase(Locale.ROOT));
                if (personId != null && text(c, "profile_path") != null) {
                    jdbc.update("INSERT OR IGNORE INTO person_image (person_id, tmdb_id, profile_path) VALUES (?, ?, ?)",
                            personId, c.path("id").asLong(), text(c, "profile_path"));
                }
            }
        }
    }

    private JsonNode get(String path) throws Exception {
        Thread.sleep(PAUSE);
        boolean bearer = apiKey.startsWith("eyJ"); // v4 read access token
        String url = API + path + (bearer ? "" : (path.contains("?") ? "&" : "?") + "api_key=" + apiKey);
        HttpRequest.Builder req = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(15));
        if (bearer) req.header("Authorization", "Bearer " + apiKey);
        HttpResponse<String> res = http.send(req.GET().build(), HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() == 429) {
            Thread.sleep(2000);
            return get(path);
        }
        if (res.statusCode() / 100 != 2) throw new IllegalStateException("HTTP " + res.statusCode());
        return json.readTree(res.body());
    }

    private static String text(JsonNode node, String field) {
        JsonNode v = node.path(field);
        return v.isMissingNode() || v.isNull() ? null : v.asString();
    }
}
