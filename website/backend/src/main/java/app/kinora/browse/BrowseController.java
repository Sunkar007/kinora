package app.kinora.browse;

import app.kinora.browse.MovieQuery.Sort;
import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.movie.MovieCard;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BrowseController {

    private final BrowseRepository browse;

    public BrowseController(BrowseRepository browse) {
        this.browse = browse;
    }

    /** GET /api/movies?list=top-rated&genre=drama&genre=crime&yearFrom=1990&sort=rating&page=2 */
    @GetMapping("/movies")
    public PageResult<MovieCard> movies(
            @RequestParam(required = false) String list,
            @RequestParam(name = "genre", required = false) List<String> genres,
            @RequestParam(required = false) Integer yearFrom,
            @RequestParam(required = false) Integer yearTo,
            @RequestParam(required = false) Double ratingMin,
            @RequestParam(required = false) Long votesMin,
            @RequestParam(required = false) Integer runtimeMin,
            @RequestParam(required = false) Integer runtimeMax,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "desc") String dir,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        MovieQuery q = new MovieQuery(BrowseRepository.listOrDefault(list), genres, yearFrom, yearTo,
                ratingMin, votesMin, runtimeMin, runtimeMax, language, country,
                Sort.parse(sort), "asc".equalsIgnoreCase(dir));
        return browse.find(q, PageRequest.of(page, size, 24));
    }

    @GetMapping("/facets")
    public BrowseRepository.Facets facets() {
        return browse.facets();
    }
}
