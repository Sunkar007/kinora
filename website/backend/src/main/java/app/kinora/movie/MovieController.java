package app.kinora.movie;

import app.kinora.common.NotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private final MovieRepository movies;

    public MovieController(MovieRepository movies) {
        this.movies = movies;
    }

    @GetMapping("/{id}")
    public MovieDetail detail(@PathVariable long id) {
        return movies.findDetail(id).orElseThrow(() -> new NotFoundException("Movie " + id));
    }

    @GetMapping("/{id}/recommendations")
    public List<MovieCard> recommendations(@PathVariable long id,
                                           @RequestParam(defaultValue = "12") int limit) {
        return movies.recommendations(id, Math.min(limit, 30));
    }

    @GetMapping("/{id}/related")
    public List<MovieCard> related(@PathVariable long id, @RequestParam(defaultValue = "12") int limit) {
        return movies.related(id, Math.min(limit, 30));
    }
}
