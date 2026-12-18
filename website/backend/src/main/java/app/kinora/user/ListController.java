package app.kinora.user;

import app.kinora.common.NotFoundException;
import app.kinora.common.PageRequest;
import app.kinora.common.PageResult;
import app.kinora.user.UserRepository.Library;
import app.kinora.user.UserRepository.ListKind;
import app.kinora.user.UserRepository.ListState;
import app.kinora.user.UserRepository.RatedMovie;
import app.kinora.user.UserRepository.SavedMovie;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Favorites, watchlist and ratings. Every route here requires a signed-in user (see SecurityConfig). */
@RestController
@RequestMapping("/api/me")
public class ListController {

    private final UserRepository users;

    public ListController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/{list:favorites|watchlist}")
    public PageResult<SavedMovie> list(@AuthenticationPrincipal KinoraUser user, @PathVariable String list,
                                       @RequestParam(required = false) String sort,
                                       @RequestParam(required = false) Integer page) {
        return users.list(ListKind.parse(list), user.id(), sort, PageRequest.of(page, 48, 48));
    }

    @PutMapping("/{list:favorites|watchlist}/{movieId}")
    public ResponseEntity<Void> add(@AuthenticationPrincipal KinoraUser user, @PathVariable String list,
                                    @PathVariable long movieId) {
        if (!users.add(ListKind.parse(list), user.id(), movieId)) throw new NotFoundException("Movie " + movieId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{list:favorites|watchlist}/{movieId}")
    public ResponseEntity<Void> remove(@AuthenticationPrincipal KinoraUser user, @PathVariable String list,
                                       @PathVariable long movieId) {
        users.remove(ListKind.parse(list), user.id(), movieId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/state/{movieId}")
    public ListState state(@AuthenticationPrincipal KinoraUser user, @PathVariable long movieId) {
        return users.state(user.id(), movieId);
    }

    /** All saved and rated ids at once, for the quick actions on every card. */
    @GetMapping("/library")
    public Library library(@AuthenticationPrincipal KinoraUser user) {
        return users.library(user.id());
    }

    // ---- Ratings ----

    @GetMapping("/ratings")
    public PageResult<RatedMovie> ratings(@AuthenticationPrincipal KinoraUser user,
                                          @RequestParam(required = false) String sort,
                                          @RequestParam(required = false) Integer page) {
        return users.ratings(user.id(), sort, PageRequest.of(page, 48, 48));
    }

    @PutMapping("/ratings/{movieId}")
    public ResponseEntity<Void> rate(@AuthenticationPrincipal KinoraUser user, @PathVariable long movieId,
                                     @Valid @RequestBody Score body) {
        if (!users.rate(user.id(), movieId, body.score())) throw new NotFoundException("Movie " + movieId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/ratings/{movieId}")
    public ResponseEntity<Void> unrate(@AuthenticationPrincipal KinoraUser user, @PathVariable long movieId) {
        users.unrate(user.id(), movieId);
        return ResponseEntity.noContent().build();
    }

    public record Score(@NotNull @Min(1) @Max(10) Integer score) {
    }
}
