package app.kinora.movie;

import java.util.List;

/** Everything the movie page shows, assembled from the normalized tables. */
public record MovieDetail(
        long id,
        String imdbTitleId,
        String title,
        String originalTitle,
        Integer year,
        String datePublished,
        Integer runtime,
        String description,
        Double rating,
        Long votes,
        Integer metascore,
        Integer reviewsFromUsers,
        Integer reviewsFromCritics,
        Money budget,
        Long usaGross,
        Long worldwideGross,
        Named company,
        List<Named> genres,
        List<Named> countries,
        List<Named> languages,
        List<Credit> directors,
        List<Credit> writers,
        List<Credit> cast,
        String posterUrl,
        String backdropUrl) {

    /** A budget keeps its source currency ("$", "EUR", ...); amounts in other currencies are not converted. */
    public record Money(long amount, String currency) {
    }

    /** A linked lookup value (genre, country, language, company). */
    public record Named(long id, String name, String slug) {
    }

    /** A person credited on this movie, in billing order. */
    public record Credit(long personId, String name, int order, String photoUrl) {
    }
}
