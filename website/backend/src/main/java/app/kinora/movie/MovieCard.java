package app.kinora.movie;

import java.util.List;

/** The compact movie shape used by every list, rail and grid. */
public record MovieCard(
        long id,
        String title,
        Integer year,
        Double rating,
        Long votes,
        Integer runtime,
        List<String> genres,
        String posterUrl,
        String backdropUrl) {
}
