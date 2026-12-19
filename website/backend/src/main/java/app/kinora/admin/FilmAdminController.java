package app.kinora.admin;

import app.kinora.admin.FilmAdminRepository.AddedFilm;
import app.kinora.admin.FilmAdminRepository.Options;
import app.kinora.admin.FilmAdminRepository.Saved;
import app.kinora.admin.FilmAdminRepository.UnknownValueException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Film management. SecurityConfig lets only administrators (app_user.is_admin = 1) reach /api/admin. */
@RestController
@RequestMapping("/api/admin/movies")
public class FilmAdminController {

    private final FilmAdminRepository films;

    public FilmAdminController(FilmAdminRepository films) {
        this.films = films;
    }

    @GetMapping
    public List<AddedFilm> added() {
        return films.added();
    }

    @GetMapping("/options")
    public Options options() {
        return films.options();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Saved add(@Valid @RequestBody NewFilm film) {
        return films.add(film);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        films.delete(id);
    }

    @ExceptionHandler(UnknownValueException.class)
    ProblemDetail unknownValue(UnknownValueException e) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some fields need attention.");
        pd.setProperty("fields", Map.of(e.field, e.getMessage()));
        return pd;
    }
}
