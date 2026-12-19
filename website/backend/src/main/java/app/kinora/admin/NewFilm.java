package app.kinora.admin;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

/** The "Add a film" form. Limits mirror the CHECK constraints in database/sql/02_schema.sql. */
public record NewFilm(
        @NotBlank(message = "Enter a title.") @Size(max = 300, message = "Use at most 300 characters.") String title,
        @NotNull(message = "Enter a year.")
        @Min(value = 1880, message = "Enter a year from 1880 to 2100.")
        @Max(value = 2100, message = "Enter a year from 1880 to 2100.") Integer year,
        LocalDate releaseDate,
        @Min(value = 1, message = "Enter 1 to 1,440 minutes.")
        @Max(value = 1440, message = "Enter 1 to 1,440 minutes.") Integer runtime,
        @Size(max = 2000, message = "Use at most 2,000 characters.") String description,
        @Size(max = 200, message = "Use at most 200 characters.") String company,
        @NotEmpty(message = "Choose at least one genre.") @Size(max = 10, message = "Choose at most 10.") List<String> genres,
        @Size(max = 20, message = "Choose at most 20.") List<String> countries,
        @Size(max = 20, message = "Choose at most 20.") List<String> languages,
        @Size(max = 20, message = "Add at most 20 people.") List<@Size(max = 120, message = "A name is too long.") String> directors,
        @Size(max = 20, message = "Add at most 20 people.") List<@Size(max = 120, message = "A name is too long.") String> writers,
        @Size(max = 20, message = "Add at most 20 people.") List<@Size(max = 120, message = "A name is too long.") String> cast) {
}
