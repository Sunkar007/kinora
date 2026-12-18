package app.kinora.search;

import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.movie.MovieCard;
import app.kinora.search.SearchRepository.PersonHit;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SearchRepository search;

    public SearchController(SearchRepository search) {
        this.search = search;
    }

    /** Live suggestions for the search palette: a few films and people. */
    @GetMapping("/suggest")
    public Suggestions suggest(@RequestParam String q) {
        String fts = SearchRepository.toFtsQuery(q);
        if (fts == null) return new Suggestions(List.of(), List.of());
        return new Suggestions(
                search.movies(fts, new PageRequest(1, 6)).items(),
                search.people(fts, new PageRequest(1, 4)).items());
    }

    /** Full results page: both counts always, items for the requested tab. */
    @GetMapping
    public SearchResults search(@RequestParam String q,
                                @RequestParam(defaultValue = "movies") String type,
                                @RequestParam(required = false) Integer page) {
        String fts = SearchRepository.toFtsQuery(q);
        if (fts == null) {
            PageRequest empty = new PageRequest(1, 20);
            return new SearchResults(PageResult.of(List.of(), empty, 0), PageResult.of(List.of(), empty, 0));
        }
        boolean people = "people".equalsIgnoreCase(type);
        PageRequest movies = new PageRequest(people ? 1 : (page == null ? 1 : page), people ? 1 : 20);
        PageRequest persons = new PageRequest(people ? (page == null ? 1 : page) : 1, people ? 20 : 1);
        return new SearchResults(search.movies(fts, movies), search.people(fts, persons));
    }

    public record Suggestions(List<MovieCard> movies, List<PersonHit> people) {
    }

    public record SearchResults(PageResult<MovieCard> movies, PageResult<PersonHit> people) {
    }
}
